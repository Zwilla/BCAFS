# bcafs-pack — Chunk-Pipeline, Phase 1 (Referenz)

Erste lauffähige Umsetzung von RFC-0100 v1.5 und RFC-0101 v2.1: eine Datei wird in Chunks zerlegt, mit AES-256-GCM verschlüsselt und als Manifest beschrieben. Reine ESM-JavaScript; `@bsv/sdk` nur für die DEK-Erzeugung (gültiger secp256k1-Skalar).

Dies ist eine **Referenz zum Lesen und Prüfen**, keine fertige Anwendung. Der DEK wird von der CLI zur Veranschaulichung als `dek.hex` gespeichert; in der echten Nutzung wird er nie im Klartext abgelegt, sondern im Secure Element gewrappt (RFC-0101 §4).

## Einrichten

```bash
cd reference/bcafs-pack
npm install          # @bsv/sdk 4.2.1, Node.js 22+
```

## Selbsttest

```bash
node selftest.mjs
```

Reproduziert die festen Testvektoren aus [`RFC/Testvektoren-0100-0102.md`](../../RFC/Testvektoren-0100-0102.md) (TV-0101-001 „Hallo Welt“, -002 10.500 Byte, -004 leere Datei): `content_hash`, `chunk_hash`, `cipher_hash`, `merkle_root`, `key_digest`, ein Chunk-Blob, ein Merkle-Prüfpfad und ein Rundlauf. Zusätzlich ein Negativtest (falscher DEK wird erkannt). Bricht bei jeder Abweichung ab.

## CLI

```bash
node cli.mjs pack   datei.pdf  ausgabe/      # -> <hash>.chunk, manifest.json, dek.hex
node cli.mjs unpack ausgabe/   zurueck.pdf   # prüft (Reihenfolge RFC-0101 §15) und entschlüsselt
```

## Was abgedeckt ist

| RFC | Umgesetzt |
|---|---|
| RFC-0101 §4 | DEK als secp256k1-Skalar, neu pro Datei |
| RFC-0101 §5–§8 | symmetrischer Schlüssel, AES-256-GCM, IV = `salt ‖ index`, `chunk_hash` |
| RFC-0101 §6 | Schlüssel-Zusage `key_digest` |
| RFC-0101 §9 | `cipher_hash`, `cipher_length` |
| RFC-0101 §10 | Merkle-Baum (RFC 6962) und Prüfpfad |
| RFC-0101 §15 | Prüfung in fester Reihenfolge beim Auspacken |
| RFC-0100 v1.5 | Manifest mit allen Pflichtfeldern |

## Noch offen

- Chunk-Manifest für > 1024 Chunks (RFC-0101 §11)
- Verzeichnis-Manifeste und Hardlinks (RFC-0100, RFC-0103)
- DEK-Wrapping im Secure Element statt `dek.hex` (RFC-0200)
- History-Book-Verankerung des Manifests
