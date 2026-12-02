// build_lease.mjs — builds and tests the full BCAFS lease covenant (RFC-0405 §5.2) in the
// @bsv/sdk interpreter (Spend). Three spend paths:
//   release: holder U signs; output bound to OUT_O (covenant). Early return.
//   extend:  2-of-2 (U + O) multisig. New lease with a later valid_until.
//   expire:  no signature; GATE(valid_until) from BRC-215 + OUT_O. After valid_until, anyone.
// The expire path authenticates the sighash preimage with Brendan Lee's signCtxLowS
// (BCAFS +OP_BIN2NUM fix, with the author's permission).
// Run: cd Testumgebungen && npm install && node lease-template/build_lease.mjs
import { createHash } from 'node:crypto'
import { LockingScript, UnlockingScript, Spend, TransactionSignature, OP, PrivateKey } from '@bsv/sdk'
import { readFileSync } from 'node:fs'

const sha256 = b => createHash('sha256').update(Buffer.from(b)).digest()
const H256 = b => sha256(sha256(b))
const u64 = n => { const x = Buffer.alloc(8); x.writeBigUInt64LE(BigInt(n)); return x }
const varint = n => n < 0xfd ? Buffer.from([n]) : Buffer.concat([Buffer.from([0xfd]), (() => { const x = Buffer.alloc(2); x.writeUInt16LE(n); return x })()])

// --- SX assembler (subset) ---
const OPS = { toaltstack: OP.OP_TOALTSTACK, fromaltstack: OP.OP_FROMALTSTACK, hash256: OP.OP_HASH256,
  split: OP.OP_SPLIT, cat: OP.OP_CAT, swap: OP.OP_SWAP, rot: OP.OP_ROT, over: OP.OP_OVER, tuck: OP.OP_TUCK,
  nip: OP.OP_NIP, dup: OP.OP_DUP, drop: OP.OP_DROP, size: OP.OP_SIZE, add: OP.OP_ADD, sub: OP.OP_SUB,
  div: OP.OP_DIV, mod: OP.OP_MOD, lessthan: OP.OP_LESSTHAN, if: OP.OP_IF, else: OP.OP_ELSE,
  endif: OP.OP_ENDIF, not: OP.OP_NOT, verify: OP.OP_VERIFY, bin2num: OP.OP_BIN2NUM, num2bin: OP.OP_NUM2BIN,
  '0notequal': OP.OP_0NOTEQUAL, '1add': OP.OP_1ADD, true: OP.OP_1, false: OP.OP_0 }
function numBytes (n) { if (n === 0n) return []; const neg = n < 0n; let m = neg ? -n : n; const o = []
  while (m > 0n) { o.push(Number(m & 0xffn)); m >>= 8n } if (o[o.length - 1] & 0x80) o.push(neg ? 0x80 : 0); else if (neg) o[o.length - 1] |= 0x80; return o }
function push (d) { if (d.length === 0) return { op: OP.OP_0 }
  if (d.length === 1 && d[0] >= 1 && d[0] <= 16) return { op: OP.OP_1 + d[0] - 1 }
  if (d.length <= 75) return { op: d.length, data: d }
  if (d.length <= 255) return { op: OP.OP_PUSHDATA1, data: d }; return { op: OP.OP_PUSHDATA2, data: d } }
function asm (tokens) { const out = []
  for (let i = 0; i < tokens.length; i++) { const t = tokens[i]; const tl = t.toLowerCase()
    if (tl === 'repeat') { const cnt = Number(tokens[i + 1].slice(0, -1)); let j = i + 2; let d = 1; const body = []
      for (;; j++) { if (tokens[j] === 'repeat') d++; if (tokens[j] === 'end' && --d === 0) break; body.push(tokens[j]) }
      for (let k = 0; k < cnt; k++) out.push(...asm(body)); i = j; continue }
    if (/^-?\d+n$/.test(t)) { const n = BigInt(t.slice(0, -1)); out.push(n === -1n ? { op: OP.OP_1NEGATE } : n >= 1n && n <= 16n ? { op: OP.OP_1 + Number(n) - 1 } : push(numBytes(n))) }
    else if (tl in OPS) out.push({ op: OPS[tl] })
    else if (/^[0-9a-fA-F]+$/.test(t) && t.length % 2 === 0) out.push(push([...Buffer.from(t, 'hex')]))
    else throw new Error('token ' + t) }
  return out }
