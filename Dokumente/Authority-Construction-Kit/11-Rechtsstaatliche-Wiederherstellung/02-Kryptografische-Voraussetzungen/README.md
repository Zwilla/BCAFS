# Kryptografische Voraussetzungen und Grenzen

**Status:** Forschungsauftrag; kein gewähltes Verfahren.

Trenne Authority Keys (Befugnis), Data Encryption Keys (Inhalte) und unabhängige Recovery-Mittel. Ist jedes Entschlüsselungsgeheimnis einschließlich aller Recovery-Mittel endgültig verloren, ist Wiederherstellung nicht möglich. Die Formulierung „alle Schlüssel verloren“ meint alle persönlichen Zugriffsmittel; ein zuvor eingerichteter unabhängiger Recovery-Pfad muss noch funktionieren.

Ziel: weder Staat noch einzelner Dienstleister noch einzelner Wächter kann allein entschlüsseln. Mögliche Forschungsrichtungen sind verteilte Freigaben, Threshold-Kryptografie und geschützte Neuverschlüsselung. Keine dieser Varianten ist gewählt oder als sicher nachgewiesen.

Prüfaufträge: Kollusion, Insider, falsche gerichtliche Nachweise, kompromittierte eID-Dienste, verlorene Recovery-Anteile, Verfügbarkeit, Schlüsselrotation, Metadatenkorrelation und langfristige Algorithmusmigration. Der Staat bestätigt Befugnis; er darf nicht allein die technische Kontrolle übernehmen.

Gerichtliche Einsicht ist ein getrennter Zweck. Eine zusätzliche Zugriffsfunktion erzeugt eigene Angriffspfade und darf nicht als versteckter Generalschlüssel realisiert werden.

[Zurück](../README.md).
