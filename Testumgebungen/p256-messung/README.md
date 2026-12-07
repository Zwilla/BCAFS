# P-256 im BSV-Script: Messung T-01 und T-02 (RFC-0301)

**Nur Messung, kein produktiver Contract** (ADR-0013, ADR-0015). Keine Transaktion geht ins Netz. Die Schlüssel sind Wegwerf-P-256-Schlüssel aus Node `crypto`.

## Ergebnis (7. Dezember 2026)

| Messung | Locking-Script | Unlocking-Script | Transaktion zum Ausgeben (1 Eingang, 1 P2PKH-Ausgang, ohne OP_PUSH_TX) |
|---|---|---|---|
| T-01: eine P-256-ECDSA-Prüfung über `SHA-256(M)` | **2 248 910 Byte** | 109–110 Byte (schwankt mit dem zufälligen ECDSA-Nonce) | ~195 Byte |
| T-02: WebAuthn-Vorlage (RFC-0301 §8) + P-256 | **2 250 658 Byte** | 138–139 Byte | ~224 Byte |
| zwei P-256-Prüfungen in einer Methode | **4 480 264 Byte** | – | – |

- **Linear:** Jede weitere P-256-Prüfung im selben Script kostet rund **2,24 MB**. Die WebAuthn-Prüfung selbst (Base64URL, Vorlage, Flags, `rpIdHash`) kostet nur rund **1,7 KB**.
- **Laufzeit:** Eine gültige Prüfung braucht im Interpreter von `@bsv/sdk` 4.2.1 **7,4–9,2 s** (3 Läufe, dieser Container). Wie schnell ein Knoten (C++) ist, ist nicht gemessen.
- **11/11 Prüfungen wie erwartet:**
  - gültig in beiden Interpretern (sCrypt und `@bsv/sdk`),
  - abgelehnt: fremde Nachricht, fremder Schlüssel, nur UP ohne UV, andere Challenge, falscher `rpIdHash`, anderer `origin` (Script-Ebene).
- **Grund der Größe:** `SECP256R1.verifySig` aus `scrypt-ts-lib` 0.1.28 rollt alle Schleifen aus (Skalarmultiplikation mit 256 Schritten, modulare Inverse). Kleinere Varianten, etwa projektive Koordinaten ohne Inverse je Schritt, sind nicht gemessen.

## Bedeutung für RFC-0301

Siehe [RFC-0301 §13a](../../RFC/RFC-0301-Authority-Recovery-Register.md).

## Nachrechnen

```bash
cd Testumgebungen/p256-messung
npm ci
npx ts-patch install -s                      # Transformer von sCrypt braucht gepatchtes TypeScript
mkdir -p artifacts
HTTP_PROXY=$HTTPS_PROXY npx scrypt-cli compile --include "src/**/*.ts"   # lädt beim ersten Mal den sCrypt-Compiler 1.20.0 von GitHub
npx tsc -p tsconfig.json
node measure.js      # T-01, T-02: Größen und 11 Prüfungen
node twice.js        # zwei Prüfungen in einer Methode
node timing.js       # Laufzeit im @bsv/sdk-Interpreter
```

`HTTP_PROXY=$HTTPS_PROXY` ist nur in Umgebungen mit Proxy nötig: `get-proxy-settings` bricht sonst ab, wenn nur `HTTPS_PROXY` gesetzt ist.

## Versionen und Quellen

- `scrypt-ts` 1.4.5, `scrypt-ts-lib` 0.1.28 (MIT, sCrypt Inc.), `scrypt-cli` 0.2.1, `typescript` 5.4.5, sCrypt-Compiler 1.20.0
- `@bsv/sdk` 4.2.1 (aus `Testumgebungen/node_modules`)
