# ADR-0007: Das Buch wird durch den Gründungshash bestimmt; Felder unverschlüsselt (Punkt E)

- **Status:** angenommen
- **Datum:** 3. Dezember 2026, 23:32 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Der Replay nahm die erste gültig signierte GENESIS der vorgelegten Liste. Eine fremde GENESIS vorne in der Liste konnte ein Buch ungültig machen.

## Entscheidung

Wortlaut: „E: das Buch wird durch den Gründungshash bestimmt, Und wir sagten, dass die Felder alle unverschlüsselt sind.“

Gründungsseite ist die GENESIS-Seite, deren `page_hash` gleich der `book_id` der CREATE-Seite ist. Spätere GENESIS-Seiten zählen in der Reihenfolge (Höhe, `page_hash`). Alle Felder einer Seite sind unverschlüsselt.

## Konsequenzen

Die Reihenfolge der vorgelegten Liste spielt keine Rolle mehr. Vertrauliches steht nur im verschlüsselten Inhalt. Vektoren 124–128.

## Quelle und Fundstellen

- Commit `4b04261`
- RFC/RFC-0300.md:322
- RFC/Testvektoren-RFC-0300.md:94–107 (Zeile E)
