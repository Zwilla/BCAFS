#!/usr/bin/env python3
"""Berechnet die BCAFS-Testvektoren für RFC-0100/0101/0102 (nur Python-Standardbibliothek).

Aufruf:  python3 tools/testvektoren.py > RFC/Testvektoren-0100-0102.md
Es werden nur Werte berechnet, die die RFCs bereits eindeutig festlegen.
"""
import hashlib, json, math, struct

CHUNK = 4096
H = lambda b: hashlib.sha256(b).hexdigest()

def jcs(obj):
    # RFC 8785 für den hier verwendeten Umfang (Strings, Ganzzahlen, Objekte, Arrays).
    # Schlüsselsortierung nach UTF-16-Codeeinheiten; für ASCII-Schlüssel identisch mit sort_keys.
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')

def chunks(data):
    return [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)]

def aad(content_hash_hex, idx, count):
    return H(bytes.fromhex(content_hash_hex) + struct.pack('>I', idx) + struct.pack('>I', count))

out = []
p = out.append
p('# Testvektoren RFC-0100 / RFC-0101 / RFC-0102 (berechnet)\n')
p('Erzeugt mit `tools/testvektoren.py`. Alle Eingaben sind Bytes ohne abschließenden Zeilenumbruch, Text in UTF-8.\n')
p('Es sind nur Werte enthalten, die durch die RFCs bereits eindeutig festgelegt sind. Was für vollständige Chunk-Vektoren noch fehlt, steht am Ende.\n')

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

# TV-0101-001
p('---\n\n## TV-0101-001 – Datei „Hallo Welt“: Chunking und AAD\n')
p('```text')
p(f'size         = {len(hw)}')
p(f'chunk_count  = {math.ceil(len(hw) / CHUNK)}')
p(f'content_hash = {ch}')
p(f'AAD[0]       = {aad(ch, 0, 1)}')
p('```\n')
p('AAD gemäß RFC-0101 §7: `SHA-256(content_hash (32 Byte roh) || uint32_be(0) || uint32_be(1))`.\n')
p('`chunk_hash[0]` und damit `merkle_root` hängen von der zufälligen Nonce ab und sind hier nicht festlegbar (siehe „Offene Punkte“).\n')

# TV-0101-002
big = b'a' * 10500
bh = H(big)
cs = chunks(big)
p('---\n\n## TV-0101-002 – Beispiel aus RFC-0101 §2 (10.500 Bytes)\n')
p('Eingabe: 10.500 × Byte `0x61` (`a`)\n')
p('```text')
p(f'content_hash = {bh}')
p(f'chunk_count  = {len(cs)}')
for i, c in enumerate(cs):
    p(f'chunk[{i}]: offset={i * CHUNK:<5} size={len(c):<4} plaintext_sha256={H(c)}  AAD={aad(bh, i, len(cs))}')
p('```\n')
p('`plaintext_sha256` dient nur zur Prüfung der Aufteilung. Er wird nach RFC-0101 §8 **nicht** als `chunk_hash` verwendet.\n')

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
         "content_hash": "a3f9c1...", "merkle_root": "7e8d91...",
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

p('---\n\n## Offene Punkte – ohne Festlegung keine vollständigen Chunk-Vektoren\n')
p('1. **HKDF-Parameter (RFC-0101 §5):** `HKDF(DEK, "BCAFS-CHUNK", uint32_be(chunk_index))` legt nicht fest, welcher Wert Salt und welcher Info ist, und nicht die Hashfunktion (SHA-256?) und Ausgabelänge (32 Byte?).')
p('2. **Merkle-Baum ab 2 Chunks (RFC-0101 §10):** Nur „Verketten → merkle_root“ ist beschrieben. Offen: paarweiser Binärbaum? Verhalten bei ungerader Anzahl (letzten Knoten duplizieren wie Bitcoin oder hochreichen)? Domain-Separation zwischen Blatt und innerem Knoten (Präfix `0x00`/`0x01`, schützt vor Second-Preimage-Angriffen)?')
p('3. **Widerspruch Merkle-Pflicht:** RFC-0100 §11 verlangt den Merkle-Baum erst ab 1024 Chunks, RFC-0101 §10 und das Pflichtfeld `merkle_root` (RFC-0100 §5.1) immer.')
p('4. **Feste Testparameter:** Für reproduzierbare `chunk_hash`-Vektoren braucht es einen festen Test-DEK und feste Test-Nonces (nur für Testvektoren).')
p('5. **Leere Datei:** `chunk_count = 0` – `merkle_root` und `chunks[]` undefiniert.')
print('\n'.join(out))
