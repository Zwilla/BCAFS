# ADR-0025: Voreinstellung 2 von 3 für alle ROOT-Handlungen, auch Dateioperationen

- **Status:** angenommen
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - löst Widerspruch W-1 der [Logik- und Konsistenzanalyse](../architecture/BCAFS-Logik-und-Konsistenzanalyse.md);
  - bestätigt den Satz in [ADR-0023](0023-root-zwei-von-drei-gestufte-gruendung.md) „jede ROOT-Handlung mit 2 von 3“ als Voreinstellung;
  - der Rahmen bleibt [ADR-0024](0024-quorum-privat-frei-unternehmen-stand-der-technik.md): Privatpersonen frei, Unternehmen nach Stand der Technik.
- **Abweichung:** Weicht von der Voreinstellung im Authority Construction Kit ab. Siehe Konsequenzen.

## Kontext

Das Construction Kit sagt: „Jeder registrierte ROOT-Schlüssel kann anschließend unabhängig seine vollen Dateisystembefugnisse ausüben“. Das steht in der Gründungszeremonie, Z. 24, und im README des ROOT Genesis Constructor, Z. 12. ADR-0023 sagte dagegen „jede ROOT-Handlung mit 2 von 3“.

Zur Wahl stand die Voreinstellung, die der Assistent einer Privatperson vorschlägt:

- **a:** Strukturänderungen 2 von 3, Dateioperationen 1 von 3;
- **b:** alles 2 von 3; die Privatperson darf auf 1 von 3 senken.

## Entscheidung

Wortlaut: „Natürlich bin ich für b, wie du merkst ich war gerade hin und hergerissen aber b ist die richtige Entscheidung“. Davor hatte Michael kurz „B“, dann „A“ geschrieben. Es gilt die letzte, begründete Nachricht.

## Konsequenzen

- **Voreinstellung:** Jede ROOT-Handlung braucht 2 von 3 Signaturen, Dateioperationen eingeschlossen. Ein gestohlener Ledger mit PIN genügt dann allein für nichts.
- **Privatperson:** Sie kann Dateioperationen bewusst auf 1 von 3 senken (ADR-0024). Der Assistent warnt dabei: Ein einzelner gestohlener Ledger genügt dann für alle Dateioperationen.
- **Unternehmen:** Senken nur, wenn der Stand der Technik es zulässt (ADR-0024).
- **Alltag:** Für Dateioperationen müssen zwei Ledger bereitliegen, etwa am USB-Hub. Wie das mit getrennter Aufbewahrung zusammengeht, ist offen. Delegation an die untere Ebene (RFC-0301, HUSKY) ist ein möglicher Weg. Das wird in der RFC des ROOT-Registers geklärt.
- **Construction Kit:** Gründungszeremonie Z. 24 und Constructor-README Z. 12 widersprechen der Voreinstellung. Beide Stellen bleiben bis zu Michaels Freigabe unverändert.

## Quelle

Nachrichten von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026.
