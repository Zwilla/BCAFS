# Testvektoren RFC-0300 (History Book, Replay §10.1)

- **Stand:** 3. Dezember 2026, Arbeitspaket P1-A (Startdokument von Grok und Michael, Repo-Stand `af8cc6f`)
- **Datei:** [Testvektoren-RFC-0300.json](Testvektoren-RFC-0300.json), ein Vektor pro Zeile
- **Auftrag und Richtung:** Michael Z. (Zwilla); Arbeitspakete und Abnahmekriterien: Grok. Umsetzung: Claude Code.
- **Bezug:** [RFC-0300](RFC-0300.md) §6.1, §6.2, §7, §10.1–§10.3, §11, §15

---

## 1. Zwei Implementierungen

| Implementierung | Datei | Signaturprüfung | Aufruf |
|---|---|---|---|
| Referenz (JavaScript) | `Testumgebungen/history-replay/replay.mjs`, `page.mjs`; Generator `gen.mjs`; Mutationsprobe `mutate.mjs` | `@bsv/sdk` 4.2.1 (`ECDSA.verify`, `RecoverPublicKey`) | `cd Testumgebungen && node history-replay/gen.mjs` |
| Gegenprobe (Python) | `tools/replay_0300.py` | `cryptography` (ECDSA über den vorab gehashten `page_hash`) und eigene secp256k1-Punktrückgewinnung für die `recovery_id` | `python3 tools/replay_0300.py` |

Die Python-Fassung liest nur die JSON-Datei. JCS, `page_hash`, Zahlenprüfung und Signaturprüfung sind eigener Code. Sie vergleicht das **ganze** Ergebnis (`valid`, `failed_at`, `reason`, `state`, `warnings`) und die `page_hash`-Werte byte-genau. Signaturen erzeugt nur die Referenz (RFC 6979, niedriges `s`, im SDK geprüft: zweimal signiert, gleiches Ergebnis); Python prüft sie nur.

**Grenze der Unabhängigkeit:** Beide Fassungen stammen vom selben Verfasser (Claude Code) und setzen dieselbe Lesart um. Unabhängig sind Kryptografie, JCS und Code, nicht die Auslegung. Eine Prüfung durch eine dritte Partei steht aus.

**Gegenprobe der Gegenprobe:** Drei absichtlich verfälschte Einträge (ein Bit in `actor_sig`, ein falscher `page_count` in der Erwartung, Blockhöhe der Recovery von 300 auf 301) meldet die Python-Fassung als Abweichung (34/37).

---

## 2. Eingabe und Ergebnis

```text
{ genesis: [eintrag], chain: [eintrag] }
eintrag = { height, carried_by, page_vout, spends_output_of, page }
```

