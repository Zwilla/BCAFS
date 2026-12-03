# BCAFS-Lease-Template (zu RFC-0405)

**Stand: 2. Dezember 2026** · Gehört zu [RFC-0405](RFC-0405.md) §5, offener Punkt 12 · Status: Entwurf, im Interpreter geprüft, noch nicht auf dem Testnet

---

## 1. Zweck

Dieses Dokument legt das Script eines BCAFS-Lease-Outputs fest: die konkrete Umsetzung der drei Pfade `release`, `extend` und `expire` aus RFC-0405 §5.2, mit Bytes und Interpreter-Tests (18/18, §4.4). Außerdem beschreibt es den Recovery-Baustein, der im History Book eingesetzt wird (§4.3, §4.5).

Der `expire`-Pfad ist der sicherheitskritische, weil er **ohne Signatur** auskommt: Nach `valid_until` darf ihn jeder auslösen. Er muss deshalb selbst erzwingen, dass die Transaktion genau an den Eigentümer `O` zurückgeht und nicht als „Pin“ missbraucht wird.

> **Verhältnis zu BRC-215:** Die *Prüfungen* (`nSequence`, ein Eingang, `nLockTime`-Grenzen) sind die von BRC-215. Die *Authentifizierung* des Preimage nutzt hier `signCtxLowS` (Lee) statt des BRC-215-`PART_A`. Das Script ist deshalb **keine** der BRC-215-Vorlagen, und die BRC-215-Testvektoren gelten nicht byteweise für dieses Template. Die Prüfungen sind dieselben, die Bytes nicht.

---

## 2. Aufbau des `expire`-Pfades

Unlocking-Script: `<preimage> <0x41>`

Locking-Script (`expire`-Zweig), der Reihe nach:

| Schritt | Script | Prüft |
|---|---|---|
| Authentifizierung | `OP_SWAP OP_DUP OP_ROT` + `signCtxLowS` (BCAFS-Fix) + `OP_CHECKSIG OP_VERIFY` | Das übergebene Preimage ist das echte Sighash-Preimage dieser Ausgabe (OP_PUSH_TX). |
| Sighash-Typ | letzte 4 Byte `== 41000000` | `SIGHASH_ALL \| FORKID` (BRC-215) |
| `nSequence` | Byte `[-44:-40] == feffffff` | genau `0xFFFFFFFE` (BRC-215) |
| Ein Eingang | `hashPrevouts [4:36] == HASH256(outpoint [68:104])` | genau ein Eingang (BRC-215, verhindert Pin) |
| Output-Bindung | `hashOutputs [-40:-8] == OUT_O` | genau ein Output: `v_out` an `O` (RFC-0405 §5.2) |
| Frist unten | `nLockTime [-8:-4] >= D` | `valid_until ≤ nLockTime` |
| Frist oben | `nLockTime < 500000000` | Blockhöhe, kein Zeitstempel (BRC-215) |

`D = valid_until` und `OUT_O` sind Konstanten im Script. Alle Felder werden aus **derselben**, durch `OP_CHECKSIG` authentifizierten Kopie des Preimage gelesen.

### 2.1 Feld-Extraktion

Die Felder liegen an festen Abständen vom **Ende** des Preimage (die Script-Länge davor ist variabel):

```text
… | amount(8) | nSequence(4) | hashOutputs(32) | nLockTime(4) | sighashType(4)
```

`nVersion(4) | hashPrevouts(32) | hashSequence(32) | outpoint(36)` liegen am **Anfang**, also an festen Abständen von vorn. Die letzten Felder werden mit `OP_SIZE … OP_SUB OP_SPLIT` von hinten abgeschnitten, die vorderen mit `OP_SPLIT` von vorn.

---

## 3. Im Interpreter geprüft

Werkzeug: [`Testumgebungen/lease-template/build_lease.mjs`](../Testumgebungen/lease-template/build_lease.mjs) (baut das Script, erzeugt echte Transaktionen, lässt `Spend` aus `@bsv/sdk` 4.2.1 entscheiden).

Ergebnis (2. Dezember 2026), Lock-Script **558 Byte**:

