# Testvektoren RFC-0300 (History Book, Replay §10.1)

- **Stand:** 3. Dezember 2026, Arbeitspaket P1-A mit Nachtrag P1b (Grok und Michael)
- **Datei:** [Testvektoren-RFC-0300.json](Testvektoren-RFC-0300.json), ein Vektor pro Zeile, byte-gleich bei jedem Lauf
- **Auftrag und Richtung:** Michael Z. (Zwilla); Arbeitspakete, Abnahmekriterien und Prüfbefunde: Grok. Umsetzung: Claude Code.
- **Bezug:** [RFC-0300](RFC-0300.md) §6.1, §6.2, §7, §10.1–§10.3, §11, §15

---

## 1. Zwei Fassungen, noch nicht unabhängig

| Fassung | Datei | Signaturprüfung | Aufruf |
|---|---|---|---|
| Referenz (JavaScript) | `Testumgebungen/history-replay/replay.mjs`, `page.mjs`; Generator `gen.mjs`; Mutationsprobe `mutate.mjs` | `@bsv/sdk` 4.2.1 (`ECDSA.verify`, `RecoverPublicKey`) | `cd Testumgebungen && node history-replay/gen.mjs` |
| Gegenprobe (Python) | `tools/replay_0300.py` | `cryptography` (ECDSA über den vorab gehashten `page_hash`) und eigene secp256k1-Punktrückgewinnung für die `recovery_id` | `python3 tools/replay_0300.py` |

Die Python-Fassung liest nur die JSON-Datei. JCS, `page_hash`, Werteprüfung und Signaturprüfung sind eigener Code. Sie vergleicht das **ganze** Ergebnis (`valid`, `failed_at`, `reason`, `state`, `warnings`) und die `page_hash`-Werte byte-genau. Signaturen erzeugt nur die Referenz (RFC 6979, niedriges `s`); Python prüft sie nur. Die erwarteten Ergebnisse in der JSON-Datei stammen aus dem JavaScript-Replay; `gen.mjs` vergleicht dabei nur den Code mit einer festen Erwartung, den vollständigen Vergleich leistet die Python-Fassung. Grok hat die drei Seitensignaturen mit `cryptography` 43.0.0 unabhängig nachgerechnet (byte-gleich, RFC 6979 für diese drei belegt; Nachtrag P1).

**Nicht unabhängig:** Die Python-Fassung ist eine Zeile-für-Zeile-Übertragung der Referenz vom selben Verfasser (Claude Code) und teilt deren Lesart. Grok hat gezeigt, dass beide Fassungen dieselben Regelfehler hatten (N1, N2, N4, Nachtrag P1b). Unabhängig sind nur Kryptografie und JCS. Als „zwei unabhängige Implementierungen" nach RFC-0300 §15 Punkt 3 gilt P1 erst nach einer dritten Prüfung (Grok, DeepSeek oder eine neue Fassung nur aus Text und Vektoren); **Michael entscheidet**, wer sie macht.

**Gegenprobe der Gegenprobe:** Drei verfälschte Einträge (ein Bit in `actor_sig`, ein falscher `page_count` in der Erwartung, Recovery-Höhe 300 statt 301) meldet die Python-Fassung als Abweichung.

---

## 2. Eingabe und Ergebnis

```text
{ genesis: [eintrag], chain: [eintrag] }
eintrag = { height, carried_by, page_vout, spends_output_of, page }
```

- `carried_by`: txid der Transaktion, die die Seite trägt; `page_vout`: Index ihres Seiten-Outputs.
- `spends_output_of`: `"txid:vout"` des Seiten-Outputs der Vorgängerin; bei der `CREATE_OBJECT`-Seite `null`. So ist die Output-Bindung (§10.2) **ohne Netz** prüfbar. Die txids sind modelliert; an echten Transaktionen prüft sie `archive-beef/archive_verify.mjs` Schritt 4.
- Ergebnis (RFC-0300 §10.1): gültig `{valid: true, state, warnings}`, ungültig `{valid: false, failed_at, reason, state, warnings}`, `state = {owner, ended, last_page_hash, page_count}` nach der letzten gültigen Seite, davor `null`. `failed_at` ist die Position in der Kette (ab 0). Ist die erste GENESIS-Seite ungültig (`book_id` fehlt oder ≠ `null`), trägt das Ergebnis zusätzlich `failed_in: "genesis"`, und `failed_at` ist die Position in `genesis`.
- `genesis` wird in der gegebenen Reihenfolge gelesen; ungültige Einträge werden übergangen, außer eine sonst gültige erste GENESIS-Seite mit falschem `book_id` (Buch ungültig).

