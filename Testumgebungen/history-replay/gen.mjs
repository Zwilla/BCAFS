// gen.mjs — generates the RFC-0300 test vectors (RFC/Testvektoren-RFC-0300.json) and checks them with replay.mjs.
// TEST KEYS ONLY (throwaway): priv = SHA-256("BCAFS TV-0300 key <name>"). txids are modelled, no network.
// Run: cd Testumgebungen && node history-replay/gen.mjs [--write]
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { PrivateKey, ECDSA, BigNumber, Signature } from '@bsv/sdk'
import { jcs, pageHash, signPage, verifyPage, DOMAIN } from './page.mjs'
import { replay } from './replay.mjs'

const sha = s => createHash('sha256').update(s).digest('hex')
const keyHex = n => sha('BCAFS TV-0300 key ' + n)
const K = Object.fromEntries(['G', 'W', 'B', 'C', 'RA', 'X'].map(n => [n, new PrivateKey(keyHex(n), 16)]))
const P = Object.fromEntries(Object.entries(K).map(([n, k]) => [n, k.toPublicKey().toString()]))
const clone = x => structuredClone(x)

function mk (signer, fields) {
  const page = { version: 1, recovery_authority: null, recovery_deadline: null, manifest_ref: null, ...fields }
  page.page_hash = pageHash(page); page.actor_sig = signPage(K[signer], page.page_hash); return page
}
const resign = (signer, page) => { const { page_hash, actor_sig, ...b } = page; return mk(signer, b) }
// JCS without the number guard of page.mjs (P1c §2.6): page_hash and actor_sig are correct, so only the number rule
// (VALUES / G_VALUES) can reject the page. Fractions and 2^53 serialise as JSON.stringify does (RFC 8785 §3.2.2.3).
const jcsLoose = v => v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.map(jcsLoose).join(',') + ']'
  : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + jcsLoose(v[k])).join(',') + '}'
const mkLoose = (signer, page) => { const { page_hash, actor_sig, ...b } = page; const h = sha(Buffer.concat([Buffer.from(DOMAIN), Buffer.from(jcsLoose(b))]))
  return { ...b, page_hash: h, actor_sig: signPage(K[signer], h) } }

// ---- book: GENESIS at height 100, writer W ----
const genPage = (signer, fields) => mk(signer, { chain_id: null, page_class: 'GENESIS', actor: P[signer], owner: P.G, recovery_authority: P.RA, recovery_deadline: 300, ...fields })
const gen0 = genPage('G', { book_id: null, page_number: 0, prev_page_hash: null, payload: { writers: [P.W], default_recovery_blocks: 200, default_recovery_authority: P.RA } })
const BOOK = gen0.page_hash
const genesis = [{ height: 100, carried_by: sha('tx genesis 0'), page_vout: 0, spends_output_of: null, page: gen0 }]
const genX = (fields = {}, signer = 'G') => genPage(signer, { book_id: BOOK, page_number: 1, prev_page_hash: BOOK, payload: { writers: [P.W, P.X], default_recovery_blocks: 200, default_recovery_authority: P.RA }, ...fields })

// ---- chains: step = [signer, height, class, owner, payload, RA, R] ----
function build (steps, tag) {
  const out = []
  steps.forEach(([s, h, cls, owner, payload, ra, rd], i) => {
    const prev = out[i - 1]
    const page = mk(s, { book_id: BOOK, chain_id: i === 0 ? null : out[0].page.page_hash, page_class: cls, page_number: i,
      prev_page_hash: prev?.page.page_hash ?? null, actor: P[s], owner, payload, recovery_authority: ra, recovery_deadline: rd })
    out.push({ height: h, carried_by: sha(`tx ${tag} ${i}`), page_vout: 0, spends_output_of: prev ? `${prev.carried_by}:0` : null, page })
  })
  return out
}
const main = build([
  ['W', 101, 'CREATE_OBJECT', P.W, { object_type: 'file' }, P.RA, 300],
  ['W', 102, 'UPDATE_OBJECT', P.W, { version_number: 1 }, P.RA, 300],
  ['W', 103, 'TRANSFER_OBJECT', P.B, { new_owner: P.B }, P.RA, 300],
  ['B', 104, 'UPDATE_OBJECT', P.B, { version_number: 2 }, P.RA, 300],
  ['B', 105, 'DELETE_OBJECT', P.B, null, null, null]], 'main')
const recSteps = h => [
  ['W', 101, 'CREATE_OBJECT', P.W, { object_type: 'file' }, P.RA, 300],
  ['W', 102, 'UPDATE_OBJECT', P.W, { version_number: 1 }, P.RA, 300],
  ['RA', h, 'RECOVERY', P.C, { new_owner: P.C }, P.RA, 600],
  ['C', h + 1, 'UPDATE_OBJECT', P.C, { version_number: 2 }, P.RA, 600]]
const rec = build(recSteps(301), 'rec')

// ---- cases: replace entry n of a base chain and cut after it ----
const at = (base, n, change) => { const c = base.slice(0, n).map(clone); const e = clone(base[n]); change(e); c.push(e); return c }
const pg = (base, n) => clone(base[n].page)
const cases = []
const add = (id, title, input) => cases.push({ id, title, input })
const G = genesis
add('TV-0300-010', 'gültig: GENESIS → CREATE → UPDATE → TRANSFER → UPDATE → DELETE', { genesis: G, chain: main })
add('TV-0300-011', 'gültig: RECOVERY durch RA in Block R + 1 = 301, danach UPDATE des neuen Eigentümers', { genesis: G, chain: rec })
add('TV-0300-012', 'RECOVERY in Block R = 300 (frühestens R + 1, §10.1)', { genesis: G, chain: build(recSteps(300), 'rec300').slice(0, 3) })
add('TV-0300-013', 'RECOVERY in Block R − 1 = 299', { genesis: G, chain: build(recSteps(299), 'rec299').slice(0, 3) })
{ const s = recSteps(301).slice(0, 2); s[1] = [...s[1]]; s[1][6] = 250
  add('TV-0300-014', 'gültig mit Warnung: recovery_deadline sinkt von 300 auf 250', { genesis: G, chain: build(s, 'rdec') }) }
