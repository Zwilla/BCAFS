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

  "object_id": "bcafs:example",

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

  "object_id": "bcafs:example",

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

  "sender_state_hash": "abc123"
}
```

### Relay Status

```json
{
  "sender_state_hash": "abc123"
}
```

### Erwartete Ausgabe

```json
{
  "in_sync": true
}
```

---

# TV-0403-004

## DIGEST Abgleich fehlgeschlagen

### Eingabe

```json
{
  "type": "DIGEST",

  "sender_state_hash": "abc123"
}
```

### Relay Status

```json
{
  "sender_state_hash": "xyz789"
}
```

### Erwartete Ausgabe

```json
{
  "in_sync": false,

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

  "object_id": "bcafs:example",

  "lifetime": 300,

  "created_at": 1000,

  "current_time": 1400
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

  "object_id": "bcafs:example",

  "lifetime": 300,

  "created_at": 1000,

  "current_time": 1200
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

  "object_id": "bcafs:example"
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
  "object_id": "bcafs:doc-1"
}
```

Sender B

```json
{
  "object_id": "bcafs:doc-1"
}
```

### Erwartete Ausgabe

```json
{
  "aggregated_objects": [
    "bcafs:doc-1"
  ],

  "upstream_count": 1
}
```

### Bemerkung

Mehrere Interessenten erzeugen genau einen Upstream-Eintrag.
