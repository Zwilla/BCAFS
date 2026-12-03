// gen.mjs — generates the RFC-0300 test vectors (RFC/Testvektoren-RFC-0300.json) and checks them
// with the reference replay. Keys are TEST KEYS ONLY: priv = SHA-256("BCAFS TV-0300 key <name>").
// Run: cd Testumgebungen && node history-replay/gen.mjs [--write]
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { PrivateKey } from '@bsv/sdk'
import { jcs, pageHash, signPage, DOMAIN } from './page.mjs'
import { replay } from './replay.mjs'

const keyHex = n => createHash('sha256').update('BCAFS TV-0300 key ' + n).digest('hex')
const K = Object.fromEntries(['G', 'W', 'B', 'C', 'RA', 'X'].map(n => [n, new PrivateKey(keyHex(n), 16)]))
const P = Object.fromEntries(Object.entries(K).map(([n, k]) => [n, k.toPublicKey().toString()]))
const txid = n => createHash('sha256').update('BCAFS TV-0300 tx ' + n).digest('hex')   // modelled txids

function mk (signer, fields) {
  const page = { version: 1, recovery_authority: null, recovery_deadline: null, manifest_ref: null, ...fields }
  page.page_hash = pageHash(page); page.actor_sig = signPage(K[signer], page.page_hash); return page
}
const resign = (signer, page) => { const { page_hash, actor_sig, ...b } = page; return mk(signer, b) }

// ---- book: one GENESIS page at height 100, writer W ----
const gen0 = mk('G', { book_id: null, chain_id: null, page_class: 'GENESIS', page_number: 0, prev_page_hash: null, actor: P.G, owner: P.G,
  payload: { writers: [P.W], default_recovery_blocks: 100, default_recovery_authority: P.RA } })
const BOOK = gen0.page_hash
const genesis = [{ height: 100, txid: txid('genesis'), page: gen0 }]

// ---- valid chain ----
const plan = [
  ['W', 101, 'CREATE_OBJECT', P.W, { object_type: 'file' }, P.RA, 300],
  ['W', 102, 'UPDATE_OBJECT', P.W, { version_number: 1 }, P.RA, 300],
  ['W', 103, 'TRANSFER_OBJECT', P.B, { new_owner: P.B }, P.RA, 300],
  ['B', 104, 'UPDATE_OBJECT', P.B, { version_number: 2 }, P.RA, 300],
  ['RA', 300, 'RECOVERY', P.C, { new_owner: P.C }, P.RA, 500],
  ['C', 301, 'UPDATE_OBJECT', P.C, { version_number: 3 }, P.RA, 500],
  ['C', 302, 'DELETE_OBJECT', P.C, null, null, null]
]
function build (steps) {
  const out = []; let prev = null; let chainId = null
  steps.forEach(([s, h, cls, owner, payload, ra, rd], i) => {
    const page = mk(s, { book_id: BOOK, chain_id: chainId, page_class: cls, page_number: i, prev_page_hash: prev?.page_hash ?? null,
      actor: P[s], owner, payload, recovery_authority: ra, recovery_deadline: rd })
    if (i === 0) chainId = page.page_hash
    out.push({ height: h, txid: txid('page ' + i + ' ' + page.page_hash), spends_txid: i === 0 ? null : out[i - 1].txid, page }); prev = page
  })
  return out
}
const chain = build(plan)

// ---- reject cases: first n pages of the valid chain, page n replaced ----
const head = n => chain.slice(0, n).map(e => structuredClone(e))
const withPage = (n, page, extra = {}) => [...head(n), { ...structuredClone(chain[n]), ...extra, page }]
const p = n => structuredClone(chain[n].page)
const cases = []
const add = (id, title, input, want) => cases.push({ id, title, input, expected: want })
const valid = { genesis, chain }