add('TV-0300-020', 'falscher prev_page_hash', { genesis: G, chain: at(main, 2, e => { e.page = resign('W', { ...e.page, prev_page_hash: 'ab'.repeat(32) }) }) })
add('TV-0300-021', 'page_hash passt nicht (Feld nach dem Signieren geändert)', { genesis: G, chain: at(main, 1, e => { e.page.payload = { version_number: 9 } }) })
add('TV-0300-022', 'actor_sig von einem fremden Schlüssel', { genesis: G, chain: at(main, 1, e => { e.page.actor_sig = signPage(K.X, e.page.page_hash) }) })
add('TV-0300-023', 'actor_sig mit falscher recovery_id (r, s gültig)', { genesis: G, chain: at(main, 1, e => { const s = e.page.actor_sig; e.page.actor_sig = s.slice(0, 128) + (s.endsWith('00') ? '01' : '00') }) })
add('TV-0300-024', 'actor_sig über SHA-256(page_hash) statt über page_hash (Signaturdigest, §6.2)', { genesis: G, chain: at(main, 1, e => {
  const h2 = sha(Buffer.from(e.page.page_hash, 'hex')); const s = ECDSA.sign(new BigNumber(h2, 16), K.W, true)
  e.page.actor_sig = s.r.toHex(32) + s.s.toHex(32) + s.CalculateRecoveryFactor(K.W.toPublicKey(), new BigNumber(h2, 16)).toString(16).padStart(2, '0') }) })
add('TV-0300-025', 'UPDATE durch Nicht-Eigentümer (B, korrekt signiert)', { genesis: G, chain: at(main, 1, e => { e.page = resign('B', { ...e.page, actor: P.B }) }) })
add('TV-0300-026', 'CREATE durch Nicht-Writer X', { genesis: G, chain: at(main, 0, e => { e.page = resign('X', { ...e.page, actor: P.X, owner: P.X }) }) })
const createX = at(main, 0, e => { e.page = resign('X', { ...e.page, actor: P.X, owner: P.X }) })
add('TV-0300-027', 'Writer X erst im selben Block 101 eingetragen (§10.3)', { genesis: [...G, { height: 101, carried_by: sha('tx genesis 1'), page_vout: 0, spends_output_of: `${G[0].carried_by}:0`, page: genX() }], chain: createX })
add('TV-0300-028', 'gültig: Writer X in Block 100 eingetragen, CREATE in 101', { genesis: [...G, { height: 100, carried_by: sha('tx genesis 1'), page_vout: 0, spends_output_of: `${G[0].carried_by}:0`, page: genX() }], chain: createX })
add('TV-0300-029', 'RECOVERY durch Fremden X nach R', { genesis: G, chain: at(rec, 2, e => { e.page = resign('X', { ...e.page, actor: P.X }) }) })
add('TV-0300-030', 'RECOVERY durch den Eigentümer statt RA', { genesis: G, chain: at(rec, 2, e => { e.page = resign('W', { ...e.page, actor: P.W }) }) })
add('TV-0300-031', 'Seite nach DELETE_OBJECT', { genesis: G, chain: [...main.map(clone), { height: 106, carried_by: sha('tx after delete'), page_vout: 0, spends_output_of: `${main[4].carried_by}:0`,
  page: mk('B', { book_id: BOOK, chain_id: main[0].page.page_hash, page_class: 'UPDATE_OBJECT', page_number: 5, prev_page_hash: main[4].page.page_hash, actor: P.B, owner: P.B, payload: { version_number: 3 } }) }] })
add('TV-0300-032', 'unbekannte version 2 (§11 Punkt 5)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, version: 2 }) }) })
add('TV-0300-033', 'UPDATE ohne Pflichtfeld version_number (§7)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, payload: {} }) }) })
add('TV-0300-034', 'TRANSFER mit owner ≠ payload.new_owner', { genesis: G, chain: at(main, 2, e => { e.page = resign('W', { ...e.page, owner: P.W }) }) })
add('TV-0300-035', 'DELETE mit Recovery-Frist (§7: kein Recovery-Zweig)', { genesis: G, chain: at(main, 4, e => { e.page = resign('B', { ...e.page, recovery_authority: P.RA, recovery_deadline: 400 }) }) })
add('TV-0300-036', 'Zahl mit Bruch (recovery_deadline 300.5, §6.1)', { genesis: G, chain: at(main, 1, e => { e.page = mkLoose('W', { ...e.page, recovery_deadline: 300.5 }) }) })
add('TV-0300-037', 'Zahl 2^53 (§6.1)', { genesis: G, chain: at(main, 1, e => { e.page = mkLoose('W', { ...e.page, recovery_deadline: 2 ** 53 }) }) })
add('TV-0300-038', 'page_number springt (2 statt 1)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_number: 2 }) }) })
add('TV-0300-039', 'Output-Bindung: Transaktion gibt nicht den Seiten-Output der Vorgängerin aus', { genesis: G, chain: at(main, 2, e => { e.spends_output_of = sha('tx elsewhere') + ':0' }) })
add('TV-0300-040', 'Output-Bindung: richtige txid, falscher vout', { genesis: G, chain: at(main, 2, e => { e.spends_output_of = main[1].carried_by + ':1' }) })
add('TV-0300-041', 'chain_id einer Folgeseite ≠ page_hash der CREATE-Seite', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, chain_id: 'cd'.repeat(32) }) }) })
add('TV-0300-042', 'book_id einer Folgeseite weicht ab', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, book_id: 'ef'.repeat(32) }) }) })
{ const g = genPage('G', { book_id: 'aa'.repeat(32), page_number: 0, prev_page_hash: null, payload: gen0.payload })
  add('TV-0300-043', 'erste GENESIS-Seite mit book_id ≠ null: Buch ungültig, FIELDS an der Genesis (§6.1, §10.3)', { genesis: [{ ...clone(G[0]), page: g }], chain: at(main, 0, e => { e.page = resign('W', { ...e.page, book_id: g.page_hash }) }) }) }
