```markdown
# RFC

Willkommen im RFC-Verzeichnis von **BCAFS (Blockchain Canonical Addressed File System)**.

Hier entstehen die Spezifikationen des Protokolls.

BCAFS wird als offener, RFC-basierter Standard entwickelt. Neue Konzepte werden zunächst als Entwurf veröffentlicht, diskutiert, getestet und anschließend in den Kernstandard übernommen oder verworfen.

---

# Ziel

BCAFS definiert ein gemeinsames Modell für:

- digitale Objekte
- Historie
- Besitz
- Berechtigungen
- Discovery
- Zugriff
- Zahlungen
- Identitätsbindung

BCAFS ist kein Produkt.

BCAFS ist ein offenes Protokoll.

---

# Grundprinzipien

## Die Blockchain definiert die Wahrheit

Die Blockchain dient als:

- Historienbuch
- Besitznachweis
- Audit Trail
- Zeitachse

Die Blockchain muss nicht sämtliche Nutzdaten speichern.

---

## Speicher und Wahrheit sind getrennt

```text
Speicher
=
wo Daten liegen

Blockchain
=
welche Daten gültig sind
```

---

## Ereignisse statt Zustände

Der aktuelle Zustand ergibt sich aus einer Folge von Ereignissen.

Beispiele:

```text
CREATE_OBJECT

UPDATE_OBJECT

TRANSFER_OBJECT

GRANT_ACCESS

REVOKE_ACCESS

DELETE_OBJECT
```

---

# RFC-Prozess

Jedes Dokument durchläuft mehrere Phasen.

```text
ALPHA
↓
DRAFT
↓
REVIEW
↓
STABLE
↓
DEPRECATED
```

---

## ALPHA

Experimentelle Ideen.

Dürfen sich jederzeit ändern.

---

## DRAFT

Technisch ausgearbeitete Vorschläge.

Diskussion ausdrücklich erwünscht.

---

## REVIEW

Kandidaten für die Übernahme in den Standard.

---

## STABLE

Offizieller Bestandteil von BCAFS.

---

## DEPRECATED

Veraltete Spezifikationen.

Bleiben zu Dokumentationszwecken erhalten.

---

# Aktuelle RFCs

## RFC-0001

### BCAFS Kernprotokoll

Definiert:

- Objektmodell
- Eventmodell
- History Book
- Ownership-Modell

---

## RFC-0402

### Ökonomische Autorisierung

Integration von Zahlungsnachweisen.

Beantwortet:

> Wer hat bezahlt?

---

## RFC-0403

### Interest Layer

Definiert das Interest Book.

Beantwortet:

> Was wird gerade benötigt?

Basierend auf:

```text
ANNOUNCE

DIGEST

ACK

RESYNC
```

---

# Verzeichnisstruktur

```text
RFC/
│
├─ README.md
│
├─ RFC-0001/
│
├─ RFC-0402/
│
├─ RFC-0403/
│
├─ drafts/
│
├─ review/
│
└─ archive/
```

---

# Mitwirken

BCAFS ist ein offenes Projekt.

Beiträge sind willkommen:

- RFC-Vorschläge
- Fehlerberichte
- Referenzimplementierungen
- Testvektoren
- Sicherheitsanalysen
- Interoperabilitätstests

---

# Lizenz

Sofern nicht anders angegeben, stehen alle RFCs und Referenzdokumente unter der MIT-Lizenz.

Siehe:

```text
/LICENSE
```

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
```
