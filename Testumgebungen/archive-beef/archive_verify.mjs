// archive_verify.mjs — reference check of the archive package from RFC-0300 §17, point 6a,
// with REAL history-page outputs (buildPage, 620 bytes) instead of placeholders.
// Envelope (JCS): type, version, chain_id, tip_txid, page_count, tip_height, tip_block_hash, beef, archive_signature.
// Verification steps (6a): (1) archive_ref, (2) membership walk tip -> CREATE page, foreign tx rejected,
// page_count, (3) every BUMP against the own header chain, tip_block_hash in the own main chain.
// Step (4): replay of §10.1 with history-replay/replay.mjs on the pages of the package (real signed page
// objects, test keys). TEST ASSUMPTION, carrier format is open (RFC-0300 §13): the page output (620 bytes)
// pushes the page_hash, and the full page object (JCS) sits in output 1 of the same transaction as
// OP_FALSE OP_RETURN <jcs>. The verifier checks page_hash(body) == pushed page_hash before the replay.
// The verifier knows the book's GENESIS pages itself (like its header chain). It also rebuilds the page output
// from the page fields (owner, recovery_deadline, recovery_authority) and compares it byte for byte with the
// script on chain: the replay follows the page fields, the chain follows the script (Grok, Nachtrag P1b).
// DELETE_OBJECT (RFC-0300 §8, decided by Michael on 3 December 2026): the page output is the canonical tombstone
// OP_FALSE OP_RETURN <page_hash> (bytes 00 6a 20 + page_hash) with value 0 sat; it is accepted only as the last page.
// The tombstone is recognised in every step (isPage, pageHashOf, walk, step 4), not only in step 4 (ChatGPT-Nachtrag P1d §1).
// Unlocking scripts are placeholders: this test checks packing, membership and replay, not the spends
// (the spend paths are checked in history-page/build_page.mjs).
// Each mined page sits alone in its own block, so its BUMP is a single leaf with root = txid;
// the "header chain" is a map height -> { merkleRoot, hash } held by the verifier.
// Run: cd Testumgebungen && node archive-beef/archive_verify.mjs
import { Beef, MerklePath, Transaction, LockingScript, UnlockingScript, OP, PrivateKey, PublicKey, Utils } from '@bsv/sdk'
import { buildPage } from '../history-page/build_page.mjs'
import { sha256 } from '../lib/script-lib.mjs'
import { jcs as jcsPage, pageHash, signPage } from '../history-replay/page.mjs'
import { replay } from '../history-replay/replay.mjs'

const hex = b => Buffer.from(b).toString('hex')
// JCS (RFC 8785) for a flat object of strings, integers and null: sorted keys, no whitespace
const jcs = o => '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(o[k])).join(',') + '}'
const archiveRef = env => hex(sha256(Buffer.from(jcs(env), 'utf8')))

const testKey = n => new PrivateKey(hex(sha256(Buffer.from('BCAFS archive test key ' + n))), 16)   // throwaway test keys
const owner = testKey('W'); const RA = testKey('RA'); const G = testKey('G')
const mkPage = (signer, fields) => { const p = { version: 1, manifest_ref: null, ...fields }; p.page_hash = pageHash(p); p.actor_sig = signPage(signer, p.page_hash); return p }
const gen0 = mkPage(G, { book_id: null, chain_id: null, page_class: 'GENESIS', page_number: 0, prev_page_hash: null, actor: G.toPublicKey().toString(), owner: G.toPublicKey().toString(),
  recovery_authority: RA.toPublicKey().toString(), recovery_deadline: 1049999, payload: { writers: [owner.toPublicKey().toString()], default_recovery_blocks: 150000, default_recovery_authority: RA.toPublicKey().toString() } })
