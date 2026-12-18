# Testumgebungen

Gegenproben und Interpreter-Tests für die BCAFS-RFCs. Jede Umgebung prüft eine Aussage aus einem RFC mit einer **zweiten, unabhängigen** Implementierung oder mit einem echten Script-Interpreter.

Die Testvektoren selbst erzeugt `tools/testvektoren.py` (Python, Paket `cryptography`). Die Umgebungen hier rechnen sie mit anderem Code nach.

## Einrichten

```bash
cd Testumgebungen
npm install            # installiert @bsv/sdk 4.2.1 (siehe package.json)
```

Voraussetzung: Node.js 22 oder neuer. Für `brc-106-opcodes` nur `bash` und `curl`.

## Übersicht

| Ordner | Prüft | Aufruf | Ergebnis (2. Dezember 2026) |
|---|---|---|---|
| `aes-gegenprobe/` | RFC-0101 §5–§9: Chunk-Verschlüsselung mit AES-256-GCM, IV = `salt ‖ index`, `chunk_hash`, `cipher_hash` | `node aes-gegenprobe/cross.mjs` | identisch mit TV-0101-001 und TV-0101-002 |
| `merkle-gegenprobe/` | RFC-0101 §10: Merkle-Baum nach RFC 6962 | `node merkle-gegenprobe/merkle_cross.mjs` | identisch mit TV-0101-001, -002, -004 und den Referenzwurzeln von Certificate Transparency |
| `pushtx-interpreter/` | RFC-0405 §5.5: OP_PUSH_TX-Makros im Interpreter `Spend` aus `@bsv/sdk` | `node pushtx-interpreter/pushtx_spend.mjs MAKROS.sx [LÄUFE]` | siehe unten |
| `lease-template/` | RFC-0405: Lease-Script mit drei Pfaden (`release`, `extend`, `expire`) | `node lease-template/build_lease.mjs` | 18/18, 1159 Byte |
| `history-page/` | RFC-0300 §8: Seiten-Output (kooperativ + Recovery, Totmannschalter) | `node history-page/build_page.mjs` | 18/18, 620 Byte |
| `pq-revoke/` | PQ-Schlüssel-Registrierung §6, §8.2: Widerrufssperre (Hash-Vorabbild zusätzlich zur ECDSA-Signatur) gegen Widerruf durch gebrochenes ECDSA | `node pq-revoke/build_revoke.mjs` | 13/13, Lock B 93 Byte (+35), hybrid 101 Byte; Wettlauf nach Offenlegung von `r` als Grenze nachgestellt |
| `archive-beef/` | RFC-0300 §17 Punkt 6a: Wie BEEF (BRC-62) und Atomic BEEF (BRC-95) eine Kette geminter Seiten packen | `node archive-beef/beef_chain.mjs`, `node archive-beef/archive_verify.mjs` | 6/6: gewöhnliches BEEF behält alle 4 Seiten (422 Byte), Atomic BEEF nur die Spitze; 21/21: Prüfschritte 1–4 des Archivpakets mit echten 620-Byte-Seiten, signierten Seitenobjekten, Abgleich Script gegen Seitenfelder und Tombstone bei `DELETE_OBJECT` (Umschlag 8650 Byte) |
| `history-replay/` | RFC-0300 §10.1, §15: Testvektoren, Referenz-Replay, Mutationsprobe; Gegenprobe in Python `tools/replay_0300.py` | `node history-replay/gen.mjs` (`--write` schreibt `RFC/Testvektoren-RFC-0300.json`), `node history-replay/mutate.mjs`, `node history-replay/mutate2.mjs` (Stufe 2, Operatoren), `node history-replay/rfc_code.mjs` (RFC-0300 §10.1 = `replay()`), `python3 ../tools/replay_0300.py` | 140/140 Fälle (128 Replay, 12 Signatur) + 3 Seitenvektoren; Mutationsprobe Stufe 1: 73 von 77 erkannt, 4 begründet äquivalent; Stufe 2: 163 von 170, 7 begründet äquivalent; Python 143/143 identisch |
| `abo-referenz/` | IDEA-036 (Vorschlag, nicht normativ): Referenzdatensatz für Abo und Strom-Bezahlung, Erklärung in [`docs/payments/Abo-Referenzdatensatz.md`](../docs/payments/Abo-Referenzdatensatz.md) | `node abo-referenz/build_abo.mjs` (`--write` schreibt `referenz_abo.json`) | 18/18 (3 gültige Abläufe, 15 Gegenproben), 13632 Byte |
| `schreibmaschine/` | IDEA-037 (Skizze, nicht normativ): Quelltext in Token zerlegen, je Token SHA-256-Adresse, Manifest, byte-identischer Rückbau; Gegenprobe in Python `tools/schreibmaschine_gegenprobe.py` | `node schreibmaschine/build_schreibmaschine.mjs` (`--write` schreibt `referenz_schreibmaschine.json`), `python3 ../tools/schreibmaschine_gegenprobe.py` | 15/15, Python 6/6 identisch (17. Dezember 2026); Manifest 4842 Byte zu 252 Byte Quelltext |
| `durchlauf-script/` | ADR-0030 (Entwurf): Locking-Script der Durchlaufadresse, 2 von 3 ROOT-Ledgern, optional Fristzweig; Bindung des Enrollment-Records | `node durchlauf-script/build_durchlauf.mjs` | 21/21 (18. Dezember 2026); Lock A 105 Byte, Lock B 656 Byte; Record-Tausch bei `SIGHASH_NONE` als Grenze nachgestellt |
| `p256-messung/` | RFC-0301 T-01/T-02 (nur Messung): P-256-ECDSA und WebAuthn-Vorlage in sCrypt | `cd p256-messung && node measure.js` (Vorbereitung im README dort) | 11/11; Locking 2 248 910 B (P-256), 2 250 658 B (mit WebAuthn), 4 480 264 B (zwei Prüfungen) |
| `lib/` | gemeinsame Bausteine (SX-Assembler, OP_PUSH_TX-Authentifizierung, Preimage-Prüfungen, Recovery-Zweig) | – | von `lease-template`, `history-page` und `pq-revoke` genutzt |
| `brc-106-opcodes/` | Opcode-Namen in Node und SDKs (Grundlage für [bsv-blockchain/BRCs#392](https://github.com/bsv-blockchain/BRCs/pull/392) und [#396](https://github.com/bsv-blockchain/BRCs/issues/396)) | `bash brc-106-opcodes/opcode_vergleich.sh` | Node v1.2.3, TS-, Go- und Py-SDK für `0xb1`–`0xbc` und `0xf9`–`0xff` |

## Erwartete Werte

**`aes-gegenprobe`** (vergleichen mit `RFC/Testvektoren-0100-0102.md`):

```text
Hallo Welt  chunk_hash[0] = cipher_hash = b4098793e6ed240711f65749eddafcc6e8425603f503a9b42be4c37433e4f5c9
10500       cipher_hash   = 6f71d13b090f5abeaf2118a5641cc3fdaa1c64eb4dfc24e7f64d4a1c26b7dd27
blob0 (Hallo Welt)        = 3cabcbf4b23ef6317ff25880ba961ab5212fa2875df51e3daf1a
```

**`merkle-gegenprobe`**:

```text
10     merkle_root = 0cfadbf9e54651656c9273fa38c143b72d5b05028cb3334a3adfc4e627d50c8d
10500  merkle_root = e05fe0bb39bbdeb656aa85b86c382520484a810f808ac00c09aaa6cb855aeff7
0      merkle_root = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
ct8 = 5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328   (Referenz Certificate Transparency)
```

## `pushtx-interpreter`

Das Skript übersetzt SX-Makros in Bitcoin Script, baut für jeden Lauf eine Transaktion mit zufälliger Herkunft und zufälligem `nLockTime`, legt das echte Preimage (BIP-143, Sighash `0x41`) in das Unlocking-Script und lässt `Spend` aus `@bsv/sdk` entscheiden. Getestet werden `nVersion = 1` und `nVersion = 2` (Relax) sowie manipulierte Preimages (ein Bit in `nLockTime` gekippt).

Die Makros stammen von **Brendan Lee** und liegen mit seiner Erlaubnis im Repository ([`pushtx-interpreter/lee-makros.sx`](pushtx-interpreter/lee-makros.sx); Nutzung informell erlaubt, keine förmliche Lizenz). Die BCAFS-Korrektur an `signCtxLowS` steht daneben; Einzelheiten in [`pushtx-interpreter/README.md`](pushtx-interpreter/README.md).

Ergebnis vom 2. Dezember 2026 (je 500 bis 1 000 Läufe, Einzelheiten in RFC-0405 §5.5, Fußnote ³):

| Makro | `nVersion = 1` | `nVersion = 2` |
|---|---|---|
| `signCtxLowS` | ~1/2 gültig (nicht minimal kodierte Zahl nach `00 cat`) | immer gültig |
| `signCtxLowS` mit `00 cat bin2num 1add` | **immer gültig** | immer gültig |
| `signCtxAll`, `signCtx4Byte`, `signCtx2Byte` | ungültig (brauchen Relax) | immer gültig |
| `signCtx1Byte` | ungültig | ~1/2⁸ Fehler |
| `signCtxMinimal` | ~1/4 gültig | ~1/4 gültig |

Manipulierte Preimages wurden in allen Fällen abgelehnt.

## Grundsatz

Jede neue Aussage über Bytes, Hashes oder Scripts in einem RFC bekommt hier eine Gegenprobe (vgl. Guardrail G-30 im [BSV AI Toolkit](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/guardrails.yaml): gegen eine zweite, unabhängige Implementierung prüfen).
