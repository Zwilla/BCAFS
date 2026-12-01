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
