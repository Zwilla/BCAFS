# Abnahme und Freigaben vor produktiver Gründung

**Status:** vorgeschlagene Prüfliste, nicht ausgeführt.

## Erste Entwicklungsstufe: vollständig lokale Gründungsprobe
- 0 oder 1 Gründer: ablehnen; mindestens 2 verschiedene öffentliche Schlüssel und gültige gemeinsame Gründungssignaturen: für Testprofil prüfen.
- Identischer Schlüssel zweimal, ungültige Signatur, anderer Genesis-Hash, falscher Netzwerk-/Challenge-Kontext, Rollenmanipulation: ablehnen.
- Nachträgliche Änderung einer Gründungsregel: erneute Signatur erforderlich.
- Erste StrongBox muss registriert sein; tatsächliche ROOT- oder HUSKY-Rolle vorab bestimmen.
- Apple-Geräte einzeln prüfen; synchronisierter Passkey zählt nicht automatisch als unabhängiger Hardware-Schlüssel.
- Export/Import und unabhängige Prüfung müssen ohne Zugriff auf private Schlüssel funktionieren.
- Testprofil darf niemals als staatlich bestätigte Genesis oder produktive Authority erscheinen.

## Vor produktiver Implementierung/Freigabe
1. Genesis-ID, kanonisches Format, Domain Separation, Signaturprofile und BSV-Trägerformat in RFC klären.
2. Rechte nach Gründung von Änderungen an der ROOT-Struktur trennen. Frühere 5-von-6-/Fristen-Idee sowie Mutter-/Vateradresse und Erbfolge anhand Originalfestlegungen rekonstruieren, nicht mit RFC-0301 gleichsetzen.
3. eID-Dienst und rechtlich verwertbare Bindung an Identitätsanker konkret bestätigen.
4. Gerichtliche Recovery ohne Datenrechte der Instanz, erneute eID, HUSKY-PIN und neuer Hardware-Key: Bedrohungsmodell und Zuständigkeitsnachweis. Ein autorisiertes neues Signaturschlüsselpaar entschlüsselt keine alten Daten. Vorab unabhängige Daten-Recovery-Struktur erforderlich.
5. Prüfen, ob ein verlorener oder kompromittierter vollberechtigter ROOT-Schlüssel Widerruf verhindern kann. Konflikte, Replay, Rollback, Verlust aller Geräte, Nachlass und Quorumreduktion testen.
6. Festlegen, welche Nachweise öffentlich, privat verschlüsselt oder nur als geschützte Commitments gespeichert werden. Steuer-ID/Sozialversicherungsnummer und dauerhafte Blockchain-Personenbezüge rechtlich prüfen.
7. Keine Mainnet-Gründung, keine echten Gelder und keine unwiderrufliche Löschung von Schlüsseln vor Spezifikationsfreigabe, Hardwareprüfung und unabhängiger Verifikation.

Bestehende ADRs bleiben unverändert. ADR-0013 verlangt RFCs vor davon abhängiger Implementierung. Dieses Dokument stellt weder eine neue ADR noch einen getesteten Prototyp dar.

[Übersicht](README.md)
