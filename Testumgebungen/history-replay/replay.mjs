// replay.mjs — reference replay of RFC-0300 §10.1 (JavaScript, @bsv/sdk for signatures). No network access.
// Input:  { genesis: [entry], chain: [entry] }
//         entry = { height, carried_by, page_vout, spends_output_of, page }
//         carried_by = txid of the transaction carrying the page, page_vout = index of its page output,
//         spends_output_of = "txid:vout" of the predecessor's page output that this transaction spends
//         (null for the CREATE_OBJECT page). This models the output binding (§10.2) without a node.
// Output: valid   { valid: true,  state, warnings }
//         invalid { valid: false, failed_at, reason, state, warnings }
//         state = { owner, ended, last_page_hash, page_count } after the last valid page (null before page 0).
// Check order is fixed (RFC-0300 §10.1, "Ergebnis und Fehlercodes"). Every check line carries a
// "CHECK:<name>" marker; mutate.mjs disables them one by one (mutation probe, criterion A2).
import { pageHash, verifyPage } from './page.mjs'

const CLASSES = ['GENESIS', 'CREATE_OBJECT', 'UPDATE_OBJECT', 'TRANSFER_OBJECT', 'GRANT_ACCESS', 'REVOKE_ACCESS', 'DELETE_OBJECT', 'RECOVERY']
const hasKeys = (o, keys) => o !== null && typeof o === 'object' && keys.every(k => k in o)
export const numbersOk = v => typeof v === 'number' ? Number.isSafeInteger(v)
  : (v !== null && typeof v === 'object') ? Object.values(v).every(numbersOk) : true

// §10.3: genesis state after all GENESIS pages confirmed up to block h. The first GENESIS page (book_id null)
// founds the book; a later one counts only with chain_id null, the same book_id and an actor who is a writer.
export function genesisAt (genesis, h) {
  let writers = null; let bookId = null
  for (const e of genesis) {
    const p = e.page
    if (e.height > h || !numbersOk(p) || p.version !== 1 || p.page_class !== 'GENESIS' || p.chain_id !== null) continue
    if (pageHash(p) !== p.page_hash || !verifyPage(p.actor, p.page_hash, p.actor_sig)) continue
    if (bookId === null) { if (p.book_id !== null) continue; bookId = p.page_hash } else if (p.book_id !== bookId || !writers.includes(p.actor)) continue
    writers = p.payload.writers
  }
  return { writers, bookId }
}

export function replay ({ genesis, chain }) {
  let state = null; let prev = null; let prevEntry = null; const warnings = []
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i]; const p = e.page; const h = e.height
    const fail = reason => ({ valid: false, failed_at: i, reason, state, warnings })
    if (p.version !== 1) return fail('VERSION')                                                   // CHECK:VERSION
    if (!CLASSES.includes(p.page_class) || p.page_class === 'GENESIS') return fail('FIELDS')        // CHECK:FIELDS_CLASS
    if (!numbersOk(p)) return fail('FIELDS')                                                       // CHECK:FIELDS_NUMBER
    const binding = i === 0 ? null : `${prevEntry.carried_by}:${prevEntry.page_vout}`
    if (e.spends_output_of !== binding) return fail('OUTPUT_BINDING')                              // CHECK:OUTPUT_BINDING
    if (p.prev_page_hash !== (prev ? prev.page_hash : null)) return fail('PREV_HASH')              // CHECK:PREV_HASH
    if (p.page_number !== (prev ? prev.page_number + 1 : 0)) return fail('PAGE_NUMBER')            // CHECK:PAGE_NUMBER
    if (i === 0 && (p.page_class !== 'CREATE_OBJECT' || p.chain_id !== null)) return fail('CHAIN_ID') // CHECK:CHAIN_ID_FIRST
    if (i > 0 && p.chain_id !== chain[0].page.page_hash) return fail('CHAIN_ID')                   // CHECK:CHAIN_ID
    if (i > 0 && p.book_id !== prev.book_id) return fail('BOOK')                                   // CHECK:BOOK
    if (pageHash(p) !== p.page_hash) return fail('PAGE_HASH')                                      // CHECK:PAGE_HASH
    if (!verifyPage(p.actor, p.page_hash, p.actor_sig)) return fail('SIGNATURE')                    // CHECK:SIGNATURE
    if (p.page_class === 'CREATE_OBJECT') {
      const g = genesisAt(genesis, h - 1)
      if (!g.writers || p.book_id !== g.bookId) return fail('BOOK')                                // CHECK:BOOK_GENESIS
      if (!g.writers.includes(p.actor)) return fail('NOT_WRITER')                                  // CHECK:NOT_WRITER
    } else if (p.page_class === 'RECOVERY') {
      if (p.actor !== prev.recovery_authority) return fail('NOT_AUTHORIZED')                       // CHECK:RECOVERY_ACTOR
      if (prev.recovery_deadline === null || !(h > prev.recovery_deadline)) return fail('RECOVERY_TOO_EARLY') // CHECK:RECOVERY_HEIGHT
    } else if (p.actor !== state.owner) return fail('NOT_AUTHORIZED')                              // CHECK:NOT_OWNER
    const pl = p.payload
    const fieldsOk = {
      CREATE_OBJECT: () => hasKeys(pl, ['object_type']) && ['file', 'directory', 'link'].includes(pl.object_type),
      UPDATE_OBJECT: () => hasKeys(pl, ['version_number']) && p.owner === state.owner,
      TRANSFER_OBJECT: () => hasKeys(pl, ['new_owner']) && p.owner === pl.new_owner,
      RECOVERY: () => hasKeys(pl, ['new_owner']) && p.owner === pl.new_owner,
      DELETE_OBJECT: () => p.owner === state.owner && p.recovery_authority === null && p.recovery_deadline === null,
      GRANT_ACCESS: () => false, REVOKE_ACCESS: () => false     // fields not yet fixed (RFC-0001 §4.7.1)
    }[p.page_class]
    if (!fieldsOk()) return fail('FIELDS')                                                         // CHECK:FIELDS
    if (state?.ended) return fail('ENDED')                                                         // CHECK:ENDED
    if (prev && prev.recovery_deadline !== null && p.recovery_deadline !== null && p.recovery_deadline < prev.recovery_deadline) warnings.push({ at: i, warning: 'R_DECREASE' })
    state = { owner: p.owner, ended: p.page_class === 'DELETE_OBJECT', last_page_hash: p.page_hash, page_count: i + 1 }
    prev = p; prevEntry = e
  }
  return { valid: true, state, warnings }
}