add('TV-0300-044', 'spätere GENESIS-Seite mit chain_id ≠ null zählt nicht (§6.1)', { genesis: [...G, { height: 100, carried_by: sha('tx genesis 1'), page_vout: 0, spends_output_of: `${G[0].carried_by}:0`, page: genX({ chain_id: BOOK }) }], chain: createX })

add('TV-0300-045', 'unbekannte Seitenklasse RENAME_OBJECT', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_class: 'RENAME_OBJECT' }) }) })
add('TV-0300-046', 'GENESIS-Seite innerhalb einer Objekt-Kette', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_class: 'GENESIS' }) }) })
add('TV-0300-047', 'CREATE_OBJECT mit chain_id ≠ null', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, chain_id: 'cd'.repeat(32) }) }) })
add('TV-0300-048', 'erste Seite der Kette ist UPDATE_OBJECT statt CREATE_OBJECT', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, page_class: 'UPDATE_OBJECT', payload: { version_number: 1 } }) }) })

// ---- P1b (Grok, Nachtrag P1b): page 0, CREATE, genesisAt, class fields, provisional rules ----
const gx = (page, height = 100) => ({ height, carried_by: sha('tx genesis 1'), page_vout: 0, spends_output_of: `${G[0].carried_by}:0`, page })
const withGen = page => [...G, gx(page)]
add('TV-0300-050', 'Seite 0 mit spends_output_of ≠ null', { genesis: G, chain: at(main, 0, e => { e.spends_output_of = sha('tx funding') + ':0' }) })
add('TV-0300-051', 'Seite 0 mit prev_page_hash ≠ null', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, prev_page_hash: 'ab'.repeat(32) }) }) })
add('TV-0300-052', 'Seite 0 mit page_number 1', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, page_number: 1 }) }) })
add('TV-0300-053', 'CREATE mit book_id eines anderen Buchs', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, book_id: 'ee'.repeat(32) }) }) })
add('TV-0300-054', 'CREATE ohne bekanntes Buch (keine GENESIS)', { genesis: [], chain: main.slice(0, 1).map(clone) })
add('TV-0300-055', 'spätere GENESIS von Writer W trägt X ein (vorläufig: nur Buch-Eigentümer, N2)', { genesis: withGen(genX({}, 'W')), chain: createX })
add('TV-0300-056', 'spätere GENESIS von Fremdem X', { genesis: withGen(genX({}, 'X')), chain: createX })
add('TV-0300-057', 'spätere GENESIS mit falscher book_id', { genesis: withGen(genX({ book_id: 'ee'.repeat(32) })), chain: createX })
add('TV-0300-058', 'spätere GENESIS mit falscher Signatur', { genesis: withGen((() => { const g = genX(); g.actor_sig = signPage(K.X, g.page_hash); return g })()), chain: createX })
add('TV-0300-059', 'spätere GENESIS mit falschem page_hash', { genesis: withGen((() => { const g = genX(); g.payload = { ...g.payload, default_recovery_blocks: 201 }; return g })()), chain: createX })
add('TV-0300-060', 'spätere GENESIS mit Zahl 2^53', { genesis: withGen((() => { const g = genX(); return mkLoose('G', { ...g, payload: { ...g.payload, default_recovery_blocks: 2 ** 53 } }) })()), chain: createX })
add('TV-0300-061', 'spätere GENESIS mit version 2', { genesis: withGen(genX({ version: 2 })), chain: createX })
add('TV-0300-062', 'Eintrag in der Genesis-Liste mit Klasse UPDATE_OBJECT', { genesis: withGen(genX({ page_class: 'UPDATE_OBJECT' })), chain: createX })
add('TV-0300-063', 'CREATE ohne object_type', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, payload: {} }) }) })
add('TV-0300-064', 'CREATE mit object_type socket', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, payload: { object_type: 'socket' } }) }) })
add('TV-0300-065', 'CREATE mit owner ≠ actor (vorläufig)', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, owner: P.B }) }) })
add('TV-0300-066', 'UPDATE ändert owner', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, owner: P.B }) }) })
add('TV-0300-067', 'TRANSFER ohne new_owner', { genesis: G, chain: at(main, 2, e => { e.page = resign('W', { ...e.page, payload: {} }) }) })
add('TV-0300-068', 'RECOVERY ohne new_owner', { genesis: G, chain: at(rec, 2, e => { e.page = resign('RA', { ...e.page, payload: {} }) }) })
add('TV-0300-069', 'RECOVERY mit owner ≠ new_owner', { genesis: G, chain: at(rec, 2, e => { e.page = resign('RA', { ...e.page, owner: P.RA }) }) })
add('TV-0300-070', 'DELETE ändert owner', { genesis: G, chain: at(main, 4, e => { e.page = resign('B', { ...e.page, owner: P.C }) }) })
add('TV-0300-071', 'DELETE nur mit recovery_authority', { genesis: G, chain: at(main, 4, e => { e.page = resign('B', { ...e.page, recovery_authority: P.RA }) }) })
add('TV-0300-072', 'DELETE nur mit recovery_deadline', { genesis: G, chain: at(main, 4, e => { e.page = resign('B', { ...e.page, recovery_deadline: 400 }) }) })
add('TV-0300-073', 'UPDATE ohne recovery_authority (vorläufig, N4)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_authority: null }) }) })
add('TV-0300-074', 'UPDATE ohne recovery_deadline (vorläufig, N4)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_deadline: null }) }) })
add('TV-0300-075', 'UPDATE mit recovery_deadline 0 (vorläufig, N4)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_deadline: 0 }) }) })
add('TV-0300-076', 'UPDATE mit recovery_deadline 500000000 (vorläufig, N4)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_deadline: 500000000 }) }) })
add('TV-0300-077', 'UPDATE ohne beide Recovery-Felder (vorläufig, N4)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_authority: null, recovery_deadline: null }) }) })
add('TV-0300-078', 'GRANT_ACCESS (Felder nicht festgelegt)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_class: 'GRANT_ACCESS', payload: {} }) }) })
add('TV-0300-079', 'actor_sig mit 128 Zeichen (ohne recovery_id)', { genesis: G, chain: at(main, 1, e => { e.page.actor_sig = e.page.actor_sig.slice(0, 128) }) })
add('TV-0300-080', 'actor_sig in Großbuchstaben (RFC-0100: lowercase Hex)', { genesis: G, chain: at(main, 1, e => { e.page.actor_sig = e.page.actor_sig.toUpperCase() }) })
add('TV-0300-081', 'RECOVERY nach DELETE_OBJECT', { genesis: G, chain: [...main.map(clone), { height: 400, carried_by: sha('tx rec after delete'), page_vout: 0, spends_output_of: `${main[4].carried_by}:0`,
  page: mk('RA', { book_id: BOOK, chain_id: main[0].page.page_hash, page_class: 'RECOVERY', page_number: 5, prev_page_hash: main[4].page.page_hash, actor: P.RA, owner: P.C, payload: { new_owner: P.C }, recovery_authority: P.RA, recovery_deadline: 600 }) }] })
add('TV-0300-082', 'Wahrheitswert im Seitenobjekt (§6.1)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, payload: { version_number: 1, draft: true } }) }) })
add('TV-0300-083', 'zweite CREATE_OBJECT-Seite mitten in der Kette (N1)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_class: 'CREATE_OBJECT', payload: { object_type: 'file' } }) }) })

add('TV-0300-084', 'CREATE mit book_id null, kein Buch bekannt', { genesis: [], chain: at(main, 0, e => { e.page = resign('W', { ...e.page, book_id: null }) }) })
add('TV-0300-085', 'recovery_deadline als Zeichenkette "300"', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_deadline: '300' }) }) })
add('TV-0300-086', 'CREATE mit payload null', { genesis: G, chain: at(main, 0, e => { e.page = resign('W', { ...e.page, payload: null }) }) })
add('TV-0300-087', 'TRANSFER mit payload null', { genesis: G, chain: at(main, 2, e => { e.page = resign('W', { ...e.page, payload: null }) }) })

// ---- Nachtrag P1 (Grok): low-S is recommended, not checked (RFC-0300 §6.2); recovery_id > 3 ----
const N = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141')
const highS = sig => sig.slice(0, 64) + (N - BigInt('0x' + sig.slice(64, 128))).toString(16).padStart(64, '0') + (parseInt(sig.slice(128), 16) ^ 1).toString(16).padStart(2, '0')
add('TV-0300-088', 'gültig: actor_sig mit hohem s (n − s, recovery_id umgedreht) wird akzeptiert (§6.2)', { genesis: G, chain: at(main, 1, e => { e.page.actor_sig = highS(e.page.actor_sig) }) })
add('TV-0300-089', 'actor_sig mit recovery_id 4', { genesis: G, chain: at(main, 1, e => { e.page.actor_sig = e.page.actor_sig.slice(0, 128) + '04' }) })
{ const { book_id, ...rest } = gen0; const g = resign('G', rest)
  add('TV-0300-090', 'erste GENESIS-Seite ohne Feld book_id: Buch ungültig, FIELDS an der Genesis (§10.3)', { genesis: [{ ...clone(G[0]), page: g }], chain: at(main, 0, e => { e.page = resign('W', { ...e.page, book_id: g.page_hash }) }) }) }

// ---- P1c §2: gaps ----
add('TV-0300-091', 'Seite 1: spends_output_of zeigt nicht auf den Seiten-Output von Seite 0', { genesis: G, chain: at(main, 1, e => { e.spends_output_of = sha('tx elsewhere') + ':0' }) })
add('TV-0300-092', 'Seite 1: falscher prev_page_hash', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, prev_page_hash: 'ab'.repeat(32) }) }) })
add('TV-0300-093', 'REVOKE_ACCESS (Felder nicht festgelegt)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_class: 'REVOKE_ACCESS', payload: { grant_page_hash: 'ab'.repeat(32) } }) }) })
add('TV-0300-094', 'gültig: recovery_deadline 1 (untere Grenze)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_deadline: 1 }) }) })
add('TV-0300-095', 'gültig: recovery_deadline 499 999 999 (obere Grenze)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_deadline: 499999999 }) }) })
add('TV-0300-096', 'unbekannte Klasse mit RA und R null, owner unverändert', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, page_class: 'ARCHIVE_OBJECT', payload: null, recovery_authority: null, recovery_deadline: null }) }) })
add('TV-0300-097', 'Bruch in einer Liste (payload.tags [1, 1.5]), korrekt signiert', { genesis: G, chain: at(main, 1, e => { e.page = mkLoose('W', { ...e.page, payload: { version_number: 1, tags: [1, 1.5] } }) }) })
// decision 5: every page after DELETE_OBJECT is ENDED, whatever else is wrong with it (ChatGPT-Nachtrag P1d §6)
const afterDel = (fields, entry = {}) => [...main.map(clone), { height: 106, carried_by: sha('tx after delete'), page_vout: 0, spends_output_of: `${main[4].carried_by}:0`, ...entry,
  page: mk('B', { book_id: BOOK, chain_id: main[0].page.page_hash, page_class: 'UPDATE_OBJECT', page_number: 5, prev_page_hash: main[4].page.page_hash, actor: P.B, owner: P.B, payload: { version_number: 3 }, recovery_authority: P.RA, recovery_deadline: 600, ...fields }) }]
