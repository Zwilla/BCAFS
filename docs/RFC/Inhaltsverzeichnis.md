```markdown
# RFC-Verzeichnis

Willkommen im RFC-Verzeichnis von **BCAFS (Blockchain Canonical Addressed File System)**.

Hier befinden sich sämtliche Spezifikationen des BCAFS-Standards.

BCAFS wird nach dem Prinzip:

> RFC zuerst.
>
> Referenzimplementierung danach.

entwickelt.

Jede Änderung am Protokoll beginnt als RFC.

---

# Ziel der RFCs

Die RFCs definieren:

- Objektmodell
- Besitzmodell
- Historienmodell
- Interest Layer
- Autorisierung
- Zahlungsintegration
- Identitätsbindung
- Discovery
- Sicherheitsmodell

Eine Implementierung gilt nur dann als BCAFS-kompatibel, wenn sie die entsprechenden RFCs korrekt umsetzt.

---

# RFC-Status

Jeder RFC besitzt einen Status.

## ALPHA

Frühe Idee.

Kann sich jederzeit ändern.

```text
Status: ALPHA
```

---

## DRAFT

Ausformulierte Spezifikation.

Öffentliche Diskussion erwünscht.

```text
Status: DRAFT
```

---

## REVIEW

Technisch weitgehend abgeschlossen.

Wird für die Aufnahme in den Standard geprüft.

```text
Status: REVIEW
```

---

## STABLE

Offizieller Bestandteil des Standards.

```text
Status: STABLE
```

---

## DEPRECATED

Veraltet.

Bleibt nur noch zur Dokumentation erhalten.

```text
Status: DEPRECATED
```

---

# Nummerierung

## Kernprotokoll

```text
RFC-0001 bis RFC-0999
```

Grundlegende BCAFS-Spezifikationen.

---

## Identität

```text
RFC-1000 bis RFC-1999
```

Identity Layer.

---

## Ownership

```text
RFC-2000 bis RFC-2999
```

Besitz und Besitzübergänge.

---

## Historie

```text
RFC-3000 bis RFC-3999
```

History Book.

---

## Zugriff und Zahlungen

```text
RFC-4000 bis RFC-4999
```

Authorisierung, x402 und Access-Control.

---

## Discovery

```text
RFC-5000 bis RFC-5999
```

Interest Book und Discovery Layer.

---

## Speicher

```text
RFC-6000 bis RFC-6999
```

Storage Backends und Objektmodelle.

---

## Sicherheit

```text
RFC-7000 bis RFC-7999
```

Kryptographie und Sicherheitsmodell.

---

## Erweiterungen

```text
RFC-8000 bis RFC-8999
```

Experimentelle Erweiterungen.

---

# Aktive RFCs

## RFC-0001

### BCAFS Kernprotokoll

Definiert:

- Objektmodell
- Ownership
- History Book
- Eventmodell

---

## RFC-0402

### Ökonomische Autorisierung

Definiert:

- x402 Integration
- Payment Proofs
- Settlement Events
- Payment Access

---

## RFC-0403

### Interest Layer

Definiert:

- ANNOUNCE
- DIGEST
- ACK
- RESYNC

sowie das Interest Book.

---

# Aufbau eines RFCs

Jeder RFC sollte folgende Abschnitte enthalten:

```text
Abstract

Motivation

Begriffe

Architektur

Datenmodell

Nachrichtenformat

Sicherheitsmodell

Beispiele

Referenzimplementierung

Kompatibilität

Versionshistorie
```

---

# Verzeichnisstruktur

```text
RFC/
│
├─ README.md
│
├─ RFC-0001.md
├─ RFC-0402.md
├─ RFC-0403.md
│
├─ drafts/
│
├─ review/
│
├─ stable/
│
└─ deprecated/
```

---

# Designprinzipien

Alle RFCs müssen folgenden Grundsätzen folgen:

## Trennung von Verantwortung

```text
Identität
≠
Besitz
≠
Historie
≠
Interesse
≠
Zahlung
≠
Speicherung
```

---

## Blockchain als Wahrheit

Die Blockchain definiert:

```text
Historie

Zeit

Besitz

Nachweise
```

Nicht notwendigerweise die Speicherung der Inhalte.

---

## Offene Implementierungen

Jeder RFC soll:

- implementierbar
- testbar
- interoperabel

sein.

---

# Mitwirken

Beiträge sind willkommen:

- neue RFCs
- RFC-Änderungen
- Referenzimplementierungen
- Testvektoren
- Sicherheitsanalysen
- Interoperabilitätstests

Alle Diskussionen sollten nachvollziehbar dokumentiert werden.

---

# Lizenz

Sofern nicht anders angegeben stehen RFCs und zugehörige Referenzdokumente unter der MIT-Lizenz.

Siehe:

```text
/LICENSE
```

---

# Leitprinzip

> RFCs definieren die Regeln.
>
> Implementierungen beweisen die Regeln.
>
> Die Historie beweist die Wahrheit.
```
