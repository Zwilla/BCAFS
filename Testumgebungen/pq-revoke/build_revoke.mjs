// build_revoke.mjs — tests the registration output of docs/identity/PQ-Schluessel-Registrierung.md
// in the @bsv/sdk interpreter (Spend). Two variants:
//   A (current §6):   <fields> OP_DROP OP_2DROP <identity> OP_CHECKSIG
//                     -> whoever breaks the secp256k1 key can spend = revoke (gap, IDEA-010).
//   B (revocation lock, §8.2): <fields> OP_DROP OP_2DROP OP_SHA256 <H(r)> OP_EQUALVERIFY <identity> OP_CHECKSIG
//                     -> spending additionally needs the revocation secret r (hash preimage, no ECDSA).
//   B hybrid (§6, four fields incl. sig_pq2): <4 fields> OP_2DROP OP_2DROP OP_SHA256 <H(r)> OP_EQUALVERIFY <identity> OP_CHECKSIG
// Known limit (§8.2 point 3), shown as a test: r is not bound to the transaction. Once r is public,
// whoever also holds the ECDSA key can build a DIFFERENT valid spend.
// The data fields are short stand-ins; their size does not affect the spend logic.
// Run: cd Testumgebungen && npm install && node pq-revoke/build_revoke.mjs
import { LockingScript, OP, PrivateKey } from '@bsv/sdk'
import { push, pk, sign, run, sha256 } from '../lib/script-lib.mjs'

const fields = ['record', 'sig_ec', 'sig_pq'].map(s => push([...Buffer.from(s)]))
const drops = [{ op: OP.OP_DROP }, { op: OP.OP_2DROP }]
const fieldsHybrid = ['record', 'sig_ec', 'sig_pq', 'sig_pq2'].map(s => push([...Buffer.from(s)]))
const dropsHybrid = [{ op: OP.OP_2DROP }, { op: OP.OP_2DROP }]

export function buildRegA (identity) {
  return new LockingScript([...fields, ...drops, pk(identity), { op: OP.OP_CHECKSIG }])
}
export function buildRegB (identity, revokeHash, { hybrid = false } = {}) {
  if (revokeHash.length !== 32) throw new Error('revokeHash must be 32 bytes (SHA-256)')
  return new LockingScript([...(hybrid ? fieldsHybrid : fields), ...(hybrid ? dropsHybrid : drops),
    { op: OP.OP_SHA256 }, push([...revokeHash]), { op: OP.OP_EQUALVERIFY },   // stack in: sig, r
    pk(identity), { op: OP.OP_CHECKSIG }])
}

// ---- test harness ----
const identity = PrivateKey.fromRandom()          // owner's secp256k1 key; "attacker" below knows it too (Q-Day)
const stranger = PrivateKey.fromRandom()
const r = sha256(Buffer.from('BCAFS pq revoke v1 | test seed'))   // in practice: derived locally, never published before the revocation
const regA = buildRegA(identity)
const regB = buildRegB(identity, sha256(r))
const regBh = buildRegB(identity, sha256(r), { hybrid: true })
const ctx = { seq: 0xffffffff, version: 1, lockTime: 0, outputs: [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_RETURN }]) }] }
// the attacker's competing spend: same input, different output (pays to the attacker's own script)
const ctxRace = { ...ctx, outputs: [{ satoshis: 1, lockingScript: new LockingScript([pk(stranger), { op: OP.OP_CHECKSIG }]) }] }

let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }
const spendA = signer => run(regA, [push(sign(signer, regA, ctx))], ctx).ok
const spendB = (signer, secret, c = ctx, lock = regB) => run(lock, [push(sign(signer, lock, c)), push([...secret])], c).ok

check('A: owner revokes', spendA(identity), true)
check('A: Q-Day attacker with broken ECDSA key revokes (gap)', spendA(identity), true)
check('A: stranger cannot revoke', spendA(stranger), false)
check('B: owner revokes with r', spendB(identity, r), true)
check('B: Q-Day attacker, ECDSA key but no r', spendB(identity, sha256(Buffer.from('guess'))), false)
check('B: r leaked, but no ECDSA key', spendB(stranger, r), false)
check('B: empty r', spendB(identity, []), false)
check('B race: ECDSA key + revealed r, other outputs (limit)', spendB(identity, r, ctxRace), true)
check('B race: revealed r without ECDSA key', spendB(stranger, r, ctxRace), false)
check('B hybrid: owner revokes with r', spendB(identity, r, ctx, regBh), true)
check('B hybrid: Q-Day attacker, ECDSA key but no r', spendB(identity, sha256(Buffer.from('guess')), ctx, regBh), false)
check('B hybrid: r leaked, but no ECDSA key', spendB(stranger, r, ctx, regBh), false)
const throws = f => { try { f(); return false } catch { return true } }
check('builder: revokeHash of wrong length rejected', throws(() => buildRegB(identity, Buffer.alloc(20))), true)

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(54)} valid=${String(got).padEnd(5)} (erwartet ${want})`)
console.log(`\n${pass}/${cases.length} Testfälle wie erwartet. Lock A ${regA.toBinary().length} Byte, Lock B ${regB.toBinary().length} Byte (+${regB.toBinary().length - regA.toBinary().length}), Lock B hybrid ${regBh.toBinary().length} Byte (Platzhalter-Felder).`)
process.exit(pass === cases.length ? 0 : 1)
