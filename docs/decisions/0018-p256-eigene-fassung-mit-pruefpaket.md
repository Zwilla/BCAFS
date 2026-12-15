# ADR-0018: P-256-Prüfung im Register mit eigener Fassung, nur mit Pflicht-Prüfpaket

- **Status:** angenommen
- **Datum:** 13. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

RFC-0301 prüft Signaturen von Pixel-StrongBox und Titan-Keys (P-256) im Script. Zwei Grundlagen waren gemessen ([RFC-0301 §13a](../../RFC/RFC-0301-Authority-Recovery-Register.md), [`Testumgebungen/p256-messung/`](../../Testumgebungen/p256-messung/README.md)):

| | A: `scrypt-ts-lib` 0.1.28 (affin) | B: eigene Fassung (Jacobi-Koordinaten, Shamir-Trick) |
|---|---|---|
| Locking-Script je Prüfung | 2 248 910 Byte | 158 167 Byte |
| je Übergang (3 Prüfstellen, OP_PUSH_TX) | rund 13,5 MB | rund 1 MB |
| Prüfstand | veröffentlichte Bibliothek; unabhängiges Audit nicht bekannt [unsicher] | 11/11 Tests; Sonderfälle der Addition offen |

secp256k1-Rollen (Ledger, Cold-Key) brauchen nur `OP_CHECKSIG` und sind nicht betroffen.

## Entscheidung

Claude legte A und B vor und empfahl „B mit einem Prüfpaket als Pflicht, bevor irgendetwas die Kette berührt“. Michael Z. antwortete: „B“.

## Konsequenzen

- Grundlage für die P-256-Prüfung ist die eigene Fassung aus `src/o9/p256Jacobian.ts`.
- **Pflicht-Prüfpaket, bevor ein Register-Contract die Kette berührt (auch Testnet-Genesis):**
  1. Sonderfälle abfangen oder ihre Unerreichbarkeit begründen: Zwischenwert gleich ± addiertem Punkt, `Q = ±G`, `Q` nicht auf der Kurve, Punkt im Unendlichen.
  2. Differenztest mit Tausenden Zufallssignaturen gegen eine unabhängige Implementierung (Node `crypto`/OpenSSL), gültige und ungültige.
  3. Grenzwerte: `r`, `s` = 0, 1, `n−1`, `n`, `n+1`; Fall `r + n < p`; High-S.
  4. Prüfvektoren aus einer anerkannten Sammlung (z. B. Project Wycheproof, ECDSA P-256 mit SHA-256), soweit sie auf `e = SHA-256(M)` passen.
  5. Mutationstests: gezielt eingebaute Fehler müssen erkannt werden, wie in der Baseline.
- Alle Prüfungen laufen auf Script-Ebene im Interpreter von `@bsv/sdk`, nicht nur in TypeScript.
- Der Zusatzaufwand ist bewusst in Kauf genommen. Ohne das Prüfpaket bleibt B eine Messvariante.

## Quelle und Fundstellen

- Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 13. Dezember 2026
- [RFC-0301 §13a, §14 O-9](../../RFC/RFC-0301-Authority-Recovery-Register.md)
