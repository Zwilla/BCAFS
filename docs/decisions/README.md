# Beschlüsse (Architecture Decision Records)

Jeder Beschluss des Maintainers steht hier als eigene Datei im Format nach Michael Nygard (Titel, Status, Kontext, Entscheidung, Konsequenzen, Quelle). **Gesammelt, nicht erfunden:** Jeder Eintrag zitiert den Wortlaut und nennt Commit und Fundstelle. Beschlüsse, deren Wortlaut unklar ist, stehen in [_offene-beschluesse.md](_offene-beschluesse.md) und werden erst nach Bestätigung durch Michael Z. (Zwilla) übernommen.

Ein neuer Beschluss bekommt die nächste Nummer. Ein geänderter Beschluss wird nicht überschrieben, sondern durch einen neuen ersetzt (Status „ersetzt durch ADR-…“).

| ADR | Titel | Datum |
|---|---|---|
| [0001](0001-gebuehr-beispielwert.md) | Gebühr 1 sat/kB ist Beispielwert und Betreiberparameter | 3. Dezember 2026 |
| [0002](0002-regeln-nachtrag-p1c.md) | Regeln des History Book aus Nachtrag P1c | 3. Dezember 2026, 14:16–14:23 Uhr (Berlin) |
| [0003](0003-commits-ohne-betreff.md) | Drei Commits ohne Betreffzeile bleiben, wie sie sind (Punkt A) | 3. Dezember 2026, 23:32 Uhr (Berlin) |
| [0004](0004-recovery-pflicht-genesis.md) | Recovery-Pflicht auch für GENESIS-Seiten (Punkt B) | 3. Dezember 2026, 23:32 Uhr (Berlin) |
| [0005](0005-schluesselregel-schreibweise.md) | Schlüssel bleiben, wie sie geschrieben sind (Punkt C) | 3. Dezember 2026, 23:32 Uhr (Berlin) |
| [0006](0006-replay-echter-code.md) | Pseudocode wird echter Code, ENDED zuerst (Punkt D) | 3. Dezember 2026, 23:32 Uhr (Berlin) |
| [0007](0007-buch-durch-gruendungshash.md) | Das Buch wird durch den Gründungshash bestimmt; Felder unverschlüsselt (Punkt E) | 3. Dezember 2026, 23:32 Uhr (Berlin) |
| [0008](0008-format-und-werkzeug-pflicht.md) | Dokumentiertes Format und unabhängiges Werkzeug sind Pflicht (Punkt F) | 3. Dezember 2026, 23:32 Uhr (Berlin) |
| [0009](0009-mit-bleibt.md) | MIT bleibt; Rechte Dritter werden gesondert benannt | 5. Dezember 2026 |
| [0010](0010-keine-telefonnummern.md) | Keine Telefonnummern Dritter | 5. Dezember 2026 |
| [0011](0011-bca-optional.md) | BCA ist für BCAFS nicht tragend, sondern optional | 5. Dezember 2026 |
| [0012](0012-p2b-ausloeser.md) | P2-B (Mehrfachsignatur im Script) ist freigegeben, sobald ein Auslöser gilt | 5. Dezember 2026 |
| [0013](0013-erst-rfcs-dann-implementierung.md) | Erst die RFCs fertigstellen, dann implementieren | 4. Dezember 2026 |
| [0014](0014-personalausweis-besiegelt-identitaet.md) | Der Personalausweis besiegelt die Identität; Umzug bei neuem Ausweis auch mit anderem Schlüssel | 7. Dezember 2026 |
| [0015](0015-rfc-0301-architektur.md) | Architektur des Authority & Recovery Register (RFC-0301) | 7. Dezember 2026 |
| [0016](0016-rfc-0301-o1-o7-o8.md) | RFC-0301: Grenze bei Diebstahl, Rotation, HUSKY v1.0.0 zweistufig | 7. Dezember 2026 |
| [0017](0017-eid-nicht-in-v1.md) | Das eID-Gate ist nicht Teil von RFC-0301 v1; später nach Variante B | 7. Dezember 2026 |
| [0018](0018-p256-eigene-fassung-mit-pruefpaket.md) | P-256-Prüfung im Register mit eigener Fassung, nur mit Pflicht-Prüfpaket | 13. Dezember 2026 |
| [0019](0019-eid-pflicht-gruendung-recovery.md) | eID ist Pflicht bei Gründung und Recovery, mit Ersatzweg | 14. Dezember 2026 |
| [0020](0020-rechtsrahmen-je-land-eid-eu-weit.md) | Jedes Land bringt seinen eigenen Rechtsrahmen mit; eID aus der ganzen EU | 14. Dezember 2026 |
| [0021](0021-zwei-ebenen-nur-ledger-als-root.md) | Zwei Ebenen; ROOT nur aus Ledgern | 14. Dezember 2026 |
| [0022](0022-durchlaufadresse-seed-backup-platten-als-zeugen.md) | Ephemere Durchlaufadresse, letztes Backup im Ledger-Seed, Festplatten als Zeugen | 14. Dezember 2026 |
| [0023](0023-root-zwei-von-drei-gestufte-gruendung.md) | ROOT mit 2 von 3 Ledgern, gestufte Gründung | 14. Dezember 2026 |
| [0024](0024-quorum-privat-frei-unternehmen-stand-der-technik.md) | Quorum für Privatpersonen frei, für Unternehmen nach Stand der Technik | 14. Dezember 2026 |
| [0025](0025-voreinstellung-alles-zwei-von-drei.md) | Voreinstellung 2 von 3 für alle ROOT-Handlungen, auch Dateioperationen | 14. Dezember 2026 |
| [0026](0026-wegwerfregel-registeraenderung-verbraucht-schluessel.md) | Wegwerfregel: Nur Änderungen am ROOT-Register verbrauchen einen Schlüssel | 15. Dezember 2026 |
| [0027](0027-identitaetsanker-geldquelle-backup-getrennt.md) | Identitätsanker, Geldquelle und letztes Backup sind getrennt | 16. Dezember 2026 |
| [0028](0028-bcafs-enroll-v1-record-platte-aufnehmen.md) | Record-Typ `BCAFS-ENROLL-v1`: eine Platte als Zeugen ins Register aufnehmen (Entwurf) | 16. Dezember 2026 |
| [0029](0029-rotation-aufforderung-eid-frist-zyklus.md) | Rotation mit Aufforderung, eID ab Werk an, Frist und Zyklus wählt der Kunde | 18. Dezember 2026 |
| [0030](0030-durchlaufadresse-script-output.md) | Durchlaufadresse als Script-Output auf BSV (Entwurf) | 18. Dezember 2026 |
