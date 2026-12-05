# ADR-0011: BCA ist für BCAFS nicht tragend, sondern optional

- **Status:** angenommen
- **Datum:** 5. Dezember 2026, 13:18 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Bei der Lieferkette (IDEA-033), dem Nebula-Vorschlag und der Netfilter-Lücke CVE-2026-139281 zeigte sich: Sicherheit entsteht durch Signatur und Prüfung beim Empfänger, nicht durch Adresse oder Netz. BCA trägt zur Integrität wenig bei.

## Entscheidung

Wortlaut des Beschlusses: „BCA ist für BCAFS nicht tragend, sondern ein optionales Zusatzmodul. Integrität und Besitz beruhen allein auf Signatur, Hash und Replay.“ Bestätigung: „Ich bestätige hiermit den Beschluss.“

## Konsequenzen

IDEA-024 und DEC-006 von P0 auf P2; IDEA-033 funktioniert ohne BCA; die Browser-Erweiterung erhält einen Grundweg ohne BCA (§4.1), BCA wird §4.1a „optional“. Issue #5 (BCA-Rechte) blockiert nichts mehr.

## Quelle und Fundstellen

- Commits `ee3d962`, `cb918d2`
- Ideen-Werkstatt/BCAFS-Ideenkatalog.md:178
- Browser-Erweiterung/Readme.md:153
- RECHTE-DRITTER.md:38