add('TV-0300-R01', 'gültige Kette GENESIS → CREATE → UPDATE → TRANSFER → UPDATE → RECOVERY → UPDATE → DELETE', valid, null)
add('TV-0300-R02', 'prev_page_hash zeigt nicht auf den Vorgänger', { genesis, chain: withPage(2, resign('W', { ...p(2), prev_page_hash: 'ab'.repeat(32) })) }, 'E_PREV_HASH')
add('TV-0300-R03', 'page_hash passt nicht zum Inhalt (Feld nach dem Signieren geändert)', { genesis, chain: withPage(1, { ...p(1), payload: { version_number: 9 } }) }, 'E_PAGE_HASH')
add('TV-0300-R04', 'actor_sig von einem fremden Schlüssel', { genesis, chain: withPage(1, (() => { const q = p(1); q.actor_sig = signPage(K.X, q.page_hash); return q })()) }, 'E_SIG')
add('TV-0300-R19', 'actor_sig mit falscher recovery_id (r und s gültig)', { genesis, chain: withPage(1, (() => { const q = p(1); q.actor_sig = q.actor_sig.slice(0, 128) + (q.actor_sig.endsWith('00') ? '01' : '00'); return q })()) }, 'E_SIG')
add('TV-0300-R05', 'CREATE von einem Nicht-Writer (X, korrekt signiert)', { genesis, chain: [{ ...structuredClone(chain[0]), page: resign('X', { ...p(0), actor: P.X, owner: P.X }) }] }, 'E_NOT_WRITER')
{ // writer added by a GENESIS page in the SAME block as CREATE: genesis_at(h-1) does not contain it yet
  const g1 = mk('W', { book_id: BOOK, chain_id: null, page_class: 'GENESIS', page_number: 1, prev_page_hash: gen0.page_hash, actor: P.W, owner: P.G,
    payload: { writers: [P.W, P.X], default_recovery_blocks: 100, default_recovery_authority: P.RA } })
  const g = [...genesis, { height: 101, txid: txid('genesis 1'), page: g1 }]
  const c = [{ ...structuredClone(chain[0]), page: resign('X', { ...p(0), actor: P.X, owner: P.X }) }]
  add('TV-0300-R06', 'Writer X erst im selben Block 101 eingetragen (genesis_at(h−1))', { genesis: g, chain: c }, 'E_NOT_WRITER')
  add('TV-0300-R07', 'Writer X einen Block vorher eingetragen (Block 100 → CREATE in 101 erlaubt)', { genesis: [genesis[0], { height: 100, txid: txid('genesis 1'), page: g1 }], chain: c }, null)
}
add('TV-0300-R08', 'UPDATE von jemand anderem als dem owner', { genesis, chain: withPage(1, resign('B', { ...p(1), actor: P.B })) }, 'E_NOT_OWNER')
add('TV-0300-R09', 'RECOVERY vor der Frist (Block 299 < 300)', { genesis, chain: withPage(4, p(4), { height: 299 }) }, 'E_RECOVERY_EARLY')
add('TV-0300-R10', 'RECOVERY vom owner statt von der RA', { genesis, chain: withPage(4, resign('B', { ...p(4), actor: P.B })) }, 'E_RECOVERY_ACTOR')
add('TV-0300-R11', 'Seite nach DELETE_OBJECT', { genesis, chain: [...chain.map(e => structuredClone(e)), (() => {
  const d = chain[6]; const q = mk('C', { book_id: BOOK, chain_id: chain[0].page.page_hash, page_class: 'UPDATE_OBJECT', page_number: 7, prev_page_hash: d.page.page_hash,
    actor: P.C, owner: P.C, payload: { version_number: 4 } }); return { height: 303, txid: txid('after delete'), spends_txid: d.txid, page: q } })()] }, 'E_AFTER_DELETE')
