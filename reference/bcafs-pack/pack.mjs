// pack.mjs — BCAFS Chunk-Pipeline, Phase 1 (Referenz-Implementierung).
// Datei -> 4-KiB-Chunks -> AES-256-GCM (RFC-0101 v2.1) -> chunk_hash -> cipher_hash
// -> Merkle-Baum (RFC 6962) -> Manifest (RFC-0100 v1.5).
// Reine ESM-JavaScript; @bsv/sdk nur für die DEK-Erzeugung (gültiger secp256k1-Skalar).
import { createHash, createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { PrivateKey } from '@bsv/sdk'

export const CHUNK = 4096
const SYM_DOMAIN = Buffer.from('metanet keyed content symmetric v1')   // RFC-0101 §5 (= BRC-369 §2.1.3)
const COMMIT_DOMAIN = Buffer.from('BCAFS key commitment v1')           // RFC-0101 §6

const sha256 = (...p) => createHash('sha256').update(Buffer.concat(p.map(Buffer.from))).digest()
const hex = b => Buffer.from(b).toString('hex')

/** RFC-0101 §4: ein DEK ist ein gültiger secp256k1-Skalar, 32 Byte big-endian. */
export function newDEK () { return Buffer.from(PrivateKey.fromRandom().toArray('be', 32)) }

/** RFC-0101 §5: symmetrischer Schlüssel aus dem DEK. */
export const symKey = dek => sha256(SYM_DOMAIN, dek)

/** RFC-0101 §6: Schlüssel-Zusage. */
export const keyDigest = dek => sha256(COMMIT_DOMAIN, dek)

/** RFC-0101 §7/§8: ein Chunk -> Blob (ciphertext || tag); IV = salt || uint64_be(index). */
export function encryptChunk (plain, dek, salt, index) {
  const iv = Buffer.alloc(12); salt.copy(iv, 0); iv.writeBigUInt64BE(BigInt(index), 4)
  const c = createCipheriv('aes-256-gcm', symKey(dek), iv)
  const ct = Buffer.concat([c.update(plain), c.final()])
  return Buffer.concat([ct, c.getAuthTag()])            // 16-Byte-Tag angehängt
}

export function decryptChunk (blob, dek, salt, index) {
  const iv = Buffer.alloc(12); salt.copy(iv, 0); iv.writeBigUInt64BE(BigInt(index), 4)
  const ct = blob.subarray(0, blob.length - 16); const tag = blob.subarray(blob.length - 16)
  const d = createDecipheriv('aes-256-gcm', symKey(dek), iv); d.setAuthTag(tag)
  return Buffer.concat([d.update(ct), d.final()])       // wirft bei falschem Tag
}

/** RFC-0101 §10: Merkle Tree Hash nach RFC 6962. leaves = chunk_hash-Rohbytes. */
export function merkleRoot (leaves) {
  if (leaves.length === 0) return sha256(Buffer.alloc(0))
  if (leaves.length === 1) return sha256(Buffer.from([0]), leaves[0])
  let k = 1; while (k * 2 < leaves.length) k *= 2
  return sha256(Buffer.from([1]), merkleRoot(leaves.slice(0, k)), merkleRoot(leaves.slice(k)))
}

/** RFC 6962 §2.1.1: Prüfpfad für Blatt m. */
export function auditPath (m, leaves) {
  if (leaves.length === 1) return []
  let k = 1; while (k * 2 < leaves.length) k *= 2
  return m < k ? [...auditPath(m, leaves.slice(0, k)), merkleRoot(leaves.slice(k))]
               : [...auditPath(m - k, leaves.slice(k)), merkleRoot(leaves.slice(0, k))]
}

/** RFC 6962 §2.1.1: Wurzel aus Blatt m (von n) und Prüfpfad nachrechnen. */
export function rootFromAuditPath (m, n, leaf, path) {
  let r = sha256(Buffer.from([0]), leaf)
  let fn = m, sn = n - 1
  for (const sib of path) {
    if ((fn & 1) || fn === sn) { r = sha256(Buffer.from([1]), sib, r); while (!(fn & 1) && fn !== 0) { fn >>= 1; sn >>= 1 } }
    else { r = sha256(Buffer.from([1]), r, sib) }
    fn >>= 1; sn >>= 1
  }
  return r
}

/** Zerlegt, verschlüsselt und baut das Manifest. dek/salt optional (für Testvektoren fest). */
export function packFile (data, { dek = newDEK(), salt = randomBytes(4), name = 'file' } = {}) {
  const blobs = []
  for (let o = 0; o < data.length; o += CHUNK) blobs.push(encryptChunk(data.subarray(o, o + CHUNK), dek, salt, blobs.length))
  const chunkHashes = blobs.map(b => sha256(b))
  const cipher = Buffer.concat(blobs)
  const manifest = {
    name, type: 'file', size: data.length,
    content_hash: hex(sha256(data)),
    key_digest: hex(keyDigest(dek)),
    salt: hex(salt),
    cipher_hash: hex(sha256(cipher)),
    cipher_length: cipher.length,
    merkle_root: hex(merkleRoot(chunkHashes)),
    chunk_count: blobs.length,
    chunks: chunkHashes.map(hex)
  }
  return { manifest, blobs, dek }
}

/** Prüfung in fester Reihenfolge (RFC-0101 §15): chunk_hash, cipher_hash, merkle_root, dann
 *  key_digest, dann GCM-Tags; zum Schluss content_hash des Klartexts. */
export function verifyAndDecrypt (manifest, blobs, dek) {
  // structure first (RFC-0101 §12): counts and lengths must match before any hashing
  if (blobs.length !== manifest.chunk_count) throw new Error(`chunk_count stimmt nicht (${blobs.length} statt ${manifest.chunk_count})`)
  if (manifest.chunk_count !== Math.ceil(manifest.size / CHUNK)) throw new Error('chunk_count passt nicht zu size')
  if (manifest.cipher_length !== manifest.size + 16 * manifest.chunk_count) throw new Error('cipher_length passt nicht zu size und chunk_count')
  const total = blobs.reduce((n, b) => n + b.length, 0)
  if (total !== manifest.cipher_length) throw new Error(`cipher_length stimmt nicht (${total} statt ${manifest.cipher_length})`)
  for (let i = 0; i < blobs.length; i++)
    if (hex(sha256(blobs[i])) !== manifest.chunks[i]) throw new Error(`chunk_hash[${i}] stimmt nicht (Speicher/Lieferweg)`)
  if (hex(sha256(Buffer.concat(blobs))) !== manifest.cipher_hash) throw new Error('cipher_hash stimmt nicht')
  if (hex(merkleRoot(blobs.map(b => sha256(b)))) !== manifest.merkle_root) throw new Error('merkle_root stimmt nicht')
  if (hex(keyDigest(dek)) !== manifest.key_digest) throw new Error('DEK passt nicht zur Zusage (Lieferer)')
  const salt = Buffer.from(manifest.salt, 'hex')
  const data = Buffer.concat(blobs.map((b, i) => decryptChunk(b, dek, salt, i)))   // wirft bei falschem Tag (Eigentümer)
  if (hex(sha256(data)) !== manifest.content_hash) throw new Error('content_hash stimmt nicht (Klartext weicht vom Manifest ab)')
  if (data.length !== manifest.size) throw new Error('size stimmt nicht')
  return data
}