add('TV-0300-098', 'nach DELETE: Seite mit version 2', { genesis: G, chain: afterDel({ version: 2 }) })
add('TV-0300-099', 'nach DELETE: neues CREATE_OBJECT', { genesis: G, chain: afterDel({ page_class: 'CREATE_OBJECT', payload: { object_type: 'file' } }) })
add('TV-0300-100', 'nach DELETE: unbekannte Klasse', { genesis: G, chain: afterDel({ page_class: 'ARCHIVE_OBJECT' }) })
add('TV-0300-101', 'nach DELETE: falsche Output-Bindung', { genesis: G, chain: afterDel({}, { spends_output_of: sha('tx elsewhere') + ':0' }) })

// ---- P1c §3, P1d §4/§5: hardening (key rule decided by Michael, 3 December 2026) ----
const NOPT = '02' + (5).toString(16).padStart(64, '0')   // x = 5 has no point on secp256k1
const gOnly = (payload, fields = {}, entry = {}) => [{ ...clone(G[0]), ...entry, page: genPage('G', { book_id: null, page_number: 0, prev_page_hash: null, payload, ...fields }) }]
const pl0 = gen0.payload
// CREATE whose book_id is the hash of the last GENESIS page given: if that page wrongly counted, the chain would be valid
const createFor = gl => at(main, 0, e => { e.page = resign('W', { ...e.page, book_id: gl.at(-1).page.page_hash }) })
const gCase = (id, title, gl) => add(id, title, { genesis: gl, chain: createFor(gl) })
gCase('TV-0300-102', 'GENESIS ohne payload.writers zählt nicht', gOnly({ default_recovery_blocks: 200, default_recovery_authority: P.RA }))
gCase('TV-0300-103', 'GENESIS mit writers als Zeichenkette zählt nicht', gOnly({ ...pl0, writers: P.W }))
add('TV-0300-104', 'gültig: ungültige erste GENESIS (writers Zeichenkette), danach gültige erste GENESIS', { genesis: [...gOnly({ ...pl0, writers: P.W }), ...clone(G)], chain: main })
add('TV-0300-105', 'gültig: spätere GENESIS mit ungültigem Writer-Schlüssel ändert die Writer nicht', { genesis: withGen(genX({ payload: { ...pl0, writers: [P.X, 'zz'] } })), chain: main })
gCase('TV-0300-106', 'GENESIS mit owner als Zahl zählt nicht', gOnly(pl0, { owner: 5 }))
gCase('TV-0300-107', 'GENESIS mit default_recovery_authority "abc" zählt nicht', gOnly({ ...pl0, default_recovery_authority: 'abc' }))
gCase('TV-0300-108', 'GENESIS mit Writer-Schlüssel ohne Kurvenpunkt zählt nicht', gOnly({ ...pl0, writers: [P.W, NOPT] }))
add('TV-0300-109', 'height als Zeichenkette "102"', { genesis: G, chain: at(main, 1, e => { e.height = '102' }) })
add('TV-0300-110', 'page_vout als Zeichenkette "0"', { genesis: G, chain: [...at(main, 0, e => { e.page_vout = '0' }), clone(main[1])] })
gCase('TV-0300-111', 'GENESIS-Eintrag mit height als Zeichenkette zählt nicht', gOnly(pl0, {}, { height: '100' }))
gCase('TV-0300-112', 'GENESIS-Eintrag mit page_vout 0.5 zählt nicht', gOnly(pl0, {}, { page_vout: 0.5 }))
add('TV-0300-113', 'TRANSFER an owner 5 (Zahl statt Schlüssel)', { genesis: G, chain: at(main, 2, e => { e.page = resign('W', { ...e.page, owner: 5, payload: { new_owner: 5 } }) }) })
add('TV-0300-114', 'recovery_authority mit 64 statt 66 Zeichen', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_authority: P.RA.slice(2) }) }) })
add('TV-0300-115', 'gültig: recovery_authority in Großbuchstaben (bleibt wie geschrieben)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_authority: P.RA.toUpperCase() }) }) })
add('TV-0300-116', 'recovery_authority ohne Kurvenpunkt', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_authority: NOPT }) }) })
add('TV-0300-117', 'recovery_authority mit Präfix 04 und 66 Zeichen', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, recovery_authority: '04' + P.RA.slice(2) }) }) })
add('TV-0300-118', 'actor in Großbuchstaben, owner klein geschrieben: als Zeichenkette verschieden', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, actor: P.W.toUpperCase() }) }) })
add('TV-0300-119', 'actor unkomprimiert (04…, 130 Zeichen, Signatur gültig)', { genesis: G, chain: at(main, 1, e => { e.page = resign('W', { ...e.page, actor: K.W.toPublicKey().encode(false, 'hex') }) }) })
const upB = P.B.toUpperCase(); const mixB = P.B.slice(0, 34) + P.B.slice(34).toUpperCase()
{ const t = build([['W', 101, 'CREATE_OBJECT', P.W, { object_type: 'file' }, P.RA, 300], ['W', 102, 'UPDATE_OBJECT', P.W, { version_number: 1 }, P.RA.toUpperCase(), 300],
    ['W', 103, 'TRANSFER_OBJECT', upB, { new_owner: upB }, P.RA, 300]], 'case')
  add('TV-0300-120', 'gültig: Schlüssel groß geschrieben bleiben groß (RA, owner, new_owner)', { genesis: G, chain: t })
  const u = [...t.map(clone)]; const last = u.at(-1)
  const pageB = (actor, owner) => mk('B', { book_id: BOOK, chain_id: u[0].page.page_hash, page_class: 'UPDATE_OBJECT', page_number: 3, prev_page_hash: last.page.page_hash, actor, owner, payload: { version_number: 2 }, recovery_authority: P.RA, recovery_deadline: 300 })
  const nx = (actor, owner, tag) => [...u.map(clone), { height: 104, carried_by: sha(tag), page_vout: 0, spends_output_of: `${last.carried_by}:0`, page: pageB(actor, owner) }]
  add('TV-0300-121', 'gültig: owner groß, Folgeseite mit actor und owner ebenso groß', { genesis: G, chain: nx(upB, upB, 'tx case up') })
  add('TV-0300-122', 'owner groß, Folgeseite mit actor klein geschrieben: anderer Schlüssel-String', { genesis: G, chain: nx(P.B, P.B, 'tx case low') })
  add('TV-0300-123', 'owner groß, Folgeseite mit actor gemischt geschrieben', { genesis: G, chain: nx(mixB, mixB, 'tx case mix') }) }

