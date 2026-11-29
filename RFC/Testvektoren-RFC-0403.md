# RFC-0403 Testvektoren
# Interest Layer

Dieses Dokument definiert Testvektoren für RFC‑0403.

Ziel ist die Überprüfung von:

- ANNOUNCE
- DIGEST
- ACK
- RESYNC
- Soft-State
- Interest Book

---

# TV-0403-001

## ANNOUNCE Objekt

### Eingabe

```json
{
  "type": "ANNOUNCE",

  "objectId": "bcafs:example",

  "lifetime": 300
}
```

### Erwartete Ausgabe

```json
{
  "accepted": true,

  "lifetime": 300
}
```

---

# TV-0403-002

## Ungültige Lifetime

### Eingabe

```json
{
  "type": "ANNOUNCE",

  "objectId": "bcafs:example",

  "lifetime": 0
}
```

### Erwartete Ausgabe

```json
{
  "accepted": false,

  "reason": "invalid_lifetime"
}
```

---

# TV-0403-003

## DIGEST Abgleich erfolgreich

### Eingabe

```json
{
  "type": "DIGEST",

  "senderStateHash": "abc123"
}
```

### Relay Status

```json
{
  "senderStateHash": "abc123"
}
```

### Erwartete Ausgabe

```json
{
  "inSync": true
}
```

---

# TV-0403-004

## DIGEST Abgleich fehlgeschlagen

### Eingabe

```json
{
  "type": "DIGEST",

  "senderStateHash": "abc123"
}
```

### Relay Status

```json
{
  "senderStateHash": "xyz789"
}
```

### Erwartete Ausgabe

```json
{
  "inSync": false,

  "action": "RESYNC_REQUIRED"
}
```

---

# TV-0403-005

## ACK akzeptiert

### Eingabe

```json
{
  "type": "ACK",

  "accepted": true
}
```

### Erwartete Ausgabe

```json
{
  "state": "active"
}
```

---

# TV-0403-006

## ACK verweigert

### Eingabe

```json
{
  "type": "ACK",

  "accepted": false,

  "reason": "topic_not_served"
}
```

### Erwartete Ausgabe

```json
{
  "state": "inactive"
}
```

---

# TV-0403-007

## RESYNC anfordern

### Eingabe

```json
{
  "type": "RESYNC"
}
```

### Erwartete Ausgabe

```json
{
  "action": "FULL_REPLAY"
}
```

---

# TV-0403-008

## Interest verfällt

### Eingabe

```json
{
  "type": "ANNOUNCE",

  "objectId": "bcafs:example",

  "lifetime": 300,

  "createdAt": 1000,

  "currentTime": 1400
}
```

### Erwartete Ausgabe

```json
{
  "active": false
}
```

---

# TV-0403-009

## Interest erneuert

### Eingabe

```json
{
  "type": "REFRESH_INTEREST",

  "objectId": "bcafs:example",

  "lifetime": 300,

  "createdAt": 1000,

  "currentTime": 1200
}
```

### Erwartete Ausgabe

```json
{
  "active": true
}
```

---

# TV-0403-010

## Withdraw

### Eingabe

```json
{
  "type": "WITHDRAW_INTEREST",

  "objectId": "bcafs:example"
}
```

### Erwartete Ausgabe

```json
{
  "active": false,

  "removed": true
}
```

---

# TV-0403-011

## Interest Book Aggregation

### Eingabe

Sender A

```json
{
  "objectId": "bcafs:doc-1"
}
```

Sender B

```json
{
  "objectId": "bcafs:doc-1"
}
```

### Erwartete Ausgabe

```json
{
  "aggregatedObjects": [
    "bcafs:doc-1"
  ],

  "upstreamCount": 1
}
```

### Bemerkung

Mehrere Interessenten erzeugen genau einen Upstream-Eintrag.
