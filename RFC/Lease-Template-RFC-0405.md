# BCAFS-Lease-Template (zu RFC-0405)

**Stand: 2. Dezember 2026** · Gehört zu [RFC-0405](RFC-0405.md) §5, offener Punkt 12 · Status: Entwurf, im Interpreter geprüft, noch nicht auf dem Testnet

---

## 1. Zweck

Dieses Dokument legt das Script eines BCAFS-Lease-Outputs fest: die konkrete Umsetzung des `expire`-Pfades aus RFC-0405 §5.2, mit Bytes und Interpreter-Tests. `release` und `extend` nutzen gewöhnliche Signaturen und sind unten nur skizziert.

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

## 4. `release` und `extend` (Skizze)

- **`release`** (Nutzer `U` gibt vorzeitig zurück): Zweig mit `<U> OP_CHECKSIG`, Lease-Output **allein** ausgegeben mit `nSequence = 0xFFFFFFFF` (RFC-0405 §5.1). **Entscheidung (2. Dezember 2026): `release` trägt denselben `OUT_O`-Zwang wie `expire`**, damit beide Pfade denselben Ausgang an `O` haben; der Nutzer wählt den Output nicht frei. Da `U` signiert, genügt eine gewöhnliche Signatur plus die `OUT_O`-Prüfung (OP_PUSH_TX nur für die Output-Bindung, nicht für die Authentifizierung).
- **`extend`** (Nutzer und Eigentümer verlängern): 2-von-2 `OP_CHECKMULTISIG` über `<U> <O>`.

Beide sind unkritisch, weil sie eine Signatur verlangen. Testvektoren folgen.

---

## 5. Offene Punkte

1. **Testnet:** eine echte `expire`-Transaktion auf dem Testnet senden (G-29), Mindestwert und Gebühr messen.
2. **`release`/`extend`:** Bytes und Tests ergänzen.
3. **Makros:** `signCtxLowS` stammt von Brendan Lee; freie Nutzung öffentlich zugestanden ([Beleg](https://x.com/Brendan_Lee__/status/2128089817166860428)), aufgenommen mit Namensnennung (siehe [`lee-makros.sx`](../Testumgebungen/pushtx-interpreter/lee-makros.sx)). Bei einer BRC-Einreichung erneut sauber referenzieren.
4. **Größe:** 558 Byte sind kleiner als das BRC-215-Gate mit `PART_A` (942 Byte plus Bindung). Prüfen, ob eine eigene BCAFS-BRC neben BRC-215 sinnvoll ist.

---

## 6. Quellen

1. RexStarBSV, „BRC-215: Block-Height Deadline Covenant Templates (OP_PUSH_TX)“, BRCs-Repository ([scripts/0215.md](https://github.com/bsv-blockchain/BRCs/blob/master/scripts/0215.md)).
2. Brendan Lee, SX-Makro `signCtxLowS` ([`lee-makros.sx`](../Testumgebungen/pushtx-interpreter/lee-makros.sx); freie Nutzung öffentlich zugestanden, [Beleg](https://x.com/Brendan_Lee__/status/2128089817166860428)); BCAFS-Fix mit `OP_BIN2NUM` ([`lee-makros-bcafs-fix.sx`](../Testumgebungen/pushtx-interpreter/lee-makros-bcafs-fix.sx)).
3. RFC-0405 §5 (dieses Repo).
4. BSV Association, „[Signature hashing](https://protocol.bsvblockchain.org/specification/signature-hashing)“ – Felder und Reihenfolge des Preimage.
