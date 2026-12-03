// build_page.mjs — builds and tests the BCAFS history-page output (RFC-0300 §8) in the
// @bsv/sdk interpreter (Spend). Two spend paths:
//   cooperative: the current owner signs the next page (OP_CHECKSIG).
//   recovery:    after the absolute deadline R, the recovery authority RA takes over and
//                chooses the output (pattern from cardtable spec/recovery-rules.md).
// Unlike the lease, there is no signature-less branch here, so recovery cannot be pre-empted
// by a third party: it is a real dead-man switch. R is set anew with every page.
// Run: cd Testumgebungen && npm install && node history-page/build_page.mjs
import { LockingScript, OP, PrivateKey } from '@bsv/sdk'
import { push, pk, recoveryBranch, preimage, sign, run, sha256 } from '../lib/script-lib.mjs'
import { pathToFileURL } from 'node:url'
const isMain = import.meta.url === pathToFileURL(process.argv[1] ?? '').href   // tests print and exit only when run directly

export function buildPage (pageHash, owner, R, RA, { validUntil } = {}) {
  // R > valid_until where a usage deadline exists (Lease-Template §4.5.1 rule 3)
  if (validUntil !== undefined && !(R > validUntil)) throw new Error(`R (${R}) must be greater than valid_until (${validUntil})`)
  return new LockingScript([
    push([...pageHash]), { op: OP.OP_DROP },        // page data (carrier format open, RFC-0300 §13)
    { op: OP.OP_IF },
      pk(owner), { op: OP.OP_CHECKSIG },            // cooperative: stack in: sig_owner
    { op: OP.OP_ELSE },
      ...recoveryBranch(R, RA),                     // recovery: stack in: preimage, 0x41, sig_RA
    { op: OP.OP_ENDIF }
  ])
}

// ---- test harness ----
const owner = PrivateKey.fromRandom()
const RA = PrivateKey.fromRandom()
const stranger = PrivateKey.fromRandom()
const R = 1050000
const page = buildPage(sha256(Buffer.from('page 1')), owner, R, RA)
const nextPage = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_RETURN }]) }]   // stand-in for the next page output
const raTarget = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_DUP }, { op: OP.OP_HASH160 }, push([...RA.toPublicKey().toHash()]), { op: OP.OP_EQUALVERIFY }, { op: OP.OP_CHECKSIG }]) }]

let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

function coop (lock, signer, opt = {}) {
  const ctx = { seq: 0xffffffff, version: 1, lockTime: 0, outputs: nextPage, ...opt }
  return run(lock, [push(sign(signer, lock, ctx)), { op: OP.OP_1 }], ctx)
}
function recover (lock, signer, opt) {
  const ctx = { seq: 0xfffffffe, version: 1, outputs: raTarget, ...opt }
  return run(lock, [push(preimage(lock, ctx)), push([0x41]), push(sign(signer, lock, ctx)), { op: OP.OP_0 }], ctx)
}

check('cooperative: owner writes next page', coop(page, owner).ok, true)
check('cooperative: stranger cannot write', coop(page, stranger).ok, false)
check('cooperative: RA cannot write via owner branch', coop(page, RA).ok, false)
check('cooperative: owner still works after R', coop(page, owner, { lockTime: R + 10, seq: 0xfffffffe }).ok, true)
check('recovery: RA after R, free target', recover(page, RA, { lockTime: R + 10 }).ok, true)
check('recovery: RA before R', recover(page, RA, { lockTime: R - 1 }).ok, false)
check('recovery: stranger after R', recover(page, stranger, { lockTime: R + 10 }).ok, false)
check('recovery: final seq bypass (FFFFFFFF)', recover(page, RA, { lockTime: R + 10, seq: 0xffffffff }).ok, false)
check('recovery: pin via second input (M-01)', recover(page, RA, { lockTime: R + 10, extraInputs: [{ sourceTXID: 'cd'.repeat(32), sourceOutputIndex: 1, sequence: 0xfffffffe }] }).ok, false)
check('cooperative: owner alone with seq FFFFFFFF (replaces held recovery)', coop(page, owner, { seq: 0xffffffff }).ok, true)
check('recovery: future timestamp nLockTime', recover(page, RA, { lockTime: 1800000000 }).ok, false)
check('recovery: past timestamp 500000001 (type confusion)', recover(page, RA, { lockTime: 500000001 }).ok, false)

// dead-man switch: a newer page carries a later R2; recovery at R+10 must fail there
const R2 = R + 52560
const page2 = buildPage(sha256(Buffer.from('page 2')), owner, R2, RA)
check('dead-man: newer page moves R (R+10 < R2)', recover(page2, RA, { lockTime: R + 10 }).ok, false)
check('dead-man: newer page, RA after R2', recover(page2, RA, { lockTime: R2 + 10 }).ok, true)

// builder parameter checks (N-08)
const throws = f => { try { f(); return false } catch { return true } }
check('builder: R as timestamp (500000001) rejected', throws(() => buildPage(sha256(Buffer.from('x')), owner, 500000001, RA)), true)
check('builder: R = 0 rejected', throws(() => buildPage(sha256(Buffer.from('x')), owner, 0, RA)), true)
check('builder: R <= valid_until rejected', throws(() => buildPage(sha256(Buffer.from('x')), owner, 950000, RA, { validUntil: 950000 })), true)
check('builder: R > valid_until accepted', throws(() => buildPage(sha256(Buffer.from('x')), owner, 950001, RA, { validUntil: 950000 })), false)

if (isMain) for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(46)} valid=${String(got).padEnd(5)} (erwartet ${want})`)
if (isMain) console.log(`\n${pass}/${cases.length} Testfälle wie erwartet. Seiten-Output ${page.toBinary().length} Byte (kooperativ + recovery).`)
if (isMain) process.exit(pass === cases.length ? 0 : 1)