const GENESIS = [{ height: 899999, carried_by: 'ab'.repeat(32), page_vout: 0, spends_output_of: null, page: gen0 }]
const bodyOutput = page => new LockingScript([{ op: OP.OP_FALSE }, { op: OP.OP_RETURN }, { op: jcsPage(page).length < 76 ? jcsPage(page).length : OP.OP_PUSHDATA2, data: [...Buffer.from(jcsPage(page))] }])
const placeholderUnlock = () => new UnlockingScript([{ op: OP.OP_1 }])
const isTombstoneLike = ls => ls.chunks[0]?.op === OP.OP_FALSE && ls.chunks[1]?.op === OP.OP_RETURN
const tombstone = hashHex => LockingScript.fromHex('006a20' + hashHex)   // canonical DELETE_OBJECT output
// page_hash pushed by the page output: first push of the page script, or the push after OP_FALSE OP_RETURN of a tombstone
// (after OP_RETURN the SDK keeps the rest as one data chunk, so it is parsed again)
const pageHashOf = tx => { const ls = tx.outputs[0].lockingScript
  if (!isTombstoneLike(ls)) return hex(ls.chunks[0].data ?? [])
  try { return hex(LockingScript.fromBinary(ls.chunks[1].data ?? []).chunks[0]?.data ?? []) } catch { return '' } }

// ---- build a chain of real page outputs ----
// deleteTip: the last page is DELETE_OBJECT; its output 0 is the tombstone, or a variant for the negative cases
function makeChain (n, { mineTip = true, tipFunding = null, tamper = null, scriptR = i => 1050000 + i, deleteTip = null } = {}) {
  const pages = []; let prev = null; let prevPage = null
  const W = owner.toPublicKey().toString()
  for (let i = 0; i < n; i++) {
    const del = deleteTip && i === n - 1
    const page = mkPage(owner, { book_id: gen0.page_hash, chain_id: i === 0 ? null : pages[0].bcafsPage.page_hash, page_class: i === 0 ? 'CREATE_OBJECT' : del ? 'DELETE_OBJECT' : 'UPDATE_OBJECT',
      page_number: i, prev_page_hash: prevPage?.page_hash ?? null, actor: W, owner: W, recovery_authority: del ? null : RA.toPublicKey().toString(), recovery_deadline: del ? null : 1050000 + i,
      payload: i === 0 ? { object_type: 'file' } : del ? null : { version_number: i } })
    if (tamper) tamper(i, page)
    const tx = new Transaction()
    if (prev) tx.addInput({ sourceTransaction: prev, sourceOutputIndex: 0, unlockingScript: placeholderUnlock(), sequence: 0xffffffff })
    else tx.addInput({ sourceTXID: 'aa'.repeat(32), sourceOutputIndex: 1, unlockingScript: placeholderUnlock(), sequence: 0xffffffff }) // funding of CREATE (mined elsewhere)
    if (i === n - 1 && tipFunding) tx.addInput({ sourceTransaction: tipFunding, sourceOutputIndex: 0, unlockingScript: placeholderUnlock(), sequence: 0xffffffff }) // extra input (RFC-0300 §13)
    if (!del) tx.addOutput({ satoshis: 2000, lockingScript: buildPage(Buffer.from(page.page_hash, 'hex'), owner, scriptR(i), RA) })
    else tx.addOutput({ satoshis: deleteTip.value ?? 0, lockingScript: deleteTip.script ? deleteTip.script(page.page_hash) : tombstone(page.page_hash) })
    tx.addOutput({ satoshis: 0, lockingScript: bodyOutput(page) })
    if (del) tx.addOutput({ satoshis: 1999, lockingScript: new LockingScript([{ op: 33, data: [...owner.toPublicKey().encode(true)] }, { op: OP.OP_CHECKSIG }]) }) // reserve back to owner (wallet rule)
    tx.bcafsPage = page
    if (i < n - 1 || mineTip) tx.merklePath = new MerklePath(900000 + i, [[{ offset: 0, hash: tx.id('hex'), txid: true }]])
    pages.push(tx); prev = tx; prevPage = page
  }
  return pages
}
function headersFor (pages) {
  const h = new Map()
  for (const p of pages) if (p.merklePath) h.set(p.merklePath.blockHeight, { merkleRoot: p.id('hex'), hash: hex(sha256(Buffer.from('block ' + p.merklePath.blockHeight))) })
  h.set(999999, { merkleRoot: '00'.repeat(32), hash: hex(sha256(Buffer.from('block 999999'))) })   // checked height
  return h
}
function makeEnvelope (pages, extraTxs = [], over = {}) {
  const beef = new Beef(); for (const t of [...extraTxs, ...pages]) beef.mergeTransaction(t)
  return { type: 'BCAFS_ARCHIVE', version: 1, chain_id: pageHashOf(pages[0]), tip_txid: pages.at(-1).id('hex'), page_count: pages.length,
    tip_height: 999999, tip_block_hash: hex(sha256(Buffer.from('block 999999'))), beef: Utils.toBase64(beef.toBinary()), archive_signature: null, ...over }
}

