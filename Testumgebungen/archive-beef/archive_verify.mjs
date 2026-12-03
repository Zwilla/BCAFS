// archive_verify.mjs — reference check of the archive package from RFC-0300 §17, point 6a,
// with REAL history-page outputs (buildPage, 620 bytes) instead of placeholders.
// Envelope (JCS): type, version, chain_id, tip_txid, page_count, tip_height, tip_block_hash, beef, archive_signature.
// Verification steps (6a): (1) archive_ref, (2) membership walk tip -> CREATE page, foreign tx rejected,
// page_count, (3) every BUMP against the own header chain, tip_block_hash in the own main chain.
// Step (4), the replay of §10.1 (prev_page_hash, signatures), is NOT done here; page bodies are not modelled.
// Unlocking scripts are placeholders: this test checks packing and membership, not the spends
// (the spend paths are checked in history-page/build_page.mjs).
// Each mined page sits alone in its own block, so its BUMP is a single leaf with root = txid;
// the "header chain" is a map height -> { merkleRoot, hash } held by the verifier.
// Run: cd Testumgebungen && node archive-beef/archive_verify.mjs
import { Beef, MerklePath, Transaction, LockingScript, UnlockingScript, OP, PrivateKey, Utils } from '@bsv/sdk'
import { buildPage } from '../history-page/build_page.mjs'
import { sha256 } from '../lib/script-lib.mjs'

const hex = b => Buffer.from(b).toString('hex')
// JCS (RFC 8785) for a flat object of strings, integers and null: sorted keys, no whitespace
const jcs = o => '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(o[k])).join(',') + '}'
const archiveRef = env => hex(sha256(Buffer.from(jcs(env), 'utf8')))

const owner = PrivateKey.fromRandom(); const RA = PrivateKey.fromRandom()
const placeholderUnlock = () => new UnlockingScript([{ op: OP.OP_1 }])
const pageHashOf = tx => hex(tx.outputs[0].lockingScript.chunks[0].data ?? [])

// ---- build a chain of real page outputs ----
function makeChain (n, { mineTip = true, tipFunding = null } = {}) {
  const pages = []; let prev = null
  for (let i = 0; i < n; i++) {
    const tx = new Transaction()
    if (prev) tx.addInput({ sourceTransaction: prev, sourceOutputIndex: 0, unlockingScript: placeholderUnlock(), sequence: 0xffffffff })
    else tx.addInput({ sourceTXID: 'aa'.repeat(32), sourceOutputIndex: 1, unlockingScript: placeholderUnlock(), sequence: 0xffffffff }) // funding of CREATE (mined elsewhere)
    if (i === n - 1 && tipFunding) tx.addInput({ sourceTransaction: tipFunding, sourceOutputIndex: 0, unlockingScript: placeholderUnlock(), sequence: 0xffffffff }) // extra input (RFC-0300 §13)
    tx.addOutput({ satoshis: 2000, lockingScript: buildPage(sha256(Buffer.from(`page ${i}`)), owner, 1050000 + i, RA) })
    if (i < n - 1 || mineTip) tx.merklePath = new MerklePath(900000 + i, [[{ offset: 0, hash: tx.id('hex'), txid: true }]])
    pages.push(tx); prev = tx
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

// ---- verifier (steps 1-3 of 6a) ----
function verifyArchive (env, expectedRef, headers) {
  if (archiveRef(env) !== expectedRef) return 'reject: archive_ref'
  const beef = Beef.fromBinary(Utils.toArray(env.beef, 'base64'))
  const byId = new Map(beef.txs.map(t => [t.txid, t]))
  const isPage = tx => tx.outputs[0]?.lockingScript.chunks.length > 2 && tx.outputs[0].lockingScript.chunks[1].op === OP.OP_DROP
  // (2) walk from the tip back to the CREATE page (page_hash == chain_id)
  const chain = []; let cur = byId.get(env.tip_txid)
  while (cur) {
    const tx = cur.tx; if (!tx || !isPage(tx)) return 'reject: tip or page missing'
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
  return chain[0].bumpIndex === undefined ? 'ok (provisional: tip not mined)' : 'ok'
}

// ---- cases ----
let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

const pages = makeChain(4); const headers = headersFor(pages)
const env = makeEnvelope(pages); const ref = archiveRef(env)
check('page output is the real 620-byte script', pages[0].outputs[0].lockingScript.toBinary().length, 620)
check('valid archive, 4 mined pages', verifyArchive(env, ref, headers), 'ok')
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

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(52)} -> ${got}`)
console.log(`\n${pass}/${cases.length} Prüfungen wie erwartet. Umschlag mit 4 echten Seiten: ${jcs(env).length} Byte JCS (BEEF als Base64 ${env.beef.length} Zeichen).`)
process.exit(pass === cases.length ? 0 : 1)