// ---- decision E (Michael, 3 December 2026): the book is determined by its founding hash, not by list order ----
const foreign = bookId => ({ height: 99, carried_by: sha('tx foreign genesis ' + bookId), page_vout: 0, spends_output_of: null,
  page: genPage('X', { owner: P.X, book_id: bookId, page_number: 0, prev_page_hash: null, payload: { writers: [P.X], default_recovery_blocks: 200, default_recovery_authority: P.X } }) })
add('TV-0300-124', 'gültig: fremde GENESIS mit book_id null steht vorne in der Liste', { genesis: [foreign(null), ...clone(G)], chain: main })
add('TV-0300-125', 'gültig: fremde GENESIS mit book_id ≠ null steht vorne in der Liste', { genesis: [foreign('aa'.repeat(32)), ...clone(G)], chain: main })
add('TV-0300-126', 'gültig: Genesis-Liste umgekehrt (spätere GENESIS vor der Gründung)', { genesis: [gx(genX()), ...clone(G)], chain: createX })
add('TV-0300-127', 'spätere GENESIS unterhalb der Gründungshöhe (Block 99) zählt nicht', { genesis: [...clone(G), gx(genX(), 99)], chain: createX })
{ // two later GENESIS pages in block 100: the one with the larger page_hash counts last and removes X again
  const add1 = genX(); let drop; for (let b = 201; ; b++) { drop = genX({ payload: { writers: [P.W], default_recovery_blocks: b, default_recovery_authority: P.RA } }); if (drop.page_hash > add1.page_hash) break }
  add('TV-0300-128', 'zwei spätere GENESIS im selben Block: es gilt die Reihenfolge (Höhe, page_hash), nicht die Liste', { genesis: [...clone(G), gx(drop), gx(add1)], chain: createX }) }

