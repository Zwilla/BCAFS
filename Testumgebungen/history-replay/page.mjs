// page.mjs — page_hash and actor_sig for RFC-0300 §6.2.
//   page_hash = SHA-256("BCAFS history page v1" || JCS(page without page_hash and actor_sig))
//   actor_sig = 65-byte compact r || s || recovery_id over the 32-byte page_hash itself (no further hashing),
//               lowercase hex (RFC-0100 §9); created here with RFC 6979 nonces and low s (deterministic).
// Check lines carry "CHECK:<name>" markers for mutate.mjs.
import { createHash } from 'node:crypto'
import { ECDSA, BigNumber, PublicKey, Signature } from '@bsv/sdk'

export const DOMAIN = 'BCAFS history page v1'
// JCS (RFC 8785) for the subset used here: objects with ASCII keys, arrays, strings, safe integers, null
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
const N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n   // order of secp256k1
export function verifyPage (pubHex, hashHex, sigHex) {
  if (typeof sigHex !== 'string' || !/^[0-9a-f]{130}$/.test(sigHex)) return false                 // CHECK:SIG_FORMAT
  try {
    const sig = new Signature(new BigNumber(sigHex.slice(0, 64), 16), new BigNumber(sigHex.slice(64, 128), 16))
    const h = new BigNumber(hashHex, 16); const pub = PublicKey.fromString(pubHex)
    const rec = parseInt(sigHex.slice(128), 16)
    const r = BigInt('0x' + sigHex.slice(0, 64)); const s = BigInt('0x' + sigHex.slice(64, 128))   // 1 <= r, s < n (P1d §7, like replay_0300.py)
    if (r < 1n || r >= N) return false                                                              // CHECK:SIG_RANGE_R
    if (s < 1n || s >= N) return false                                                              // CHECK:SIG_RANGE_S
    if (rec > 3) return false                                                                       // CHECK:SIG_REC_RANGE
    if (!ECDSA.verify(h, sig, pub)) return false                                                    // CHECK:SIG_ECDSA
    if (sig.RecoverPublicKey(rec, h).toString() !== pub.toString()) return false                    // CHECK:SIG_RECOVER
    return true
  } catch { return false }
}