---

## 3. Testschlüssel

`priv = SHA-256("BCAFS TV-0300 key <Name>")` für `G` (Buch-Eigentümer), `W` (Writer), `B`, `C` (spätere Eigentümer), `RA`, `X` (Fremder). **Wegwerf-Schlüssel, nur für Tests, nie für echte Coins.**

Die Signaturvektoren `TV-0300-S01` bis `-S12` (JSON-Feld `sig_vectors`: `pub`, `hash`, `sig`, `valid`) prüfen `verifyPage` allein, ohne Seitenobjekt (Befund ChatGPT-Nachtrag P1d §7). Schlüssel mit dem Vermerk „forged“ sind aus einem gewählten `(r, s, recovery_id)` zurückgerechnet; ihren privaten Schlüssel kennt niemand. So lassen sich Grenzfälle wie `s ≥ n` oder `recovery_id` 4 bauen, die mit einem echten Schlüssel praktisch nicht vorkommen.

---

## 4. Prüfreihenfolge und Codes

Der erste Fehler zählt. Jede Zeile ist eine eigene Marke in `replay.mjs` oder `page.mjs`.

| Code | Marken (in dieser Reihenfolge) |
|---|---|
| `ENDED` | `ENDED`: jede Seite nach `DELETE_OBJECT`, vor allen anderen Prüfungen (Beschluss 5; Befund ChatGPT-Nachtrag P1d §6) |
| `FIELDS` | `ENTRY_HEIGHT`, `ENTRY_VOUT`: `height` und `page_vout` des Eintrags ganze Zahlen (P1c §3.3) |
| `VERSION` | `VERSION` (`version` ≠ 1, §11 Punkt 5) |
| `FIELDS` | `CLASS_UNKNOWN`, `CLASS_GENESIS` (GENESIS in Objekt-Kette), `CLASS_CREATE_LATE` (CREATE nicht als Seite 0), `VALUES` (Bruch, Betrag ≥ 2^53, `true`/`false`; §6.1) |
| `OUTPUT_BINDING` | `BINDING_FIRST` (Seite 0 nicht `null`), `BINDING` (≠ `carried_by:page_vout` der Vorgängerin) |
| `PREV_HASH` | `PREV_FIRST`, `PREV` |
| `PAGE_NUMBER` | `NUMBER_FIRST`, `NUMBER` |
| `CHAIN_ID` | `CHAIN_FIRST_CLASS` (Seite 0 nicht CREATE), `CHAIN_FIRST_NULL`, `CHAIN_ID` |
| `BOOK` | `BOOK` (Folgeseite ≠ Vorgängerin) |
| `PAGE_HASH` | `PAGE_HASH` |
| `SIGNATURE` | `SIG_FORMAT` (130 Zeichen lowercase Hex), `SIG_REC_RANGE`, `SIG_RANGE_R`, `SIG_RANGE_S` (`1 <= r, s < n`, wie `replay_0300.py`), `SIG_ECDSA`, `SIG_RECOVER` (`recovery_id` führt auf `actor`) |
| `FIELDS` | `K_ACTOR`: `actor` erfüllt die Schlüsselregel (§5), nach `SIGNATURE` und vor der Berechtigung |
| `FIELDS` mit `failed_in: "genesis"` | `G_FIRST_BOOK` (nur bei CREATE: die Gründungsseite, deren `page_hash` die `book_id` der CREATE-Seite ist, trägt nicht `book_id` = `null`); `G_FIRST_RA`, `G_FIRST_R`, `G_FIRST_R_MIN`, `G_FIRST_R_MAX` (ihre `recovery_authority` verletzt die Schlüsselregel oder nicht `1 <= R < 500 000 000`) |
| `BOOK` | `BOOK_MISSING` (keine gültige Gründungsseite mit `page_hash` = `book_id` der CREATE-Seite in `genesis_at(h − 1)`) |
| `NOT_WRITER` | `NOT_WRITER` |
| `NOT_AUTHORIZED` | `RECOVERY_ACTOR` (≠ `vorige.recovery_authority`) |
| `RECOVERY_TOO_EARLY` | `RECOVERY_NO_R`, `RECOVERY_HEIGHT` (nicht `höhe > R`) |
| `NOT_AUTHORIZED` | `NOT_OWNER` (übrige Klassen) |
| `UNSUPPORTED` | `UNSUPPORTED`: `GRANT_ACCESS`, `REVOKE_ACCESS` – Felder nicht festgelegt (RFC-0001 §4.7.1); „nicht festgelegt", nicht „ungültig" |
| `FIELDS` | `K_OWNER` (`owner` erfüllt die Schlüsselregel); `K_RA`, `F_R`, `F_R_MIN`, `F_R_MAX` (außer DELETE: `recovery_authority` erfüllt die Schlüsselregel, `1 <= R < 500 000 000`; `K_RA` ersetzt das frühere `F_RA` „Zeichenkette“); CREATE `F_CREATE_TYPE`, `F_CREATE_TYPE_VALUE`, `F_CREATE_OWNER`; UPDATE `F_UPDATE_VERSION`, `F_UPDATE_OWNER`; TRANSFER/RECOVERY `F_NEW_OWNER`, `F_NEW_OWNER_SET`; DELETE `F_DELETE_OWNER`, `F_DELETE_RA`, `F_DELETE_R` |
| Warnung `R_DECREASE` | `recovery_deadline` kleiner als bei der Vorgängerin |

