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
# Testvektoren

Dieses Verzeichnis enthält offizielle BCAFS-Testvektoren.

Testvektoren dienen dazu, die Kompatibilität verschiedener Implementierungen zu überprüfen.

Jede Implementierung muss bei identischer Eingabe dieselbe Ausgabe erzeugen.

---

# Ziel

Testvektoren stellen sicher, dass:

- Rust-Implementierungen
- TypeScript-Implementierungen
- Go-Implementierungen
- WASM-Implementierungen
- zukünftige Implementierungen

identische Ergebnisse erzeugen.

---

# Bereiche

## Objektmodell

Prüft:

```text
ObjectID

Manifest

Versionierung

Hashbildung
```

---

## Chunks

Prüft:

```text
Chunk-Aufteilung

Chunk-Indexe

Chunk-Hashes

Merkle Trees
```

---

## History Book

Prüft:

```text
CREATE_OBJECT

UPDATE_OBJECT

TRANSFER_OBJECT

DELETE_OBJECT
```

---

## Interest Book

Prüft:

```text
ANNOUNCE

DIGEST

ACK

RESYNC
```

---

## Ownership

Prüft:

```text
Besitzer

Eigentumsübergang

Signaturen

Delegation
```

---

## Zahlungen

Prüft:

```text
PAYMENT_ACCESS

Settlement Events

Payment Proofs
```

---

## Kryptographie

Prüft:

```text
SHA-256

Signaturen

Merkle Root

Verschlüsselung
```

---

# Ordnerstruktur

```text
test-vectors/
│
├─ README.md
│
├─ object-model/
│
├─ chunking/
│
├─ history-book/
│
├─ interest-book/
│
├─ ownership/
│
├─ payments/
│
└─ cryptography/
```

---

# Format

Jeder Testvektor besteht aus:

```json
{
  "name": "vector-name",

  "input": {},

  "expectedOutput": {}
}
```

---

# Beispiel

## ObjectID

Eingabe:

```json
{
  "content": "Hallo Welt"
}
```

Erwartete Ausgabe:

```json
{
  "sha256": "64ec88ca00b268e5..."
}
```

---

# Beispiel

## Eventhistorie

Eingabe:

```json
[
  {
    "type": "CREATE_OBJECT"
  },
  {
    "type": "TRANSFER_OBJECT"
  }
]
```

Erwartete Ausgabe:

```json
{
  "currentOwner": "pubkey:abc123"
}
```

---

# Beispiel

## Interest Book

Eingabe:

```json
{
  "type": "ANNOUNCE",
  "objectId": "bcafs:test",
  "lifetime": 300
}
```

Erwartete Ausgabe:

```json
{
  "accepted": true
}
```

---

# Referenzdaten

Referenzdaten dürfen:

✅ öffentlich

✅ reproduzierbar

✅ deterministisch

sein.

---

Referenzdaten dürfen niemals enthalten:

❌ private Schlüssel

❌ echte personenbezogene Daten

❌ geheime Zugangsdaten

---

# Determinismus

Jeder Testvektor muss deterministisch sein.

Das bedeutet:

```text
gleiche Eingabe
=
gleiche Ausgabe
```

unabhängig von:

- Betriebssystem
- Programmiersprache
- Hardware
- Netzwerk

---

# Versionierung

Jeder Testvektor enthält:

```json
{
  "bcafsVersion": "0.1-alpha"
}
```

damit Änderungen an zukünftigen Versionen nachvollziehbar bleiben.

---

# Fehlgeschlagene Tests

Eine Implementierung gilt als nicht kompatibel, wenn:

- Hashes nicht übereinstimmen
- Merkle Roots abweichen
- Eventzustände unterschiedlich berechnet werden
- Datagramme falsch verarbeitet werden

---

# Referenzimplementierungen

Offizielle Referenzimplementierungen müssen:

- alle Testvektoren bestehen
- reproduzierbare Ergebnisse liefern
- dokumentierte Testläufe bereitstellen

---

# Leitprinzip

> Eine Spezifikation beschreibt das Verhalten.
>
> Ein Testvektor beweist das Verhalten.
>
> Nur identische Ergebnisse schaffen Interoperabilität.

# RFC-0402 Testvektoren
# Ökonomische Autorisierung

Dieses Dokument definiert Testvektoren für RFC‑0402.

Ziel ist die Überprüfung von:

- Payment Access
- Settlement Events
- Payment Proof Verarbeitung
- Zugriffsentscheidungen

---

# TV-0402-001

## Kostenfreier Zugriff

### Eingabe

```json
{
  "objectId": "bcafs:test-object",
  "accessModel": "free"
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": true
}
```

---

# TV-0402-002

## Zahlungszugriff

### Eingabe

```json
{
  "objectId": "bcafs:test-object",
  "accessModel": "pay-per-access",

  "payment": {
    "amount": 5,
    "currency": "sat",
    "status": "confirmed"
  }
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": true,
  "event": "PAYMENT_ACCESS"
}
```

---

# TV-0402-003

## Fehlende Zahlung

### Eingabe

```json
{
  "objectId": "bcafs:test-object",
  "accessModel": "pay-per-access"
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": false,
  "reason": "payment_required"
}
```

---

# TV-0402-004

## Ungültiger Zahlungsnachweis

### Eingabe

```json
{
  "objectId": "bcafs:test-object",

  "payment": {
    "amount": 5,
    "currency": "sat",
    "status": "invalid"
  }
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": false,
  "reason": "invalid_settlement"
}
```

---

# TV-0402-005

## Subscription aktiv

### Eingabe

```json
{
  "objectId": "bcafs:test-object",

  "subscription": {
    "validUntil": 2000000000
  },

  "currentTime": 1900000000
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": true
}
```

---

# TV-0402-006

## Subscription abgelaufen

### Eingabe

```json
{
  "objectId": "bcafs:test-object",

  "subscription": {
    "validUntil": 1800000000
  },

  "currentTime": 1900000000
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": false,
  "reason": "subscription_expired"
}
```

---

# TV-0402-007

## PAYMENT_ACCESS Event

### Eingabe

```json
{
  "type": "PAYMENT_ACCESS",

  "objectId": "bcafs:test-object",

  "amount": 5,

  "currency": "sat"
}
```

### Erwartete Ausgabe

```json
{
  "eventAccepted": true
}
```

---

# TV-0402-008

## Ownership ≠ Payment

### Eingabe

```json
{
  "owner": "pubkey:alice",

  "consumer": "pubkey:bob",

  "paymentConfirmed": true
}
```

### Erwartete Ausgabe

```json
{
  "accessGranted": true
}
```

### Bemerkung

Eine Zahlung erzeugt keinen Besitz.
