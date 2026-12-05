# ADR-0006: Pseudocode wird echter Code, ENDED zuerst (Punkt D)

- **Status:** angenommen
- **Datum:** 3. Dezember 2026, 23:32 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

RFC-0300 §10.1 beschrieb den Replay als Pseudocode, der von der Referenz abweichen konnte.

## Entscheidung

Wortlaut: „D: Der Pseudocode wird zu echtem Code, Ended zu erst lassen.“

## Konsequenzen

§10.1 enthält die Funktion `replay()` aus `Testumgebungen/history-replay/replay.mjs` Zeichen für Zeichen; `rfc_code.mjs` prüft die Übereinstimmung. `ENDED` wird vor allen anderen Prüfungen geprüft. Ändert sich die Zeilenlage, sind die Verweise in §16a nachzuführen.

## Quelle und Fundstellen

- Commit `0013380`
- RFC/RFC-0300.md:237, :240–305
- Testumgebungen/history-replay/rfc_code.mjs
