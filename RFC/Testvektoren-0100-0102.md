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
merkle_root   = 0cfadbf9e54651656c9273fa38c143b72d5b05028cb3334a3adfc4e627d50c8d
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
merkle_root   = e05fe0bb39bbdeb656aa85b86c382520484a810f808ac00c09aaa6cb855aeff7
```

Zwischenschritte des Merkle-Baums (RFC-0101 §10, k = 2):

```text
leaf[i]        = SHA-256(0x00 || chunk_hash[i])
MTH(D[0:2])    = 56ca03f881026d643c041794d45639f6807abf948931055f0df138f59a12f50f
MTH(D[2:3])    = 554637d0037d981d535f9fb316c5b0d9d1adceea5e299c3ee47c8a4cfc08a317   (= leaf[2], rückt unverändert hoch)
merkle_root    = SHA-256(0x01 || MTH(D[0:2]) || MTH(D[2:3])) = e05fe0bb39bbdeb656aa85b86c382520484a810f808ac00c09aaa6cb855aeff7
```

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

## TV-0101-004 – Leere Datei (RFC-0101 §12a)

```text
size = chunk_count = cipher_length = 0, chunks = []
content_hash = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
cipher_hash  = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
merkle_root  = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
key_digest   = 8f54226084791bfe6a111409f595bf415d1a45f87eef76ac2df6c01730518953   (mit TEST_DEK; DEK und Salt werden auch hier erzeugt)
```

---

## TV-0101-005 – Merkle-Baum nach RFC 6962

Referenz-Blätter aus den Testdaten von Certificate Transparency (RFC 6962), Blattdaten als Hex: `""`, `00`, `10`, `2021`, `3031`, `40414243`, `5051525354555657`, `606162636465666768696a6b6c6d6e6f`. Das Werkzeug prüft alle neun Wurzeln und bricht bei einer Abweichung ab.

| Blätter n | MTH(D[0:n]) |
|---|---|
| 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| 1 | `6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d` |
| 2 | `fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125` |
| 3 | `aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77` |
| 4 | `d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7` |
| 5 | `4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4` |
| 6 | `76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef` |
| 7 | `ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c` |
| 8 | `5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328` |

Prüfpfad für Blatt 5 (`40414243`) bei 8 Blättern (RFC 6962 §2.1.1), von unten nach oben:

```text
path[0] = bc1a0643b12e4d2d7c77918f44e0f4f79a838b6cf9ec5b5c283e1f4d88599e6b
path[1] = ca854ea128ed050b41b35ffc1b87b8eb2bde461e9e3b5596ece6b9d5975a0ae0
path[2] = d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7
→ Wurzel  = 5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328
```

Das Werkzeug rechnet die Wurzel aus Blatt und Pfad nach und prüft, dass ein falsches Blatt nicht zur Wurzel führt.

**Gegenprobe:** Alle `merkle_root`-Werte dieser Datei (TV-0101-001, -002, -004) und die Referenzwurzeln für 5 und 8 Blätter wurden mit einer zweiten, unabhängig geschriebenen Implementierung (Node.js, Aufbau von unten nach oben) nachgerechnet und sind identisch.

---

## Erledigte Punkte

- HKDF-Parameter: entfallen mit RFC-0101 v2.0.
- Feste Testparameter: oben.
- Merkle-Baum ab 2 Chunks: RFC 6962 (RFC-0101 v2.1, §10).
- Widerspruch zur Merkle-Pflicht: `merkle_root` für jede Datei (RFC-0100 v1.5, §11).
- Leere Datei: RFC-0101 §12a.