// ---- decision B (Michael, 3 December 2026): GENESIS carries recovery_authority and recovery_deadline like every page ----
gCase('TV-0300-129', 'Gründungsseite ohne recovery_authority: Buch ungültig', gOnly(pl0, { recovery_authority: null }))
gCase('TV-0300-130', 'Gründungsseite mit recovery_deadline "300": Buch ungültig', gOnly(pl0, { recovery_deadline: '300' }))
gCase('TV-0300-131', 'Gründungsseite mit recovery_deadline 0: Buch ungültig', gOnly(pl0, { recovery_deadline: 0 }))
gCase('TV-0300-132', 'Gründungsseite mit recovery_deadline 500000000: Buch ungültig', gOnly(pl0, { recovery_deadline: 500000000 }))
add('TV-0300-133', 'spätere GENESIS ohne recovery_authority zählt nicht', { genesis: withGen(genX({ recovery_authority: null })), chain: createX })
add('TV-0300-134', 'spätere GENESIS mit recovery_deadline "300" zählt nicht', { genesis: withGen(genX({ recovery_deadline: '300' })), chain: createX })
add('TV-0300-135', 'spätere GENESIS mit recovery_deadline 0 zählt nicht', { genesis: withGen(genX({ recovery_deadline: 0 })), chain: createX })
add('TV-0300-136', 'spätere GENESIS mit recovery_deadline 500000000 zählt nicht', { genesis: withGen(genX({ recovery_deadline: 500000000 })), chain: createX })
gCase('TV-0300-140', 'gültig: Gründungsseite mit recovery_deadline 1 (untere Grenze)', gOnly(pl0, { recovery_deadline: 1 }))
gCase('TV-0300-141', 'gültig: Gründungsseite mit recovery_deadline 499 999 999 (obere Grenze)', gOnly(pl0, { recovery_deadline: 499999999 }))
add('TV-0300-142', 'gültig: spätere GENESIS mit recovery_deadline 1 zählt', { genesis: withGen(genX({ recovery_deadline: 1 })), chain: createX })
add('TV-0300-143', 'gültig: spätere GENESIS mit recovery_deadline 499 999 999 zählt', { genesis: withGen(genX({ recovery_deadline: 499999999 })), chain: createX })
const createX302 = at(main, 0, e => { e.page = resign('X', { ...e.page, actor: P.X, owner: P.X }); e.height = 302 })
add('TV-0300-137', 'gültig: RA schreibt nach R (Block 301) eine GENESIS mit Writer X, CREATE von X in 302', { genesis: [...clone(G), gx(genX({ owner: P.C }, 'RA'), 301)], chain: createX302 })
add('TV-0300-138', 'RA schreibt die GENESIS schon in Block R = 300', { genesis: [...clone(G), gx(genX({ owner: P.C }, 'RA'), 300)], chain: createX302 })
add('TV-0300-139', 'Fremder X schreibt nach R (Block 301) eine GENESIS', { genesis: [...clone(G), gx(genX({ owner: P.X }, 'X'), 301)], chain: createX302 })