- `carried_by`: txid der Transaktion, die die Seite trägt; `page_vout`: Index ihres Seiten-Outputs.
- `spends_output_of`: `"txid:vout"` des Seiten-Outputs der Vorgängerin, den diese Transaktion ausgibt; bei der `CREATE_OBJECT`-Seite `null`. So ist die Output-Bindung (§10.2) **ohne Netz** prüfbar. Die txids sind modelliert (`SHA-256("tx …")`); die Bindung an echten Transaktionen prüft `archive-beef/archive_verify.mjs` Schritt 4.
- Ergebnis nach RFC-0300 §10.1 („Ergebnis und Fehlercodes"): gültig `{valid: true, state, warnings}`, ungültig `{valid: false, failed_at, reason, state, warnings}`, `state = {owner, ended, last_page_hash, page_count}` nach der letzten gültigen Seite, vor der ersten `null`. `failed_at` ist die Position in der Kette (ab 0).

---

## 3. Testschlüssel

`priv = SHA-256("BCAFS TV-0300 key <Name>")` für `G` (Buchgründer), `W` (Writer), `B`, `C` (spätere Eigentümer), `RA`, `X` (Fremder). **Wegwerf-Schlüssel, nur für Tests, nie für echte Coins.** Die Datei ist bei jedem Lauf byte-gleich.

---

## 4. Fehlercodes in fester Reihenfolge

| Nr. | Code | Prüfung | Marke in `replay.mjs` |
|---|---|---|---|
| 1 | `VERSION` | `version` ≠ 1 (§11 Punkt 5) | `VERSION` |
| 2 | `FIELDS` | unbekannte Klasse oder `GENESIS` in einer Objekt-Kette | `FIELDS_CLASS` |
| 3 | `FIELDS` | Zahl mit Bruch oder Betrag ≥ 2^53 (§6.1) | `FIELDS_NUMBER` |
| 4 | `OUTPUT_BINDING` | `spends_output_of` ≠ `carried_by:page_vout` der Vorgängerin | `OUTPUT_BINDING` |
| 5 | `PREV_HASH` | `prev_page_hash` ≠ `page_hash` der Vorgängerin | `PREV_HASH` |
| 6 | `PAGE_NUMBER` | `page_number` ≠ Vorgängerin + 1 (Seite 0: 0) | `PAGE_NUMBER` |
| 7 | `CHAIN_ID` | Seite 0 nicht `CREATE_OBJECT` oder `chain_id` ≠ `null` | `CHAIN_ID_FIRST` |
| 8 | `CHAIN_ID` | Folgeseite: `chain_id` ≠ `page_hash` der Seite 0 | `CHAIN_ID` |
| 9 | `BOOK` | Folgeseite: `book_id` ≠ der Vorgängerin | `BOOK` |
| 10 | `PAGE_HASH` | `page_hash` passt nicht (§6.2) | `PAGE_HASH` |
| 11 | `SIGNATURE` | kein 130-Zeichen-Hex, ECDSA über `page_hash` ungültig oder `recovery_id` führt nicht auf `actor` | `SIGNATURE` |
| 12 | `BOOK` | CREATE: Buch in `genesis_at(h − 1)` fehlt oder `book_id` passt nicht | `BOOK_GENESIS` |
| 13 | `NOT_WRITER` | CREATE: `actor` nicht in `genesis_at(h − 1)` (§10.3) | `NOT_WRITER` |
| 14 | `NOT_AUTHORIZED` | RECOVERY: `actor` ≠ `vorige.recovery_authority` | `RECOVERY_ACTOR` |
| 15 | `RECOVERY_TOO_EARLY` | RECOVERY: nicht `höhe > vorige.recovery_deadline` | `RECOVERY_HEIGHT` |
| 16 | `NOT_AUTHORIZED` | übrige Klassen: `actor` ≠ Eigentümer | `NOT_OWNER` |
| 17 | `FIELDS` | Klassenfelder (§7) oder Eigentümerregel (§5 unten) | `FIELDS` |
| 18 | `ENDED` | Seite nach `DELETE_OBJECT` | `ENDED` |
| – | `R_DECREASE` | Warnung: `recovery_deadline` kleiner als bei der Vorgängerin (§10.1) | – |

---

## 5. Festlegungen und ihre Vektoren (Kriterium A3)

| Festlegung | im RFC | Vektor |
|---|---|---|
| Signaturdigest = `page_hash` selbst, ohne weiteres Hashen | §6.2 | 001–003 gültig; 024 (über `SHA-256(page_hash)`) abgelehnt |
| `recovery_id` muss auf `actor` führen | §6.2 | 023 |
| `book_id` der ersten GENESIS-Seite ist `null` | §6.1 | 001 (`book_id: null`); 043 |
| `chain_id` jeder GENESIS-Seite ist `null` | §6.1 | 044 |
| Zahlen ganzzahlig, Betrag < 2^53 | §6.1 | 036, 037 |
| `page_number` wird geprüft | §10.1 | 038 |
| Recovery frühestens bei Höhe `R + 1` | §10.1 | 013 (`R − 1`), 012 (`R`), 011 (`R + 1`) gültig |
| Ergebnisformat, Codes, Reihenfolge | §10.1 | alle |

**Regeln, die erst die Vektoren festlegen** (nicht im RFC-Text; §15: „Vektor gewinnt", Entscheidung bei Michael):
1. Eigentümer nach der Seite: CREATE beliebig (im Vektor `owner` = `actor`), UPDATE und DELETE unverändert, TRANSFER und RECOVERY `owner` = `payload.new_owner`.
2. DELETE trägt `recovery_authority` und `recovery_deadline` = `null` (§7: kein Recovery-Zweig).
3. `object_type` ∈ {`file`, `directory`, `link`}; `version_number` wird nicht auf Monotonie geprüft.
4. Eine spätere GENESIS-Seite zählt nur, wenn ihr `actor` zu diesem Zeitpunkt Writer ist (§17 Punkt 5).
5. RECOVERY nach einer Seite ohne `recovery_deadline` ergibt `RECOVERY_TOO_EARLY`.

---

## 6. Vektoren

| ID | Fall | Erwartung |
|---|---|---|
| 001–003 | `page_hash`, `actor_sig` für GENESIS (JCS 551 B), CREATE (494 B), UPDATE | gleich in beiden |
| 010 | GENESIS → CREATE → UPDATE → TRANSFER → UPDATE → DELETE | gültig, `ended`, 5 Seiten |
| 011 | CREATE → UPDATE → RECOVERY bei `R + 1` = 301 → UPDATE durch neuen Eigentümer | gültig |
| 012, 013 | RECOVERY bei `R` = 300, bei `R − 1` = 299 | `RECOVERY_TOO_EARLY` |
| 014 | `recovery_deadline` sinkt 300 → 250 | gültig, `R_DECREASE` |
| 020 | falscher `prev_page_hash` | `PREV_HASH` |
| 021 | Feld nach dem Signieren geändert | `PAGE_HASH` |
| 022, 023, 024 | fremder Schlüssel; falsche `recovery_id`; Signatur über `SHA-256(page_hash)` | `SIGNATURE` |
| 025 | UPDATE durch Nicht-Eigentümer | `NOT_AUTHORIZED` |
| 026 | CREATE durch Nicht-Writer | `NOT_WRITER` |
| 027, 028 | Writer im selben Block wie CREATE eingetragen; einen Block vorher | `NOT_WRITER`; gültig |
| 029, 030 | RECOVERY durch Fremden; durch den Eigentümer | `NOT_AUTHORIZED` |
| 031 | Seite nach DELETE | `ENDED` |
| 032 | `version` 2 | `VERSION` |
| 033, 034, 035 | UPDATE ohne `version_number`; TRANSFER mit `owner` ≠ `new_owner`; DELETE mit Frist | `FIELDS` |
| 036, 037 | `recovery_deadline` 300.5; 2^53 | `FIELDS` |
| 038 | `page_number` springt | `PAGE_NUMBER` |
| 039, 040 | fremder Output; richtige txid, falscher `vout` | `OUTPUT_BINDING` |
| 041, 047, 048 | falsche `chain_id`; CREATE mit `chain_id`; erste Seite UPDATE | `CHAIN_ID` |
| 042, 043 | `book_id` weicht ab; erste GENESIS mit `book_id` ≠ `null` | `BOOK` |
| 044 | spätere GENESIS mit `chain_id` ≠ `null` | `NOT_WRITER` |
| 045, 046 | unbekannte Klasse; GENESIS in der Objekt-Kette | `FIELDS` |

---

## 7. Mutationsprobe (Kriterium A2)

`node history-replay/mutate.mjs` schaltet jede markierte Prüfung einzeln ab (Kopie von `replay.mjs`, die danach gelöscht wird) und spielt alle Vektoren damit ab. **18/18 Prüfungen** werden von mindestens einem Vektor erkannt:

| Prüfung | Vektor | Prüfung | Vektor |
|---|---|---|---|
| `VERSION` | 032 | `PAGE_HASH` | 021 |
| `FIELDS_CLASS` | 045, 046 | `SIGNATURE` | 022, 023, 024 |
| `FIELDS_NUMBER` | 036, 037 | `BOOK_GENESIS` | 043 |
| `OUTPUT_BINDING` | 039, 040 | `NOT_WRITER` | 026, 027, 044 |
| `PREV_HASH` | 020 | `RECOVERY_ACTOR` | 029, 030 |
| `PAGE_NUMBER` | 038 | `RECOVERY_HEIGHT` | 012, 013 |
| `CHAIN_ID_FIRST` | 047, 048 | `NOT_OWNER` | 025 |
| `CHAIN_ID` | 041 | `FIELDS` | 033, 034, 035 |
| `BOOK` | 042 | `ENDED` | 031 |

Die erste Fassung fand zwei Lücken (`FIELDS_CLASS`, `CHAIN_ID_FIRST`); dafür kamen 045 bis 048 hinzu.

---

## 8. Grenzen (Kriterium A7)

1. **Aktualität der Spitze:** Der Replay beweist, dass die Kette bis zur letzten vorgelegten Seite gültig ist, **nicht**, dass es keine neuere Seite gibt (DEC-001; RFC-0300 §17 Punkt 6a).
2. **Interpreter ist nicht Knoten:** Die Script-Tests (`history-page/`, `archive-beef/`) laufen im `Spend`-Interpreter von `@bsv/sdk`, nicht auf einem Knoten (RFC-0300 §16a). Die Regel `höhe > R` folgt aus der Finalitätsregel und ist auf keinem Knoten getestet (P3-A).
3. **Nicht abgedeckt:** `GRANT_ACCESS`, `REVOKE_ACCESS` (beide werden mit `FIELDS` abgelehnt, bis RFC-0001 §4.7.1 ihre Felder festlegt); Multisig-`RA` (P2-B); Zustand eines ganzen Buchs (§10.4); Reorg (§11 Punkt 4, DEC-007), keine eigene Behandlung erfunden.
