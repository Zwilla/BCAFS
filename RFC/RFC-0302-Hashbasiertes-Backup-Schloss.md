# RFC-0302: Hashbasiertes Schloss für das letzte Backup (Lamport)

- **Status:** DRAFT v0.1, **nicht normativ**. Es gibt noch keine Implementierung. Vor jeder Implementierung sind die offenen Punkte in §9 zu klären ([ADR-0013](../docs/decisions/0013-erst-rfcs-dann-implementierung.md)).
- **Kategorie:** Standards Track (Erweiterung)
- **Datum:** 14. Dezember 2026
- **Voraussetzungen:** [RFC-0301](RFC-0301-Authority-Recovery-Register.md) (OP_PUSH_TX, Register-Übergänge)
- **Beschlüsse:** [ADR-0021](../docs/decisions/0021-zwei-ebenen-nur-ledger-als-root.md) (zwei Ebenen, ROOT nur aus Ledgern), [ADR-0022](../docs/decisions/0022-durchlaufadresse-seed-backup-platten-als-zeugen.md) (letztes Backup im Ledger-Seed)
- **Herkunft:** Auftrag von Michael Z. (Zwilla), 14. Dezember 2026: „mit Lamport-Option … zuvor den rfc“. Der Anlass war ein Beitrag von Craig Wright: Zusätzliche, auch hashbasierte Sicherheit lässt sich per Script umsetzen, ohne das Protokoll zu ändern. Umsetzung: Claude Code.

---

## Kurz erklärt

Das letzte Backup einer ROOT ist der Schlüssel einer Ledger-Seed-Adresse (ADR-0022). Ihr öffentlicher Schlüssel liegt seit der Aufladung offen auf der Kette. Ein künftiger Quantenrechner könnte daraus den privaten Schlüssel berechnen **[unsicher, Zeithorizont offen]**.

Dieses RFC beschreibt ein **zweites Schloss**, das nur auf Hashfunktionen beruht: eine Lamport-Einmalsignatur. Wer das Backup auslösen will, braucht zwei Dinge:

- die normale ECDSA-Signatur mit dem Seed-Schlüssel;
- die Lamport-Signatur über dieselbe Transaktion.

Wer nur ECDSA fälschen kann, scheitert am Lamport-Schloss. Eine Protokolländerung ist nicht nötig, alles läuft im Script.

---

## 1. Ziel und Abgrenzung

- **Ziel:** Das letzte Backup soll gegen einen Angreifer sicher bleiben, der ECDSA auf secp256k1 brechen kann, nicht aber SHA-256.
- **Nicht Ziel:**
  - ein allgemeines Post-Quanten-Verfahren für BCAFS;
  - Schutz für die ROOT-Ledger oder die untere Ebene (RFC-0301);
  - Schutz für bestehende fremde Coins.
- **Nur in Kombination.** Das Lamport-Schloss ersetzt keine Regel aus ADR-0022, also weder Quorum-Ausfall noch Wartefrist, Veto oder eID. Es kommt zu diesen Regeln hinzu.

## 2. Lamport-Einmalsignatur (SHA-256)

Nach L. Lamport, *Constructing Digital Signatures from a One Way Function*, SRI CSL-98, 1979.

- **Privater Schlüssel:** 256 Paare `x[i][0]`, `x[i][1]` mit je 32 Zufallsbytes, insgesamt 16 KiB.
- **Öffentlicher Schlüssel:** `y[i][b] = SHA256(x[i][b])`, also 512 × 32 B = 16 KiB.
- **Commitment:** `K = SHA256(y[0][0] ‖ y[0][1] ‖ … ‖ y[255][0] ‖ y[255][1])`, 32 B.
- **Signieren** einer Nachricht `m`:
  - `d = SHA256(m)`;
  - für jedes Bit `i` von `d` wird `x[i][d_i]` offengelegt;
  - dazu kommt der jeweils andere Hash `y[i][1−d_i]`;
  - Größe: 256 × 64 B = 16 KiB.
- **Prüfen:**
  - für jedes `i` wird `y[i][d_i] = SHA256(x[i][d_i])` berechnet;
  - die Paare werden nach Bit `d_i` geordnet und verkettet;
  - das Ergebnis muss `K` ergeben.