const sxPath = new URL('../pushtx-interpreter/lee-makros-bcafs-fix.sx', import.meta.url)
let sx
try { sx = readFileSync(sxPath, 'utf8') } catch {
  console.error('Fehlt: Testumgebungen/pushtx-interpreter/lee-makros-bcafs-fix.sx'); process.exit(2)
}
const signCtx = asm(sx.match(/#signCtxLowSFix\n([\s\S]*?)\n^end$/m)[1].split(/\s+/).filter(Boolean))

const lastN = n => [{ op: OP.OP_SIZE }, ...asm([`${n}n`]), { op: OP.OP_SUB }, { op: OP.OP_SPLIT }, { op: OP.OP_NIP }]
const bytes = hex => push([...Buffer.from(hex, 'hex')])
const pk = p => push([...p.toPublicKey().encode(true)])

// checks on the authenticated preimage copy that is on top of the stack
const checkSighash41 = () => [{ op: OP.OP_DUP }, ...lastN(4), bytes('41000000'), { op: OP.OP_EQUALVERIFY }]
const checkOutO = outO => [{ op: OP.OP_DUP }, ...lastN(40), ...asm(['32n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, push([...outO]), { op: OP.OP_EQUALVERIFY }]
const authenticate = () => [{ op: OP.OP_SWAP }, { op: OP.OP_DUP }, { op: OP.OP_ROT }, ...signCtx, { op: OP.OP_CHECKSIG }, { op: OP.OP_VERIFY }]

function gateExpire (D) {
  return [
    ...checkSighash41(),
    // nSequence [-44:-40] == feffffff
    { op: OP.OP_DUP }, ...lastN(44), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, bytes('feffffff'), { op: OP.OP_EQUALVERIFY },
    // single input: hashPrevouts [4:36] == HASH256(outpoint [68:104])
    { op: OP.OP_DUP }, { op: OP.OP_DUP },
    ...asm(['68n']), { op: OP.OP_SPLIT }, { op: OP.OP_NIP }, ...asm(['36n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_HASH256 },
    { op: OP.OP_SWAP }, ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_NIP }, ...asm(['32n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP },
    { op: OP.OP_EQUALVERIFY },
    // nLockTime [-8:-4] in [D, 5e8)
    { op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm([`${D}n`]), { op: OP.OP_GREATERTHANOREQUAL }, { op: OP.OP_VERIFY },
    { op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm(['500000000n']), { op: OP.OP_LESSTHAN }, { op: OP.OP_VERIFY }
  ]
}

// Full three-path lease locking script.
// enforce nSequence == 0xFFFFFFFE so consensus actually applies the nLockTime gate
const requireNonFinalSeq = () => [{ op: OP.OP_DUP }, ...lastN(44), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, bytes('feffffff'), { op: OP.OP_EQUALVERIFY }]
// nLockTime [-8:-4] >= R
const requireLockTimeAtLeast = R => [{ op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm([`${R}n`]), { op: OP.OP_GREATERTHANOREQUAL }, { op: OP.OP_VERIFY }]

export function buildLease (D, outO, U, O, R, RA) {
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
  // recovery (from cardtable, spec/recovery-rules.md): after the long absolute deadline R,
  // the designated recovery authority RA takes over. RA chooses the output (true recovery),
  // so OUT_O is NOT bound here; only the time gate is enforced via the covenant.
  const recovery = [
    // stack: preimage, 0x41, sig_RA
    pk(RA), { op: OP.OP_CHECKSIGVERIFY },         // recovery authority authorises
    ...authenticate(),                            // -> preimage
    ...checkSighash41(),
    ...requireNonFinalSeq(),                      // nLockTime gate must be enforceable
    ...requireLockTimeAtLeast(R),                 // only at/after the recovery deadline
    { op: OP.OP_DROP }, { op: OP.OP_1 }
  ]
  const expire = [
    // stack: preimage, 0x41
    ...authenticate(), ...gateExpire(D), ...checkOutO(outO),
    { op: OP.OP_DROP }, { op: OP.OP_1 }
  ]
  return new LockingScript([
    { op: OP.OP_IF }, ...release,
    { op: OP.OP_ELSE }, { op: OP.OP_IF }, ...extend,
    { op: OP.OP_ELSE }, { op: OP.OP_IF }, ...recovery,
    { op: OP.OP_ELSE }, ...expire,
    { op: OP.OP_ENDIF }, { op: OP.OP_ENDIF }, { op: OP.OP_ENDIF }
  ])
}

// ---- test harness ----
const uPriv = PrivateKey.fromRandom(); const U = uPriv
const oPriv = PrivateKey.fromRandom(); const O = oPriv
const oLock = new LockingScript([{ op: OP.OP_DUP }, { op: OP.OP_HASH160 }, push([...oPriv.toPublicKey().toHash()]), { op: OP.OP_EQUALVERIFY }, { op: OP.OP_CHECKSIG }])
const V_OUT = 1
const outOObj = { satoshis: V_OUT, lockingScript: oLock }
const OUT_O = H256(Buffer.concat([u64(V_OUT), varint(oLock.toBinary().length), Buffer.from(oLock.toBinary())]))
const D = 950000
const R = 1050000                              // recovery deadline, far beyond valid_until
const raPriv = PrivateKey.fromRandom(); const RA = raPriv   // recovery authority (heir / notary / SESAM multisig)
const SRC = 'ab'.repeat(32)

function preimage (lock, { seq, lockTime, version, outputs, extraInputs = [] }) {
  return [...TransactionSignature.formatBytes({ sourceTXID: SRC, sourceOutputIndex: 0, sourceSatoshis: 1000,
    transactionVersion: version, otherInputs: extraInputs, outputs, inputIndex: 0, subscript: lock, inputSequence: seq, lockTime, scope: 0x41 })]
}
function sign (priv, lock, ctx) {
  const pre = preimage(lock, ctx); const raw = priv.sign(sha256(pre))
  const sig = new TransactionSignature(raw.r, raw.s, 0x41)
  return sig.toChecksigFormat()
}
function run (lock, unlockChunks, ctx) {
  const unlock = new UnlockingScript(unlockChunks)
  const spend = new Spend({ sourceTXID: SRC, sourceOutputIndex: 0, sourceSatoshis: 1000, lockingScript: lock,
    transactionVersion: ctx.version, otherInputs: ctx.extraInputs || [], outputs: ctx.outputs, unlockingScript: unlock,
    inputSequence: ctx.seq, inputIndex: 0, lockTime: ctx.lockTime })
  try { return { ok: spend.validate() } } catch (e) { return { ok: false, err: e.message.split('\n')[0].slice(0, 62) } }
}

const lock = buildLease(D, OUT_O, U, O, R, RA)
const SIZE = lock.toBinary().length
const wrongOut = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_1 }]) }]
let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

// --- EXPIRE (selector 0,0,0) ---
function expireCase (opt) {
  const ctx = { seq: 0xfffffffe, version: 1, outputs: [outOObj], ...opt }
  const pre = preimage(lock, ctx)
  return run(lock, [push(pre), push([0x41]), { op: OP.OP_0 }, { op: OP.OP_0 }, { op: OP.OP_0 }], ctx)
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
  const pre = preimage(lock, ctx)
  const sigU = sign(opt.signer || U, lock, ctx)
  return run(lock, [push(pre), push([0x41]), push(sigU), { op: OP.OP_1 }], ctx)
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

// --- RECOVERY (selector 1,0,0) ---  cardtable recovery branch
const raOut = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_DUP }, { op: OP.OP_HASH160 }, push([...raPriv.toPublicKey().toHash()]), { op: OP.OP_EQUALVERIFY }, { op: OP.OP_CHECKSIG }]) }]
function recoveryCase (opt) {
  const ctx = { seq: 0xfffffffe, version: 1, outputs: raOut, ...opt }
  const pre = preimage(lock, ctx)
  const sigRA = sign(opt.signer || RA, lock, ctx)
  return run(lock, [push(pre), push([0x41]), push(sigRA), { op: OP.OP_1 }, { op: OP.OP_0 }, { op: OP.OP_0 }], ctx)
}
check('recovery valid (RA signs, after R)', recoveryCase({ lockTime: R + 10 }).ok, true)
check('recovery before R (nLockTime < R)', recoveryCase({ lockTime: R - 1 }).ok, false)
check('recovery wrong authority (U not RA)', recoveryCase({ lockTime: R + 10, signer: U }).ok, false)
check('recovery final seq bypass (FFFFFFFF)', recoveryCase({ lockTime: R + 10, seq: 0xffffffff }).ok, false)
check('recovery authority picks own output', recoveryCase({ lockTime: R + 10 }).ok, true)

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(42)} valid=${String(got).padEnd(5)} (erwartet ${want})`)
console.log(`\n${pass}/${cases.length} Testfälle wie erwartet. Lock-Script ${SIZE} Byte (vier Pfade: release, extend, recovery, expire).`)
process.exit(pass === cases.length ? 0 : 1)
