// build_lease.mjs — builds and tests the BCAFS lease covenant (RFC-0405 §5.2) in the
// @bsv/sdk interpreter (Spend). Three spend paths:
//   release: holder U signs; output bound to OUT_O (covenant). Early return.
//   extend:  2-of-2 (U + O) multisig. New lease with a later valid_until.
//   expire:  no signature; GATE(valid_until) from BRC-215 + OUT_O. After valid_until, anyone.
// A recovery branch was tested here earlier and removed on 2 December 2026: in a lease it is
// practically unreachable (expire is permissionless after valid_until, R lies behind it). The
// recovery building block now lives in lib/script-lib.mjs and is tested in history-page/.
// Run: cd Testumgebungen && npm install && node lease-template/build_lease.mjs
import { LockingScript, OP, PrivateKey } from '@bsv/sdk'
import { H256, u64, varint, push, pk, authenticate, checkSighash41, checkOutO, gateExpire, preimage, sign, run } from '../lib/script-lib.mjs'

export function buildLease (D, outO, U, O) {
  const release = [
    // stack: preimage, 0x41, sig_U
    pk(U), { op: OP.OP_CHECKSIGVERIFY },          // U authorises
    ...authenticate(),                            // -> preimage
    ...checkSighash41(), ...checkOutO(outO),      // output bound to O
    { op: OP.OP_DROP }, { op: OP.OP_1 }
  ]
  const extend = [
    // stack: OP_0, sig_U, sig_O
    { op: OP.OP_2 }, pk(U), pk(O), { op: OP.OP_2 }, { op: OP.OP_CHECKMULTISIG }
  ]
  const expire = [
    // stack: preimage, 0x41
    ...authenticate(), ...gateExpire(D), ...checkOutO(outO),
    { op: OP.OP_DROP }, { op: OP.OP_1 }
  ]
  return new LockingScript([
    { op: OP.OP_IF }, ...release,
    { op: OP.OP_ELSE }, { op: OP.OP_IF }, ...extend, { op: OP.OP_ELSE }, ...expire, { op: OP.OP_ENDIF },
    { op: OP.OP_ENDIF }
  ])
}

// ---- test harness ----
const U = PrivateKey.fromRandom()
const O = PrivateKey.fromRandom()
const oLock = new LockingScript([{ op: OP.OP_DUP }, { op: OP.OP_HASH160 }, push([...O.toPublicKey().toHash()]), { op: OP.OP_EQUALVERIFY }, { op: OP.OP_CHECKSIG }])
const V_OUT = 1
const outOObj = { satoshis: V_OUT, lockingScript: oLock }
const OUT_O = H256(Buffer.concat([u64(V_OUT), varint(oLock.toBinary().length), Buffer.from(oLock.toBinary())]))
const D = 950000

const lock = buildLease(D, OUT_O, U, O)
const SIZE = lock.toBinary().length
const wrongOut = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_1 }]) }]
let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

// --- EXPIRE (selector 0,0) ---
function expireCase (opt) {
  const ctx = { seq: 0xfffffffe, version: 1, outputs: [outOObj], ...opt }
  return run(lock, [push(preimage(lock, ctx)), push([0x41]), { op: OP.OP_0 }, { op: OP.OP_0 }], ctx)
}
check('expire valid', expireCase({ lockTime: 950010 }).ok, true)
check('expire nLockTime too early', expireCase({ lockTime: 949999 }).ok, false)
check('expire timestamp nLockTime', expireCase({ lockTime: 1800000000, version: 2 }).ok, false)
check('expire finality bypass FFFFFFFF', expireCase({ seq: 0xffffffff, lockTime: 950010 }).ok, false)
check('expire other seq FFFFFFFD', expireCase({ seq: 0xfffffffd, lockTime: 950010 }).ok, false)
check('expire wrong output', expireCase({ lockTime: 950010, outputs: wrongOut }).ok, false)
check('expire two outputs', expireCase({ lockTime: 950010, outputs: [outOObj, wrongOut[0]] }).ok, false)
check('expire pin second input', expireCase({ lockTime: 950010, extraInputs: [{ sourceTXID: 'cd'.repeat(32), sourceOutputIndex: 1, sequence: 0xfffffffe }] }).ok, false)

// --- RELEASE (selector 1) ---
function releaseCase (opt) {
  const ctx = { seq: 0xffffffff, version: 1, outputs: [outOObj], ...opt }
  const sigU = sign(opt.signer || U, lock, ctx)
  return run(lock, [push(preimage(lock, ctx)), push([0x41]), push(sigU), { op: OP.OP_1 }], ctx)
}
check('release valid (U signs, output=OUT_O)', releaseCase({}).ok, true)
check('release wrong output', releaseCase({ outputs: wrongOut }).ok, false)
check('release wrong signer (O instead of U)', releaseCase({ signer: O }).ok, false)
check('release two outputs', releaseCase({ outputs: [outOObj, wrongOut[0]] }).ok, false)

// --- EXTEND (selector 1,0) 2-of-2 ---
const newLease = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_RETURN }]) }]  // stand-in for the extended lease output
function extendCase ({ signers = [U, O], seq = 0xfffffffe }) {
  const ctx = { seq, version: 1, outputs: newLease }
  const sU = sign(signers[0], lock, ctx); const sO = sign(signers[1], lock, ctx)
  return run(lock, [{ op: OP.OP_0 }, push(sU), push(sO), { op: OP.OP_1 }, { op: OP.OP_0 }], ctx)
}
check('extend valid (U + O)', extendCase({ signers: [U, O] }).ok, true)
check('extend only U signs (U + U)', extendCase({ signers: [U, U] }).ok, false)
check('extend wrong signers (O + O)', extendCase({ signers: [O, O] }).ok, false)
check('extend alone with seq FFFFFFFF (replaces held expire)', extendCase({ signers: [U, O], seq: 0xffffffff }).ok, true)

// builder parameter checks (N-08)
const throws = f => { try { f(); return false } catch { return true } }
check('builder: valid_until as timestamp rejected', throws(() => buildLease(1800000000, OUT_O, U, O)), true)
check('builder: valid_until = 0 rejected', throws(() => buildLease(0, OUT_O, U, O)), true)

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(42)} valid=${String(got).padEnd(5)} (erwartet ${want})`)
console.log(`\n${pass}/${cases.length} Testfälle wie erwartet. Lock-Script ${SIZE} Byte (drei Pfade: release, extend, expire).`)
process.exit(pass === cases.length ? 0 : 1)