- **Sicherheit:** Sie beruht nur auf der Urbildresistenz von SHA-256. Gegen Grover bleiben etwa 2^128 Operationen **[Lehrbuchwert, nicht eigens geprüft]**.
- **Nur einmal verwenden.** Zwei Signaturen mit demselben Schlüssel über verschiedene Nachrichten legen für jedes abweichende Bit beide Urbilder offen. Damit werden Fälschungen möglich. Siehe §6.

## 3. Was signiert wird

- `m` ist der **Sighash-Preimage** des Backup-Eingangs in BIP-143-Form mit FORKID. Das Script erhält ihn per OP_PUSH_TX, wie in RFC-0301 §7.
- **Pflicht ist `SIGHASH_ALL | FORKID`.** Die Lamport-Signatur muss die ganze Transaktion festlegen. Sonst könnte ein Angreifer im Mempool Ausgänge verändern, ohne die Lamport-Signatur zu brechen.
- Das entspricht der Kritik des [Genesis-Prüfberichts](../docs/architecture/BCAFS-Genesis-Smart-Contracts-Pruefbericht.md) an `SINGLE|ANYONECANPAY` in RFC-0301 §7. Die dortige Korrektur steht noch aus.
- **Folge:** Die Gebühr lässt sich nicht nachträglich erhöhen. Neu signieren hieße, den Lamport-Schlüssel zweimal zu verwenden. Die Gebühr ist daher großzügig zu wählen, siehe §6.

## 4. Script (Entwurf, ungemessen)

Das Locking-Script des Backup-Ausgangs enthält:

```
<K>            32 B   Lamport-Commitment
<P_seed>       33 B   öffentlicher Schlüssel der Seed-Adresse (oder dessen HASH160)
<Regeln>              Wartefrist, Veto, eID-Bezug nach ADR-0022 (eigene RFC)
```

Prüfschritte beim Ausgeben, in dieser Reihenfolge:

1. Den OP_PUSH_TX-Preimage prüfen und `SIGHASH_ALL|FORKID` erzwingen.
2. Die ECDSA-Signatur mit `P_seed` per OP_CHECKSIG prüfen.
3. `d = SHA256(preimage)` berechnen und die 256 Bits mit OP_AND und OP_RSHIFT oder per OP_SPLIT abarbeiten.
4. Für jedes Bit `y[i][d_i] = SHA256(x[i][d_i])` berechnen. Je nach Bit wird `y[i][d_i] ‖ y[i][1−d_i]` oder `y[i][1−d_i] ‖ y[i][d_i]` angehängt.
5. Das Ganze mit SHA256 hashen und mit OP_EQUALVERIFY gegen `K` prüfen.
6. Die Regeln aus ADR-0022 prüfen.

**Größen [Schätzung, nicht gemessen]:**

| Teil | Größe |
|---|---|
| Locking, Lamport-Anteil (Schleife ausgerollt) | etwa 256 × 15–25 B ≈ 4–7 KB |
| Unlocking, Lamport-Anteil | 256 × 64 B = 16 KiB, plus Push-Präfixe |
| Größtes Stack-Element | 16 KiB (Verkettung vor dem Hash) |

Die Verkettung von 16 KiB in einem Element ist auf BSV nach der Genesis-Aktivierung zulässig **[Policy-Grenzen der Knoten prüfen]**.

**Variante B, Schlüssel inline:**
- Im Locking stehen die 512 Hashes, rund 17 KB.
- Im Unlocking stehen nur die 256 Urbilder, also 8 KiB.
- Ob A oder B gewählt wird, ist offener Punkt O-3.

## 5. Herkunft des Lamport-Schlüssels

Das Backup soll im Ledger-Seed liegen (ADR-0022). Mögliche Wege:

| Weg | Beschreibung | Folge |
|---|---|---|
| **S1** | Eine eigene Ledger-App leitet den Lamport-Schlüssel deterministisch aus dem Seed ab, etwa per HMAC-SHA256 über einen gehärteten BIP-32-Pfad, und signiert im Gerät. | Backup = 24 Wörter. Braucht eine eigene App, z. B. im HUSKY ROOT LAB. |
| **S2** | Der Lamport-Schlüssel entsteht aus eigenem Zufall. Er wird auf Papier oder Stahl gesichert, als zweite Wortliste. | Keine App nötig. Ein zweites Geheimnis ist zu verwahren. |
| **S3** | Wie S1, aber die Ableitung läuft am Rechner aus dem Seed. | **Ausgeschlossen.** Der Constructor greift nie auf den Ledger-Seed zu ([Gründungszeremonie §0](../Dokumente/Authority-Construction-Kit/01-ROOT-Authority/ROOT-Genesis-Constructor/01-Gruendungszeremonie.md)). |

