# ADR-0030: Durchlaufadresse als Script-Output auf BSV

- **Status:** Entwurf (Vorschlag von Claude, Freigabe durch Michael steht aus)
- **Datum:** 18. Dezember 2026 (Berlin)
- **Entschieden von:** — (Entwurf)
- **Verhältnis zu anderen Beschlüssen:**
  - konkretisiert [ADR-0022](0022-durchlaufadresse-seed-backup-platten-als-zeugen.md), Punkt 1 (ephemere Durchlaufadresse); ADR-0022 bleibt im Wortlaut unverändert;
  - setzt das Quorum 2 von 3 aus [ADR-0023](0023-root-zwei-von-drei-gestufte-gruendung.md) und [ADR-0025](0025-voreinstellung-alles-zwei-von-drei.md) im Script um;
  - trägt den Record aus [ADR-0028](0028-bcafs-enroll-v1-record-platte-aufnehmen.md) (`BCAFS-ENROLL-v1`);
  - nutzt für den Fristzweig das Muster aus RFC-0300 §8 (Recovery-Zweig der History-Seite) und die Zeitregeln aus RFC-0300 §9.
- **Herkunft:** Eine nicht committete Fassung von ADR-0022 beschrieb die Durchlaufadresse als „P2WSH Smart Contract Wallet auf BSV“. Michael ließ sie am 18. Dezember 2026 auslagern und vertiefen: „auslagern und vertiefen glecih“. Die damalige Fassung liegt als Diff in der Sitzung vor, nicht im Repository.

## Kontext

ADR-0022 legt fest: Die Durchlaufadresse empfängt die Gründungsmittel, finanziert die Genesis und wird vernichtet. Sie ist kein Backup und hat keine Befugnis. Wie ihr Locking-Script aussieht, war offen.

Die ausgelagerte Fassung enthielt Aussagen, die für BSV nicht stimmen:

| Aussage | Richtig ist |
|---|---|
| „P2WSH-UTXO auf BSV“ | P2WSH ist SegWit. BSV hat kein SegWit. Das Locking-Script steht direkt im Output. |
| „BIP62 erlaubt unbegrenzte `OP_CHECKSIG`“ | BIP62 behandelt die Formbarkeit von Transaktionen, nicht die Zahl der Signaturprüfungen. |
| „Bitcoin Core limitiert `OP_CHECKSIG` auf 1 pro UTXO (EIP-1964 Blacklist)“ | Falsch. 2 von 3 ist auch bei BTC üblich. „EIP“ ist ein Ethereum-Begriff. |
| „kein Script-Größenlimit“ | Der Konsens kennt seit Genesis kein festes Limit. Miner setzen Grenzen per Policy **[Höhe prüfen]**. |
| Script mit `<hash> OP_CHECKSIGVERIFY <pubkey>` dreifach und `3 2 CHECKMULTISIG` | Pubkey vor der Prüfung; dreifaches `CHECKSIGVERIFY` wäre 3 von 3; `CHECKMULTISIG` falsch geschrieben; ein Hash auf dem Stack bindet nichts. |
| zweiter Zweig: Schlüssel der Durchlaufadresse allein, „falls der Enrollment fehlschlägt“ | Das Script kennt kein „fehlschlagen“. Der Zweig wäre jederzeit offen und gäbe der Durchlaufadresse volle Befugnis, gegen ADR-0022. |

## Entscheidung (Entwurf)

Die Durchlaufadresse ist ein Output mit eigenem Locking-Script. Zwei Varianten, beide im Interpreter geprüft.

### Variante A: nur das Quorum (empfohlen)

```
Locking:    OP_2 <ROOT_A> <ROOT_B> <ROOT_C> OP_3 OP_CHECKMULTISIG       (105 Byte)
Unlocking:  OP_0 <sig_x> <sig_y>                                        (Reihenfolge wie die Schlüssel)
```

- Nur 2 von 3 ROOT-Ledgern können ausgeben. Es gibt **keinen Schlüssel der Durchlaufadresse**. Damit erfüllt sich „keine Befugnis“ von selbst, und „vernichten“ entfällt: Es gibt nichts zu vernichten.
- Der Gründungsrechner baut das Script nur aus den drei **öffentlichen** ROOT-Schlüsseln. Das passt zum ROOT Genesis Constructor (keine privaten ROOT-Schlüssel).
- **Grenze:** Gehen zwei Ledger zwischen Aufladung und Genesis verloren, sind die Gründungsmittel nicht mehr ausgebbar. Der Betrag ist klein. Ob das hingenommen wird, entscheidet Michael.

### Variante B: Quorum plus Fristzweig

