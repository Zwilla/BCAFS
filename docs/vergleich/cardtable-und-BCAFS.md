# cardtable und BCAFS – Analyse und Blaupause für das History Book

**Stand: 2. Dezember 2026** · Geprüft: [Zwilla/cardtable](https://github.com/Zwilla/cardtable) (Fork von [prof-faustus/cardtable](https://github.com/prof-faustus/cardtable), MIT, Commit `b86e434`, 2. Juni 2026) · Ziel: Blaupause für das geplante **RFC-0300 (History Book)** und für den Recovery-Teil von RFC-0405.

> **Anlass:** eine Analyse mit DeepSeek. Dieses Dokument prüft sie am echten Repo nach. Die Kernaussagen stimmen; zwei Stellen waren ungenau (Abschnitt 8).

---

## 1. Kurz gesagt

cardtable ist ein **On-Chain-Zustandsautomat** auf BSV: jedes Ereignis eine signierte Transaktion, jeder Zustand ein committetes UTXO mit genau einem kooperativen Nachfolger und einem Timeout-Standard. BCAFS braucht genau so einen Automaten für das History Book.

Das Wichtigste gleich vorweg: **BCAFS nutzt dieses Muster schon**, nämlich im Lease-Template (RFC-0405): `release`/`extend` sind die kooperativen Zweige, `expire` ist der Timeout-Standard. cardtable bestätigt das Muster und ergänzt einen dritten Zweig, den BCAFS noch fehlt: **Recovery**.

---

## 2. Was cardtable wirklich ist

Ein voller Monorepo (TypeScript + Go), kein bloßes Gerüst: State-Engine in zwei Sprachen, Script-Templates, Mental-Poker-Krypto, adversarielle Tests und autoritative Specs mit Testvektoren. Das erste Spiel ist **In-Between (Acey-Deucey)**.

Der Kernsatz aus dem README: „every game state is a committed UTXO with one cooperative successor branch and one timeout-default successor branch; every failure mode resolves to a deterministic on-chain consequence rather than an operational judgement call.“

---

## 3. Das Kernmuster: drei Zweige pro Zustand

cardtable gibt jedem werthaltigen UTXO drei Ausgänge (`spec/script-templates.md`, `spec/timeout-rules.md`, `spec/recovery-rules.md`):

| Zweig | Wann | Zeit-Gate | BCAFS-Entsprechung (RFC-0405) |
|---|---|---|---|
| **cooperative** | normaler Fortschritt | sofort | `release`, `extend` |
| **timeout-default** (dead-man) | Schweigen über die Frist hinaus | bei cardtable relativ über `nSequence` – **auf BSV nicht durchsetzbar**, siehe 4.3 | `expire` (absolute Frist) |
| **recovery** | alle verschwinden / nicht behebbarer Fehler | absolute Frist über `nLockTime` | `recovery` (umgesetzt, siehe 4.4) |

Zwei Grundsätze, die BCAFS teilt:
1. **Kein Timelock-Opcode im Script.** Das Zeit-Gate steckt in der ausgebenden Transaktion; der Konsens erzwingt es. Genau wie in RFC-0405 §5.1 (CLTV/CSV sind seit Genesis No-ops). **Einschränkung:** Seit Genesis ist nur noch die **absolute** Frist über `nLockTime` durchsetzbar; `nSequence` dient nur noch als Final-Flag (4.3).
2. **Schweigen ist kein Fehler, sondern ein definiertes Ereignis** (`spec/timeout-rules.md` §1). In RFC-0405 ist das `expire`.

---

## 4. Was RFC-0300 (History Book) übernehmen sollte

### 4.1 Zustand = committetes UTXO mit kanonischem Zustandsobjekt

Jeder cardtable-Zustand commitet (`spec/state-machine.md` §5) u. a. auf `priorStateHash` (Elternknoten im Transaktionsbaum) und `stateHash` (domänengetrennter Hash der kanonischen Serialisierung **ohne** das Hash-Feld selbst).

Für das History Book: **jede History-Seite ist ein UTXO** mit `prev_page_hash` und einem eigenen `page_hash` nach demselben Muster. BCAFS hat die Verkettung schon im Ansatz (`previous_version` im Manifest, RFC-0100 §7); RFC-0300 macht daraus eine durchgängige, on-chain verankerte Kette.

### 4.2 Deterministischer Replay als Methodik

`State = f(bestätigte Transaktionen in kanonischer Reihenfolge)` über **reine Funktionen** (`spec/state-machine.md` §6/§7): kein I/O, keine versteckte Uhr. Zwei ehrliche Clients müssen byte-identische Zustände berechnen. Erzwungen durch kanonische Serialisierung + Ordnungsregeln + **Testvektoren**, mit dem Grundsatz aus ADR-000: **„When prose and a test vector disagree, the vector wins.“**

Das ist genau die Arbeitsweise, die BCAFS für RFC-0100/0101 schon eingeführt hat (Testvektoren, zwei unabhängige Implementierungen). RFC-0300 sollte sie für den Zustands-Replay übernehmen: ein `replay(transcript, policy)` als reine Funktion, geprüft gegen Vektoren.

### 4.3 Zwei Fristen, sauber getrennt

cardtable trennt (`spec/timeout-rules.md` §3):
- **decision deadline** – relativ, über `nSequence` (z. B. 6 Blöcke),
- **recovery deadline** – absolut, über `nLockTime` (z. B. 144 Blöcke ab Sitzungsstart),
- Pflichtbedingung `t_decision < t_recovery`, von der Engine bei Sitzungsstart geprüft.

> **Korrektur (2. Dezember 2026): Die relative Frist funktioniert auf BSV nicht.** Die BSV-Protokoll-Spezifikation sagt: „The BIP68 relative-locktime interpretation of nSequence … applied only before Genesis … After Genesis, nSequence carries no relative-locktime meaning“ ([Sequence and Locktime](https://protocol.bsvblockchain.org/concepts/sequence-and-locktime)). Ein Wert unter `0xFFFFFFFF` markiert einen Eingang nur noch als nicht final und aktiviert damit die `nLockTime`-Prüfung. cardtable nimmt laut `spec/script-templates.md` den Post-Genesis-Opcode-Satz an, setzt aber für die Entscheidungsfrist `relative_blocks(N)` über `nSequence` ein – dieser Teil wird vom Konsens nicht erzwungen. Gemeldet als [prof-faustus/cardtable#1](https://github.com/prof-faustus/cardtable/issues/1) (2. Dezember 2026).

**Für BCAFS heißt das:** Alle Fristen sind **absolute Blockhöhen**. Die Entscheidungsfrist (`valid_until`) und die Recovery-Frist (`R`) werden beim Anlegen als absolute Höhen festgelegt und über `nLockTime` mit nicht finalem `nSequence` geprüft (RFC-0405 §5.1, Lease-Template §4.5). Die Regel `Entscheidungsfrist < Recovery-Frist` übernimmt BCAFS als `valid_until < R`.

### 4.4 Der Recovery-Zweig – das Sicherheitsnetz, das BCAFS fehlt

`spec/recovery-rules.md` §1: „Every locked output in this protocol has a recovery branch. There is no output that requires cooperation to release; if every other participant disappears, the original funder of value recovers their value after the recovery timeout.“

Das ist direkt die Antwort auf zwei offene BCAFS-Themen:
- **Notfall-Transfer / Schlüsselverlust:** Ein Recovery-Zweig am Lease- oder History-Output gibt dem Eigentümer `O` nach einer langen absoluten Frist den Zugriff zurück, ohne Mitwirkung Dritter.
- **Hängende Freigabe:** Reagiert `U` bei einer 2-von-2-Verlängerung nie, fällt der Satoshi nach der Recovery-Frist an `O`.

**Umgesetzt und verlegt (2. Dezember 2026):** Der `recovery`-Zweig wurde zuerst als vierter Lease-Pfad gebaut, dann wieder entfernt: Im Lease ist er praktisch unerreichbar, weil `expire` ab `valid_until` ohne Signatur für jeden gültig ist und `R` dahinter liegt. Er lebt jetzt im History-Book-Seiten-Output ([RFC-0300](../../RFC/RFC-0300.md) §8; [Lease-Template](../../RFC/Lease-Template-RFC-0405.md) §4.3), wo er als Totmannschalter wirkt: 18/18 im Interpreter, 620 Byte (inkl. Pin-Schutz).

### 4.5 Vorsignierter Recovery-Graph

`spec/recovery-rules.md` §4: Bei Sitzungsstart signiert jeder Teilnehmer vorab eine Recovery-Transaktion für jeden plausiblen Stillstandspunkt. Das knüpft direkt an die **„vorbereitete Rückgabe“** in RFC-0405 §5.4 an. RFC-0300 könnte das verallgemeinern: Für jede History-Seite wird die Recovery-Transaktion vorab signiert und beiseitegelegt.

---

## 5. Was nicht passt

- **cardtable ist kein Dateisystem.** Keine Chunks, keine Manifeste, keine 4-KiB-Blöcke. Es ist ein Interaktionsprotokoll (Zustände, Züge), BCAFS ein Speicherprotokoll (Daten, Besitz). Übernommen wird die **On-Chain-Logik**, nicht das Spielmodell.
- **Spielspezifisches** (Mental Poker, Entropie-Commit/Reveal, Pot-Verteilung) bleibt außen vor.
- **Quorum-Zustände** (mehrere Parteien handeln gemeinsam) braucht BCAFS höchstens für geteilten Besitz, nicht im Kern.

---

## 6. Script-Templates als konkrete Vorlage

`spec/script-templates.md` §2.1 `table-root` ist eine N-von-N-Multisig mit zwei Zweigen (`cooperative` sofort, `recovery` bei absoluter Höhe) – dieselbe Form wie der `extend`-Pfad des BCAFS-Lease. Die cardtable-Templates (`stake-lock`, `pot-lock`, `timeout-branch`, `recovery`) sind lesbare Muster dafür, wie man erlaubte Übergänge in Scripts gießt, ohne Timelock-Opcode. Nützlich als Referenz, wenn RFC-0300 eigene Script-Templates definiert.

---

## 7. Empfehlung

1. **RFC-0300 (History Book) schreiben**, mit cardtable als Blaupause für: Zustand = UTXO mit `prev`/`hash`-Kette (4.1), deterministischer Replay mit Testvektoren (4.2), die drei Zweige (3).
2. ~~RFC-0405 um einen `recovery`-Pfad ergänzen~~ – erprobt und wieder verworfen: Im Lease ist `recovery` unerreichbar (4.4). Der Recovery-Zweig sitzt stattdessen im Seiten-Output des History Books (RFC-0300 §8), mit Pin-Schutz und Totmannschalter.
3. **Die Replay-Methodik übernehmen:** `State = f(confirmed txs)`, rein, gegen Vektoren geprüft, „Vektor gewinnt“.

Kein Code von cardtable wird kopiert; übernommen werden Muster und Methodik. cardtable ist MIT, eine spätere Übernahme einzelner Script-Muster wäre mit Namensnennung möglich.

---

## 8. Wo die DeepSeek-Analyse ungenau war

- **RFC-0600 „Publisher Policy“** gibt es in BCAFS **nicht**; die Nummer war erfunden. Publisher-Policy-Themen liegen in RFC-0001 §4.6 (Trust Anchors), ohne eigene Nummer.
- DeepSeek nannte RFC-0200 (Ownership) und RFC-0300 (History Book) als bestehend; beide sind in BCAFS bisher **nur geplant** (referenziert, nicht geschrieben).
- Die „fünf Schichten“ und „In-Between als erstes Spiel“ stimmen; In-Between ist das in `spec/state-machine.md` §1 spezifizierte Spiel.

---

## 9. Quellen

1. prof-faustus / Zwilla, „cardtable – Dealerless Distributed Card-Game Protocol on BSV“, MIT, [github.com/Zwilla/cardtable](https://github.com/Zwilla/cardtable) (Commit `b86e434`). Insbesondere `spec/state-machine.md`, `spec/timeout-rules.md`, `spec/recovery-rules.md`, `spec/script-templates.md`, `docs/adr/000-source-of-truth.md`.
2. RFC-0405 (dieses Repo), §5 Lease-Template; RFC-0001 §4.2 History Book.
3. BSV Association, „[Sequence and Locktime](https://protocol.bsvblockchain.org/concepts/sequence-and-locktime)“ – nach Genesis nur noch absolute Zeit-Gates über `nLockTime`; `nSequence` ohne relative Bedeutung.
