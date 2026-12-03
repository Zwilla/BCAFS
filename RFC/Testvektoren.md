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

  "expected_output": {}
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
  "current_owner": "pubkey:abc123"
}
```

---

# Beispiel

## Interest Book

Eingabe:

```json
{
  "type": "ANNOUNCE",
  "object_id": "bcafs:test",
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
  "bcafs_version": "0.1-alpha"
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