// ---- P1d §7: verifyPage tested directly (pub, digest, signature). Keys marked "forged" are recovered from a
// chosen (r, s, recovery_id); nobody knows their private key. They show what each signature check catches. ----
const h64 = v => v.toString(16).padStart(64, '0'); const SH = '22'.repeat(32)
const forged = (r, s, rec) => new Signature(new BigNumber(h64(r), 16), new BigNumber(h64(s), 16)).RecoverPublicKey(rec, new BigNumber(SH, 16)).toString()
const sigG = signPage(K.G, SH); const rG = BigInt('0x' + sigG.slice(0, 64)); const sG = BigInt('0x' + sigG.slice(64, 128)); const recG = parseInt(sigG.slice(128), 16)
const sigs = [
  ['S01', 'gültig: Testschlüssel G, niedriges s', P.G, sigG, true],
  ['S02', 'gültig: hohes s (n − s, recovery_id umgedreht)', P.G, h64(rG) + h64(N - sG) + (recG ^ 1).toString(16).padStart(2, '0'), true],
  ['S03', 'r = 0', P.G, h64(0n) + h64(sG) + sigG.slice(128), false],
  ['S04', 's = 0', P.G, h64(rG) + h64(0n) + sigG.slice(128), false],
  ['S05', 's = 1 + n (forged key aus r = 1, s = 1)', forged(1n, 1n, 0), h64(1n) + h64(1n + N) + '00', false],
  ['S06', 'r = n + 2 (forged key aus r = n + 2, s = 1)', forged(N + 2n, 1n, 0), h64(N + 2n) + h64(1n) + '00', false],
  ['S07', 'recovery_id 4 (forged key aus r = 2, s = 7, recovery_id 4)', forged(2n, 7n, 4), h64(2n) + h64(7n) + '04', false],
  ['S08', 'recovery_id umgedreht', P.G, sigG.slice(0, 128) + (recG ^ 1).toString(16).padStart(2, '0'), false],
  ['S09', 'Großbuchstaben in actor_sig', P.G, sigG.toUpperCase(), false],
  ['S10', '128 statt 130 Zeichen', P.G, sigG.slice(0, 128), false],
  ['S11', 'gültig: r = 1, s = 1 (forged key)', forged(1n, 1n, 0), h64(1n) + h64(1n) + '00', true],
  ['S12', 'gültig: recovery_id 3, x = r + n (forged key aus r = 2, s = 1)', forged(2n, 1n, 3), h64(2n) + h64(1n) + '03', true]
].map(([id, title, pub, sig, valid]) => ({ id: 'TV-0300-' + id, title, pub, hash: SH, sig, valid }))

let pass = 0
const want = { '010': 'valid', '011': 'valid', '014': 'valid', '028': 'valid', '012': 'RECOVERY_TOO_EARLY', '013': 'RECOVERY_TOO_EARLY', '020': 'PREV_HASH', '021': 'PAGE_HASH',
  '022': 'SIGNATURE', '023': 'SIGNATURE', '024': 'SIGNATURE', '025': 'NOT_AUTHORIZED', '026': 'NOT_WRITER', '027': 'NOT_WRITER', '029': 'NOT_AUTHORIZED', '030': 'NOT_AUTHORIZED',
  '031': 'ENDED', '032': 'VERSION', '033': 'FIELDS', '034': 'FIELDS', '035': 'FIELDS', '036': 'FIELDS', '037': 'FIELDS', '038': 'PAGE_NUMBER', '039': 'OUTPUT_BINDING',
  '040': 'OUTPUT_BINDING', '041': 'CHAIN_ID', '042': 'BOOK', '043': 'FIELDS', '044': 'NOT_WRITER', '045': 'FIELDS', '046': 'FIELDS', '047': 'CHAIN_ID', '048': 'CHAIN_ID',
  '050': 'OUTPUT_BINDING', '051': 'PREV_HASH', '052': 'PAGE_NUMBER', '053': 'BOOK', '054': 'BOOK', '055': 'NOT_WRITER', '056': 'NOT_WRITER', '057': 'NOT_WRITER',
  '058': 'NOT_WRITER', '059': 'NOT_WRITER', '060': 'NOT_WRITER', '061': 'NOT_WRITER', '062': 'NOT_WRITER', '063': 'FIELDS', '064': 'FIELDS', '065': 'FIELDS', '066': 'FIELDS',
  '067': 'FIELDS', '068': 'FIELDS', '069': 'FIELDS', '070': 'FIELDS', '071': 'FIELDS', '072': 'FIELDS', '073': 'FIELDS', '074': 'FIELDS', '075': 'FIELDS', '076': 'FIELDS',
  '077': 'FIELDS', '078': 'UNSUPPORTED', '079': 'SIGNATURE', '080': 'SIGNATURE', '081': 'ENDED', '082': 'FIELDS', '083': 'FIELDS', '084': 'BOOK', '085': 'FIELDS', '086': 'FIELDS', '087': 'FIELDS', '088': 'valid', '089': 'SIGNATURE', '090': 'FIELDS',
  '091': 'OUTPUT_BINDING', '092': 'PREV_HASH', '093': 'UNSUPPORTED', '094': 'valid', '095': 'valid', '096': 'FIELDS', '097': 'FIELDS', '098': 'ENDED', '099': 'ENDED', '100': 'ENDED', '101': 'ENDED',
  '102': 'BOOK', '103': 'BOOK', '104': 'valid', '105': 'valid', '106': 'BOOK', '107': 'BOOK', '108': 'BOOK', '109': 'FIELDS', '110': 'FIELDS', '111': 'BOOK', '112': 'BOOK',
  '113': 'FIELDS', '114': 'FIELDS', '115': 'valid', '116': 'FIELDS', '117': 'FIELDS', '118': 'NOT_AUTHORIZED',
  '119': 'FIELDS', '120': 'valid', '121': 'valid', '122': 'NOT_AUTHORIZED', '123': 'NOT_AUTHORIZED',
  '124': 'valid', '125': 'valid', '126': 'valid', '127': 'NOT_WRITER', '128': 'NOT_WRITER',
  '129': 'FIELDS', '130': 'FIELDS', '131': 'FIELDS', '132': 'FIELDS', '133': 'NOT_WRITER', '134': 'NOT_WRITER', '135': 'NOT_WRITER', '136': 'NOT_WRITER',
  '137': 'valid', '138': 'NOT_WRITER', '139': 'NOT_WRITER',
  '140': 'valid', '141': 'valid', '142': 'valid', '143': 'valid' }
