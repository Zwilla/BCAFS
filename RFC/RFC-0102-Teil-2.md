# RFC-0102: Content Addressing – Teil 2

- **Teil 2 von 2** (Abschnitte 12–20: Objektauflösung bis Testvektoren und Leitprinzip). Anfang und Metadaten: [Teil 1 – Abschnitte 1–11](RFC-0102.md)

---

# 12. Objektauflösung

Objekte werden rekursiv aufgelöst.

Datei:

```text
ObjectID
 ↓
Manifest
 ↓
Chunkliste
 ↓
Chunks
 ↓
Datei
```

Verzeichnis:

```text
Directory ObjectID
 ↓
Manifest
 ↓
Entries
 ↓
Kindobjekte
```

---

# 13. Hardlinks

Hardlinks referenzieren dieselbe ObjectID.

Beispiel:

```text
Ordner A
 ↓
bcafs:file:X

Ordner B
 ↓
bcafs:file:X
```

Dies erzeugt keine Kopie.

---

# 14. Objektgleichheit

Zwei Objekte gelten als identisch wenn:

```text
ObjectID_A
=
ObjectID_B
```

Es findet kein weiterer Vergleich statt.

---

## Beispiel

```text
bcafs:file:abc123
=
bcafs:file:abc123
```

→ identisches Objekt

---

# 15. Unveränderlichkeit

ObjectIDs sind unveränderlich.

Jede Änderung erzeugt:

- neue Chunks
- neuen Merkle-Root
- neues Manifest
- neue ObjectID

---

## Beispiel

```text
vertrag_v1.pdf
↓ Änderung

vertrag_v2.pdf
```

Resultiert in:

```text
ObjectID_v1
≠
ObjectID_v2
```

---

# 16. Historische Referenzen

ObjectIDs dürfen dauerhaft referenziert werden.

Beispiele:

```text
History Book

Access Grants

Ownership Records

Audit Trails
```

Da ObjectIDs unveränderlich sind, bleiben sämtliche Referenzen gültig.

---

# 17. Konsistenzregeln

Eine ObjectID ist ungültig wenn:

- das Präfix unbekannt ist
- der Hash nicht 64 Hex-Zeichen besitzt
- Großbuchstaben verwendet werden
- der Hash nicht SHA-256-konform ist

---

# 18. Reserved Object Types

Für zukünftige RFCs sind reserviert:

```text
identity

access

payment

history

interest

device

policy

ownership
```

Diese Typen dürfen in BCAFS v1.x nicht anderweitig verwendet werden.

---

# 19. Testvektoren

## TV-0102-001

Eingabe:

```text
Hallo Welt
```

Berechnung:

```text
SHA-256("Hallo Welt")
```

Erwartung:

```text
content_hash
=
file_object_id
```

Berechneter Wert (UTF-8, ohne Zeilenumbruch):

```text
bcafs:file:2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30
```

Weitere berechnete Vektoren: [Testvektoren-0100-0102.md](Testvektoren-0100-0102.md)

---

## TV-0102-002

Eingabe:

```text
Manifest JSON
```

Berechnung:

```text
JCS(JSON)
↓
SHA-256
```

Erwartung:

```text
manifest_hash
=
manifest_object_id
```

---

## TV-0102-003

Eingabe:

```text
Gleiches Objekt
mehrfach verlinkt
```

Erwartung:

```text
Alle Hardlinks
referenzieren dieselbe ObjectID
```

---

# 20. Leitprinzip

> Namen können sich ändern.
>
> Speicherorte können sich ändern.
>
> Verzeichnisse können sich ändern.
>
> Die ObjectID bleibt unverändert.
>
> Die ObjectID ist die Identität eines Objekts.
> 
