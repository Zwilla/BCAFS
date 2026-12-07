# P-256 im BSV-Script: Messung T-01 und T-02 (RFC-0301)

**Nur Messung, kein produktiver Contract** (ADR-0013, ADR-0015). Keine Transaktion geht ins Netz. Die Schlüssel sind Wegwerf-P-256-Schlüssel aus Node `crypto`.

## Ergebnis (7. Dezember 2026)

| Messung | Locking-Script | Unlocking-Script | Transaktion zum Ausgeben (1 Eingang, 1 P2PKH-Ausgang, ohne OP_PUSH_TX) |
|---|---|---|---|
| T-01: eine P-256-ECDSA-Prüfung über `SHA-256(M)` | **2 248 910 Byte** | 109–111 Byte (schwankt mit dem zufälligen ECDSA-Nonce) | ~194–196 Byte |
| T-02: WebAuthn-Vorlage (RFC-0301 §8) + P-256 | **2 250 658 Byte** | 138–139 Byte | ~224 Byte |
| zwei P-256-Prüfungen in einer Methode | **4 480 264 Byte** | – | – |

- **Linear:** Jede weitere P-256-Prüfung im selben Script kostet rund **2,24 MB**. Die WebAuthn-Prüfung selbst (Base64URL, Vorlage, Flags, `rpIdHash`) kostet nur rund **1,7 KB**.
- **Laufzeit:** Eine gültige Prüfung braucht im Interpreter von `@bsv/sdk` 4.2.1 **7,4–9,2 s** (3 Läufe, dieser Container). Wie schnell ein Knoten (C++) ist, ist nicht gemessen.
- **11/11 Prüfungen wie erwartet:**
  - gültig in beiden Interpretern (sCrypt und `@bsv/sdk`),
  - abgelehnt: fremde Nachricht, fremder Schlüssel, nur UP ohne UV, andere Challenge, falscher `rpIdHash`, anderer `origin` (Script-Ebene).
- **Grund der Größe:** Bitcoin Script hat keine Schleifen. `SECP256R1.verifySig` aus `scrypt-ts-lib` 0.1.28 rollt deshalb jede Punktoperation einzeln aus. Zerlegung siehe unten.

## Zerlegung (O-9, `node parts.js`)

| Baustein | Locking-Script |
|---|---|
| eine modulare Inverse mod p | 1 825 Byte |
| eine Punktaddition (affin, darin 1 Inverse) | 2 155 Byte |
| eine Punktverdopplung (affin, darin 1 Inverse) | 2 002 Byte |
| `u1·G`: 256 bedingte Additionen mit fester Tabelle | 1 171 788 Byte |
| `u2·Q`: 256 Verdopplungen + 256 bedingte Additionen | 1 072 523 Byte |

- `u2·Q` passt genau zur Rechnung 256 × (2 155 + 2 002) = 1 064 192 Byte.
- `u1·G` + `u2·Q` = 2 244 311 Byte. Der Rest bis 2 248 910 Byte (4 599 Byte) ist eine Inverse mod n, die letzte Addition und die Bereichsprüfungen.
- Rund 85 % jeder Punktoperation ist die Inverse (1 825 von 2 002 bzw. 2 155 Byte).
- Warum `u1·G` trotz nur 256 Additionen größer ist als `u2·Q`, ist nicht geklärt [unsicher].

## O-9, Ansatz 1: Jacobi-Koordinaten und Shamir-Trick (`node o9.js`)

`src/o9/p256Jacobian.ts` prüft dieselbe Signatur ohne Inverse je Schritt:

- Jacobi-Koordinaten für a = −3, Formeln `dbl-2001-b` und `madd-2007-bl` aus der Explicit-Formulas Database (D. J. Bernstein, T. Lange);
- `u1·G + u2·Q` in einer gemeinsamen Schleife (Shamir-Trick): 256 Verdopplungen und 256 Additionen;
- Schlussvergleich ohne Inverse: `r · Z² ≡ X (mod p)`, ebenso für `r + n`.

| Variante | Locking-Script | Laufzeit (@bsv/sdk) |
|---|---|---|
| `scrypt-ts-lib` affin (T-01) | 2 248 910 Byte | 7–9 s |
| Jacobi + Shamir, Bits in Arrays (erste Fassung) | 1 717 795 Byte | 2,7 s |
| **Jacobi + Shamir, Bits per Maske** | **158 167 Byte** | **0,5–0,6 s** |

- Faktor rund 14 kleiner. Unlocking unverändert 109–111 Byte.
- Die erste Fassung legte die Bits in zwei Arrays mit 256 Einträgen auf den Stack. Dadurch brauchte fast jeder Variablenzugriff ein tiefes `OP_ROLL`: 409 596 davon, rund 1,6 MB.
- 11/11 Prüfungen auf Script-Ebene (@bsv/sdk), mit selbst gebautem Unlocking-Script: gültige Signaturen (5 Nachrichten), High-S angenommen wie T-01, abgelehnt bei geänderter Nachricht, fremdem Schlüssel, `s + 1` und `r = 0`.
- **Grenze [unsicher, vor T-03 klären]:** Die Ausnahmefälle der gemischten Addition (Zwischenwert gleich ±addierter Punkt) und `Q = ±G` behandelt die Messvariante nicht. Eine produktive Fassung muss sie abfangen oder ihre Unerreichbarkeit begründen.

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
node parts.js        # Zerlegung in Bausteine (O-9)
node o9.js           # O-9 Ansatz 1: Jacobi + Shamir
```

Wer nur einen Teil kompiliert (`--include "src/parts/*.ts"`), überschreibt `scrypt.index.json`. Danach findet `measure.js` die übrigen Contracts nicht mehr. Dann einmal alles kompilieren.

`HTTP_PROXY=$HTTPS_PROXY` ist nur in Umgebungen mit Proxy nötig: `get-proxy-settings` bricht sonst ab, wenn nur `HTTPS_PROXY` gesetzt ist.

## Versionen und Quellen

- `scrypt-ts` 1.4.5, `scrypt-ts-lib` 0.1.28 (MIT, sCrypt Inc.), `scrypt-cli` 0.2.1, `typescript` 5.4.5, sCrypt-Compiler 1.20.0
- `@bsv/sdk` 4.2.1 (aus `Testumgebungen/node_modules`)
