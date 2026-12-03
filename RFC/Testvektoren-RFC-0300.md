# Testvektoren RFC-0300 (History Book, Replay §10.1)

- **Stand:** 3. Dezember 2026, Arbeitspaket P1
- **Datei:** [Testvektoren-RFC-0300.json](Testvektoren-RFC-0300.json) (ein Fall pro Zeile)
- **Auftrag und Richtung:** Michael Z. (Zwilla); Aufteilung P1/P2/P3: Grok. Umsetzung: Claude Code.
- **Bezug:** [RFC-0300](RFC-0300.md) §6, §7, §10, §11.5, §15

---

## 1. Zwei Implementierungen

| Implementierung | Datei | Signaturprüfung | Aufruf |
|---|---|---|---|
| Referenz (JavaScript) | `Testumgebungen/history-replay/replay.mjs`, `page.mjs`; Generator `gen.mjs` | `@bsv/sdk` (`ECDSA.verify`, `RecoverPublicKey`) | `cd Testumgebungen && node history-replay/gen.mjs` |
| Gegenprobe (Python) | `tools/replay_0300.py` | `cryptography` (ECDSA über den vorab gehashten `page_hash`) plus eigene secp256k1-Punktrückgewinnung für die `recovery_id` | `python3 tools/replay_0300.py` |

Die Python-Fassung liest nur die JSON-Datei. JCS, `page_hash` und Signaturprüfung sind eigener Code; sie vergleicht Fehlercode, Zahl der gültigen Seiten, Warnungen und Endzustand mit der gespeicherten Erwartung.

**Grenze der Unabhängigkeit:** Beide Fassungen stammen vom selben Verfasser (Claude Code) und setzen dieselbe Lesart der Regeln um. Unabhängig sind Kryptografie, JCS und Code, nicht die Auslegung. Eine Prüfung durch eine dritte Person steht aus.

**Gegenprobe der Gegenprobe:** Drei absichtlich verfälschte Einträge (ein Bit in `actor_sig`, eine falsche Erwartung im Endzustand, eine verschobene Blockhöhe) meldet die Python-Fassung als Abweichung (20/23).

---

## 2. Testschlüssel

`priv = SHA-256("BCAFS TV-0300 key <Name>")` für `G` (Buchgründer), `W` (Writer), `B`, `C` (spätere Eigentümer), `RA`, `X` (Fremder). **Nur für Tests.** Die öffentlichen Schlüssel stehen in der JSON-Datei. Transaktions-IDs sind modelliert: `SHA-256("BCAFS TV-0300 tx …")`.

Signaturen sind deterministisch (RFC 6979) mit niedrigem `s`; die Datei ist daher bei jedem Lauf byte-gleich.

---

## 3. Fehlercodes und feste Reihenfolge

Damit alle Implementierungen **denselben ersten** Fehler melden, gilt diese Reihenfolge (sie folgt §10.1 und ergänzt Strukturprüfungen vorn):

| Nr. | Code | Prüfung |
|---|---|---|
| 1 | `E_VERSION` | `version` ≠ 1 (§11.5) |
| 2 | `E_FIELDS` | unbekannte Klasse oder `GENESIS` in einer Objekt-Kette |
| 3 | `E_SPEND` | Seite gibt nicht den Seiten-Output der Vorgängerin aus (§10.2; modelliert als `spends_txid`) |
| 4 | `E_PREV_HASH` | `prev_page_hash` ≠ `page_hash` der Vorgängerin |
| 5 | `E_PAGE_NUMBER` | `page_number` ≠ Vorgängerin + 1 (Seite 0: 0) |
| 6 | `E_CHAIN_ID` | Seite 0 nicht `CREATE_OBJECT` oder `chain_id` ≠ `null`; sonst `chain_id` ≠ `page_hash` der CREATE-Seite |
| 7 | `E_BOOK` | `book_id` weicht von der Kette ab; bei CREATE: Buch in `genesis_at(h−1)` nicht vorhanden |
| 8 | `E_PAGE_HASH` | `page_hash` passt nicht (§6.2) |
| 9 | `E_SIG` | `actor_sig` kein 130-Zeichen-Hex, ECDSA ungültig oder `recovery_id` passt nicht (RFC-0100 §9) |
| 10 | `E_NOT_WRITER` | CREATE: `actor` nicht in `genesis_at(h−1)` |
| 11 | `E_RECOVERY_ACTOR` | RECOVERY: `actor` ≠ `vorige.recovery_authority` |
| 12 | `E_RECOVERY_EARLY` | RECOVERY: `h` < `vorige.recovery_deadline` |
| 13 | `E_NOT_OWNER` | übrige Klassen: `actor` ≠ `owner` |
| 14 | `E_FIELDS` | Klassenfelder fehlen oder Eigentümerregel (§4) verletzt |
| 15 | `E_AFTER_DELETE` | Seite nach `DELETE_OBJECT` |
| – | `W_R_DECREASE` | Warnung: `recovery_deadline` sinkt (M-02); Kette bleibt gültig |

