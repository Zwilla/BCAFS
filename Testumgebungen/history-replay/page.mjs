// page.mjs — page_hash and actor_sig for RFC-0300 §6.2.
//   page_hash = SHA-256("BCAFS history page v1" || JCS(page without page_hash and actor_sig))
//   actor_sig = 65-byte compact r || s || recovery_id over page_hash (RFC-0100 §9), low-S, RFC 6979 (deterministic)
import { createHash } from 'node:crypto'
import { ECDSA, BigNumber, PublicKey, Signature } from '@bsv/sdk'

export const DOMAIN = 'BCAFS history page v1'
// JCS (RFC 8785) for the subset used here: objects with ASCII keys, arrays, strings, integers, null
export function jcs (v) {
  if (v === null || typeof v !== 'object') {
    if (typeof v === 'number' && !Number.isSafeInteger(v)) throw new Error('only integers allowed')
    return JSON.stringify(v)
  }
  if (Array.isArray(v)) return '[' + v.map(jcs).join(',') + ']'
  return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + jcs(v[k])).join(',') + '}'
}
export function pageHash (page) {
  const { page_hash, actor_sig, ...body } = page
  return createHash('sha256').update(Buffer.concat([Buffer.from(DOMAIN, 'utf8'), Buffer.from(jcs(body), 'utf8')])).digest('hex')
}
export function signPage (priv, hashHex) {
  const h = new BigNumber(hashHex, 16)
  const s = ECDSA.sign(h, priv, true)
  const rec = s.CalculateRecoveryFactor(priv.toPublicKey(), h)
  return s.r.toHex(32) + s.s.toHex(32) + rec.toString(16).padStart(2, '0')
}
export function verifyPage (pubHex, hashHex, sigHex) {
  if (!/^[0-9a-f]{130}$/.test(sigHex ?? '')) return false
  try {
    const sig = new Signature(new BigNumber(sigHex.slice(0, 64), 16), new BigNumber(sigHex.slice(64, 128), 16))
    const h = new BigNumber(hashHex, 16); const pub = PublicKey.fromString(pubHex)
    const rec = parseInt(sigHex.slice(128), 16)
    if (rec > 3 || !ECDSA.verify(h, sig, pub)) return false
    return sig.RecoverPublicKey(rec, h).toString() === pub.toString()   // recovery_id must match (RFC-0100 §9)
  } catch { return false }
}
