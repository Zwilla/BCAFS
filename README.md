# BCAFS
Blockchain Canonical Addressed File System

---

# BCAFS
## Blockchain Canonical Addressed File System

**Historie. Interesse. Besitz. Zugriff.**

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
  "objectId": "bcafs:sha256:...",
  "contentHash": "...",
  "merkleRoot": "...",
  "version": 1
}
```

---

# BCAFS und Zahlungen

BCAFS kann mit Zahlungsprotokollen wie x402 kombiniert werden.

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

```text
RFC-0001
BCAFS Kernprotokoll

RFC-0402
Ökonomische Autorisierung

RFC-0403
Interest Layer
```

---

# Entwicklungsstand

Der aktuelle Stand ist:

```text
Alpha 0.1
```

BCAFS – Blockchain Canonical Addressed File System

Copyright (c) 2026 BCAFS-Mitwirkende

Lizenz: MIT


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