| Fall | `Spend` | Erwartet |
|---|---|---|
| gültige `expire` (`D=950000`, `nLockTime=950010`, `seq=FFFFFFFE`, Output = `OUT_O`) | gültig | ✅ |
| `nLockTime` zu früh (`949999 < D`) | ungültig | ✅ |
| `nLockTime` als Zeitstempel (`≥ 5·10⁸`) | ungültig | ✅ |
| Finality-Bypass (`seq=FFFFFFFF`) | ungültig | ✅ |
| anderer nicht finaler `seq` (`FFFFFFFD`) | ungültig | ✅ |
| falscher Output (nicht `OUT_O`) | ungültig | ✅ |
| zwei Outputs | ungültig | ✅ |
| Pin über zweiten Eingang | ungültig | ✅ |

8 von 8 wie erwartet. Die vier BRC-215-Angriffe (Zeitstempel, Finality-Bypass, zweiter nicht finaler `seq`, zweiter Eingang) scheitern, ebenso die BCAFS-Ergänzung (falscher oder zweiter Output).

---

## 4. `release` und `extend`

Alle drei Pfade liegen in **einem** Locking-Script, über zwei verschachtelte `OP_IF` ausgewählt:

```text
OP_IF            // release
   <release>
OP_ELSE OP_IF    // extend
   <extend>
OP_ELSE          // expire
   <expire, Abschnitt 2>
OP_ENDIF OP_ENDIF
```

Die Auswahl steht am Ende des Unlocking-Scripts: `… OP_1` wählt `release`, `… OP_1 OP_0` wählt `extend`, `… OP_0 OP_0` wählt `expire`.

*(Vom 2. Dezember 2026 gab es kurzzeitig einen vierten Pfad `recovery`. Er ist wieder entfernt, siehe §4.3.)*

### 4.1 `release` (Nutzer `U` gibt vorzeitig zurück)

**Entscheidung (2. Dezember 2026):** `release` trägt denselben `OUT_O`-Zwang wie `expire`, damit beide Pfade denselben Ausgang an `O` haben; `U` wählt den Output nicht frei.

Unlocking: `<preimage> <0x41> <sig_U> OP_1`

| Schritt | Script | Prüft |
|---|---|---|
| `U` autorisiert | `<U> OP_CHECKSIGVERIFY` | nur `U` darf vorzeitig zurückgeben |
| Authentifizierung | `OP_SWAP OP_DUP OP_ROT signCtxLowS OP_CHECKSIG OP_VERIFY` | Preimage echt |
| Sighash-Typ | letzte 4 Byte `== 41000000` | `SIGHASH_ALL\|FORKID` |
| Output-Bindung | `hashOutputs [-40:-8] == OUT_O` | genau ein Output an `O` |

Die Output-Bindung ist nötig, obwohl `U` signiert: ohne sie könnte `U` den Satoshi woanders hinlenken. Der Lease-Output wird allein ausgegeben (`nSequence = 0xFFFFFFFF`, final; RFC-0405 §5.1).

### 4.2 `extend` (Nutzer und Eigentümer verlängern)

Unlocking: `OP_0 <sig_U> <sig_O> OP_1 OP_0`

Script: `OP_2 <U> <O> OP_2 OP_CHECKMULTISIG`

Reine 2-von-2-Signatur. Beide signieren die neue, verlängerte Lease-Transaktion mit `SIGHASH_ALL`; dadurch binden ihre Signaturen den neuen Output. Kein OP_PUSH_TX nötig, weil beide zustimmen müssen.

### 4.3 Recovery-Baustein (nicht mehr im Lease, eingesetzt in RFC-0300)

**Entscheidung (2. Dezember 2026):** Der `recovery`-Zweig ist **aus dem Lease entfernt**. Er wird als Baustein für die Seiten-Outputs des History Books ([RFC-0300](RFC-0300.md) §8) weitergeführt und dort geprüft. Gründe stehen in der Korrektur unten.

Übernommen aus cardtable (`spec/recovery-rules.md`, [Vergleich cardtable](../docs/vergleich/cardtable-und-BCAFS.md)): ein Zustandszweig für den Fall, dass der normale Ablauf blockiert. Nach einer **langen absoluten Frist** `R` darf eine vorab benannte **Recovery-Instanz** `RA` (Erbe, Notar, SESAM-Multisig) den Output ausgeben.

Unlocking (im Seiten-Output): `<preimage> <0x41> <sig_RA> OP_0`

