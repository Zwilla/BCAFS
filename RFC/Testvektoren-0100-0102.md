# Testvektoren RFC-0100 / RFC-0101 / RFC-0102 (berechnet)

Erzeugt mit `tools/testvektoren.py`. Alle Eingaben sind Bytes ohne abschließenden Zeilenumbruch, Text in UTF-8.

Es sind nur Werte enthalten, die durch die RFCs bereits eindeutig festgelegt sind. Was noch nicht festgelegt ist, steht am Ende.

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

## TV-0101-000 – Gegenprobe mit den Testvektoren von BRC-369

Eingaben aus BRC-369, Abschnitt „Test Vectors“ (Inhaltsschlüssel, Salt `4168fb26`, Segmentgröße 64, 144 Byte Klartext). Verfahren: RFC-0101 §5 und §7.

```text
symmetric key     = 42dcb945809f42a6f827c8336affc7a04c284dfd6e4b65c6663f6e864240ad0e   (BRC-369: identisch)
BRC-369 digest    = 2013064f87db545aa20f273b3abc8bdb470ddc69349cac55b7b397585af15797   (BRC-369: identisch)
ciphertext sha256 = 00fdc251d4d520fe8e343c471e293dfbfd20ef352cdd6cbb7b1fc4d266c8988a   (BRC-369: identisch)
ciphertext length = 192
```

Alle drei Werte stimmen mit BRC-369 überein (das Werkzeug bricht sonst ab). Damit ist das Chiffrat nach RFC-0101 byte-identisch mit dem nach BRC-369.

---

## Feste Testparameter für TV-0101-001 und TV-0101-002

Nur für Testvektoren, niemals produktiv:

```text
TEST_DEK   = SHA-256("BCAFS test DEK v1")         = 2793ff6bd29a95847c2f6d3b5648d2289f386e8ea6f57152c4d63284dbb74488
TEST_SALT  = SHA-256("BCAFS test salt v1")[0:4]   = 0b0206f5
K          = SHA-256("metanet keyed content symmetric v1" || DEK) = 437ac603725430d40e227f817924b906e3cb17b51e69b5ce721b482cd62b0231
key_digest = SHA-256("BCAFS key commitment v1" || DEK)            = 8f54226084791bfe6a111409f595bf415d1a45f87eef76ac2df6c01730518953
```

---

## TV-0101-001 – Datei „Hallo Welt“

```text
size          = 10
content_hash  = 2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30
chunk_count   = 1
chunk_hash[0] = b4098793e6ed240711f65749eddafcc6e8425603f503a9b42be4c37433e4f5c9   (Blob 26 Byte, IV 0b0206f50000000000000000)
cipher_hash   = b4098793e6ed240711f65749eddafcc6e8425603f503a9b42be4c37433e4f5c9
cipher_length = 26
merkle_root   = b4098793e6ed240711f65749eddafcc6e8425603f503a9b42be4c37433e4f5c9   (1 Chunk: = chunk_hash[0])
```

Chunk-Blob (Hex, Chiffrat ‖ Tag): `3cabcbf4b23ef6317ff25880ba961ab5212fa2875df51e3daf1a`

---

## TV-0101-002 – Beispiel aus RFC-0101 §2 (10.500 Bytes)

Eingabe: 10.500 × Byte `0x61` (`a`)

```text
size          = 10500
content_hash  = b5c2a303e8b45620bc0de60a8e6b0cc195306645a43fd34529c9c6c8852dae5b
chunk_count   = 3
chunk_hash[0] = c3d7eccd27bd6895bf79a4316fd03d00e0c3b0423edb6ffd337f6ea6d79a4732   (Blob 4112 Byte, IV 0b0206f50000000000000000)
chunk_hash[1] = dc9a9434322981cbc738b8a41833bb8b62497c523981cddae1a8a64ecc97e928   (Blob 4112 Byte, IV 0b0206f50000000000000001)
chunk_hash[2] = ee865e292cb1ddc414dcbfac6fb312de4278847afa3d184553f1412a3b7fb086   (Blob 2324 Byte, IV 0b0206f50000000000000002)
cipher_hash   = 6f71d13b090f5abeaf2118a5641cc3fdaa1c64eb4dfc24e7f64d4a1c26b7dd27
cipher_length = 10548
```

`merkle_root` für mehr als einen Chunk ist noch nicht festgelegt (siehe „Offene Punkte“).

**Gegenprobe:** TV-0101-001 und TV-0101-002 wurden mit einer zweiten Implementierung nachgerechnet (`AESGCM` aus `@bsv/sdk` 2.8.11, Node.js 22); alle `chunk_hash`- und `cipher_hash`-Werte und der Blob von TV-0101-001 sind identisch.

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
{"created":"2026-11-29T12:00:00Z","entries":[{"chunk_count":2,"chunks":["hash_chunk_1...","hash_chunk_2..."],"cipher_hash":"e17a3c...","cipher_length":4242,"content_hash":"a3f9c1...","key_digest":"5b0e27...","merkle_root":"7e8d91...","name":"urlaub_v1.txt","salt":"9c41d0a2","size":4210,"type":"file"},{"name":"backup","target_manifest_hash":"b7e2d4...","type":"link"}],"modified":"2026-11-29T12:00:00Z","type":"directory","version":1}
```

```text
Länge             = 435 Bytes
manifest_hash     = 73ab1582ced7ab2297415c584e30d0ec4ef9afcb223eb926cb0b194fd1bf039e
directory_id      = bcafs:directory:73ab1582ced7ab2297415c584e30d0ec4ef9afcb223eb926cb0b194fd1bf039e
```

---

## TV-0102-003 – Leere Datei

```text
content_hash = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
chunk_count  = 0   (ceil(0 / 4096))
```

`merkle_root` für 0 Chunks ist in RFC-0101 nicht definiert (siehe „Offene Punkte“).

---

## Offene Punkte

1. **Merkle-Baum ab 2 Chunks (RFC-0101 §10):** Nur „Verketten → merkle_root“ ist beschrieben. Offen: paarweiser Binärbaum? Verhalten bei ungerader Anzahl (letzten Knoten duplizieren wie Bitcoin oder hochreichen)? Domain-Separation zwischen Blatt und innerem Knoten (Präfix `0x00`/`0x01`, schützt vor Second-Preimage-Angriffen)?
2. **Widerspruch Merkle-Pflicht:** RFC-0100 §11 verlangt den Merkle-Baum erst ab 1024 Chunks, RFC-0101 §10 und das Pflichtfeld `merkle_root` (RFC-0100 §5.1) immer.
3. **Leere Datei:** `chunk_count = 0` – `merkle_root`, `chunks[]` und `cipher_hash` (SHA-256 der leeren Folge?) undefiniert.

Erledigt mit RFC-0101 v2.0: HKDF-Parameter (entfallen) und feste Testparameter (oben).