`genesis_at(h)` (§10.3) übergeht einen Eintrag bei: `G_ENTRY_HEIGHT`, `G_ENTRY_VOUT` (keine ganze Zahl), `G_HEIGHT` (> h), `G_VALUES`, `G_VERSION`, `G_CLASS`, `G_CHAIN_ID` (≠ `null`), `G_PAGE_HASH`, `G_SIGNATURE`, `G_WRITERS_LIST` (`payload.writers` keine Liste), `G_WRITERS_KEYS` (ein Writer verletzt die Schlüsselregel), `G_OWNER`, `G_DRA` (`owner`, `payload.default_recovery_authority` verletzen die Schlüsselregel), `G_LATER_HEIGHT` (spätere unterhalb der Gründungshöhe), `G_LATER_BOOK` (spätere mit anderer `book_id`), `G_LATER_RA`, `G_LATER_R`, `G_LATER_R_MIN`, `G_LATER_R_MAX` (spätere ohne gültige Recovery-Felder), `G_LATER_OWNER` (spätere weder vom Buch-Eigentümer noch von der `recovery_authority` der zuletzt gezählten Seite), `G_RECOVERY_HEIGHT` (von der `recovery_authority`, aber nicht in einem Block nach deren `recovery_deadline`). `G_FIRST_BOOK` übergeht nicht, sondern macht das Buch ungültig (siehe oben). **Beschluss E** (Michael Z. (Zwilla), 3. Dezember 2026): Das Buch wird durch den Gründungshash bestimmt. Gründungsseite ist der gültige GENESIS-Eintrag, dessen `page_hash` gleich der `book_id` der CREATE-Seite ist; spätere GENESIS-Seiten zählen nach ihr in der Reihenfolge (Höhe, `page_hash`). Die Reihenfolge der Liste spielt keine Rolle; fremde GENESIS-Seiten anderer Bücher werden übergangen (124–128). Eine GENESIS-Seite ändert den Buchzustand erst, wenn alle Prüfungen bestanden sind (Befund ChatGPT-Nachtrag P1d §4; Vektoren 104, 105).

---

## 5. Festlegungen und Regeln

**Im RFC-Text, mit Vektor (Kriterium A3):**

| Festlegung | RFC | Vektor |
|---|---|---|
| Signaturdigest = `page_hash` selbst | §6.2 | 001–003 gültig; 024 abgelehnt |
| `recovery_id` führt auf `actor` (auch 4 abgelehnt); lowercase Hex | §6.2, RFC-0100 §9 | 023, 079, 080, 089 |
| hohes `s` wird **akzeptiert** (niedriges `s` nur empfohlen) | §6.2 | 088 (gültig) |
| `book_id` der Gründungsseite `null` | §6.1, §10.3 | 001; 043, 090 |
| `chain_id` jeder GENESIS-Seite `null` | §6.1 | 044 |
| nur ganze Zahlen unter 2^53 | §6.1 | 036, 037, 060; Wahrheitswerte 082 |
| `page_number` geprüft | §10.1 | 038, 052 |
| Recovery frühestens bei `R + 1` | §10.1 | 013 (`R − 1`), 012 (`R`), 011 (`R + 1`, gültig) |

**Beschlossen** (Michael Z. (Zwilla), 3. Dezember 2026, auf Empfehlung von Grok; Nachtrag P1c):

