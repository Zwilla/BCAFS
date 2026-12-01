# RFC-0103: Directory Manifest Format – Teil 2

- **Teil 2 von 2** (Abschnitte 14–20: Versionierung bis Testvektoren und Leitprinzip). Anfang und Metadaten: [Teil 1 – Abschnitte 1–13](RFC-0103.md)

---

# 14. Versionierung

Verzeichnisse selbst sind unveränderlich.

Eine Änderung erzeugt immer:

```text
neues Manifest
↓
neuen Hash
↓
neue ObjectID
```

---

## Beispiel

Vorher:

```text
bcafs:directory:A
```

Nach Hinzufügen einer Datei:

```text
bcafs:directory:B
```

---

# 15. Ownership Integration

Optional kann ein Verzeichnis signiert werden.

```json
{
  "publisher": "03ab...",
  "signature": "..."
}
```

Die Signatur erfolgt über:

```text
directory_hash
```

---

# 16. History Book Integration

Directory Manifeste werden niemals überschrieben.

Änderungen werden über neue Manifeste erzeugt.

Beispiel:

```text
Directory v1
↓
Directory v2
↓
Directory v3
```

Diese Historie wird später im History Book (RFC‑0300) verankert.

---

# 17. Konsistenzregeln

Ein Directory Manifest ist ungültig wenn:

- entries fehlt
- object_id fehlt
- type unbekannt ist
- name leer ist
- doppelte Namen innerhalb desselben Verzeichnisses existieren
- Rekursionsschleifen entstehen

---

# 18. Testvektoren

## TV-0103-001

Eingabe:

```text
Leeres Verzeichnis
```

Erwartung:

```json
{
  "entries": []
}
```

---

## TV-0103-002

Eingabe:

```text
Datei:
Hallo.txt
```

Erwartung:

```json
{
  "name": "Hallo.txt",
  "type": "file"
}
```

---

## TV-0103-003

Eingabe:

```text
Zwei Hardlinks
auf dieselbe Datei
```

Erwartung:

```text
Gleiche ObjectID
Keine Duplikation
```

---

## TV-0103-004

Eingabe:

```text
Unsortierte Einträge
```

Erwartung:

```text
Deterministische Sortierung nach Name
```

---

# 19. Zukunftserweiterungen

Reservierte Typen:

```text
identity

access

payment

policy

device

history

interest
```

Diese Typen werden durch spätere RFCs definiert.

---

# 20. Leitprinzip

> Verzeichnisse speichern keine Daten.
>
> Verzeichnisse speichern Referenzen.
>
> Referenzen erzeugen Struktur.
>
> Struktur erzeugt Historie.
>
> Historie erzeugt Wahrheit.