// ---- verifier (steps 1-4 of 6a) ----
function verifyArchive (env, expectedRef, headers, genesis = GENESIS) {
  if (archiveRef(env) !== expectedRef) return 'reject: archive_ref'
  const beef = Beef.fromBinary(Utils.toArray(env.beef, 'base64'))
  const byId = new Map(beef.txs.map(t => [t.txid, t]))
  const isPage = tx => !!tx.outputs[0] && (isTombstoneLike(tx.outputs[0].lockingScript) || (tx.outputs[0].lockingScript.chunks.length > 2 && tx.outputs[0].lockingScript.chunks[1].op === OP.OP_DROP))
  // (2) walk from the tip back to the CREATE page (page_hash == chain_id)
  const chain = []; let cur = byId.get(env.tip_txid)
  while (cur) {
    const tx = cur.tx; if (!tx || !isPage(tx)) return 'reject: tip or page missing'
    if (chain.length > 0 && isTombstoneLike(tx.outputs[0].lockingScript)) return 'reject: tombstone is not the last page'
    chain.push(cur)
    if (pageHashOf(tx) === env.chain_id) break
    const prevIn = tx.inputs.find(i => i.sourceOutputIndex === 0 && byId.get(i.sourceTXID)?.tx && isPage(byId.get(i.sourceTXID).tx))
    if (!prevIn) return 'reject: chain broken before CREATE page'
    cur = byId.get(prevIn.sourceTXID)
  }
  if (!cur) return 'reject: tip_txid not in BEEF'
  if (chain.length !== env.page_count) return 'reject: page_count'
  // allowed besides pages: ancestors of inputs of NOT-yet-mined pages (extra inputs, RFC-0300 §13), down to a BUMP
  const allowed = new Set(chain.map(c => c.txid))
  const stack = chain.filter(c => c.bumpIndex === undefined).flatMap(c => c.tx.inputs.map(i => i.sourceTXID))
  while (stack.length) { const id = stack.pop(); const t = byId.get(id); if (!t || allowed.has(id)) continue; allowed.add(id); if (t.bumpIndex === undefined && t.tx) stack.push(...t.tx.inputs.map(i => i.sourceTXID)) }
  if (beef.txs.some(t => !allowed.has(t.txid))) return 'reject: foreign transaction'
  // (3) BUMPs against the own header chain
  for (const t of beef.txs) {
    if (t.bumpIndex === undefined) continue
    const bump = beef.bumps[t.bumpIndex]; const hdr = headers.get(bump.blockHeight)
    if (!hdr || bump.computeRoot(t.txid) !== hdr.merkleRoot) return 'reject: BUMP not in header chain'
  }
  if (headers.get(env.tip_height)?.hash !== env.tip_block_hash) return 'stale: tip_block_hash not in main chain'
  // (4) replay §10.1; heights from the BUMPs, an unmined tip counts at tip_height + 1 (earliest possible block)
  const ordered = [...chain].reverse(); const entries = []
  for (let i = 0; i < ordered.length; i++) {
    const { tx, txid, bumpIndex } = ordered[i]; const ret = tx.outputs[1]?.lockingScript.chunks[1]; const body = ret?.op === OP.OP_RETURN && ret.data ? LockingScript.fromBinary(ret.data).chunks[0]?.data : undefined   // after OP_RETURN the SDK keeps the rest as one data chunk
    let page; try { page = JSON.parse(Buffer.from(body ?? []).toString('utf8')) } catch { return 'reject: page body missing' }
    if (!page || typeof page !== 'object' || pageHash(page) !== pageHashOf(tx) || page.page_hash !== pageHashOf(tx)) return 'reject: page body does not match page output'
    const asKey = hexPub => ({ toPublicKey: () => PublicKey.fromString(hexPub) })
    if (page.page_class === 'DELETE_OBJECT') {   // canonical tombstone, value 0 sat (RFC-0300 §8)
      if (tombstone(page.page_hash).toHex() !== tx.outputs[0].lockingScript.toHex()) return 'reject: DELETE output is not the canonical tombstone'
      if (tx.outputs[0].satoshis !== 0) return 'reject: tombstone value is not 0'
    } else {
      let expected; try { expected = buildPage(Buffer.from(page.page_hash, 'hex'), asKey(page.owner), page.recovery_deadline, asKey(page.recovery_authority)).toHex() } catch { expected = null }
      if (expected !== tx.outputs[0].lockingScript.toHex()) return 'reject: page output script does not match page fields'
    }
    const prevIn = i === 0 ? null : tx.inputs.find(inp => inp.sourceTXID === ordered[i - 1].txid)
    entries.push({ height: bumpIndex === undefined ? env.tip_height + 1 : beef.bumps[bumpIndex].blockHeight, carried_by: txid, page_vout: 0,
      spends_output_of: prevIn ? `${prevIn.sourceTXID}:${prevIn.sourceOutputIndex}` : null, page })
  }
  const r = replay({ genesis, chain: entries })
  if (!r.valid) return `reject: replay ${r.reason} at page ${r.failed_at}`
  return chain[0].bumpIndex === undefined ? 'ok (provisional: tip not mined)' : 'ok'
}