| Schritt | Script | Prüft |
|---|---|---|
| `RA` autorisiert | `<RA> OP_CHECKSIGVERIFY` | nur die benannte Recovery-Instanz |
| Authentifizierung | `OP_SWAP OP_DUP OP_ROT signCtxLowS OP_CHECKSIG OP_VERIFY` | Preimage echt |
| Sighash-Typ | letzte 4 Byte `== 41000000` | `SIGHASH_ALL\|FORKID` |
| nicht final | `nSequence [-44:-40] == feffffff` | ohne das ignoriert der Konsens die `nLockTime`-Frist |
| Recovery-Frist | `nLockTime [-8:-4] >= R` | erst ab der langen absoluten Frist |
| ein Eingang | `hashPrevouts [4:36] == HASH256(outpoint [68:104])` | verhindert den Pin: sonst könnte `RA` vor `R` eine Recovery mit eigenem Zusatzeingang einstellen, die der Eigentümer nicht ersetzen kann (Prüfbefund M-01) |
| Blockhöhe | `nLockTime [-8:-4] < 500000000` | kein Zeitstempel; sonst wäre ein vergangener Zeitstempel (z. B. `500000001`) größer als `R` und sofort final („type confusion“, BRC-215) |

> **Korrektur (2. Dezember 2026): Die Obergrenze fehlte zunächst.** Die erste Fassung des Bausteins prüfte nur `nLockTime >= R`. Ein Test mit Zeitstempel im History-Book-Seiten-Output hat das aufgedeckt: Mit `nLockTime = 500000001` hätte `RA` die Frist `R` sofort umgehen können. Die Prüfung `< 500000000` ist jetzt Teil des Bausteins (`Testumgebungen/lib/script-lib.mjs`, `recoveryBranch`). Das frühere Vier-Pfad-Lease hatte denselben Fehler; es wurde nie eingesetzt und ist entfernt. `expire` war nicht betroffen.

**Unterschied zu `expire`:** `expire` bindet den Output fest an `O` (`OUT_O`). `recovery` bindet **nicht**, `RA` wählt das Ziel frei. Die `nSequence`-Bindung ist nötig, damit der Konsens die `nLockTime`-Frist überhaupt erzwingt.

> **Korrektur (2. Dezember 2026): Im Lease ist `recovery` praktisch unerreichbar.** Eine frühere Fassung begründete den Zweig mit dem Fall „`O` hat die Schlüssel zur `OUT_O`-Adresse verloren“. Das trägt nicht: `expire` braucht keine Signatur und ist ab `valid_until` für jeden gültig, und `R` liegt immer hinter `valid_until` (§4.5.1). Zwischen beiden Fristen kann also jeder `expire` auslösen; der Satoshi landet an `OUT_O`, bevor `recovery` gültig wird. `recovery` greift nur, wenn in dieser Zeit niemand `expire` sendet.
>
> Der Totmannschalter gehört deshalb in das History Book ([RFC-0300](RFC-0300.md) §8, §12): Dort gibt es neben dem Eigentümer keinen Zweig ohne Signatur, und dort liegt der Besitz. Im Lease ist der Satoshi nur eine Buchungsmarke; das Nutzungsrecht endet ohnehin bei `valid_until`. Deshalb wurde der Zweig aus dem Lease entfernt; das Script schrumpft von 1673 auf 1159 Byte.

### 4.4 Im Interpreter geprüft

Werkzeug: [`build_lease.mjs`](../Testumgebungen/lease-template/build_lease.mjs). Drei-Pfad-Script **1159 Byte**, 18/18 Testfälle (16 Script-Fälle plus 2 Builder-Prüfungen; 3. Dezember 2026):

| Pfad | Fall | Ergebnis |
|---|---|---|
| expire | die 8 Fälle aus Abschnitt 3 | ✅ |
| release | gültig (`U` signiert, Output = `OUT_O`) | ✅ gültig |
| release | falscher Output, zweiter Output, falscher Signierer (`O` statt `U`) | ✅ je ungültig |
| extend | gültig (`U` + `O`) | ✅ gültig |
| extend | nur `U` + `U`, nur `O` + `O` | ✅ je ungültig |
| extend | allein mit `nSequence = 0xFFFFFFFF` (ersetzt eine gehaltene `expire`, RFC-0405 §5.1) | ✅ gültig |