```
OP_IF
  OP_2 <ROOT_A> <ROOT_B> <ROOT_C> OP_3 OP_CHECKMULTISIG                 Unlocking: OP_0 <sig_x> <sig_y> OP_1
OP_ELSE
  <D> OP_CHECKSIGVERIFY  + OP_PUSH_TX + nLockTime >= R (Blockhöhe)      Unlocking: <preimage> 0x41 <sig_D> OP_0
OP_ENDIF                                                                (656 Byte)
```

- Der Schlüssel `D` der Durchlaufadresse darf erst ab der Blockhöhe `R` allein ausgeben. `OP_CHECKLOCKTIMEVERIFY` ist seit Genesis ein No-op; die Frist wird deshalb über das authentifizierte Preimage geprüft (`nLockTime ≥ R`, `nLockTime < 500 000 000`, `nSequence = 0xFFFFFFFE`, genau ein Eingang). Der Baustein ist derselbe wie im Recovery-Zweig der History-Seite.
- Vor `R` hat `D` keine Befugnis. Nach `R` hat er volle Befugnis über den Betrag. Das Quorum kann eine vorbereitete Ausgabe von `D` bis zum Mining jederzeit überholen.
- `D` muss dann bis `R` sicher aufbewahrt werden. Er ist damit nicht mehr „ephemer“ im Sinne von ADR-0022.

### Variante C (nicht geprüft)

Wie B, aber `D` darf nach `R` nur an die Herkunftsadresse im Ledger-Seed zurückzahlen (`hashOutputs` im Preimage fest). Hürde: Der Betrag steht beim Bau des Scripts noch nicht fest, und `hashOutputs` enthält ihn.

### Bindung des Enrollment-Records

- Der Record (oder sein Hash) steht in einem `OP_FALSE OP_RETURN`-Output der ausgebenden Transaktion.
- Die ROOT-Signaturen müssen den Sighash-Typ **`0x41` (`SIGHASH_ALL|FORKID`)** tragen. Dann decken sie alle Outputs ab, und der Record ist gebunden.
- **Grenze, im Test nachgestellt:** `OP_CHECKMULTISIG` akzeptiert jeden Sighash-Typ. Mit `SIGHASH_NONE|ANYONECANPAY` lässt sich der Record nach dem Signieren tauschen, und die Ausgabe bleibt gültig. Daraus folgen zwei Regeln:
  1. Die Signier-App der ROOT-Ledger signiert hier nur mit `0x41`.
  2. Ein Prüfer liest das letzte Byte jeder Signatur im Unlocking-Script und verwirft den Enrollment-Beweis, wenn es nicht `0x41` ist.

  Im Script erzwingen ließe sich der Typ nur mit OP_PUSH_TX (wie Variante B), für 2 Signaturen deutlich größer.

## Prüfung im Interpreter

[`Testumgebungen/durchlauf-script/build_durchlauf.mjs`](../../Testumgebungen/durchlauf-script/build_durchlauf.mjs), `Spend` aus `@bsv/sdk` 4.2.1, 18. Dezember 2026: **21/21**.

- A: jedes Paar aus A, B, C gültig; falsche Reihenfolge, Fremder, derselbe Ledger doppelt, `D` mit einem Ledger ungültig; Record getauscht oder entfernt nach dem Signieren ungültig; mit `SIGHASH_NONE` getauscht gültig (Grenze).
- B: Quorum-Zweig gültig; `D` nach `R` gültig; `D` vor `R`, mit finalem `nSequence`, mit Zeitstempel als `nLockTime`, mit zweitem Eingang ungültig; Fremder und ROOT-Ledger im Fristzweig ungültig.
- Der Interpreter erzwingt NULLDUMMY: Das führende Element für `OP_CHECKMULTISIG` muss `OP_0` sein.

## Offen

- **Variante A, B oder C.** Empfehlung: A.
- **Ledger-Hardware [unsicher]:** ob die Signier-App der ROOT-Ledger einen Eingang mit eigenem Locking-Script signiert und dabei den Record anzeigt (vgl. ADR-0028: „Sign BCAFS Record“ ist beim Husky-Root noch nicht umgesetzt).
- **Wallet der Herkunftsadresse [unsicher]:** ob sie an ein beliebiges Locking-Script zahlen kann statt an eine Adresse.
- **Miner-Policy [unsicher]:** ob Miner einen Output mit `OP_CHECKMULTISIG` ohne P2SH annehmen (nach Genesis gilt er als Standard, nachzulesen).

## Quelle

Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 18. Dezember 2026; Varianten, Script und Tests von Claude Code in derselben Sitzung.
