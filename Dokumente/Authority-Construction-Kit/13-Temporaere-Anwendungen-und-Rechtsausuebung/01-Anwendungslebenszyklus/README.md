# Lebenszyklus einer temporären Anwendung

**Status:** konzeptionell, kein ausführbares Format.

Ein Herausgeber veröffentlicht eine signierte Anwendung mit Zweck, Zielgruppe, Vertrauensnachweis, benötigten Berechtigungen und offizieller Gültigkeitsperiode. Der Nutzer bzw. ein zulässiger Rechtsvorgang erteilt genau diese Rechte. Die Anwendung läuft isoliert, erhält nur explizit freigegebene Objekte und erzeugt zulässige Nachweise.

Phasen: Veröffentlichung → Herkunftsprüfung → Berechtigungsprüfung → Aktivierung → Ausführung → Abschluss oder Widerruf → Ende operativer Rechte → Archivierung zulässiger Unterlagen.

Offen: sichere Laufzeit/Sandbox, Code-Review, Updates, Revocation, Uhr-/Zeitquelle, Offline-Verhalten, Barrierefreiheit, Absturz, Einspruch, Schutz vor Datenabfluss. Eine Signatur bestätigt Herkunft, nicht automatisch sichere Software.

[Zurück](../README.md).
