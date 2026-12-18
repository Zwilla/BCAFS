// build_durchlauf.mjs — tests the locking script of the ephemeral pass-through address (ADR-0030)
// in the @bsv/sdk interpreter (Spend). Two variants:
//   A (quorum only):      OP_2 <A> <B> <C> OP_3 OP_CHECKMULTISIG
//                         -> only 2 of 3 ROOT ledgers can spend; the pass-through key D has no power.
//   B (quorum + deadline): OP_IF <variant A> OP_ELSE recoveryBranch(R, D) OP_ENDIF
//                         -> D alone may spend only after the absolute block height R
//                            (nLockTime via OP_PUSH_TX, because CLTV is a no-op since Genesis).
// The enrollment record sits in an OP_FALSE OP_RETURN output of the spending transaction;
// the ROOT signatures (SIGHASH_ALL|FORKID = 0x41) cover all outputs and thus bind it.
// Run: cd Testumgebungen && npm install && node durchlauf-script/build_durchlauf.mjs
import { LockingScript, OP, PrivateKey, TransactionSignature } from '@bsv/sdk'
import { push, pk, recoveryBranch, preimage, sign, run, assertBlockHeight, sha256, SRC } from '../lib/script-lib.mjs'

export function buildQuorum (roots) {
  if (roots.length !== 3) throw new Error('exactly 3 ROOT keys (ADR-0023)')
  return [{ op: OP.OP_2 }, ...roots.map(pk), { op: OP.OP_3 }, { op: OP.OP_CHECKMULTISIG }]
}
export const buildA = roots => new LockingScript(buildQuorum(roots))
export function buildB (roots, R, D) {
  assertBlockHeight('R', R)
  return new LockingScript([
    { op: OP.OP_IF }, ...buildQuorum(roots),        // enrollment: stack in: 0, sig_x, sig_y
    { op: OP.OP_ELSE }, ...recoveryBranch(R, D),    // deadline:   stack in: preimage, 0x41, sig_D
    { op: OP.OP_ENDIF }
  ])
}

// ---- test harness ----
const [A, B, C] = [0, 1, 2].map(() => PrivateKey.fromRandom())
const D = PrivateKey.fromRandom()                   // pass-through key
const stranger = PrivateKey.fromRandom()
const R = 1050000
const lockA = buildA([A, B, C])
const lockB = buildB([A, B, C], R, D)

const opReturn = txt => ({ satoshis: 0, lockingScript: new LockingScript([{ op: OP.OP_FALSE }, { op: OP.OP_RETURN }, push([...Buffer.from(txt)])]) })
const genesisOut = { satoshis: 900, lockingScript: new LockingScript([{ op: OP.OP_1 }]) }   // stand-in for the ROOT genesis output
const outs = rec => [genesisOut, opReturn(rec)]
const base = { seq: 0xffffffff, version: 1, lockTime: 0, outputs: outs('BCAFS-ENROLL-v1|disk-1') }

let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

// quorum spend; signCtx = context the signers saw, ctx = transaction actually broadcast
function quorum (lock, signers, { ctx = base, signCtx = ctx, branch = [], dummy = { op: OP.OP_0 } } = {}) {
  return run(lock, [dummy, ...signers.map(s => push(sign(s, lock, signCtx))), ...branch], ctx).ok
}
function deadline (lock, signer, opt) {
  const ctx = { seq: 0xfffffffe, version: 1, outputs: outs('free target'), ...opt }
  return run(lock, [push(preimage(lock, ctx)), push([0x41]), push(sign(signer, lock, ctx)), { op: OP.OP_0 }], ctx).ok
}
const IF = [{ op: OP.OP_1 }]
// signature with another sighash type: OP_CHECKMULTISIG accepts any type, so the script alone cannot force 0x41
function signScope (priv, lock, ctx, scope) {
  const pre = TransactionSignature.formatBytes({ sourceTXID: SRC, sourceOutputIndex: 0, sourceSatoshis: 1000, transactionVersion: ctx.version,
    otherInputs: [], outputs: ctx.outputs, inputIndex: 0, subscript: lock, inputSequence: ctx.seq, lockTime: ctx.lockTime, scope })
  const raw = priv.sign(sha256(pre)); return new TransactionSignature(raw.r, raw.s, scope).toChecksigFormat()
}
const NONE_ACP = 0xc2   // SIGHASH_NONE|ANYONECANPAY|FORKID: signs no output

check('A: ROOT A + B', quorum(lockA, [A, B]), true)
check('A: ROOT A + C', quorum(lockA, [A, C]), true)
check('A: ROOT B + C', quorum(lockA, [B, C]), true)
check('A: B + A, wrong order', quorum(lockA, [B, A]), false)
check('A: one ROOT + stranger', quorum(lockA, [A, stranger]), false)
check('A: same ROOT twice', quorum(lockA, [A, A]), false)
check('A: pass-through key + one ROOT', quorum(lockA, [D, A]), false)
check('A: record swapped after signing', quorum(lockA, [A, B], { ctx: { ...base, outputs: outs('BCAFS-ENROLL-v1|evil') }, signCtx: base }), false)
check('A: record output dropped after signing', quorum(lockA, [A, B], { ctx: { ...base, outputs: [genesisOut] }, signCtx: base }), false)
{ const evil = { ...base, outputs: outs('BCAFS-ENROLL-v1|evil') }
  const sigs = [A, B].map(k => push(signScope(k, lockA, base, NONE_ACP)))
  check('A limit: sighash NONE, record swapped', run(lockA, [{ op: OP.OP_0 }, ...sigs], evil).ok, true) }
check('B: quorum branch A + B', quorum(lockB, [A, B], { branch: IF }), true)
check('B: quorum branch one ROOT', quorum(lockB, [A, stranger], { branch: IF }), false)
check('B: D after R', deadline(lockB, D, { lockTime: R + 10 }), true)
check('B: D before R', deadline(lockB, D, { lockTime: R - 1 }), false)
check('B: D after R, final seq FFFFFFFF', deadline(lockB, D, { lockTime: R + 10, seq: 0xffffffff }), false)
check('B: D, timestamp nLockTime', deadline(lockB, D, { lockTime: 1800000000 }), false)
check('B: stranger after R', deadline(lockB, stranger, { lockTime: R + 10 }), false)
check('B: D after R, pin via second input', deadline(lockB, D, { lockTime: R + 10, extraInputs: [{ sourceTXID: 'cd'.repeat(32), sourceOutputIndex: 1, sequence: 0xfffffffe }] }), false)
check('B: ROOT A via deadline branch', deadline(lockB, A, { lockTime: R + 10 }), false)
const throws = f => { try { f(); return false } catch { return true } }
check('builder: only 2 ROOT keys rejected', throws(() => buildA([A, B])), true)
check('builder: timestamp as R rejected', throws(() => buildB([A, B, C], 1800000000, D)), true)

// info, not a pass/fail case: does the interpreter enforce NULLDUMMY (dummy must be empty)?
const nullDummy = !quorum(lockA, [A, B], { dummy: { op: OP.OP_1 } })

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(46)} valid=${String(got).padEnd(5)} (erwartet ${want})`)
console.log(`\n${pass}/${cases.length} Testfälle wie erwartet. Lock A ${lockA.toBinary().length} Byte, Lock B ${lockB.toBinary().length} Byte.`)
console.log(`Info: Dummy-Element OP_1 statt OP_0 wird ${nullDummy ? 'abgelehnt (NULLDUMMY erzwungen)' : 'angenommen (kein NULLDUMMY im Interpreter)'}.`)
process.exit(pass === cases.length ? 0 : 1)
