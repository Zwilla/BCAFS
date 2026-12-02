// pushtx_spend.mjs – runs SX OP_PUSH_TX macros (e.g. Brendan Lee's signCtx*) in the
// @bsv/sdk interpreter (Spend) against real BIP-143 preimages, for nVersion 1 and 2,
// plus a tamper test (one bit of nLockTime flipped inside the pushed preimage).
// Usage:  cd Testumgebungen && npm install && node pushtx-interpreter/pushtx_spend.mjs MACROS.sx [RUNS]
// Result for RFC-0405 §5.5, footnote 3 (2 December 2026, @bsv/sdk 4.2.1).
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { LockingScript, UnlockingScript, Spend, TransactionSignature, OP } from '@bsv/sdk'

const OPS = { toaltstack: OP.OP_TOALTSTACK, fromaltstack: OP.OP_FROMALTSTACK, hash256: OP.OP_HASH256,
  split: OP.OP_SPLIT, cat: OP.OP_CAT, swap: OP.OP_SWAP, rot: OP.OP_ROT, over: OP.OP_OVER, tuck: OP.OP_TUCK,
  nip: OP.OP_NIP, dup: OP.OP_DUP, drop: OP.OP_DROP, size: OP.OP_SIZE, add: OP.OP_ADD, sub: OP.OP_SUB,
  div: OP.OP_DIV, mod: OP.OP_MOD, lessthan: OP.OP_LESSTHAN, if: OP.OP_IF, else: OP.OP_ELSE, endif: OP.OP_ENDIF,
  not: OP.OP_NOT, verify: OP.OP_VERIFY, bin2num: OP.OP_BIN2NUM, num2bin: OP.OP_NUM2BIN,
  '0notequal': OP.OP_0NOTEQUAL, '1add': OP.OP_1ADD, true: OP.OP_1, false: OP.OP_0 }

function numBytes (n) { // minimal script number, little endian sign-magnitude
  if (n === 0n) return []
  const neg = n < 0n; let m = neg ? -n : n; const out = []
  while (m > 0n) { out.push(Number(m & 0xffn)); m >>= 8n }
  if (out[out.length - 1] & 0x80) { out.push(neg ? 0x80 : 0) } else if (neg) { out[out.length - 1] |= 0x80 }
  return out
}
function pushChunk (data) {
  if (data.length === 0) return { op: OP.OP_0 }
  if (data.length === 1 && data[0] >= 1 && data[0] <= 16) return { op: OP.OP_1 + data[0] - 1 }
  if (data.length <= 75) return { op: data.length, data }
  if (data.length <= 255) return { op: OP.OP_PUSHDATA1, data }
  return { op: OP.OP_PUSHDATA2, data }
}
function assemble (tokens) {
  const chunks = []
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]; const tl = t.toLowerCase()
    if (tl === 'repeat') {
      const cnt = Number(tokens[i + 1].slice(0, -1)); let j = i + 2; let depth = 1; const body = []
      for (;; j++) { if (tokens[j] === 'repeat') depth++; if (tokens[j] === 'end' && --depth === 0) break; body.push(tokens[j]) }
      for (let k = 0; k < cnt; k++) chunks.push(...assemble(body)); i = j; continue
    }
    if (/^-?\d+n$/.test(t)) { const n = BigInt(t.slice(0, -1)); chunks.push(n === -1n ? { op: OP.OP_1NEGATE } : n >= 1n && n <= 16n ? { op: OP.OP_1 + Number(n) - 1 } : pushChunk(numBytes(n))) }
    else if (tl in OPS) chunks.push({ op: OPS[tl] })
    else if (/^[0-9a-fA-F]+$/.test(t) && t.length % 2 === 0) chunks.push(pushChunk([...Buffer.from(t, 'hex')]))
    else throw new Error('unknown token ' + t)
  }
  return chunks
}
const src = readFileSync(process.argv[2], 'utf8')
const macros = {}
for (const m of src.matchAll(/#(\w+)\n([\s\S]*?)\n^end$/gm)) macros[m[1]] = assemble(m[2].split(/\s+/).filter(Boolean))

function run (name, version, runs, tamper = false) {
  const lock = new LockingScript([...macros[name], { op: OP.OP_CHECKSIG }])
  let ok = 0; let firstErr = ''
  for (let r = 0; r < runs; r++) {
    const sourceTXID = randomBytes(32).toString('hex')
    const outputs = [{ satoshis: 900, lockingScript: new LockingScript([{ op: OP.OP_1 }]) }]
    const lockTime = randomBytes(4).readUInt32LE() >>> 1
    const p = { sourceTXID, sourceOutputIndex: 0, sourceSatoshis: 1000, transactionVersion: version,
      otherInputs: [], outputs, inputIndex: 0, subscript: lock, inputSequence: 0xffffffff, lockTime, scope: 0x41 }
    const pre = [...TransactionSignature.formatBytes(p)]
    if (tamper) pre[pre.length - 9] ^= 1 // flip a bit in nLockTime inside the pushed preimage
    const unlock = new UnlockingScript([pushChunk(pre), pushChunk([0x41])])
    const spend = new Spend({ sourceTXID, sourceOutputIndex: 0, sourceSatoshis: 1000, lockingScript: lock,
      transactionVersion: version, otherInputs: [], outputs, unlockingScript: unlock, inputSequence: 0xffffffff,
      inputIndex: 0, lockTime })
    try { if (spend.validate()) ok++ } catch (e) { if (!firstErr) firstErr = e.message.split('\n')[0].slice(0, 90) }
  }
  console.log(`${name.padEnd(15)} ${String(lock.toBinary().length).padStart(4)} B  nVersion=${version}${tamper ? ' tampered' : '         '}  valid ${String(ok).padStart(4)}/${runs}${firstErr ? '  e.g. ' + firstErr : ''}`)
}
const N = Number(process.argv[3] || 200)
for (const v of [1, 2]) for (const name of Object.keys(macros)) run(name, v, N)
if (macros.signCtxLowS) run('signCtxLowS', 1, 50, true)
if (macros.signCtxLowSFix) run('signCtxLowSFix', 1, 200, true)
if (macros.signCtxAll) run('signCtxAll', 2, 50, true)
