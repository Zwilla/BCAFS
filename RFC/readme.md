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

**Optionale Erweiterung, nicht Teil des Kerns.** Integration von Zahlungsnachweisen.

Beantwortet:

> Wer hat bezahlt?

---

## RFC-0405

### Zeitlich begrenzte, exklusive Freigabe

Lease auf ein Objekt: Zeitfenster, exklusiv, automatisches Ende, keine Weitergabe; eigene Werke bleiben eigene Objekte.

Beantwortet:

> Wer darf es wann nutzen?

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
├─ readme.md                     diese Übersicht
├─ RFC-0001.md                   Kernprotokoll
├─ RFC-0100.md                   Manifest Format
├─ RFC-0101.md                   Chunk Format
├─ RFC-0102.md, RFC-0102-Teil-2.md   Content Addressing
├─ RFC-0103.md, RFC-0103-Teil-2.md   Directory Manifest Format
├─ RFC-0105.md                   Lieferweg UHRP (Entwurf)
├─ RFC-0300.md                   History Book (Entwurf)
├─ RFC-0301-Authority-Recovery-Register.md   Autoritäts- und Recovery-Register (Entwurf, nicht normativ)
├─ RFC-0302-Hashbasiertes-Backup-Schloss.md  Lamport-Schloss für das letzte Backup (Entwurf, nicht normativ)
├─ Entwurf-Storage-Mempool.md    Markt für bezahlte Aufbewahrung (Entwurf, Nummer offen)
├─ RFC-0402.md                   Ökonomische Autorisierung (optional)
├─ RFC-0403.md                   Interest Layer
├─ RFC-0404.md                   Freigabe, Auslieferung und Wiederherstellung
├─ RFC-0405.md                   Zeitlich begrenzte, exklusive Freigabe
├─ Lease-Template-RFC-0405.md    Lease-Script, drei Pfade, im Interpreter geprüft
├─ Testvektoren.md               Übersicht Testvektoren
├─ Testvektoren-0100-0102.md     berechnete Werte
├─ Testvektoren-RFC-0402.md
└─ Testvektoren-RFC-0403.md
```

Dokumente über 500 Zeilen werden in Teile aufgeteilt (`…-Teil-2.md`).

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

---

# Testvektoren

Die Übersicht zu Testvektoren (Ziel, Bereiche, Format, Beispiele, Determinismus, Versionierung) steht in [Testvektoren.md](Testvektoren.md).

| RFC | Testvektoren |
|---|---|
| RFC-0100 bis RFC-0102 | [Testvektoren-0100-0102.md](Testvektoren-0100-0102.md) (berechnet mit `tools/testvektoren.py`) |
| RFC-0102 | Abschnitt 19 in [RFC-0102-Teil-2.md](RFC-0102-Teil-2.md) |
| RFC-0103 | Abschnitt 18 in [RFC-0103-Teil-2.md](RFC-0103-Teil-2.md) |
| RFC-0402 | [Testvektoren-RFC-0402.md](Testvektoren-RFC-0402.md) |
| RFC-0403 | [Testvektoren-RFC-0403.md](Testvektoren-RFC-0403.md) |