// ---- cases ----
let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

const pages = makeChain(4); const headers = headersFor(pages)
const env = makeEnvelope(pages); const ref = archiveRef(env)
check('page output is the real 620-byte script', pages[0].outputs[0].lockingScript.toBinary().length, 620)
check('valid archive, 4 mined pages, replay valid', verifyArchive(env, ref, headers), 'ok')
check('envelope changed after archive_ref', verifyArchive({ ...env, page_count: 4, tip_height: 999998 }, ref, headers), 'reject: archive_ref')
const foreign = makeChain(1)[0]; foreign.outputs[0].satoshis = 7; foreign.merklePath = new MerklePath(800000, [[{ offset: 0, hash: foreign.id('hex'), txid: true }]])
const envF = makeEnvelope(pages, [foreign]); check('foreign transaction in BEEF', verifyArchive(envF, archiveRef(envF), headers), 'reject: foreign transaction')
const envC = makeEnvelope(pages, [], { page_count: 5 }); check('wrong page_count', verifyArchive(envC, archiveRef(envC), headers), 'reject: page_count')
const badHeaders = new Map(headers); badHeaders.set(900001, { ...headers.get(900001), merkleRoot: 'ff'.repeat(32) })
check('BUMP root not in own header chain', verifyArchive(env, ref, badHeaders), 'reject: BUMP not in header chain')
const reorged = new Map(headers); reorged.set(999999, { merkleRoot: '00'.repeat(32), hash: 'ee'.repeat(32) })
check('tip_block_hash no longer in main chain', verifyArchive(env, ref, reorged), 'stale: tip_block_hash not in main chain')
const envW = makeEnvelope(pages, [], { chain_id: 'cd'.repeat(32) }); check('chain_id matches no page', verifyArchive(envW, archiveRef(envW), headers), 'reject: chain broken before CREATE page')
// unmined tip with an extra funding input whose parent is not mined either
const funding = new Transaction(); funding.addInput({ sourceTXID: 'bb'.repeat(32), sourceOutputIndex: 0, unlockingScript: placeholderUnlock(), sequence: 0xffffffff })
funding.addOutput({ satoshis: 5000, lockingScript: new LockingScript([{ op: OP.OP_TRUE }]) })
const pagesU = makeChain(3, { mineTip: false, tipFunding: funding }); const envU = makeEnvelope(pagesU)
check('unmined tip + unmined funding parent of extra input', verifyArchive(envU, archiveRef(envU), headersFor(pagesU)), 'ok (provisional: tip not mined)')
const envU2 = makeEnvelope(pagesU, [foreign]); check('unmined tip, plus a foreign transaction', verifyArchive(envU2, archiveRef(envU2), headersFor(pagesU)), 'reject: foreign transaction')

