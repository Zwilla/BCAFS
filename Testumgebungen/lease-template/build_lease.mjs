// build_lease.mjs — builds and tests the BCAFS lease "expire" path (RFC-0405 §5.2) in the
// @bsv/sdk interpreter. The expire path carries no signature, so it is the security-critical
// one. It authenticates the sighash preimage with Brendan Lee's signCtxLowS (BCAFS +OP_BIN2NUM
// fix), then enforces GATE(valid_until) from BRC-215 and the output binding OUT_O on the same
// authenticated preimage. Run: cd Testumgebungen && npm install && node lease-template/build_lease.mjs
import { createHash } from 'node:crypto'
import { LockingScript, UnlockingScript, Spend, TransactionSignature, OP, PublicKey, PrivateKey } from '@bsv/sdk'
import { readFileSync } from 'node:fs'

const H256 = b => createHash('sha256').update(createHash('sha256').update(b).digest()).digest()
const u64 = n => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b }
const varint = n => n < 0xfd ? Buffer.from([n]) : n <= 0xffff ? Buffer.concat([Buffer.from([0xfd]), (() => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b })()]) : (() => { const b = Buffer.alloc(5); b[0] = 0xfe; b.writeUInt32LE(n, 1); return b })()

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
  if (d.length === 1 && d[0] === 0x81) return { op: OP.OP_1NEGATE }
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
  console.error('Fehlt: Testumgebungen/pushtx-interpreter/lee-makros-bcafs-fix.sx (Brendan Lees Makro + BCAFS-Fix, Lizenz offen).')
  console.error('Siehe Testumgebungen/pushtx-interpreter/README.md: die Datei lokal anlegen (#signCtxLowSFix).')
  process.exit(2)
}
const signCtx = asm(sx.match(/#signCtxLowSFix\n([\s\S]*?)\n^end$/m)[1].split(/\s+/).filter(Boolean))

// keep last n bytes of the buffer on top
const lastN = n => [{ op: OP.OP_SIZE }, ...asm([`${n}n`]), { op: OP.OP_SUB }, { op: OP.OP_SPLIT }, { op: OP.OP_NIP }]
const bytes = hex => push([...Buffer.from(hex, 'hex')])

// Build the expire-path locking script. Unlocking script: <preimage> <0x41>
function buildExpire (validUntil, outOHash) {
  const s = []
  // authenticate: stack in = [pre, 0x41]; make [pre(kept), pre, 0x41]
  s.push({ op: OP.OP_SWAP }, { op: OP.OP_DUP }, { op: OP.OP_ROT })
  s.push(...signCtx, { op: OP.OP_CHECKSIG }, { op: OP.OP_VERIFY })   // leaves [pre]
  // sighashType (last 4) == 41000000
  s.push({ op: OP.OP_DUP }, ...lastN(4), bytes('41000000'), { op: OP.OP_EQUALVERIFY })
  // nSequence [-44:-40] == feffffff
  s.push({ op: OP.OP_DUP }, ...lastN(44), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, bytes('feffffff'), { op: OP.OP_EQUALVERIFY })
  // single input: hashPrevouts [4:36] == HASH256(outpoint [68:104])
  s.push({ op: OP.OP_DUP }, { op: OP.OP_DUP })                       // [pre pre pre]
  //   outpoint from top copy: skip 68, take 36
  s.push(...asm(['68n']), { op: OP.OP_SPLIT }, { op: OP.OP_NIP }, ...asm(['36n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_HASH256 })  // [pre pre hpOut]
  //   hashPrevouts from middle copy
  s.push({ op: OP.OP_SWAP }, ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_NIP }, ...asm(['32n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP })      // [pre hpOut hashPrevouts]
  s.push({ op: OP.OP_EQUALVERIFY })                                  // [pre]
  // hashOutputs [-40:-8] == outOHash
  s.push({ op: OP.OP_DUP }, ...lastN(40), ...asm(['32n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, push([...outOHash]), { op: OP.OP_EQUALVERIFY })
  // nLockTime [-8:-4] >= D  and  < 500000000
  s.push({ op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm([`${validUntil}n`]), { op: OP.OP_GREATERTHANOREQUAL }, { op: OP.OP_VERIFY })
  s.push({ op: OP.OP_DUP }, ...lastN(8), ...asm(['4n']), { op: OP.OP_SPLIT }, { op: OP.OP_DROP }, { op: OP.OP_BIN2NUM }, ...asm(['500000000n']), { op: OP.OP_LESSTHAN }, { op: OP.OP_VERIFY })
  s.push({ op: OP.OP_DROP }, { op: OP.OP_1 })
  return new LockingScript(s)
}

// ---- test harness ----
const oPriv = PrivateKey.fromRandom(); const oPub = oPriv.toPublicKey()
const oLock = new LockingScript([{ op: OP.OP_DUP }, { op: OP.OP_HASH160 }, push([...oPub.toHash()]), { op: OP.OP_EQUALVERIFY }, { op: OP.OP_CHECKSIG }])
const V_OUT = 1  // release satoshi to O
const outO = { satoshis: V_OUT, lockingScript: oLock }
const outOHash = H256(Buffer.concat([u64(V_OUT), varint(oLock.toBinary().length), Buffer.from(oLock.toBinary())]))

function tryExpire ({ seq = 0xfffffffe, lockTime, version = 1, outputs, badOut = false, extraInputs = [] }) {
  const sourceTXID = 'ab'.repeat(32); const outs = outputs || [outO]
  const D = 950000
  const lock = buildExpire(D, badOut ? H256(Buffer.from('wrong')) : outOHash)
  const p = { sourceTXID, sourceOutputIndex: 0, sourceSatoshis: 1000, transactionVersion: version,
    otherInputs: extraInputs, outputs: outs, inputIndex: 0, subscript: lock, inputSequence: seq, lockTime, scope: 0x41 }
  const pre = [...TransactionSignature.formatBytes(p)]
  const unlock = new UnlockingScript([push(pre), push([0x41])])
  const spend = new Spend({ sourceTXID, sourceOutputIndex: 0, sourceSatoshis: 1000, lockingScript: lock,
    transactionVersion: version, otherInputs: extraInputs, outputs: outs, unlockingScript: unlock, inputSequence: seq, inputIndex: 0, lockTime })
  try { return { ok: spend.validate(), size: lock.toBinary().length } } catch (e) { return { ok: false, size: lock.toBinary().length, err: e.message.split('\n')[0].slice(0, 70) } }
}

const wrongOut = [{ satoshis: 1, lockingScript: new LockingScript([{ op: OP.OP_1 }]) }]
const cases = [
  ['valid expire (D=950000, nLockTime=950010, seq=FFFFFFFE)', { lockTime: 950010 }, true],
  ['nLockTime too early (949999 < D)', { lockTime: 949999 }, false],
  ['nLockTime as timestamp (>=5e8)', { lockTime: 1800000000, version: 2 }, false],
  ['finality bypass (seq=FFFFFFFF)', { seq: 0xffffffff, lockTime: 950010 }, false],
  ['other non-final seq (FFFFFFFD)', { seq: 0xfffffffd, lockTime: 950010 }, false],
  ['wrong output (not OUT_O)', { lockTime: 950010, outputs: wrongOut }, false],
  ['two outputs', { lockTime: 950010, outputs: [outO, wrongOut[0]] }, false],
  ['pin via second input', { lockTime: 950010, extraInputs: [{ sourceTXID: 'cd'.repeat(32), sourceOutputIndex: 1, sequence: 0xfffffffe }] }, false],
]
let pass = 0
for (const [name, opt, expect] of cases) {
  const r = tryExpire(opt); const good = r.ok === expect
  if (good) pass++
  console.log(`${good ? 'OK  ' : 'FAIL'}  ${name.padEnd(48)} -> valid=${String(r.ok).padEnd(5)} (erwartet ${expect})  ${r.size}B${r.err ? '  ' + r.err : ''}`)
}
console.log(`\n${pass}/${cases.length} Testfälle wie erwartet. Lock-Script ${tryExpire({ lockTime: 950010 }).size} Byte.`)
