# RFC-0402 Testvektoren

- **Herkunft:** ausgelagert aus `RFC/readme.md` (dort zuvor am Ende angehängt)
- **Bezug:** [RFC-0402 – Ökonomische Autorisierung](RFC-0402.md) (optionale Erweiterung, nicht Teil des Kerns)

---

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
  "object_id": "bcafs:test-object",
  "access_model": "free"
}
```

### Erwartete Ausgabe

```json
{
  "access_granted": true
}
```

---

# TV-0402-002

## Zahlungszugriff

### Eingabe

```json
{
  "object_id": "bcafs:test-object",
  "access_model": "pay-per-access",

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
  "access_granted": true,
  "event": "PAYMENT_ACCESS"
}
```

---

# TV-0402-003

## Fehlende Zahlung

### Eingabe

```json
{
  "object_id": "bcafs:test-object",
  "access_model": "pay-per-access"
}
```

### Erwartete Ausgabe

```json
{
  "access_granted": false,
  "reason": "payment_required"
}
```

---

# TV-0402-004

## Ungültiger Zahlungsnachweis

### Eingabe

```json
{
  "object_id": "bcafs:test-object",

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
  "access_granted": false,
  "reason": "invalid_settlement"
}
```

---

# TV-0402-005

## Subscription aktiv

> **Hinweis:** In diesem Vektor der optionalen Erweiterung RFC-0402 sind `valid_until` und `current_time` **Unix-Zeitstempel**. Im Kern (RFC-0001 §4.7.1, RFC-0405) ist `valid_until` dagegen **immer eine Blockhöhe**. Die Angleichung von RFC-0402 an Blockhöhen ist offen.

### Eingabe

```json
{
  "object_id": "bcafs:test-object",

  "subscription": {
    "valid_until": 2000000000
  },

  "current_time": 1900000000
}
```

### Erwartete Ausgabe

```json
{
  "access_granted": true
}
```

---

# TV-0402-006

## Subscription abgelaufen

### Eingabe

```json
{
  "object_id": "bcafs:test-object",

  "subscription": {
    "valid_until": 1800000000
  },

  "current_time": 1900000000
}
```

### Erwartete Ausgabe

```json
{
  "access_granted": false,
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

  "object_id": "bcafs:test-object",

  "amount": 5,

  "currency": "sat"
}
```

### Erwartete Ausgabe

```json
{
  "event_accepted": true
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

  "payment_confirmed": true
}
```

### Erwartete Ausgabe

```json
{
  "access_granted": true
}
```

### Bemerkung

Eine Zahlung erzeugt keinen Besitz.
