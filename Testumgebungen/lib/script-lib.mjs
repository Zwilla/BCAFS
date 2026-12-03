// script-lib.mjs — shared building blocks for BCAFS covenant scripts (lease, history page),
// tested in the @bsv/sdk interpreter (Spend). Contains a small SX assembler, the OP_PUSH_TX
// authentication with Brendan Lee's signCtxLowS (BCAFS +OP_BIN2NUM fix; informal permission
// of the author, see pushtx-interpreter/lee-makros.sx), preimage field checks and test helpers.
import { createHash } from 'node:crypto'
import { LockingScript, UnlockingScript, Spend, TransactionSignature, OP } from '@bsv/sdk'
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

// single input: hashPrevouts [4:36] == HASH256(outpoint [68:104]). Prevents the 'pin' (BRC-215):
// a held non-final tx with extra inputs cannot be replaced by the other party.
const requireSingleInput = () => [
  { op: OP.OP_DUP }, { op: OP.OP_DUP },
  ...asm(['68n']), { op: OP.OP_SPLIT }, { op: OP.OP_NIP }, ...asm(['36n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_HASH256 },
  { op: OP.OP_SWAP }, ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_NIP }, ...asm(['32n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP },
  { op: OP.OP_EQUALVERIFY }
]

function gateExpire (D) {
  assertBlockHeight('valid_until', D)
  return [
    ...checkSighash41(),
    // nSequence [-44:-40] == feffffff
    { op: OP.OP_DUP }, ...lastN(44), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, bytes('feffffff'), { op: OP.OP_EQUALVERIFY },
    ...requireSingleInput(),
    // nLockTime [-8:-4] in [D, 5e8)
    { op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm([`${D}n`]), { op: OP.OP_GREATERTHANOREQUAL }, { op: OP.OP_VERIFY },
    { op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm(['500000000n']), { op: OP.OP_LESSTHAN }, { op: OP.OP_VERIFY }
  ]
}

// enforce nSequence == 0xFFFFFFFE so consensus actually applies the nLockTime gate
const requireNonFinalSeq = () => [{ op: OP.OP_DUP }, ...lastN(44), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, bytes('feffffff'), { op: OP.OP_EQUALVERIFY }]
// nLockTime [-8:-4] >= R
const requireLockTimeAtLeast = R => [{ op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm([`${R}n`]), { op: OP.OP_GREATERTHANOREQUAL }, { op: OP.OP_VERIFY }]

// nLockTime [-8:-4] < 500000000: block height, never a timestamp. Without this, a past timestamp
// (e.g. 500000001) passes "nLockTime >= R" and is final at once ("type confusion", BRC-215).
const requireBlockHeightLockTime = () => [{ op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm(['500000000n']), { op: OP.OP_LESSTHAN }, { op: OP.OP_VERIFY }]

// Parameter checks (Lease-Template §4.5.1): deadlines are absolute block heights 1 <= h < 500000000.
function assertBlockHeight (name, h) {
  if (!Number.isInteger(h) || h < 1 || h >= 500000000) throw new Error(`${name} must be a block height 1 <= h < 500000000 (got ${h})`)
}

// Recovery branch (pattern from cardtable spec/recovery-rules.md): after the absolute deadline R,
// the designated recovery authority RA may spend; RA chooses the output. Stack in: preimage, 0x41, sig_RA.
// Used by the history-page output (RFC-0300 §8). Removed from the lease (Lease-Template §4.3).
function recoveryBranch (R, RA) {
  assertBlockHeight('R', R)
  return [
    pk(RA), { op: OP.OP_CHECKSIGVERIFY },
    ...authenticate(), ...checkSighash41(),
    ...requireNonFinalSeq(), ...requireSingleInput(), ...requireLockTimeAtLeast(R), ...requireBlockHeightLockTime(),
    { op: OP.OP_DROP }, { op: OP.OP_1 }
  ]
}

// ---- test helpers (single input, scope 0x41) ----
export const SRC = 'ab'.repeat(32)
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


export { sha256, H256, u64, varint, push, asm, lastN, bytes, pk, checkSighash41, checkOutO, authenticate, gateExpire, requireNonFinalSeq, requireLockTimeAtLeast, requireBlockHeightLockTime, requireSingleInput, assertBlockHeight, recoveryBranch, preimage, sign, run }
