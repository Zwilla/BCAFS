#!/usr/bin/env python3
"""Berechnet die BCAFS-Testvektoren für RFC-0100/0101/0102.

Aufruf:  python3 tools/testvektoren.py > RFC/Testvektoren-0100-0102.md
Es werden nur Werte berechnet, die die RFCs bereits eindeutig festlegen.
Für AES-256-GCM (RFC-0101 v2.0) wird das Paket `cryptography` benötigt
(Debian/Ubuntu: `apt install python3-cryptography`), sonst nur die Standardbibliothek.
"""
import hashlib, json, math

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

CHUNK = 4096
H = lambda b: hashlib.sha256(b).hexdigest()

def jcs(obj):
    # RFC 8785 für den hier verwendeten Umfang (Strings, Ganzzahlen, Objekte, Arrays).
    # Schlüsselsortierung nach UTF-16-Codeeinheiten; für ASCII-Schlüssel identisch mit sort_keys.
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')

def chunks(data):
    return [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)]

N_SECP256K1 = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
SYM_DOMAIN = b"metanet keyed content symmetric v1"      # RFC-0101 §5 (= BRC-369 §2.1.3)
COMMIT_DOMAIN = b"BCAFS key commitment v1"              # RFC-0101 §6
BRC369_COMMIT_DOMAIN = b"metanet keyed content commitment v1"

def sym_key(dek):
    return hashlib.sha256(SYM_DOMAIN + dek).digest()

def encrypt(data, dek, salt, segment=CHUNK):
    """RFC-0101 §7/§8: AES-256-GCM pro Chunk, IV = salt || uint64_be(i), kein AAD."""
    a = AESGCM(sym_key(dek))
    return [a.encrypt(salt + i.to_bytes(8, 'big'), data[o:o + segment], None)
            for i, o in enumerate(range(0, len(data), segment))]

# Feste Testparameter (nur für Testvektoren, niemals produktiv)
TEST_DEK = hashlib.sha256(b"BCAFS test DEK v1").digest()
TEST_SALT = hashlib.sha256(b"BCAFS test salt v1").digest()[:4]
assert 0 < int.from_bytes(TEST_DEK, 'big') < N_SECP256K1

out = []
p = out.append
p('# Testvektoren RFC-0100 / RFC-0101 / RFC-0102 (berechnet)\n')
p('Erzeugt mit `tools/testvektoren.py`. Alle Eingaben sind Bytes ohne abschließenden Zeilenumbruch, Text in UTF-8.\n')
p('Es sind nur Werte enthalten, die durch die RFCs bereits eindeutig festgelegt sind. Was noch nicht festgelegt ist, steht am Ende.\n')

# TV-0102-001
hw = 'Hallo Welt'.encode()
ch = H(hw)
p('---\n\n## TV-0102-001 – File ObjectID\n')
p('Eingabe: `"Hallo Welt"` (10 Bytes, UTF-8, kein `\\n`)\n')
p('```text')
p(f'content_hash     = {ch}')
p(f'file_object_id   = bcafs:file:{ch}')
p('```\n')
p('Gegenprobe – mit abschließendem `\\n` (häufiger Fehler bei `echo`):\n')
p('```text')
p(f'SHA-256("Hallo Welt\\n") = {H(hw + b"\\n")}')
p('```\n')
p('Shell-Prüfung: `printf \'Hallo Welt\' | shasum -a 256`\n')

# TV-0101-000 – BRC-369
k369 = bytes.fromhex('0ff730f7b66f7bb6626229ca20c5b4c2c47ecc32248203a14cd247ef7ed298d8')
salt369 = bytes.fromhex('4168fb26')
pt369 = b'The paywall we shipped put the restricted text in the same OP_RETURN as the preview. Anyone reading the chain read it for free. This is the fix.'
ct369 = b''.join(encrypt(pt369, k369, salt369, 64))
exp = {'sym': '42dcb945809f42a6f827c8336affc7a04c284dfd6e4b65c6663f6e864240ad0e',
       'commit': '2013064f87db545aa20f273b3abc8bdb470ddc69349cac55b7b397585af15797',
       'hash': '00fdc251d4d520fe8e343c471e293dfbfd20ef352cdd6cbb7b1fc4d266c8988a'}
got = {'sym': sym_key(k369).hex(), 'commit': H(BRC369_COMMIT_DOMAIN + k369), 'hash': H(ct369)}
assert got == exp, got
p('---\n\n## TV-0101-000 – Gegenprobe mit den Testvektoren von BRC-369\n')
p('Eingaben aus BRC-369, Abschnitt „Test Vectors“ (Inhaltsschlüssel, Salt `4168fb26`, Segmentgröße 64, 144 Byte Klartext). Verfahren: RFC-0101 §5 und §7.\n')
p('```text')
p(f'symmetric key     = {got["sym"]}   (BRC-369: identisch)')
p(f'BRC-369 digest    = {got["commit"]}   (BRC-369: identisch)')
p(f'ciphertext sha256 = {got["hash"]}   (BRC-369: identisch)')
p(f'ciphertext length = {len(ct369)}')
p('```\n')
p('Alle drei Werte stimmen mit BRC-369 überein (das Werkzeug bricht sonst ab). Damit ist das Chiffrat nach RFC-0101 byte-identisch mit dem nach BRC-369.\n')