Der Recovery-Baustein ist im History-Book-Seiten-Output geprüft ([`build_page.mjs`](../Testumgebungen/history-page/build_page.mjs), 18/18 inkl. 4 Builder-Prüfungen, 620 Byte): kooperativ durch den Eigentümer, auch allein mit `0xFFFFFFFF`; Recovery durch `RA` nach `R`; abgelehnt vor `R`, durch Fremde, mit finalem `nSequence`, mit zusätzlichem Eingang, mit zukünftigem und mit vergangenem Zeitstempel; Totmannschalter (eine neuere Seite mit späterem `R` blockiert die alte Frist).

### 4.5 Recovery-Frist `R` und Recovery-Instanz `RA`

Diese Regeln gelten für jeden Output, der den Recovery-Baustein trägt, heute die Seiten-Outputs des History Books (RFC-0300 §8, §12).

#### 4.5.1 `R` ist ein freier Parameter

Die Recovery-Frist `R` wird beim Anlegen des Outputs gewählt und als Konstante in den Script-Bytecode geschrieben. Danach ist sie für diesen Output **unveränderlich**. Im History Book setzt jede neue Seite ein neues `R` (Totmannschalter, RFC-0300 §8).

Regeln beim Anlegen (die Software lehnt sonst ab; in den Referenz-Buildern umgesetzt: `assertBlockHeight` in `Testumgebungen/lib/script-lib.mjs` für Regeln 1 und 2, `buildPage(…, { validUntil })` für Regel 3, jeweils mit Tests):

