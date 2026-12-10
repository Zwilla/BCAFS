# 05 – BCAFS-Datenmodell und lokale Souveränität

**Status:** Bestehende Grundlagen und ACK-Integrationsfragen.

BCAFS ist Blockchain Canonical Addressed File System. History Book dokumentiert gültige Zustandsübergänge; Interest Book erfasst flüchtiges Interesse. Content Addressing unterscheidet Inhaltsversion und stabile Entität. Manifeste, Chunks, Verschlüsselung und Speicher-Locator sind nach den jeweiligen RFCs zu behandeln.

## Eigener Datensatz
Ein Benutzer soll seinen geschützten BCAFS-Datensatz aus den verfügbaren Speicherquellen wiederfinden, herunterladen, prüfen und lokal synchronisieren können. Der Eigentümer bestimmt den lokalen Speicherort. Der Datensatz muss im dokumentierten Format auch ohne ursprüngliche App oder Provider exportierbar und wiederherstellbar sein. Blockchain-Verankerung ersetzt keine Datenverfügbarkeit.

## Vorgeschlagenes ACK-Modell
Öffentliche minimale Zustandsnachweise und getrennte, verschlüsselte private Evidenzobjekte (Gründungsurkunde, Atteste, Meldebescheinigung). Identitäts- und Inhaltsreferenzen auf Korrelationsrisiken prüfen. Keine persönliche Dokumentkopie öffentlich verankern. Replikation, Archivpaket, Schlüssel- und Datenbackup getrennt testen.

## Vertiefung
Kanonisches Manifest/Schema, Versionierung, Genesis, lokale Pfad-/OS-Integration, Verschlüsselung, Zugriff, Widerruf (keine rückwirkende Löschung bereits kopierter Klartexte), Replay, Reorgs und Export/Recovery. BCA optional; keine Zwangsbindung an Zahlungsprotokolle.

[Gesamtdokument](../README.md) · [RFC-0100](../../../RFC/RFC-0100.md) · [RFC-0101](../../../RFC/RFC-0101.md) · [RFC-0102](../../../RFC/RFC-0102.md) · [RFC-0300](../../../RFC/RFC-0300.md)
