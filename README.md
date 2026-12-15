# BCAFS (Blockchain Canonical Addressed File System)

---

**Historie. Interesse. Besitz. Zugriff.**

Projektwebsite (Veröffentlichung über GitHub Pages vorgesehen): [zwilla.github.io/BCAFS/](https://zwilla.github.io/BCAFS/) · [HTML-Quellen](docs/index.html) · [Authority Construction Kit](Dokumente/Authority-Construction-Kit/README.md)

> Einfach erklärt: [BCAFS in Leichter Sprache](docs/BCAFS-in-Leichter-Sprache.md) · Leitbild: [Vision von BCAFS](docs/Vision.md) · [Beschlüsse](docs/decisions/README.md)

BCAFS ist ein offenes Protokoll für digitale Objekte, Besitznachweise, Historienführung, Discovery und autorisierten Zugriff.

Der Grundsatz lautet:

> Die Blockchain definiert die Wahrheit.
>
> Der Speicher hält die Daten.
>
> BCAFS definiert die Regeln.

---

# Warum BCAFS?

Heute sind digitale Systeme getrennt:

```text
Identität
≠
Besitz
≠
Speicherung
≠
Zahlung
≠
Zugriff
```

BCAFS verbindet diese Bereiche über ein gemeinsames Ereignismodell.

---

# Die Grundidee

BCAFS betrachtet digitale Objekte als eine Folge von Zustandsänderungen.

Nicht:

```text
Datei
```

sondern:

```text
Objekt
+
Historie
+
Besitzer
+
Berechtigungen
```

---

# Die Blockchain

BCAFS speichert nicht zwangsläufig alle Inhalte auf der Blockchain.

Die Blockchain speichert:

- Historie
- Zeitstempel
- Besitzwechsel
- Berechtigungsänderungen
- Nachweise

Die Inhalte können überall liegen:

```text
SSD

IndexedDB

OPFS

NAS

Objektspeicher

Cold Storage

QR-Transfer
```

---

# Das History Book

Das History Book beantwortet:

> Was existiert?

Beispiel:

```text
CREATE_OBJECT

UPDATE_OBJECT

TRANSFER_OBJECT

GRANT_ACCESS

REVOKE_ACCESS

DELETE_OBJECT
```

Der aktuelle Zustand ergibt sich immer aus der vollständigen Historie.

---

# Das Interest Book

Das Interest Book beantwortet:

> Was wird gerade benötigt?

Im Gegensatz zum History Book ist es flüchtig.

Es basiert auf vier Datagrammtypen:

```text
ANNOUNCE

DIGEST

ACK

RESYNC
```

Interessen verfallen automatisch, wenn sie nicht erneuert werden.

---

# Besitzmodell

Besitz wird definiert durch:

```text
Signatur
+
Historie
+
aktuellen Zustand
```

Nicht durch den Speicherort.

---

# Objektmodell

Beispiel:

```json
{
  "object_id": "bcafs:file:<content_hash>",
  "content_hash": "...",
  "merkle_root": "...",
  "version_number": 1,
  "previous_version": null
}
```

Jede Version hat ihre eigene, inhaltsbasierte ObjectID (siehe [RFC-0102](RFC/RFC-0102.md)).

---

# BCAFS und Zahlungen

BCAFS kann mit Zahlungsprotokollen wie x402 oder BRC-121 (HTTP 402 auf BSV, [BSV Docs](https://bsvblockchain.com/docs/concepts/architecture/#how-an-api-charges-for-a-request)) kombiniert werden. Zahlungen sind nicht Teil des Dateisystem-Kerns (siehe [RFC-0402](RFC/RFC-0402.md)).

Dann entsteht:

```text
Interesse
↓
Zahlung
↓
Berechtigung
↓
Zugriff
```

---

# BCAFS und Identität

BCAFS schreibt keine Identitätsquelle vor.

Mögliche Quellen:

```text
Passkeys

eID

Wallet-Schlüssel

Unternehmenszertifikate

zukünftige Systeme
```

---

# Datenschutz

BCAFS folgt einem einfachen Prinzip:

> Nachweisen statt offenlegen.

On-Chain:

✅ Hashes

✅ Signaturen

✅ Besitznachweise

Off-Chain:

✅ personenbezogene Daten

✅ Dokumentinhalte

✅ vertrauliche Informationen

---

# Aktuelle RFCs

| RFC | Titel | Status |
|---|---|---|
| [RFC-0001](RFC/RFC-0001.md) | BCAFS Kernprotokoll | Review Candidate |
| [RFC-0100](RFC/RFC-0100.md) | Manifest Format | FINAL v1.5 |
| [RFC-0101](RFC/RFC-0101.md) | Chunk Format (AES-256-GCM, kompatibel mit BRC-369) | FINAL v2.1 |
| [RFC-0102](RFC/RFC-0102.md) | Content Addressing | FINAL v1.0 |
| [RFC-0103](RFC/RFC-0103.md) | Directory Manifest Format | DRAFT v0.1 |
| [RFC-0105](RFC/RFC-0105.md) | Lieferweg UHRP (Locator, Hosts, Verlängerung) | DRAFT v0.1 |
| [RFC-0300](RFC/RFC-0300.md) | History Book (eine Kette pro Objekt, Replay, Recovery, Verfügbarkeit, Script oder Replay, Archivpaket, Testvektoren) | DRAFT v0.7 |
| [RFC-0301](RFC/RFC-0301-Authority-Recovery-Register.md) | Authority & Recovery Register (Signier-Autorität, Wächter, Dead-Man's-Switch, eID-Gate) | DRAFT v0.1, nicht normativ |
| [RFC-0302](RFC/RFC-0302-Hashbasiertes-Backup-Schloss.md) | Hashbasiertes Schloss (Lamport) für das letzte Backup der ROOT | DRAFT v0.1, nicht normativ |
| [RFC-0402](RFC/RFC-0402.md) | Ökonomische Autorisierung (optionale Erweiterung, nicht Kern) | ALPHA |
| [RFC-0403](RFC/RFC-0403.md) | Interest Layer | ALPHA |
| [RFC-0404](RFC/RFC-0404.md) | Freigabe, Auslieferung und Wiederherstellung (auf BRC-369) | DRAFT v0.1 |
| [RFC-0405](RFC/RFC-0405.md) | Zeitlich begrenzte, exklusive Freigabe | DRAFT v0.10 |

Testvektoren: [RFC/Testvektoren.md](RFC/Testvektoren.md), [RFC/Testvektoren-RFC-0403.md](RFC/Testvektoren-RFC-0403.md), berechnete Werte in [RFC/Testvektoren-0100-0102.md](RFC/Testvektoren-0100-0102.md)

Gegenproben und Interpreter-Tests: [Testumgebungen/](Testumgebungen/README.md)
Referenz-Implementierung (Chunk-Pipeline): [reference/bcafs-pack/](reference/bcafs-pack/README.md)
Ideenkatalog (projektübergreifend, Arbeitsdokument): [Ideen-Werkstatt/BCAFS-Ideenkatalog.md](Ideen-Werkstatt/BCAFS-Ideenkatalog.md), [Teil 2](Ideen-Werkstatt/BCAFS-Ideenkatalog-Teil-2.md)

---

# Entwicklungsstand

Der aktuelle Stand ist:

```text
Alpha 0.1
```

BCAFS – Blockchain Canonical Addressed File System

Copyright (c) 2026 BCAFS-Mitwirkende

Lizenz: MIT

Patente und Rechte Dritter an optionalen Funktionen: siehe [RECHTE-DRITTER.md](RECHTE-DRITTER.md)

Mitwirkende: siehe [CONTRIBUTORS.md](CONTRIBUTORS.md)


BCAFS wird nach dem Prinzip entwickelt:

> Die Spezifikation verwendet bereits das eigene Format.

Die RFCs sollen langfristig selbst als BCAFS-Objekte veröffentlicht werden.

---

# Leitprinzip

> Das History Book beantwortet:
>
> „Was existiert?“
>
> Das Interest Book beantwortet:
>
> „Was wird benötigt?“
>
> Die Blockchain beantwortet:
>
> „Was ist wahr?“
>

---

