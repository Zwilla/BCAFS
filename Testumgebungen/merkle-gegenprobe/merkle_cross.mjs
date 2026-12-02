// merkle_cross.mjs – independent RFC 6962 Merkle implementation (bottom-up) for RFC-0101 §10.
// Recomputes merkle_root of TV-0101-001/-002/-004 and the Certificate Transparency reference roots.
// Run: cd Testumgebungen && npm install && node merkle-gegenprobe/merkle_cross.mjs
import { AESGCM } from '@bsv/sdk/primitives/AESGCM'
import { createHash } from 'node:crypto'
const H = (...p) => createHash('sha256').update(Buffer.concat(p)).digest()
// RFC 6962 bottom-up (different structure than the recursive Python version):
// pair from the left, an unpaired last node is carried up unchanged.
function mth (leaves) {
  if (leaves.length === 0) return H(Buffer.alloc(0))
  let level = leaves.map(l => H(Buffer.from([0]), l))
  while (level.length > 1) {
    const next = []
    for (let i = 0; i < level.length; i += 2) next.push(i + 1 < level.length ? H(Buffer.from([1]), level[i], level[i + 1]) : level[i])
    level = next
  }
  return level[0]
}
const dek = H(Buffer.from('BCAFS test DEK v1')); const salt = H(Buffer.from('BCAFS test salt v1')).subarray(0, 4)
const K = H(Buffer.from('metanet keyed content symmetric v1'), dek)
const blobs = d => { const b = []; for (let i = 0, o = 0; o < d.length; i++, o += 4096) { const iv = Buffer.alloc(12); salt.copy(iv); iv.writeBigUInt64BE(BigInt(i), 4); const r = AESGCM([...d.subarray(o, o + 4096)], [...iv], [...K]); b.push(Buffer.concat([Buffer.from(r.result), Buffer.from(r.authenticationTag)])) } return b }
for (const d of [Buffer.from('Hallo Welt'), Buffer.alloc(10500, 0x61), Buffer.alloc(0)]) console.log(d.length, mth(blobs(d).map(b => H(b))).toString('hex'))
const ct = ['', '00', '10', '2021', '3031', '40414243', '5051525354555657', '606162636465666768696a6b6c6d6e6f'].map(x => Buffer.from(x, 'hex'))
console.log('ct8', mth(ct).toString('hex'), 'ct5', mth(ct.slice(0, 5)).toString('hex'))
