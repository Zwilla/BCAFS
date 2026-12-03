// replay.mjs — reference replay of RFC-0300 §10.1 (JavaScript, @bsv/sdk for signatures).
// Input: { genesis: [entry], chain: [entry] }, entry = { height, txid, spends_txid, page }.
// "spends_txid" models the spend binding (§10.2): the txid whose page output this entry spends.
// Output: { valid_pages, error, state, warnings }. Check order is fixed (RFC-0300 §15) so that
// every implementation names the same first error.
import { pageHash, verifyPage } from './page.mjs'

const CLASSES = ['GENESIS', 'CREATE_OBJECT', 'UPDATE_OBJECT', 'TRANSFER_OBJECT', 'GRANT_ACCESS', 'REVOKE_ACCESS', 'DELETE_OBJECT', 'RECOVERY']
const hasKeys = (o, keys) => o && typeof o === 'object' && keys.every(k => k in o)

function genesisAt (genesis, h) {           // §10.3: writers after all genesis pages up to block h
  // The first GENESIS page founds the book (book_id = its page_hash); a later one only counts if its actor
  // is a writer at that point and it names the same book_id.
  let writers = null; let bookId = null
  for (const e of genesis) {
    if (e.height > h) continue
    const p = e.page
    if (p.version !== 1 || p.page_class !== "GENESIS" || pageHash(p) !== p.page_hash || !verifyPage(p.actor, p.page_hash, p.actor_sig)) continue
    if (bookId === null) { if (p.book_id !== null) continue; bookId = p.page_hash }
    else if (p.book_id !== bookId || !writers.includes(p.actor)) continue
    writers = p.payload.writers
  }
  return { writers, bookId }
}

export function replay ({ genesis, chain }) {
  let state = null; let prev = null; let prevTxid = null; const warnings = []
  for (let i = 0; i < chain.length; i++) {
    const { height, txid, spends_txid: spends, page: p } = chain[i]
    const fail = error => ({ valid_pages: i, error, state, warnings })
    if (p.version !== 1) return fail('E_VERSION')
    if (!CLASSES.includes(p.page_class) || p.page_class === 'GENESIS') return fail('E_FIELDS')
    if (i === 0 ? spends !== null : spends !== prevTxid) return fail('E_SPEND')
    if (p.prev_page_hash !== (prev ? prev.page_hash : null)) return fail('E_PREV_HASH')
    if (p.page_number !== (prev ? prev.page_number + 1 : 0)) return fail('E_PAGE_NUMBER')
    if (i === 0 ? p.page_class !== 'CREATE_OBJECT' || p.chain_id !== null : p.chain_id !== state.chain_id) return fail('E_CHAIN_ID')
    if (i > 0 && p.book_id !== state.book_id) return fail('E_BOOK')
    if (pageHash(p) !== p.page_hash) return fail('E_PAGE_HASH')
    if (!verifyPage(p.actor, p.page_hash, p.actor_sig)) return fail('E_SIG')
    // permission (§10.1)
    if (p.page_class === 'CREATE_OBJECT') {
      const g = genesisAt(genesis, height - 1)
      if (!g.writers || p.book_id !== g.bookId) return fail('E_BOOK')
      if (!g.writers.includes(p.actor)) return fail('E_NOT_WRITER')
    } else if (p.page_class === 'RECOVERY') {
      if (p.actor !== prev.recovery_authority) return fail('E_RECOVERY_ACTOR')
      if (prev.recovery_deadline === null || height < prev.recovery_deadline) return fail('E_RECOVERY_EARLY')
    } else if (p.actor !== state.owner) return fail('E_NOT_OWNER')
    // class fields (§7) and owner after the page
    const pl = p.payload
    const ownerOk = {
      CREATE_OBJECT: () => hasKeys(pl, ['object_type']) && ['file', 'directory', 'link'].includes(pl.object_type),
      UPDATE_OBJECT: () => hasKeys(pl, ['version_number']) && p.owner === state.owner,
      TRANSFER_OBJECT: () => hasKeys(pl, ['new_owner']) && p.owner === pl.new_owner,
      RECOVERY: () => hasKeys(pl, ['new_owner']) && p.owner === pl.new_owner,
      DELETE_OBJECT: () => p.owner === state.owner && p.recovery_authority === null && p.recovery_deadline === null,
      GRANT_ACCESS: () => false, REVOKE_ACCESS: () => false     // not covered by this vector set
    }[p.page_class]
    if (!ownerOk()) return fail('E_FIELDS')
    if (state?.deleted) return fail('E_AFTER_DELETE')
    if (prev && prev.recovery_deadline !== null && p.recovery_deadline !== null && p.recovery_deadline < prev.recovery_deadline) warnings.push({ page: i, warning: 'W_R_DECREASE' })
    // apply
    state = {
      chain_id: i === 0 ? p.page_hash : state.chain_id, book_id: p.book_id, owner: p.owner,
      version_number: p.page_class === 'UPDATE_OBJECT' ? pl.version_number : (state?.version_number ?? 0),
      deleted: p.page_class === 'DELETE_OBJECT', page_count: i + 1, last_page_hash: p.page_hash
    }
    prev = p; prevTxid = txid
  }
  return { valid_pages: chain.length, error: null, state, warnings }
}