// step 4: steps 1-3 pass, the replay rejects
const pagesS = makeChain(4, { tamper: (i, p) => { if (i === 2) p.actor_sig = signPage(RA, p.page_hash) } }); const envS = makeEnvelope(pagesS)
check('page 2 with a foreign signature (steps 1-3 pass)', verifyArchive(envS, archiveRef(envS), headersFor(pagesS)), 'reject: replay SIGNATURE at page 2')
const pagesB = makeChain(4, { tamper: (i, p) => { if (i === 1) p.payload = { version_number: 7 } } }); const envB = makeEnvelope(pagesB)
check('page body changed after page_hash was pushed', verifyArchive(envB, archiveRef(envB), headersFor(pagesB)), 'reject: page body does not match page output')
const pagesR = makeChain(4, { scriptR: i => i === 1 ? 1050000 + 1 - 1000 : 1050000 + i }); const envR = makeEnvelope(pagesR)
check('script R on page 1 differs from recovery_deadline', verifyArchive(envR, archiveRef(envR), headersFor(pagesR)), 'reject: page output script does not match page fields')
// DELETE_OBJECT as the last page: tombstone (RFC-0300 §8); each negative case fails only at its own check
const runD = (opts, n = 4) => { const p = makeChain(n, opts); const e = makeEnvelope(p); return verifyArchive(e, archiveRef(e), headersFor(p)) }
check('valid archive ending in DELETE_OBJECT (tombstone, 0 sat)', runD({ deleteTip: {} }), 'ok')
check('tombstone is 3 + 32 bytes, value 0', (() => { const o = makeChain(2, { deleteTip: {} })[1].outputs[0]; return o.lockingScript.toBinary().length + '/' + o.satoshis })(), '35/0')
check('DELETE output spendable (page script instead of tombstone)', runD({ deleteTip: { value: 2000, script: h => buildPage(Buffer.from(h, 'hex'), owner, 1050003, RA) } }), 'reject: DELETE output is not the canonical tombstone')
check('tombstone with a wrong page_hash', runD({ deleteTip: { script: () => tombstone('ee'.repeat(32)) } }), 'reject: page body does not match page output')
check('tombstone not canonical (OP_PUSHDATA1 for the hash)', runD({ deleteTip: { script: h => LockingScript.fromHex('006a4c20' + h) } }), 'reject: DELETE output is not the canonical tombstone')
check('tombstone with value 1 sat', runD({ deleteTip: { value: 1 } }), 'reject: tombstone value is not 0')
{ const p = makeChain(3, { deleteTip: {} }); const t = new Transaction(); t.addInput({ sourceTransaction: p[2], sourceOutputIndex: 0, unlockingScript: placeholderUnlock(), sequence: 0xffffffff })
  t.addOutput({ satoshis: 0, lockingScript: buildPage(Buffer.from(p[2].bcafsPage.page_hash, 'hex'), owner, 1050009, RA) }); t.merklePath = new MerklePath(900003, [[{ offset: 0, hash: t.id('hex'), txid: true }]])
  const e = makeEnvelope([...p, t]); check('page after a tombstone (modelled, not spendable on chain)', verifyArchive(e, archiveRef(e), headersFor([...p, t])), 'reject: tombstone is not the last page') }
check('replay without the writer in the known GENESIS', verifyArchive(env, ref, headers, []), 'reject: replay BOOK at page 0')

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(52)} -> ${got}`)
console.log(`\n${pass}/${cases.length} Prüfungen wie erwartet (Schritte 1–4). Umschlag mit 4 echten Seiten: ${jcs(env).length} Byte JCS (BEEF als Base64 ${env.beef.length} Zeichen).`)
process.exit(pass === cases.length ? 0 : 1)