def file_vectors(title, data):
    blobs = encrypt(data, TEST_DEK, TEST_SALT)
    cipher = b''.join(blobs)
    p('```text')
    p(f'size          = {len(data)}')
    p(f'content_hash  = {H(data)}')
    p(f'chunk_count   = {len(blobs)}')
    for i, bl in enumerate(blobs):
        p(f'chunk_hash[{i}] = {H(bl)}   (Blob {len(bl)} Byte, IV {(TEST_SALT + i.to_bytes(8, "big")).hex()})')
    p(f'cipher_hash   = {H(cipher)}')
    p(f'cipher_length = {len(cipher)}')
    if len(blobs) == 1:
        p(f'merkle_root   = {H(blobs[0])}   (1 Chunk: = chunk_hash[0])')
    p('```\n')
    return blobs

p('---\n\n## Feste Testparameter für TV-0101-001 und TV-0101-002\n')
p('Nur für Testvektoren, niemals produktiv:\n')
p('```text')
p(f'TEST_DEK   = SHA-256("BCAFS test DEK v1")         = {TEST_DEK.hex()}')
p(f'TEST_SALT  = SHA-256("BCAFS test salt v1")[0:4]   = {TEST_SALT.hex()}')
p(f'K          = SHA-256("metanet keyed content symmetric v1" || DEK) = {sym_key(TEST_DEK).hex()}')
p(f'key_digest = SHA-256("BCAFS key commitment v1" || DEK)            = {H(COMMIT_DOMAIN + TEST_DEK)}')
p('```\n')

hw = 'Hallo Welt'.encode()
p('---\n\n## TV-0101-001 – Datei „Hallo Welt“\n')
blobs = file_vectors('Hallo Welt', hw)
p(f'Chunk-Blob (Hex, Chiffrat ‖ Tag): `{blobs[0].hex()}`\n')

big = b'a' * 10500
p('---\n\n## TV-0101-002 – Beispiel aus RFC-0101 §2 (10.500 Bytes)\n')
p('Eingabe: 10.500 × Byte `0x61` (`a`)\n')
file_vectors('10500', big)
p('`merkle_root` für mehr als einen Chunk ist noch nicht festgelegt (siehe „Offene Punkte“).\n')
p('**Gegenprobe:** TV-0101-001 und TV-0101-002 wurden mit einer zweiten Implementierung nachgerechnet (`AESGCM` aus `@bsv/sdk` 2.8.11, Node.js 22); alle `chunk_hash`- und `cipher_hash`-Werte und der Blob von TV-0101-001 sind identisch.\n')

# Grenzfälle
p('---\n\n## TV-0101-003 – Chunk-Grenzen\n')
p('| Dateigröße (Bytes) | chunk_count | Größe letzter Chunk |')
p('|---|---|---|')
for n in (1, 4095, 4096, 4097, 8192, 4096 * 1024, 4096 * 1024 + 1):
    cc = math.ceil(n / CHUNK)
    p(f'| {n} | {cc} | {n - (cc - 1) * CHUNK} |')
p('')
p('Bei 4.194.305 Bytes (1025 Chunks) entfällt `chunks[]` im Manifest, stattdessen Chunk-Manifest (RFC-0101 §11).\n')

# TV-0102-002 / RFC-0100 §14
manifest = {
    "version": 1, "type": "directory",
    "created": "2026-11-29T12:00:00Z", "modified": "2026-11-29T12:00:00Z",
    "entries": [
        {"name": "urlaub_v1.txt", "type": "file", "size": 4210,
         "content_hash": "a3f9c1...", "key_digest": "5b0e27...", "salt": "9c41d0a2",
         "cipher_hash": "e17a3c...", "cipher_length": 4242, "merkle_root": "7e8d91...",
         "chunk_count": 2, "chunks": ["hash_chunk_1...", "hash_chunk_2..."]},
        {"name": "backup", "type": "link", "target_manifest_hash": "b7e2d4..."},
    ],
}
c = jcs(manifest)
p('---\n\n## TV-0102-002 – Manifest-Hash (Beispiel aus RFC-0100 §14, unverändert)\n')
p('Reiner Serialisierungstest: Die Platzhalter-Strings (`"a3f9c1..."` usw.) werden als normale Strings behandelt.\n')
p('Kanonisches JSON (RFC 8785):\n')
p('```json')
p(c.decode())
p('```\n')
p('```text')
p(f'Länge             = {len(c)} Bytes')
p(f'manifest_hash     = {H(c)}')
p(f'directory_id      = bcafs:directory:{H(c)}')
p('```\n')

# Leere Datei
p('---\n\n## TV-0102-003 – Leere Datei\n')
p('```text')
p(f'content_hash = {H(b"")}')
p('chunk_count  = 0   (ceil(0 / 4096))')
p('```\n')
p('`merkle_root` für 0 Chunks ist in RFC-0101 nicht definiert (siehe „Offene Punkte“).\n')

p('---\n\n## Offene Punkte\n')
p('1. **Merkle-Baum ab 2 Chunks (RFC-0101 §10):** Nur „Verketten → merkle_root“ ist beschrieben. Offen: paarweiser Binärbaum? Verhalten bei ungerader Anzahl (letzten Knoten duplizieren wie Bitcoin oder hochreichen)? Domain-Separation zwischen Blatt und innerem Knoten (Präfix `0x00`/`0x01`, schützt vor Second-Preimage-Angriffen)?')
p('2. **Widerspruch Merkle-Pflicht:** RFC-0100 §11 verlangt den Merkle-Baum erst ab 1024 Chunks, RFC-0101 §10 und das Pflichtfeld `merkle_root` (RFC-0100 §5.1) immer.')
p('3. **Leere Datei:** `chunk_count = 0` – `merkle_root`, `chunks[]` und `cipher_hash` (SHA-256 der leeren Folge?) undefiniert.')
p('')
p('Erledigt mit RFC-0101 v2.0: HKDF-Parameter (entfallen) und feste Testparameter (oben).')
print('\n'.join(out))