| Regel | RFC | Vektor |
|---|---|---|
| Gründungsseite: `book_id` vorhanden und `null`, sonst ist das Buch ungültig: `FIELDS` mit `failed_in: "genesis"`, `failed_at` = Position in der Genesis-Liste | §10.1, §10.3 | 043 |
| **E:** Das Buch wird durch den Gründungshash bestimmt (Gründungsseite: `page_hash` = `book_id` der CREATE-Seite); spätere GENESIS-Seiten in der Reihenfolge (Höhe, `page_hash`), nicht in der Reihenfolge der Liste | §10.3 | 124–128 |
| **N1:** `CREATE_OBJECT` nur als Seite 0, sonst `FIELDS` | §7 | 083 |
| **N2:** Eine spätere GENESIS-Seite zählt nur, wenn der **Eigentümer** der zuletzt gültigen GENESIS-Seite sie signiert, nicht ein Writer; Rechte werden nie implizit weiterdelegiert | §7, §10.3 | 027, 028 (von `G`); abgelehnt 055 (Writer), 056 (Fremder), 057–062 |
| **B:** Auch jede GENESIS-Seite trägt `recovery_authority` und `1 <= recovery_deadline < 500 000 000`; Gründungsseite sonst `FIELDS` mit `failed_in: "genesis"`, spätere Seite sonst übergangen. Nach `R` darf die `recovery_authority` der zuletzt gezählten GENESIS-Seite die nächste schreiben (wie `RECOVERY`, frühestens in `R + 1`) | §7, §10.3 | 129–143 |
| **N4:** Außer bei `DELETE_OBJECT` sind `recovery_authority` und `recovery_deadline` Pflicht, `1 <= R < 500 000 000` (wie `script-lib.mjs:86`); `DELETE_OBJECT` trägt für beide `null` | §7 | 073–077, 085 |
| Eigentümer nach der Seite: UPDATE und DELETE unverändert, TRANSFER und RECOVERY `owner` = `payload.new_owner`; CREATE verlangt `owner` = `actor` | §7 | 065 und die Folgezustände in 010, 011 |
| Kein Code `NO_RECOVERY`: Ohne Recovery-Konfiguration ist eine nicht beendete Kette nicht gültig (N4), nach DELETE gilt `ENDED` | §7 | 031, 081 (`ENDED`), 073–077 |
| Der Output von `DELETE_OBJECT` ist der Tombstone `OP_FALSE OP_RETURN <page_hash>`, Wert 0 sat | §8 | `archive_verify.mjs` (Archiv mit DELETE) |
| `GRANT_ACCESS`, `REVOKE_ACCESS` ergeben `UNSUPPORTED` | §10.1 | 078 |

**Schlüsselregel** (Vorschlag Grok, P1c §3.4, erweitert nach ChatGPT-Nachtrag P1d §5; **beschlossen** von Michael Z. (Zwilla), 3. Dezember 2026): Ein Schlüssel ist eine Zeichenkette aus 66 Hex-Zeichen, beginnt mit `02` oder `03`, und `x` ist die x-Koordinate eines Punkts auf secp256k1. **Groß, klein oder gemischt geschrieben ist zulässig und bleibt so, wie es geschrieben ist**: Nichts wird normalisiert, Schlüssel werden als Zeichenketten verglichen. Folge: Derselbe Schlüssel in anderer Schreibweise ist für Eigentum und Berechtigung ein anderer Eintrag (122, 123); eine Wallet schreibt einen Schlüssel deshalb immer gleich. Für `actor_sig` gilt weiter lowercase Hex (RFC-0100 §9; 080, S09). Sie gilt für `actor`, `owner`, `recovery_authority` (außer DELETE), die Writer und `default_recovery_authority` einer GENESIS-Seite; `payload.new_owner` ist über `owner` = `new_owner` mit abgedeckt. Vektoren 105–108, 113–123. Ohne diese Regel nahm der Replay z. B. `owner: 5` nach TRANSFER oder `recovery_authority: "abc"` als gültig an. Ganze Zahlen für `height` und `page_vout` (P1c §3.3): 109–112.

**Noch offen** (in den Vektoren so umgesetzt): `object_type` ∈ {`file`, `directory`, `link`}; `version_number` ohne Monotonie-Prüfung.

---

## 6. Vektoren

