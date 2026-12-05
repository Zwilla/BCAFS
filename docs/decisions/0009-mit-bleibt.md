# ADR-0009: MIT bleibt; Rechte Dritter werden gesondert benannt

- **Status:** angenommen
- **Datum:** 5. Dezember 2026, 02:39 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Für die optionale BCA-Funktion bestehen möglicherweise Schutzrechte der nChain-Gruppe. Gefragt war, ob die Projektlizenz gewechselt werden soll; Apache-2.0 würde Patente Dritter nicht abdecken.

## Entscheidung

Wortlaut: „Ja, MIT bleibt, mach es so“. Rechte Dritter an optionalen Funktionen stehen in `RECHTE-DRITTER.md`: Solche Funktionen sind standardmäßig aus; wer sie über Testzwecke hinaus einschaltet, erwirbt die Rechte selbst.

## Konsequenzen

`LICENSE` erhält einen Hinweis auf `RECHTE-DRITTER.md`, die selbst kein Teil der Lizenz ist. Der Maintainer erklärt, keine Patente zu halten oder geltend zu machen.

## Quelle und Fundstellen

- Commit `d719eff`
- RECHTE-DRITTER.md:4, :22–28
- LICENSE (Kopfhinweis)