// Full expected results written by hand for security-relevant cases (ChatGPT-Nachtrag P1d §9): valid, reason,
// failed_at, failed_in, state and warnings do not come from replay(); hashes are taken from the input pages only.
const hashAt = (inp, k) => inp.chain[k].page.page_hash
const st = (owner, ended, inp, k) => ({ owner, ended, last_page_hash: hashAt(inp, k), page_count: k + 1 })
const FIXED = {
  '010': inp => ({ valid: true, state: st(P.B, true, inp, 4), warnings: [] }),
  '011': inp => ({ valid: true, state: st(P.C, false, inp, 3), warnings: [] }),
  '012': inp => ({ valid: false, failed_at: 2, reason: 'RECOVERY_TOO_EARLY', state: st(P.W, false, inp, 1), warnings: [] }),
  '013': inp => ({ valid: false, failed_at: 2, reason: 'RECOVERY_TOO_EARLY', state: st(P.W, false, inp, 1), warnings: [] }),
  '014': inp => ({ valid: true, state: st(inp.chain.at(-1).page.owner, false, inp, inp.chain.length - 1), warnings: [{ at: inp.chain.findIndex(e => e.page.recovery_deadline === 250), warning: 'R_DECREASE' }] }),
  '025': inp => ({ valid: false, failed_at: inp.chain.length - 1, reason: 'NOT_AUTHORIZED', state: st(inp.chain.at(-2).page.owner, false, inp, inp.chain.length - 2), warnings: [] }),
  '031': inp => ({ valid: false, failed_at: 5, reason: 'ENDED', state: st(P.B, true, inp, 4), warnings: [] }),
  '043': () => ({ valid: false, failed_in: 'genesis', failed_at: 0, reason: 'FIELDS', state: null, warnings: [] }),
  '090': () => ({ valid: false, failed_in: 'genesis', failed_at: 0, reason: 'FIELDS', state: null, warnings: [] }),
  '094': inp => ({ valid: true, state: st(P.W, false, inp, 1), warnings: [{ at: 1, warning: 'R_DECREASE' }] }),
  '098': inp => ({ valid: false, failed_at: 5, reason: 'ENDED', state: st(P.B, true, inp, 4), warnings: [] }),
  '101': inp => ({ valid: false, failed_at: 5, reason: 'ENDED', state: st(P.B, true, inp, 4), warnings: [] }),
  '104': inp => ({ valid: true, state: st(P.B, true, inp, 4), warnings: [] }),
  '113': inp => ({ valid: false, failed_at: 2, reason: 'FIELDS', state: st(P.W, false, inp, 1), warnings: [] }),
  '124': inp => ({ valid: true, state: st(P.B, true, inp, 4), warnings: [] }),
  '125': inp => ({ valid: true, state: st(P.B, true, inp, 4), warnings: [] }),
  '128': () => ({ valid: false, failed_at: 0, reason: 'NOT_WRITER', state: null, warnings: [] }),
  '129': () => ({ valid: false, failed_in: 'genesis', failed_at: 0, reason: 'FIELDS', state: null, warnings: [] }),
  '137': inp => ({ valid: true, state: st(P.X, false, inp, 0), warnings: [] })
}
for (const c of cases) {
  c.expected = replay(clone(c.input))
  const got = c.expected.valid ? 'valid' : c.expected.reason
  const fx = FIXED[c.id.slice(-3)]
  const ok = got === want[c.id.slice(-3)] && (c.id !== 'TV-0300-014' || c.expected.warnings.length === 1) && (!fx || isDeepStrictEqual(c.expected, fx(c.input)))
  if (ok) pass++
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.id} ${c.title.slice(0, 72).padEnd(72)} -> ${got}${c.expected.valid ? '' : ' @' + c.expected.failed_at}${c.expected.warnings.length ? ' +' + c.expected.warnings.map(w => w.warning) : ''}`)
}
for (const v of sigs) { const got = verifyPage(v.pub, v.hash, v.sig); const ok = got === v.valid; if (ok) pass++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${v.id} ${v.title.slice(0, 72).padEnd(72)} -> ${got ? 'gültig' : 'abgelehnt'}`) }
const pageVectors = [['TV-0300-001', 'GENESIS', gen0], ['TV-0300-002', 'CREATE_OBJECT', main[0].page], ['TV-0300-003', 'UPDATE_OBJECT', main[1].page]].map(([id, cls, p]) => {
  const { page_hash, actor_sig, ...body } = p; return { id, class: cls, jcs: jcs(body), page_hash, actor_sig } })
const doc = {
  description: 'BCAFS RFC-0300 test vectors (history pages, replay §10.1). THROWAWAY TEST KEYS ONLY, never use for funds. txids are modelled; no network.',
  domain: DOMAIN, keys: Object.fromEntries(Object.keys(K).map(n => [n, { priv_hex: keyHex(n), pub: P[n] }])),
  page_vectors: pageVectors, sig_vectors: sigs, cases: cases.map(({ id, title, input, expected }) => ({ id, title, input, expected }))
}
const out = '{\n' + Object.entries(doc).map(([k, v]) => ' ' + JSON.stringify(k) + ': ' + (Array.isArray(v) ? '[\n' + v.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n ]' : JSON.stringify(v))).join(',\n') + '\n}\n'
if (process.argv.includes('--write')) writeFileSync(new URL('../../RFC/Testvektoren-RFC-0300.json', import.meta.url), out)
console.log(`\n${pass}/${cases.length + sigs.length} Fälle wie erwartet (${cases.length} Replay, ${sigs.length} Signatur; + ${pageVectors.length} Seitenvektoren). JCS GENESIS ${pageVectors[0].jcs.length} B, CREATE ${pageVectors[1].jcs.length} B; Vektordatei ${Buffer.byteLength(out)} B.`)
process.exit(pass === cases.length + sigs.length ? 0 : 1)
