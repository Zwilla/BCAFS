# ADR-0004: Recovery-Pflicht auch für GENESIS-Seiten (Punkt B)

- **Status:** angenommen
- **Datum:** 3. Dezember 2026, 23:32 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Objektseiten außer DELETE mussten `recovery_authority` und `recovery_deadline` tragen, GENESIS-Seiten nicht. Ohne Recovery wäre ein Buch nach Verlust des Eigentümerschlüssels eingefroren.

## Entscheidung

Wortlaut: „B: Genau, es gilt diese einzige Regel.“ Die Regel lautet: jede Seite außer `DELETE_OBJECT`, auch jede GENESIS-Seite, trägt beide Felder. Nach `R` darf die `recovery_authority` der zuletzt gezählten GENESIS-Seite die nächste schreiben (frühestens `R + 1`).

## Konsequenzen

Gründungsseite ohne Felder: Buch ungültig (`FIELDS`); spätere Seite ohne Felder: übergangen. Vektoren 129–143. Die Machtfrage (RA erhält das ganze Buch) gehört zu P2-B.

## Quelle und Fundstellen

- Commit `0f9b6ad`
- RFC/RFC-0300.md:162, :164, :457
- RFC/Testvektoren-RFC-0300.md:94–107 (Zeile B)