| ID | Fall | Erwartung |
|---|---|---|
| 001–003 | `page_hash`, `actor_sig` für GENESIS (JCS 614 B), CREATE (494 B), UPDATE | gleich in beiden |
| 010 | GENESIS → CREATE → UPDATE → TRANSFER → UPDATE → DELETE | gültig, `ended` |
| 011; 012, 013 | RECOVERY bei `R + 1`; bei `R`, `R − 1` | gültig; `RECOVERY_TOO_EARLY` |
| 014 | `recovery_deadline` sinkt 300 → 250 | gültig, `R_DECREASE` |
| 020, 051 | falscher `prev_page_hash`; Seite 0 mit `prev_page_hash` | `PREV_HASH` |
| 021 | Feld nach dem Signieren geändert | `PAGE_HASH` |
| 022–024, 079, 080 | fremder Schlüssel; falsche `recovery_id`; Signatur über `SHA-256(page_hash)`; 128 Zeichen; Großbuchstaben | `SIGNATURE` |
| 025 | UPDATE durch Nicht-Eigentümer | `NOT_AUTHORIZED` |
| 026, 027; 028 | CREATE durch Nicht-Writer; Writer im selben Block eingetragen; einen Block vorher | `NOT_WRITER`; gültig |
| 029, 030 | RECOVERY durch Fremden; durch den Eigentümer | `NOT_AUTHORIZED` |
| 031, 081 | UPDATE nach DELETE; RECOVERY nach DELETE | `ENDED` |
| 032 | `version` 2 | `VERSION` |
| 033–037, 063–077, 082, 083, 085–087 | Klassenfelder, Recovery-Felder, Werte, zweite CREATE (Einzelheiten in der JSON-Datei, Feld `title`) | `FIELDS` |
| 038, 052 | `page_number` springt; Seite 0 mit `page_number` 1 | `PAGE_NUMBER` |
| 039, 040, 050 | fremder Output; falscher `vout`; Seite 0 mit `spends_output_of` | `OUTPUT_BINDING` |
| 041, 047, 048 | falsche `chain_id`; CREATE mit `chain_id`; erste Seite UPDATE | `CHAIN_ID` |
| 042, 053, 054, 084 | `book_id` weicht ab; CREATE mit fremdem Buch; ohne Buch; ohne Buch mit `book_id` `null` | `BOOK` |
| 043, 090 | erste GENESIS mit `book_id` ≠ `null`; ohne Feld `book_id` | `FIELDS` mit `failed_in: "genesis"`, `failed_at` 0 |
| 044, 055–062 | spätere GENESIS mit `chain_id`, von Writer, von Fremdem, falscher `book_id`, Signatur, `page_hash`, Zahl 2^53, `version`, Klasse | `NOT_WRITER` |
| 045, 046 | unbekannte Klasse; GENESIS in der Objekt-Kette | `FIELDS` |
| 078 | `GRANT_ACCESS` | `UNSUPPORTED` |
| 088; 089 | `actor_sig` mit hohem `s`; `recovery_id` 4 | gültig; `SIGNATURE` |

| 091, 092 | Seite 1: falsches `spends_output_of`; falscher `prev_page_hash` | `OUTPUT_BINDING`; `PREV_HASH` |
| 093 | `REVOKE_ACCESS` | `UNSUPPORTED` |
| 094, 095 | `recovery_deadline` 1 und 499 999 999 (Grenzen) | gültig (094 mit `R_DECREASE`) |
| 096 | unbekannte Klasse, RA und R `null`, owner unverändert | `FIELDS` |
| 097 | Bruch in einer Liste, korrekt signiert | `FIELDS` |
| 098–101 | nach DELETE: `version` 2; neues CREATE; unbekannte Klasse; falsche Output-Bindung | `ENDED` |

| 102–108 | GENESIS ohne `writers`; `writers` als Zeichenkette; ungültige, dann gültige erste GENESIS; spätere GENESIS mit ungültigem Writer; `owner` 5; `default_recovery_authority` "abc"; Writer ohne Kurvenpunkt | `BOOK`, `BOOK`, gültig, gültig, `BOOK`, `BOOK`, `BOOK` |
| 109–112 | `height` "102"; `page_vout` "0"; GENESIS-Eintrag mit `height` "100"; mit `page_vout` 0,5 | `FIELDS`, `FIELDS`, `BOOK`, `BOOK` |
| 113–118 | TRANSFER an `owner` 5; RA mit 64 Zeichen; RA groß geschrieben; RA ohne Kurvenpunkt; RA mit Präfix `04`; `actor` groß, `owner` klein geschrieben | `FIELDS`, `FIELDS`, gültig, `FIELDS`, `FIELDS`, `NOT_AUTHORIZED` |
| 129–139 | Gründungsseite ohne RA; R "300"; R 0; R 500 000 000; spätere GENESIS ebenso (133–136); RA schreibt nach `R` (Block 301) eine GENESIS mit Writer X; RA schon in Block `R`; Fremder nach `R` | 129–132 `FIELDS` an der Genesis; 133–136 `NOT_WRITER`; 137 gültig; 138, 139 `NOT_WRITER` |
| 140–143 | Gründungsseite und spätere GENESIS mit `R` = 1 und 499 999 999 (Grenzen) | gültig |
| 124–128 | fremde GENESIS (`book_id` `null`) vorne in der Liste; fremde GENESIS (`book_id` ≠ `null`) vorne; Liste umgekehrt; spätere GENESIS unterhalb der Gründungshöhe; zwei spätere im selben Block, die mit größerem `page_hash` entfernt X | gültig, gültig, gültig, `NOT_WRITER`, `NOT_WRITER` |
| 119–123 | `actor` unkomprimiert (130 Zeichen, Signatur gültig); Schlüssel groß geschrieben (RA, `owner`, `new_owner`); Folgeseite ebenso groß; Folgeseite klein; Folgeseite gemischt | `FIELDS`, gültig, gültig, `NOT_AUTHORIZED`, `NOT_AUTHORIZED` |
| S01–S12 | `verifyPage` allein: niedriges und hohes `s` gültig; `r` = 0, `s` = 0, `s` = 1 + n, `r` = n + 2, `recovery_id` 4 (forged), `recovery_id` umgedreht, Großbuchstaben, 128 Zeichen; gültig `r` = `s` = 1 und `recovery_id` 3 mit `x = r + n` (forged) | S01, S02, S11, S12 gültig, sonst abgelehnt |

