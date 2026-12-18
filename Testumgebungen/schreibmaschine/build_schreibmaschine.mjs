// build_schreibmaschine.mjs - smallest prototype for the "Schreibmaschine" idea (IDEA-037, sketch, NOT normative).
// Ideen-Werkstatt/Die-Schreibmaschine-Code-als-adressierte-Bloecke.md §9 step 2:
//   take one function, split it into tokens, give every token its SHA-256 address, write a manifest,
//   rebuild the source from the manifest and check that it is byte-identical.
// Rules of this prototype (the Python counter-check tools/schreibmaschine_gegenprobe.py implements them on its own):
//   token rule   = TOKEN below; every byte of the source belongs to exactly one token (whitespace and
//                  comments are tokens too, otherwise the rebuild could not be byte-identical)
//   block        = UTF-8 bytes of one token
//   address      = SHA-256(block), lowercase hex (like file ObjectID, RFC-0102 §7)
//   manifest     = { format, source_object_id, blocks: [address, ...] }   (order = source order)
//   manifest_hash= SHA-256(JCS(manifest)) (RFC-0100 §4, RFC-0102 §8)
// Usage: node schreibmaschine/build_schreibmaschine.mjs [--write]   (--write writes referenz_schreibmaschine.json)
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { jcs } from '../history-replay/page.mjs'

const HERE = new URL('.', import.meta.url)
const FORMAT = 'BCAFS-SCHREIBMASCHINE-SKIZZE-v0'
const TOKEN = /\r\n|\n|[ \t]+|\/\/[^\r\n]*|"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'|[A-Za-z_$\u00C0-\uFFFF][A-Za-z0-9_$\u00C0-\uFFFF]*|[0-9]+|===|!==|>=|<=|&&|\|\||=>|[\s\S]/gu
const sha = b => createHash('sha256').update(b).digest('hex')

export function tokenize (src) { return [...src.matchAll(TOKEN)].map(m => m[0]) }

// "save": split, store every block once, return the manifest
export function save (src, store) {
  const bytes = Buffer.from(src, 'utf8')
  const blocks = tokenize(src).map(t => { const b = Buffer.from(t, 'utf8'); const a = sha(b); if (!store.has(a)) store.set(a, b); return a })
  return { format: FORMAT, source_object_id: 'bcafs:file:' + sha(bytes), blocks }
}
export const manifestHash = m => sha(Buffer.from(jcs(m), 'utf8'))

// "read": concatenate the blocks in manifest order; every block is checked against its address first
export function load (manifest, store) {
  const parts = []
  for (const [i, a] of manifest.blocks.entries()) {
    const b = store.get(a)
    if (!b) return { ok: false, error: 'BLOCK_MISSING', at: i }
    if (sha(b) !== a) return { ok: false, error: 'BLOCK_HASH', at: i }
    parts.push(b)
  }
  const out = Buffer.concat(parts)
  if ('bcafs:file:' + sha(out) !== manifest.source_object_id) return { ok: false, error: 'SOURCE_HASH' }
  return { ok: true, bytes: out }
}

// ---- checks
const results = []
const check = (name, cond, info = '') => { results.push({ name, ok: !!cond }); console.log(`${cond ? 'OK  ' : 'FAIL'} ${name}${info ? '  ' + info : ''}`) }
const src = readFileSync(new URL('beispiel.js', HERE), 'utf8')
const srcBytes = Buffer.from(src, 'utf8')
const store = new Map()
const m = save(src, store)
const mh = manifestHash(m)
const toks = tokenize(src)

check('01 tokens cover every byte', toks.reduce((n, t) => n + Buffer.byteLength(t, 'utf8'), 0) === srcBytes.length, `${toks.length} tokens, ${srcBytes.length} bytes`)
const r = load(m, store)
check('02 rebuild is byte-identical', r.ok && r.bytes.equals(srcBytes))
check('03 rebuild matches source_object_id', r.ok && 'bcafs:file:' + sha(r.bytes) === m.source_object_id)
check('04 every stored block matches its address', [...store].every(([a, b]) => sha(b) === a), `${store.size} blocks`)
const ifPos = toks.flatMap((t, i) => t === 'if' ? [i] : [])
check('05 dedup: both "if" are one block', ifPos.length === 2 && m.blocks[ifPos[0]] === m.blocks[ifPos[1]] && store.size < toks.length, `${toks.length} tokens -> ${store.size} blocks, if = ${m.blocks[ifPos[0]].slice(0, 10)}…`)
check('06 manifest_hash is deterministic', manifestHash(save(src, new Map())) === mh, mh)

