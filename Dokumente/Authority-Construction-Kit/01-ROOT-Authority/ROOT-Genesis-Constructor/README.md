# ROOT Genesis Constructor – erste Entwicklungsstufe

**Stand:** 11.12.2026 · **Status:** Entwurf, nicht normativ, keine produktive Software.

Ziel: Ein plattformübergreifendes Construction Kit zur einmaligen Gründung einer persönlichen ROOT Authority und des Genesis-Datensatzes eines BCAFS-Dateisystems. Es verarbeitet öffentliche Schlüssel, Besitznachweise, Berechtigungsregeln, Signaturaufträge und Nachweise. Es erzeugt, importiert oder verwahrt keine privaten ROOT-Schlüssel. Private Schlüssel entstehen in den jeweiligen Hardware-Signierern und bleiben dort.

## Festgehaltene Anforderungen aus dem Dialog

- Eine erste Mikrotransaktion bindet die persönliche Identität an eine Bitcoin-Adresse. Der Identitätsnachweis ist geschützt; der geeignete eID-Dienst und dessen Beweisformat sind noch offen.
- Die identitätsgebundene Adresse finanziert die Gründung. Eine Zahlung allein beweist weder Identität noch Eigentum; die Bindung an den konkreten Vorgang ist gesondert nachzuweisen.
- Mindestens zwei unabhängig erzeugte, gleichberechtigte Gründungsschlüssel signieren denselben Genesis-Inhalt. Der Benutzer darf mit mehr Schlüsseln beginnen.
- Nach Gründung besitzt jeder als ROOT registrierte Schlüssel unabhängig volle Dateisystembefugnisse. Regeln für Änderungen an der Autoritätsstruktur sind separat festzulegen.
- Erste Android-StrongBox ist bereits Bestandteil der Genesis. Rollen weiterer Geräte sind explizit zuzuweisen; keine automatische Gleichstellung von Passkeys und Hardware-ROOTs.
- BCAFS speichert keine privaten Schlüssel. Ledger-ROOT-Schlüssel sollen nicht aus den Wallet-Recovery-Wörtern abgeleitet sein. Wegwerfschlüssel und dauerhaft autorisierte Schlüssel sind getrennte Rollen; genaue Löschfolge bleibt zu klären.
- Gerichtliche Recovery ist höchstpersönlich, durch einen amtlichen Nachweis und erneute eID sowie HUSKY-PIN geschützt. Gerichtliche Instanz hat keine Dateizugriffsrechte. Neue persönliche Schlüssel ersetzen verlorene Schlüssel.
- Namens- und Ausweisänderungen werden als verifizierbare Folgeereignisse behandelt. Steuer-ID und Sozialversicherungsnummer sind nur zu prüfende Identitätsattribute, keine Geheimnisse; keine Veröffentlichung dieser Daten.
- Rechtsnachfolge, Rückfallrecht und Entschlüsselungs-Recovery sind getrennt von gewöhnlicher Geräteaufnahme.
- BSV ist die erste Träger-Blockchain, das Konzept soll nicht prinzipiell an sie gebunden sein.

## Arbeitspakete

1. [Gründungszeremonie](01-Gruendungszeremonie.md)
2. [Hardwareadapter](02-Hardwareadapter.md)
3. [Abnahme und offene Spezifikationspunkte](03-Abnahme-und-Freigaben.md)

## Grenze

Dieses Kit ist eine Spezifikationsvorbereitung gemäß ADR-0013; kein tatsächlicher Genesis-Broadcast, kein Hardware-Build, keine Schlüsselgenerierung, keine produktive eID-Anbindung. RFC-0301 betrifft Release-/Signierautorität und wird nicht stillschweigend zur persönlichen ROOT umdefiniert. ADR-0017 (eID nicht in RFC-0301 v1) bleibt unverändert.

Herkunft: Dialog 09.–11.12.2026, insbesondere die erneute Gründungsdiskussion vom 11.12.2026; Struktur und Abnahmefragen redaktionell von ChatGPT. Keine persönlichen Identifikationsdaten übernommen.

[ROOT Authority](../README.md) · [ADR-0013](../../../../docs/decisions/0013-erst-rfcs-dann-implementierung.md)
