# 01 – Persönliche ROOT Authority

**Status:** Konzept, kein verabschiedetes Datenformat.

## Feststellungen
- ROOT Authority #000001 ist die Arbeitsbezeichnung für die erste persönliche Gründung; noch keine vergebene Register-ID.
- Deutscher Personalausweis besiegelt die Identität (ADR-0014). Ein neuer Ausweis muss auch mit neuem Schlüssel eingebunden werden können.
- Ledger als vorgesehener ROOT-Hardwarekandidat; genaue App, Kurve und Ableitungspfad sind noch nicht verifiziert oder festgelegt.
- HUSKY übt delegierte Autorität aus; ROOT und RFC-0301-Releaseautorität nicht gleichsetzen.

## Gründungsurkunde – zu spezifizierende Felder
Formatversion, Autoritätstyp, öffentliche Schlüsselreferenz, Rechtsraum, Regelwerksreferenz, Nachweis des Schlüsselbesitzes, private Evidenzreferenz, Rotations-/Recovery-Policy. Keine öffentlichen Ausweisdaten. Eine selbst signierte Urkunde ist kein amtliches Attest.

## Identitätsbindung
Offizieller eID-Vorgang und Bindung an einen eindeutigen Challenge-/Schlüsselkontext; späteres prüfbares Attest eines berechtigten Dienstes (Variante B, ADR-0017). Kein aus Ausweisdaten abgeleiteter privater Schlüssel. Ausweis-, Geräte- und Schlüsselwechsel sowie Totalverlust getrennt modellieren.

## Offene Arbeit
Genesis-/ID-Regeln, Urkundenformat, ROOT/HUSKY-Bindung, Hardware-Pfad, Ablauf und Widerruf, Nachweis des Umzugs auf neues Siegel; Rechtswirkung separat klären.

[Gesamtdokument](../README.md) · [ADR-0014](../../../docs/decisions/0014-personalausweis-besiegelt-identitaet.md) · [ADR-0017](../../../docs/decisions/0017-eid-nicht-in-v1.md)

## ROOT Genesis Constructor (11.12.2026)

[Erste Entwicklungsstufe](ROOT-Genesis-Constructor/README.md): Gründungszeremonie, Hardwareadapter und Abnahmekriterien für mehrere unabhängige ROOT-Schlüssel, StrongBox und Apple Secure Enclave. Arbeitsentwurf gemäß ADR-0013; kein produktiver Genesis-Datensatz.