// tampering with one block in the store is caught before the code is used
const bad = new Map(store); const tA = m.blocks[ifPos[1]]; bad.set(tA, Buffer.from('iF'))
const rb = load(m, bad)
check('07 tampered block is rejected', !rb.ok && rb.error === 'BLOCK_HASH' && rb.at === ifPos[0], JSON.stringify(rb))
const miss = new Map(store); miss.delete(m.blocks[3])
const rm = load(m, miss)
check('08 missing block is reported', !rm.ok && rm.error === 'BLOCK_MISSING', JSON.stringify(rm))

// swapping two addresses (same blocks, other order) gives another program and another manifest
const sw = { ...m, blocks: [...m.blocks] }; const i1 = toks.indexOf('lease'); const i2 = toks.indexOf('hoehe')
;[sw.blocks[i1], sw.blocks[i2]] = [sw.blocks[i2], sw.blocks[i1]]
const rs = load(sw, store)
check('09 swapped order is detected', manifestHash(sw) !== mh && !rs.ok && rs.error === 'SOURCE_HASH', JSON.stringify(rs))

// edits: how many positions change, how many new blocks are needed
const diff = (a, b) => { let n = 0; for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) n++; return n }
const st2 = new Map(store); const before = st2.size
const mWs = save(src.replace('if (hoehe', 'if  (hoehe'), st2)
check('10 one extra space changes one position', mWs.blocks.length === m.blocks.length && diff(m.blocks, mWs.blocks) === 1, `new blocks: ${st2.size - before}`)
const st3 = new Map(store); const b3 = st3.size
const mRn = save(src.replaceAll('hoehe', 'hoehe2'), st3)
check('11 renaming "hoehe" changes its 2 positions, 1 new block', diff(m.blocks, mRn.blocks) === 2 && st3.size - b3 === 1)
const gi = toks.indexOf('"gelöscht"')
check('12 UTF-8 token kept byte-exact', gi >= 0 && store.get(m.blocks[gi]).equals(Buffer.from('"gelöscht"', 'utf8')), store.get(m.blocks[gi]).toString('hex'))
const crlf = src.replace(/\n/g, '\r\n'); const sc = new Map(); const mc = save(crlf, sc); const rc = load(mc, sc)
check('13 CRLF source rebuilds byte-identical', rc.ok && rc.bytes.equals(Buffer.from(crlf, 'utf8')) && mc.source_object_id !== m.source_object_id)
const me = save('', new Map()); const re = load(me, new Map())
check('14 empty source: empty manifest, SHA-256 of nothing', me.blocks.length === 0 && re.ok && me.source_object_id === 'bcafs:file:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
const emoji = 'x = "🙂"\n'; const se = new Map(); const mm = save(emoji, se); const rr = load(mm, se)
check('15 4-byte UTF-8 character survives', rr.ok && rr.bytes.equals(Buffer.from(emoji, 'utf8')))

const passed = results.filter(x => x.ok).length
const manifestBytes = Buffer.byteLength(jcs(m), 'utf8')
const blockBytes = [...store.values()].reduce((n, b) => n + b.length, 0)
console.log(`\n${passed}/${results.length}  manifest_hash ${mh}`)
console.log(`source ${srcBytes.length} B, ${toks.length} tokens, ${store.size} unique blocks (${blockBytes} B), manifest ${manifestBytes} B (JCS)`)

if (process.argv.includes('--write')) {
  const ref = {
    note: 'Prototype for IDEA-037 (Schreibmaschine). Sketch, not normative. Rules in build_schreibmaschine.mjs.',
    source_file: 'beispiel.js',
    manifest: m,
    manifest_hash: mh,
    blocks: Object.fromEntries([...store].sort(([a], [b]) => a < b ? -1 : 1).map(([a, b]) => [a, b.toString('utf8')]))
  }
  writeFileSync(new URL('referenz_schreibmaschine.json', HERE), JSON.stringify(ref, null, 2) + '\n')
  console.log('written: schreibmaschine/referenz_schreibmaschine.json')
}
process.exit(passed === results.length ? 0 : 1)
