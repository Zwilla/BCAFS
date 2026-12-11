# Entwurf – öffentliche BCAFS-Startseite

**Status:** redaktioneller Entwurf; keine veröffentlichte Website.

## Empfohlener Seitentitel

BCAFS (Blockchain Canonical Addressed File System) – Open Protocol

## Kurzdefinition

BCAFS (Blockchain Canonical Addressed File System) is an open protocol for digital objects, verifiable history, content addressing, ownership proofs, discovery and authorized access. It separates the storage of data from the verification of state and authorization.

BCAFS (Blockchain Canonical Addressed File System) ist ein offenes Protokoll für digitale Objekte, überprüfbare Historien, Inhaltsadressierung, Besitznachweise, Discovery und autorisierten Zugriff. Es trennt Datenspeicherung von der Prüfung gültiger Zustände und Berechtigungen.

**Leitbild:** Mein digitaler Lebensraum innerhalb meiner Rechtsstaatlichkeit.

## Inhalt und Navigation

- [Quellrepository](https://github.com/Zwilla/BCAFS)
- [Kernprotokoll und RFCs](https://github.com/Zwilla/BCAFS/tree/main/RFC)
- [Authority Construction Kit](https://github.com/Zwilla/BCAFS/tree/main/Dokumente/Authority-Construction-Kit)
- [Leitbild](https://github.com/Zwilla/BCAFS/blob/main/Dokumente/Authority-Construction-Kit/00-Kernidee/01-Leitbild.md)

Projektstatus: Entwicklung; einzelne RFCs haben eigene Reifegrade. Der digitale Lebensraum einschließlich rechtsstaatlicher Recovery und autonomer Wirtschaftsteilnehmer ist ein Konzept, keine fertig implementierte Funktion.

## Vorgeschlagenes JSON-LD

Die folgende Vorlage definiert den Begriff und referenziert den existierenden Quellcode. In die spätere HTML-Seite als script mit Typ application/ld+json einfügen. IDs und Repository-URL sind bereits vorhandene Referenzen; die spätere veröffentlichte Projektseiten-URL erst nach Einrichtung ergänzen.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "DefinedTerm",
      "@id": "https://github.com/Zwilla/BCAFS#bcafs",
      "name": "Blockchain Canonical Addressed File System",
      "alternateName": "BCAFS",
      "termCode": "BCAFS",
      "description": "Open protocol for digital objects, verifiable history, content addressing, ownership proofs, discovery and authorized access.",
      "url": "https://github.com/Zwilla/BCAFS"
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": "https://github.com/Zwilla/BCAFS#source-code",
      "name": "BCAFS (Blockchain Canonical Addressed File System)",
      "codeRepository": "https://github.com/Zwilla/BCAFS",
      "url": "https://github.com/Zwilla/BCAFS",
      "about": {"@id": "https://github.com/Zwilla/BCAFS#bcafs"}
    }
  ]
}
```

[DefinedTerm](https://schema.org/DefinedTerm) · [SoftwareSourceCode](https://schema.org/SoftwareSourceCode) · [Google structured data introduction](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data).

Kein versprochenes Rich Result oder Knowledge Panel. Markup vor Veröffentlichung validieren und mit sichtbarem Inhalt abgleichen.

[Zurück](README.md).