Schlägt eine Prüfung fehl, enthält das Ergebnis die Zahl der gültigen Seiten davor und den Zustand nach der letzten gültigen Seite (§10.1).

---

## 4. Regeln, die erst die Vektoren festlegen

Der Text von RFC-0300 lässt diese Punkte offen. Nach §15 („Vektor gewinnt") gelten sie bis zu einer Textänderung so; **Michael entscheidet**, ob sie bleiben.

1. **`book_id` der ersten GENESIS-Seite ist `null`.** §6.1 sagt „`page_hash` der ersten Genesis-Seite"; in dieser Seite selbst wäre das ein Selbstbezug. Eingetragen in §6.1.
2. **Eigentümer nach der Seite:** CREATE frei (im Vektor `owner` = `actor`); UPDATE und DELETE: unverändert; TRANSFER und RECOVERY: `owner` = `payload.new_owner`.
3. **DELETE_OBJECT** trägt `recovery_authority` und `recovery_deadline` = `null` (§7: kein Recovery-Zweig).
4. **`object_type`** ∈ {`file`, `directory`, `link`}; `version_number` wird nur gespeichert, nicht auf Monotonie geprüft.
5. **Weitere GENESIS-Seiten** zählen nur, wenn ihr `actor` zu diesem Zeitpunkt Writer ist und sie dieselbe `book_id` tragen (offener Punkt 5 in §17).
6. **RECOVERY bei `vorige.recovery_deadline = null`** wird als `E_RECOVERY_EARLY` abgelehnt.

---

## 5. Fälle

| ID | Fall | Erwartung |
|---|---|---|
| `page_vectors` | `page_hash` und `actor_sig` für GENESIS (JCS 551 B), CREATE (494 B), UPDATE | gleich |
| R01 | gültige Kette GENESIS → CREATE → UPDATE → TRANSFER → UPDATE → RECOVERY (Block 300) → UPDATE → DELETE | gültig, 7 Seiten, Eigentümer `C`, gelöscht |
| R02 | falscher `prev_page_hash` | `E_PREV_HASH` |
| R03 | Feld nach dem Signieren geändert | `E_PAGE_HASH` |
| R04 | Signatur eines fremden Schlüssels | `E_SIG` |
| R19 | richtige `r`, `s`, falsche `recovery_id` | `E_SIG` |
| R05 | CREATE von Nicht-Writer | `E_NOT_WRITER` |
| R06 | Writer erst im selben Block wie CREATE eingetragen | `E_NOT_WRITER` |
| R07 | Writer einen Block vorher eingetragen | gültig |
| R08 | UPDATE durch Nicht-Eigentümer | `E_NOT_OWNER` |
| R09 | RECOVERY in Block 299, Frist 300 | `E_RECOVERY_EARLY` |
| R10 | RECOVERY durch Eigentümer statt RA | `E_RECOVERY_ACTOR` |
| R11 | Seite nach DELETE | `E_AFTER_DELETE` |
| R12 | Spend-Bindung verletzt | `E_SPEND` |
| R13 | `version` 2 | `E_VERSION` |
| R14 | `page_number` springt | `E_PAGE_NUMBER` |
| R15 | TRANSFER mit `owner` ≠ `new_owner` | `E_FIELDS` |
| R16 | falsche `chain_id` | `E_CHAIN_ID` |
| R17 | falsche `book_id` | `E_BOOK` |
| R18 | DELETE mit Recovery-Frist | `E_FIELDS` |
| W01 | `recovery_deadline` sinkt von 300 auf 250 | gültig, `W_R_DECREASE` |

---

## 6. Nicht abgedeckt

1. `GRANT_ACCESS` und `REVOKE_ACCESS` (Felder nach RFC-0001 §4.7.1 noch nicht festgelegt); beide Replays lehnen sie derzeit mit `E_FIELDS` ab.
2. Spend-Bindung nur modelliert (`txid`, `spends_txid`); die echte Prüfung an Transaktionen leisten `history-page/` (Script) und `archive-beef/` (Membership).
3. Multisig-`RA` (P2), Testnet (P3).
4. Zustand eines ganzen Buchs mit mehreren Ketten (§10.4).
