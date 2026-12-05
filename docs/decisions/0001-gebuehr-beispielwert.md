# ADR-0001: Gebühr 1 sat/kB ist Beispielwert und Betreiberparameter

- **Status:** angenommen
- **Datum:** 3. Dezember 2026 (Commit `3500a71` nennt „13:47“, ohne Zeitzone)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

RFC-0300, RFC-0405 und die PQ-Registrierung rechneten mit 100 sat/kB. Gebühren legt jedoch jeder Knotenbetreiber selbst fest; Teranode liefert 1 sat/kB aus.

## Entscheidung

1 sat/kB wird in allen Rechenbeispielen verwendet. Es ist ein **Beispielwert und Betreiberparameter, kein Netzwerkwert**.

## Konsequenzen

Die Gebührenparameter der Seitenerzeugung sind Parameter, keine Konstanten. Der tatsächliche Wert ist in den Messläufen (P3-A) zu bestimmen.

## Quelle und Fundstellen

- Commit `3500a71` („Beschluss Michael 13:47“) und `c20a08d`
- RFC/RFC-0300.md:356
- RFC/RFC-0405.md:145
- docs/identity/PQ-Schluessel-Registrierung.md:122
