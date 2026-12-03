// selftest.mjs — prüft die Pipeline gegen die festen Testvektoren aus
// RFC/Testvektoren-0100-0102.md (TV-0101-001, -002, -004). Bricht bei Abweichung ab.
// Run: cd reference/bcafs-pack && npm install && node selftest.mjs
import { createHash } from 'node:crypto'
import { packFile, verifyAndDecrypt, keyDigest, auditPath, rootFromAuditPath } from './pack.mjs'
const sha256 = b => createHash('sha256').update(b).digest()
const TEST_DEK = sha256(Buffer.from('BCAFS test DEK v1'))
const TEST_SALT = sha256(Buffer.from('BCAFS test salt v1')).subarray(0, 4)

let fails = 0
const eq = (name, got, want) => { const ok = got === want; if (!ok) fails++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : `\n     got  ${got}\n     want ${want}`}`) }

eq('key_digest (TEST_DEK)', keyDigest(TEST_DEK).toString('hex'), '8f54226084791bfe6a111409f595bf415d1a45f87eef76ac2df6c01730518953')

// TV-0101-001: "Hallo Welt"
{
  const { manifest, blobs, dek } = packFile(Buffer.from('Hallo Welt'), { dek: TEST_DEK, salt: TEST_SALT })
  eq('TV-001 content_hash', manifest.content_hash, '2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30')
  eq('TV-001 chunk_hash[0]', manifest.chunks[0], 'b4098793e6ed240711f65749eddafcc6e8425603f503a9b42be4c37433e4f5c9')
  eq('TV-001 cipher_hash', manifest.cipher_hash, 'b4098793e6ed240711f65749eddafcc6e8425603f503a9b42be4c37433e4f5c9')
  eq('TV-001 merkle_root', manifest.merkle_root, '0cfadbf9e54651656c9273fa38c143b72d5b05028cb3334a3adfc4e627d50c8d')
  eq('TV-001 blob0', blobs[0].toString('hex'), '3cabcbf4b23ef6317ff25880ba961ab5212fa2875df51e3daf1a')
  eq('TV-001 round-trip', verifyAndDecrypt(manifest, blobs, dek).toString(), 'Hallo Welt')
}
// TV-0101-002: 10500 x 'a'
{
  const { manifest, blobs, dek } = packFile(Buffer.alloc(10500, 0x61), { dek: TEST_DEK, salt: TEST_SALT })
  eq('TV-002 content_hash', manifest.content_hash, 'b5c2a303e8b45620bc0de60a8e6b0cc195306645a43fd34529c9c6c8852dae5b')
  eq('TV-002 chunk_count', String(manifest.chunk_count), '3')
  eq('TV-002 chunk_hash[2]', manifest.chunks[2], 'ee865e292cb1ddc414dcbfac6fb312de4278847afa3d184553f1412a3b7fb086')
  eq('TV-002 cipher_hash', manifest.cipher_hash, '6f71d13b090f5abeaf2118a5641cc3fdaa1c64eb4dfc24e7f64d4a1c26b7dd27')
  eq('TV-002 merkle_root', manifest.merkle_root, 'e05fe0bb39bbdeb656aa85b86c382520484a810f808ac00c09aaa6cb855aeff7')
  eq('TV-002 round-trip', verifyAndDecrypt(manifest, blobs, dek).length === 10500 ? 'ok' : 'bad', 'ok')
  // Prüfpfad: Chunk 1 gegen merkle_root
  const leaves = manifest.chunks.map(h => Buffer.from(h, 'hex'))
  const path = auditPath(1, leaves)
  const r = rootFromAuditPath(1, leaves.length, leaves[1], path)
  eq('TV-002 audit path leaf 1', r.toString('hex'), manifest.merkle_root)
}
// TV-0101-004: leere Datei
{
  const { manifest } = packFile(Buffer.alloc(0), { dek: TEST_DEK, salt: TEST_SALT })
  const EMPTY = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  eq('TV-004 content_hash', manifest.content_hash, EMPTY)
  eq('TV-004 cipher_hash', manifest.cipher_hash, EMPTY)
  eq('TV-004 merkle_root', manifest.merkle_root, EMPTY)
  eq('TV-004 chunk_count', String(manifest.chunk_count), '0')
}
// Negativtest: falscher DEK wird erkannt
{
  const { manifest, blobs } = packFile(Buffer.from('geheim'), { dek: TEST_DEK, salt: TEST_SALT })
  const badDek = sha256(Buffer.from('falsch'))
  let threw = false
  try { verifyAndDecrypt(manifest, blobs, badDek) } catch { threw = true }
  eq('Negativtest falscher DEK wirft', String(threw), 'true')
}

// Negativtests Struktur: fehlender Chunk, manipulierte Länge
{
  const { manifest, blobs, dek } = packFile(Buffer.alloc(10500, 0x61), { dek: TEST_DEK, salt: TEST_SALT })
  const t = f => { try { f(); return 'kein Fehler' } catch (e) { return e.message.split(' ')[0] } }
  eq('Negativtest fehlender Chunk', t(() => verifyAndDecrypt(manifest, blobs.slice(0, 2), dek)), 'chunk_count')
  eq('Negativtest falsche cipher_length', t(() => verifyAndDecrypt({ ...manifest, cipher_length: manifest.cipher_length + 1 }, blobs, dek)), 'cipher_length')
  eq('Negativtest falsche size', t(() => verifyAndDecrypt({ ...manifest, size: manifest.size + 1 }, blobs, dek)), 'cipher_length')
}

console.log(fails === 0 ? '\nAlle Testvektoren reproduziert.' : `\n${fails} Abweichung(en).`)
process.exit(fails === 0 ? 0 : 1)