Die Vektoren 036, 037, 060 und 097 sind mit einer JCS ohne Zahlenprüfung gehasht und signiert (`jcsLoose` in `gen.mjs`); `page_hash` und `actor_sig` stimmen, nur die Zahlenregel lehnt ab (P1c §2.6).

Zusammen 3 Seitenvektoren, 128 Replay-Vektoren und 12 Signaturvektoren.

**Erwartung von Hand** (Befund ChatGPT-Nachtrag P1d §9): Für 010–014, 025, 031, 043, 090, 094, 098, 101, 104, 113, 124, 125, 128, 129 und 137 steht das vollständige Ergebnis (`valid`, `reason`, `failed_at`, `failed_in`, `state`, `warnings`) ausgeschrieben in `gen.mjs` (`FIXED`), unabhängig von `replay()`; nur die Hashes werden aus den Eingabeseiten genommen. Weicht der Replay ab, schlägt `gen.mjs` fehl, die Vektordatei wird dann nicht als bestanden gemeldet. Für die übrigen Fälle ist nur der Code (bzw. `gültig`) von Hand festgelegt, der Rest stammt aus `replay()` und wird von der Python-Fassung gegengeprüft.

---

## 7. Mutationsprobe (Kriterium A2)

`node history-replay/mutate.mjs` schaltet **jede Teilbedingung einzeln** ab (eine Marke je `||`/`&&`-Glied, Kopie wird danach gelöscht) und spielt alle Replay- und Signaturvektoren ab; zusätzlich zwei Paare, die nur gemeinsam nicht redundant sind. Ergebnis Stufe 1: **73 von 77 Mutanten erkannt, 4 äquivalent (begründet), 0 überleben.**