Die Wahl ist offener Punkt O-1.

## 6. Einmal-Regel

- **Jeder Backup-Ausgang hat ein eigenes `K`.** Ist der Ausgang ausgegeben, ist das Schloss verbraucht.
- **Wird eine signierte Backup-Transaktion nicht bestätigt**, wird **genau dieselbe** Transaktion erneut gesendet. Eine neue Signatur über eine andere Transaktion ist verboten.
- **Die signierende Instanz führt einen Sperrvermerk „verwendet“.** Das gilt für die Ledger-App (S1) oder die Verwahrungsanweisung (S2). Eine zweite Signatur mit demselben Schlüssel muss sie verweigern.
- **Nach einem Backup-Fall** setzt die neue ROOT ein neues Backup mit neuem `K` ein.

## 7. Bedrohungen

| Nr. | Bedrohung | Wirkung | Gegenmaßnahme |
|---|---|---|---|
| L-1 | ECDSA wird gebrochen (Quantenrechner) | Angreifer hat `P_seed`-Signatur | Lamport-Schloss blockiert |
| L-2 | Angreifer sieht die Backup-Transaktion im Mempool und will sie umbiegen | Er kennt die Hälfte der Urbilder | `SIGHASH_ALL` bindet alles; dieselben Urbilder passen auf keine andere Transaktion |
| L-3 | Schlüssel wird zweimal verwendet | Fälschung möglich | Einmal-Regel (§6) |
| L-4 | Lamport-Geheimnis geht verloren | Backup unbenutzbar | Sicherung nach S1/S2; Wartefrist und Ersatzweg nach ADR-0019 |
| L-5 | SHA-256 wird gebrochen | Schloss wertlos | Außerhalb des Bedrohungsmodells; dann ist auch die Kette betroffen |

## 8. Prüfpaket (vor jeder Berührung der Kette)

Wie bei [ADR-0018](../docs/decisions/0018-p256-eigene-fassung-mit-pruefpaket.md) nur mit Wegwerfschlüsseln, im Interpreter von @bsv/sdk, ohne Mainnet und ohne Broadcast:

- **Positivtest:** gültige ECDSA- und Lamport-Signatur.
- **Negativtests:**
  - ein Bit falsch;
  - ein vertauschtes Paar;
  - ein falsches `K`;
  - fehlende ECDSA-Signatur;
  - anderer Sighash-Typ;
  - veränderter Ausgang;
  - zweite Signatur mit demselben Schlüssel über eine andere Transaktion, die nachweislich fälschbar macht.
- **Messung:** Größe von Locking und Unlocking sowie Laufzeit.
- **Mutationstest** des Scripts.

## 9. Offene Punkte

| Nr. | Frage |
|---|---|
| O-1 | Herkunft des Schlüssels: S1 (eigene Ledger-App) oder S2 (zweite Wortliste)? |
| O-2 | Lamport oder Winternitz? Winternitz hat kleinere Signaturen, etwa 2 KB bei w = 16, aber längere Hash-Ketten im Script (R. Merkle, *A Certified Digital Signature*, 1989). |
| O-3 | Variante A (Commitment `K`) oder B (Schlüssel inline)? |
| O-4 | Wie verbinden sich die Regeln aus ADR-0022 (Wartefrist, Veto, eID) mit diesem Schloss? Das gehört in die RFC für das ROOT-Register. |
| O-5 | Policy-Grenzen der Knoten für Stack-Elemente und Script-Größe, Stand Teranode und SV Node. |

## 10. Quellen

- L. Lamport, *Constructing Digital Signatures from a One Way Function*, SRI International, CSL-98, Oktober 1979.
- R. Merkle, *A Certified Digital Signature*, CRYPTO '89.
- L. K. Grover, *A fast quantum mechanical algorithm for database search*, STOC 1996.
- BIP-143 (Sighash-Preimage, in BSV mit FORKID); [RFC-0301](RFC-0301-Authority-Recovery-Register.md) §7 (OP_PUSH_TX).
- Beitrag von Craig Wright, von Michael Z. am 14.12.2026 in deutscher Übersetzung weitergegeben. Er war nur der Anlass, Aussagen daraus sind hier nicht übernommen.
