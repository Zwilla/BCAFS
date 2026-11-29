# Testvektoren RFC-0100 / RFC-0101 / RFC-0102 (berechnet)

Erzeugt mit `tools/testvektoren.py`. Alle Eingaben sind Bytes ohne abschließenden Zeilenumbruch, Text in UTF-8.

Es sind nur Werte enthalten, die durch die RFCs bereits eindeutig festgelegt sind. Was für vollständige Chunk-Vektoren noch fehlt, steht am Ende.

---

## TV-0102-001 – File ObjectID

Eingabe: `"Hallo Welt"` (10 Bytes, UTF-8, kein `\n`)

```text
content_hash     = 2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30
file_object_id   = bcafs:file:2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30
```

Gegenprobe – mit abschließendem `\n` (häufiger Fehler bei `echo`):

```text
SHA-256("Hallo Welt\n") = db0ae93ce5697939bb068a4e61fbdb7d7b27cc2971bf805a3070e9c2cd6acc99
```

Shell-Prüfung: `printf 'Hallo Welt' | shasum -a 256`

---

## TV-0101-001 – Datei „Hallo Welt“: Chunking und AAD

```text
size         = 10
chunk_count  = 1
content_hash = 2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30
AAD[0]       = ccdfb3738eed18e7c3dd0cf77404310d0e3b516daa22d7bd5ae65c241daf37cc
```

AAD gemäß RFC-0101 §7: `SHA-256(content_hash (32 Byte roh) || uint32_be(0) || uint32_be(1))`.

`chunk_hash[0]` und damit `merkle_root` hängen von der zufälligen Nonce ab und sind hier nicht festlegbar (siehe „Offene Punkte“).

---

## TV-0101-002 – Beispiel aus RFC-0101 §2 (10.500 Bytes)

Eingabe: 10.500 × Byte `0x61` (`a`)

```text
content_hash = b5c2a303e8b45620bc0de60a8e6b0cc195306645a43fd34529c9c6c8852dae5b
chunk_count  = 3
chunk[0]: offset=0     size=4096 plaintext_sha256=c93eee2d0db02f10acc7460d9576e122dcf8cd53c4bf8dfcae1b3e74ebcfff5a  AAD=9d42e90b10e32d61a8b6316f7d7af159e43d2727bcf7f44a47006d346909237b
chunk[1]: offset=4096  size=4096 plaintext_sha256=c93eee2d0db02f10acc7460d9576e122dcf8cd53c4bf8dfcae1b3e74ebcfff5a  AAD=e696e8b0a06dac242688a2941228924a67b6efa2e10714a00b524df5408a5f27
chunk[2]: offset=8192  size=2308 plaintext_sha256=1c62f1520ca27870fee3c82aa28e39d89e3e737a7031bb50eda97e69b4e84adb  AAD=226b9e4bbd3e7c30b1539b2d1c7f10100164f760103fbb948ee7166717091a8c
```

`plaintext_sha256` dient nur zur Prüfung der Aufteilung. Er wird nach RFC-0101 §8 **nicht** als `chunk_hash` verwendet.

---

## TV-0101-003 – Chunk-Grenzen

| Dateigröße (Bytes) | chunk_count | Größe letzter Chunk |
|---|---|---|
| 1 | 1 | 1 |
| 4095 | 1 | 4095 |
| 4096 | 1 | 4096 |
| 4097 | 2 | 1 |
| 8192 | 2 | 4096 |
| 4194304 | 1024 | 4096 |
| 4194305 | 1025 | 1 |

Bei 4.194.305 Bytes (1025 Chunks) entfällt `chunks[]` im Manifest, stattdessen Chunk-Manifest (RFC-0101 §11).

---

## TV-0102-002 – Manifest-Hash (Beispiel aus RFC-0100 §14, unverändert)

Reiner Serialisierungstest: Die Platzhalter-Strings (`"a3f9c1..."` usw.) werden als normale Strings behandelt.

Kanonisches JSON (RFC 8785):

```json
{"created":"2026-11-29T12:00:00Z","entries":[{"chunk_count":2,"chunks":["hash_chunk_1...","hash_chunk_2..."],"content_hash":"a3f9c1...","merkle_root":"7e8d91...","name":"urlaub_v1.txt","size":4210,"type":"file"},{"name":"backup","target_manifest_hash":"b7e2d4...","type":"link"}],"modified":"2026-11-29T12:00:00Z","type":"directory","version":1}
```

```text
Länge             = 345 Bytes
manifest_hash     = 2f81790aaeba2021aa69cd18c795298deac4929891998f2ec5dfc6535a9045ec
directory_id      = bcafs:directory:2f81790aaeba2021aa69cd18c795298deac4929891998f2ec5dfc6535a9045ec
```

---

## TV-0102-003 – Leere Datei

```text
content_hash = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
chunk_count  = 0   (ceil(0 / 4096))
```

`merkle_root` für 0 Chunks ist in RFC-0101 nicht definiert (siehe „Offene Punkte“).

---

## Offene Punkte – ohne Festlegung keine vollständigen Chunk-Vektoren

1. **HKDF-Parameter (RFC-0101 §5):** `HKDF(DEK, "BCAFS-CHUNK", uint32_be(chunk_index))` legt nicht fest, welcher Wert Salt und welcher Info ist, und nicht die Hashfunktion (SHA-256?) und Ausgabelänge (32 Byte?).
2. **Merkle-Baum ab 2 Chunks (RFC-0101 §10):** Nur „Verketten → merkle_root“ ist beschrieben. Offen: paarweiser Binärbaum? Verhalten bei ungerader Anzahl (letzten Knoten duplizieren wie Bitcoin oder hochreichen)? Domain-Separation zwischen Blatt und innerem Knoten (Präfix `0x00`/`0x01`, schützt vor Second-Preimage-Angriffen)?
3. **Widerspruch Merkle-Pflicht:** RFC-0100 §11 verlangt den Merkle-Baum erst ab 1024 Chunks, RFC-0101 §10 und das Pflichtfeld `merkle_root` (RFC-0100 §5.1) immer.
4. **Feste Testparameter:** Für reproduzierbare `chunk_hash`-Vektoren braucht es einen festen Test-DEK und feste Test-Nonces (nur für Testvektoren).
5. **Leere Datei:** `chunk_count = 0` – `merkle_root` und `chunks[]` undefiniert.