| Marke | Vektor | Marke | Vektor |
|---|---|---|---|
| `G_ENTRY_HEIGHT` | 111 | `PAGE_HASH` | 021 |
| `G_ENTRY_VOUT` | 112 | `SIGNATURE` | 022, 023, 024, 079, 080, 089 |
| `G_HEIGHT` | 027 | `K_ACTOR` | 119 |
| `G_VALUES` | 060 | `BOOK_MISSING` | 053, 054, 084, 102, 103, 106–108, 111, 112 |
| `G_VERSION` | 061 | `G_LATER_HEIGHT` | 127 |
| `G_CLASS` | 062 | `NOT_WRITER` | 026, 027, 044, 055, 056, 057, 058, 059, 060, 061, 062 |
| `G_CHAIN_ID` | 044 | `RECOVERY_ACTOR` | 029, 030 |
| `G_PAGE_HASH` | 059 | `RECOVERY_NO_R` | äquivalent |
| `G_SIGNATURE` | 058 | `RECOVERY_HEIGHT` | 012, 013 |
| `G_WRITERS_LIST` | 102, 103, 104 | `NOT_OWNER` | 025 |
| `G_WRITERS_KEYS` | 105, 108 | `UNSUPPORTED` | 078, 093 |
| `G_OWNER` | 106 | `K_OWNER` | 113 |
| `G_DRA` | 107 | `K_RA` | 073, 114, 116, 117 |
| `G_FIRST_BOOK` | 043, 090 | `F_R` | 085 |
| `G_LATER_BOOK` | 057 | `F_R_MIN` | 075 |
| `G_LATER_OWNER` | 139 | `F_R_MAX` | 076 |
| `G_FIRST_RA` | 129 | `G_LATER_RA` | 133 |
| `G_FIRST_R` | 130 | `G_LATER_R` | 134 |
| `G_FIRST_R_MIN` | 131 | `G_LATER_R_MIN` | 135 |
| `G_FIRST_R_MAX` | 132 | `G_LATER_R_MAX` | 136 |
| `G_RECOVERY_HEIGHT` | 138 | | |
| `ENDED` | 031, 081, 098, 099, 100, 101 | `F_CREATE_TYPE` | 086 |
| `ENTRY_HEIGHT` | 109 | `F_CREATE_TYPE_VALUE` | 064 |
| `ENTRY_VOUT` | 110 | `F_CREATE_OWNER` | 065 |
| `VERSION` | 032 | `F_UPDATE_VERSION` | 033 |
| `CLASS_UNKNOWN` | 045 | `F_UPDATE_OWNER` | 066 |
| `CLASS_GENESIS` | 046 | `F_NEW_OWNER` | 087 |
| `CLASS_CREATE_LATE` | 083 | `F_NEW_OWNER_SET` | 034, 069 |
| `VALUES` | 036, 037, 082, 097 | `F_DELETE_OWNER` | 070 |
| `BINDING_FIRST` | 050 | `F_DELETE_RA` | 071 |
| `BINDING` | 039, 040, 091 | `F_DELETE_R` | 072 |
| `PREV_FIRST` | 051 | `SIG_FORMAT` (page.mjs) | 079, 080, S09, S10 |
| `PREV` | 020, 092 | `SIG_RANGE_R` (page.mjs) | äquivalent |
| `NUMBER_FIRST` | 052 | `SIG_RANGE_S` (page.mjs) | äquivalent |
| `NUMBER` | 038 | `SIG_REC_RANGE` (page.mjs) | S07 |
| `CHAIN_FIRST_CLASS` | 048 | `SIG_ECDSA` (page.mjs) | äquivalent |
| `CHAIN_FIRST_NULL` | 047 | `SIG_RECOVER` (page.mjs) | 023, S08 |
| `CHAIN_ID` | 041 | `SIG_RANGE_R+SIG_ECDSA` (page.mjs) | S06 |
| `BOOK` | 042 | `SIG_RANGE_S+SIG_ECDSA` (page.mjs) | S05 |

**Äquivalent (überleben, begründet):**
1. `RECOVERY_NO_R`: nicht erreichbar; jede Vorgängerin einer RECOVERY ist kein DELETE (sonst `ENDED`) und trägt daher `R` (`F_R`).
2. `SIG_RANGE_R`, `SIG_RANGE_S`: redundant zu `SIG_ECDSA` (`ECDSA.verify` lehnt `r ≥ n` und `s ≥ n` ab); die Paare `SIG_RANGE_R+SIG_ECDSA` und `SIG_RANGE_S+SIG_ECDSA` werden erkannt (S06, S05).
3. `SIG_ECDSA`: gilt für Signaturen im Bereich `1 <= r, s < n`. Dort folgt aus „zurückgerechneter Schlüssel = `actor`“ eine gültige Signatur. Die Python-Fassung prüft den Bereich ausdrücklich (`replay_0300.py:70`), die JS-Fassung seit P1c ebenso (`SIG_RANGE_R`, `SIG_RANGE_S`). Die Paare oben werden erkannt (Wortlaut nach P1c §5).
4. Nicht markiert: der Ganzzahl-Wächter in `jcs()` (`page.mjs`), weil `VALUES` und `G_VALUES` vorher prüfen.

**Korrektur gegenüber P1b:** `SIG_REC_RANGE` und `SIG_ECDSA` galten als äquivalent. Das stimmte nur für Signaturen mit einem echten Testschlüssel. Mit einem aus `(r, s, recovery_id)` zurückgerechneten Schlüssel nimmt `verifyPage` ohne `SIG_REC_RANGE` die `recovery_id` 4 an (S07), und ohne `SIG_ECDSA` (bei fehlender Bereichsprüfung) `s = 1 + n` (S05). Befund ChatGPT-Nachtrag P1d §7.

**Stufe 2, Operator-Mutanten** (P1c §2.7): `node history-replay/mutate2.mjs` ändert jedes Vorkommen eines Operators im Code von `replay.mjs` und `page.mjs` einzeln (`===`↔`!==`, `>`↔`>=`, `<`↔`<=`, `&&`↔`||`, `!` entfernt, `i > 0`→`i > 1`, `i === 0`→`i === 1`, `+ 1`→`+ 2`, `500000000`→`499999999`/`500000001`). Kommentare, Zeichenketten und Regex-Literale bleiben unberührt. Jeder Mutant läuft in einem eigenen Prozess mit Zeitlimit 30 s. Ergebnis: **163 von 170 erkannt, 7 äquivalent (begründet), 0 überleben.** Überlebende, vollständig:

| Stelle (Stand dieses Commits) | Mutation | Begründung |
|---|---|---|
| `replay.mjs:30` (`keyOk`) | `x < FP` → `x <= FP` | unterscheidet sich nur bei `x = p`; dann ist `y² = 7`, und 7 ist kein Quadrat mod `p` (geprüft in JS und Python), also lehnt `keyOk` ohnehin ab |
| `replay.mjs:58` (`byHeightHash`) | `>` → `>=`, `<` → `<=` | Sortierung der GENESIS-Einträge; unterscheidet sich nur bei gleichem `page_hash`, also bytegleichen Seiten in derselben Höhe; die ergeben in jeder Reihenfolge dieselben Writer und denselben Eigentümer |
| `page.mjs:37` (`SIG_RANGE_R`) | `r >= N` → `r > N` | lässt nur `r = n` zusätzlich zu; `ECDSA.verify` lehnt ab |
| `page.mjs:37` | `\|\|` → `&&` | die Bereichsprüfung greift nie; wie `SIG_RANGE_R` abgeschaltet in Stufe 1 (redundant zu `SIG_ECDSA`, Paar erkannt) |
| `page.mjs:38` (`SIG_RANGE_S`) | `s >= N` → `s > N` | lässt nur `s = n` zusätzlich zu; `ECDSA.verify` lehnt ab |
| `page.mjs:38` | `\|\|` → `&&` | wie `SIG_RANGE_S` abgeschaltet in Stufe 1 |

Für `r <= 1`, `s <= 1` und `rec >= 3` kamen die gültigen Signaturvektoren S11 (`r = s = 1`) und S12 (`recovery_id` 3) hinzu; sie überlebten im ersten Lauf (149 von 157).

**Abgleich mit Groks Stufe** (P1c §2: 138 Mutanten, 12 Überlebende, davon 8 äquivalent): Die dort genannten Stellen zum Stand `4223b73` sind `replay.mjs:38` (`G_LATER_BOOK`), `:76` (`RECOVERY_NO_R`), `:102` (`R_DECREASE`), `page.mjs:13` (Ganzzahl-Wächter in `jcs`), `:30` (`SIG_FORMAT`), `:35` (`SIG_REC_RANGE`), `:36` (`SIG_ECDSA`). In Stufe 1 und 2 hier überleben davon nur `RECOVERY_NO_R` und `SIG_ECDSA` (begründet); `SIG_REC_RANGE` wird jetzt erkannt (S07). Groks Protokoll und Operatormenge liegen mir nicht vor; welche seiner 12 Mutanten welchen Stellen entsprechen, kann ich nicht zuordnen **[unsicher]** (Befund ChatGPT-Nachtrag P1d §8).

Die erste Runde (P1b) ließ `BOOK_MISSING`, `F_R`, `F_CREATE_TYPE` und `F_NEW_OWNER` überleben; dafür kamen 084–087 hinzu (`payload: null`, `R` als Zeichenkette, CREATE ohne Buch mit `book_id` `null`).

---

## 8. Grenzen (Kriterium A7) und nicht Modelliertes

1. **Aktualität der Spitze:** Der Replay beweist die Gültigkeit bis zur letzten vorgelegten Seite, **nicht**, dass es keine neuere gibt (DEC-001; RFC-0300 §17 Punkt 6a).
2. **Interpreter ist nicht Knoten:** Script-Tests laufen im `Spend`-Interpreter von `@bsv/sdk` (RFC-0300 §16a). `höhe > R` ist auf keinem Knoten getestet (P3-A).
3. **Blockhöhen** werden nicht auf Anstieg geprüft (eine Seite bei Höhe 50 nach einer bei 101 wäre gültig). Auf der Kette folgt die Reihenfolge aus der Ausgabe-Kette; in den Vektoren sind die Höhen frei gesetzt. Nicht modelliert.
4. **Genesis-Kette:** `page_number`, `prev_page_hash` und Ausgabe-Bindung der GENESIS-Seiten werden nicht geprüft; ihre Recovery-Felder werden seit Beschluss B geprüft (129–143), das übrige Genesis-Schema ist offen (RFC-0300 §17 Punkt 5). Nicht festgelegt.
5. **Nicht abgedeckt:** Multisig-`RA` (P2-B); Zustand eines ganzen Buchs (§10.4); Reorg (§11 Punkt 4, DEC-007), keine eigene Behandlung erfunden.