1. `R` ist eine **absolute Blockhöhe**, kein Zeitstempel und keine Dauer: `R = aktuelle Höhe + gewählte Dauer in Blöcken`. Relative Fristen über `nSequence` gibt es auf BSV seit Genesis nicht mehr ([Sequence and Locktime](https://protocol.bsvblockchain.org/concepts/sequence-and-locktime)).
2. `R < 500 000 000` (Blockhöhen-Semantik von `nLockTime`, wie `valid_until`).
3. Wo es zusätzlich eine Nutzungsfrist gibt, gilt `R > valid_until` (cardtable `t_decision < t_recovery`, `spec/timeout-rules.md` §3).
4. Die Frist wird **nicht** mit `OP_CHECKLOCKTIMEVERIFY` geprüft (seit Genesis ein No-op), sondern über das authentifizierte Preimage: `R <= nLockTime < 500000000` bei nicht finalem `nSequence` (§4.3).

Umrechnung: rund 144 Blöcke pro Tag, also etwa 52 560 Blöcke pro Jahr. Das ist eine Schätzung; die tatsächliche Zeit bis `R` schwankt mit der Blockzeit.

#### 4.5.2 Vorgaben für die Oberfläche (HUSKY)

| Voreinstellung | Dauer | Blöcke (≈) | Gedacht für |
|---|---|---|---|
| Persönlich | 1 Jahr | 52 560 | eigene Backups, private Dateien |
| Firma | 5 Jahre | 262 800 | Archive mit Aufbewahrungsfristen |
| Vererbung | 10 Jahre | 525 600 | Nachlass, langfristige Übergabe |
| Eigene Eingabe | frei | frei | Sonderfälle |

**Warnungen:**

- **`R` unter 6 Monaten (≈ 26 280 Blöcke) nach Anlegen:** Die Oberfläche warnt deutlich. Eine kurze Frist gibt der Recovery-Instanz früh Zugriff und macht `RA` faktisch zu einem zweiten Eigentümer.
- **`R` nur knapp über einer Nutzungsfrist:** Hinweis, dass Recovery dann fast gleichzeitig mit dem normalen Ende möglich wird.
- Die Oberfläche zeigt neben der Höhe immer das **geschätzte Datum** und kennzeichnet es als Schätzung.

#### 4.5.3 Wahl der Recovery-Instanz `RA`

`RA` darf nach `R` das Ziel des Satoshis **frei wählen** (§4.3). Wer `RA` hält, hat nach Ablauf von `R` volle Kontrolle. Die Wahl von `RA` ist deshalb eine Vertrauensentscheidung.

| Variante | Vorteil | Risiko |
|---|---|---|
| **SESAM-Multisig 2-von-3** (Eigentümer, Erbe, Notar) – **Empfehlung** | kein einzelner Ausfallpunkt; geht auch, wenn der Eigentümer seine Schlüssel verloren hat (Erbe + Notar) | drei Parteien müssen ihre Schlüssel verwahren |
| eigener Backup-Schlüssel (kalt gelagert, z. B. Papier oder Hardware) | einfach, keine Dritten | Verlust oder Diebstahl dieses einen Schlüssels |
| einzelne dritte Person (Erbe oder Notar allein) | einfach für Vererbung | diese Person kann nach `R` allein verfügen |

Grundsätze:

1. `RA` sollte **nicht derselbe Schlüssel** sein wie der des Eigentümers. Sonst hilft `recovery` gerade im Hauptfall (Schlüsselverlust) nicht.
2. Bei einer Multisig-`RA` sollte der Eigentümer **mitzeichnen können, aber nicht müssen** (2-von-3).
3. `RA` wird wie `R` beim Anlegen festgelegt und ist danach unveränderlich.

> **Stand der Implementierung:** Der geprüfte Baustein (History-Book-Seite, 18/18) unterstützt `RA` derzeit als **einzelnen Schlüssel** (`<RA> OP_CHECKSIGVERIFY`). Eine Multisig-`RA` (2-von-3) braucht einen geänderten `recovery`-Zweig mit `OP_CHECKMULTISIG` und eigene Testfälle. Bis dahin ist die Multisig-Empfehlung eine Zielvorgabe, kein geprüfter Stand.

---

## 5. Offene Punkte

1. **Testnet:** eine echte Transaktion je Pfad auf dem Testnet senden (G-29), Mindestwert und Gebühr messen.
2. **`extend`-Ziel:** festlegen, ob `extend` den neuen Lease-Output zusätzlich byteweise binden soll (derzeit genügt die 2-von-2-Zustimmung).
3. **Makros:** `signCtxLowS` stammt von Brendan Lee; Nutzung informell erlaubt, keine förmliche Lizenz ([Beleg](https://x.com/Brendan_Lee__/status/2128089817166860428)), aufgenommen mit Namensnennung (siehe [`lee-makros.sx`](../Testumgebungen/pushtx-interpreter/lee-makros.sx)). Bei einer BRC-Einreichung erneut sauber referenzieren.
4. **Größe:** Der `expire`-Pfad allein ist 558 Byte, das Drei-Pfad-Script 1159 Byte. Prüfen, ob eine eigene BCAFS-BRC neben BRC-215 sinnvoll ist.
5a. ~~`recovery` im Lease behalten oder entfernen?~~ Entschieden am 2. Dezember 2026: entfernt (§4.3).
5. **Multisig-`RA`:** `recovery`-Zweig von `<RA> OP_CHECKSIGVERIFY` auf eine 2-von-3-Multisig umstellen (§4.5.3), mit Testfällen (gültig mit 2 von 3, ungültig mit 1 von 3, ungültig vor `R`). Anbindung an das SESAM-Audit-Log folgt mit RFC-0300.
6. **Herkunft:** Der `recovery`-Zweig stammt aus cardtable (`spec/recovery-rules.md`, MIT, prof-faustus/Zwilla); Muster übernommen, kein Code kopiert. Roadmap dieser Erweiterung mit DeepSeek erarbeitet.

---

## 6. Quellen

1. RexStarBSV, „BRC-215: Block-Height Deadline Covenant Templates (OP_PUSH_TX)“, BRCs-Repository ([scripts/0215.md](https://github.com/bsv-blockchain/BRCs/blob/master/scripts/0215.md)).
2. Brendan Lee, SX-Makro `signCtxLowS` ([`lee-makros.sx`](../Testumgebungen/pushtx-interpreter/lee-makros.sx); Nutzung informell erlaubt, keine förmliche Lizenz, [Beleg](https://x.com/Brendan_Lee__/status/2128089817166860428)); BCAFS-Fix mit `OP_BIN2NUM` ([`lee-makros-bcafs-fix.sx`](../Testumgebungen/pushtx-interpreter/lee-makros-bcafs-fix.sx)).
3. RFC-0405 §5 (dieses Repo).
4. BSV Association, „[Signature hashing](https://protocol.bsvblockchain.org/specification/signature-hashing)“ – Felder und Reihenfolge des Preimage.