add('TV-0300-R12', 'Spend-Bindung: Seite gibt nicht den Seiten-Output des Vorgängers aus', { genesis, chain: withPage(2, p(2), { spends_txid: txid('elsewhere') }) }, 'E_SPEND')
add('TV-0300-R13', 'unbekannte version 2 (§11.5)', { genesis, chain: withPage(1, resign('W', { ...p(1), version: 2 })) }, 'E_VERSION')
add('TV-0300-R14', 'page_number springt (2 statt 1)', { genesis, chain: withPage(1, resign('W', { ...p(1), page_number: 2 })) }, 'E_PAGE_NUMBER')
add('TV-0300-R15', 'TRANSFER mit owner ≠ payload.new_owner', { genesis, chain: withPage(2, resign('W', { ...p(2), owner: P.W })) }, 'E_FIELDS')
add('TV-0300-R16', 'chain_id einer Folgeseite ≠ page_hash der CREATE-Seite', { genesis, chain: withPage(1, resign('W', { ...p(1), chain_id: 'cd'.repeat(32) })) }, 'E_CHAIN_ID')
add('TV-0300-R17', 'book_id einer Folgeseite ≠ book_id der Kette', { genesis, chain: withPage(1, resign('W', { ...p(1), book_id: 'ef'.repeat(32) })) }, 'E_BOOK')
add('TV-0300-R18', 'DELETE mit gesetzter Recovery-Frist (kein Recovery-Zweig nach DELETE, §7)', { genesis, chain: withPage(6, resign('C', { ...p(6), recovery_authority: P.RA, recovery_deadline: 600 })) }, 'E_FIELDS')
{ // warning: recovery_deadline decreases (M-02), chain stays valid
  const steps = plan.slice(0, 3).map(s => [...s]); steps[2][6] = 250
  add('TV-0300-W01', 'recovery_deadline sinkt von 300 auf 250 (Warnung, Kette gültig)', { genesis, chain: build(steps) }, null)
}

// ---- run reference replay, attach expected results ----
let pass = 0
for (const c of cases) {
  const r = replay(c.input)
  c.result = r
  const ok = r.error === c.expected
  if (ok) pass++
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.id} ${c.title.slice(0, 70).padEnd(70)} -> ${r.error ?? 'gültig'} (${r.valid_pages} Seiten${r.warnings.length ? ', ' + r.warnings.map(w => w.warning).join(',') : ''})`)
}
const pageVectors = [['GENESIS', gen0], ['CREATE_OBJECT', chain[0].page], ['UPDATE_OBJECT', chain[1].page]].map(([cls, pg]) => {
  const { page_hash, actor_sig, ...body } = pg
  return { class: cls, jcs: jcs(body), page_hash, actor_sig }
})
const doc = {
  description: 'BCAFS RFC-0300 test vectors (history pages, replay §10.1). TEST KEYS ONLY.',
  domain: DOMAIN, keys: Object.fromEntries(Object.keys(K).map(n => [n, { priv_hex: keyHex(n), pub: P[n] }])),
  page_vectors: pageVectors,
  cases: cases.map(c => ({ id: c.id, title: c.title, input: c.input, expected: { error: c.expected, valid_pages: c.result.valid_pages,
    warnings: c.result.warnings, state: c.result.state } }))
}
const out = '{\n' + Object.entries(doc).map(([k, v]) => ' ' + JSON.stringify(k) + ': ' + (k === 'cases' || k === 'page_vectors' ? '[\n' + v.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n ]' : JSON.stringify(v))).join(',\n') + '\n}\n'
if (process.argv.includes('--write')) writeFileSync(new URL('../../RFC/Testvektoren-RFC-0300.json', import.meta.url), out)
console.log(`\n${pass}/${cases.length} Fälle wie erwartet. Seiten-JCS GENESIS ${pageVectors[0].jcs.length} B, CREATE ${pageVectors[1].jcs.length} B; Vektordatei ${Buffer.byteLength(out)} B.`)
process.exit(pass === cases.length ? 0 : 1)
