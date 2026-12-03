// replay.mjs — reference replay of RFC-0300 §10.1 (JavaScript, @bsv/sdk for signatures). No network access.
// Input:  { genesis: [entry], chain: [entry] }
//         entry = { height, carried_by, page_vout, spends_output_of, page }
//         carried_by = txid of the transaction carrying the page, page_vout = index of its page output,
//         spends_output_of = "txid:vout" of the predecessor's page output that this transaction spends
//         (null for the CREATE_OBJECT page). This models the output binding (§10.2) without a node.
// Output: valid   { valid: true,  state, warnings }
//         invalid { valid: false, failed_at, reason, state, warnings }
//         state = { owner, ended, last_page_hash, page_count } after the last valid page (null before page 0).
// Check order is fixed (Testvektoren-RFC-0300.md §4). Every sub-condition stands on its own line with a
// "CHECK:<name>" marker; mutate.mjs disables them one by one (mutation probe, criterion A2).
// Rules decided by Michael (3 December 2026): the first GENESIS page carries book_id null (else FIELDS, reported
// with failed_in "genesis"); later GENESIS only by the book owner; RA and R mandatory on every page except
// DELETE_OBJECT; CREATE_OBJECT owner == actor; permissions are never delegated implicitly.
import { pageHash, verifyPage } from './page.mjs'

const CLASSES = ['GENESIS', 'CREATE_OBJECT', 'UPDATE_OBJECT', 'TRANSFER_OBJECT', 'GRANT_ACCESS', 'REVOKE_ACCESS', 'DELETE_OBJECT', 'RECOVERY']
const OBJECT_TYPES = ['file', 'directory', 'link']
const has = (o, k) => o !== null && typeof o === 'object' && k in o
// §6.1: only integers with |v| < 2^53, strings, null, arrays and objects; no fractions, no true/false
export const valuesOk = v => typeof v === 'boolean' ? false : typeof v === 'number' ? Number.isSafeInteger(v)
  : (v !== null && typeof v === 'object') ? Object.values(v).every(valuesOk) : true

// §10.3: genesis state after all GENESIS entries confirmed up to block h, in the given order.
// The first valid GENESIS page founds the book; its book_id must be present and null, otherwise the book is
// invalid (error FIELDS at that genesis entry). A later one counts only with the same book_id and signed by the
// owner of the last valid GENESIS page. Other invalid entries are ignored.
export function genesisAt (genesis, h) {
  let writers = null; let bookId = null; let bookOwner = null
  for (let gi = 0; gi < genesis.length; gi++) {
    const e = genesis[gi]
    const p = e.page
    if (e.height > h) continue                                                       // CHECK:G_HEIGHT
    if (!valuesOk(p)) continue                                                       // CHECK:G_VALUES
    if (p.version !== 1) continue                                                    // CHECK:G_VERSION
    if (p.page_class !== 'GENESIS') continue                                         // CHECK:G_CLASS
    if (p.chain_id !== null) continue                                                // CHECK:G_CHAIN_ID
    if (pageHash(p) !== p.page_hash) continue                                        // CHECK:G_PAGE_HASH
    if (!verifyPage(p.actor, p.page_hash, p.actor_sig)) continue                     // CHECK:G_SIGNATURE
    if (bookId === null && p.book_id !== null) return { error: { at: gi, reason: 'FIELDS' } } // CHECK:G_FIRST_BOOK
    if (bookId !== null && p.book_id !== bookId) continue                            // CHECK:G_LATER_BOOK
    if (bookId !== null && p.actor !== bookOwner) continue                           // CHECK:G_LATER_OWNER
    if (bookId === null) bookId = p.page_hash
    writers = p.payload.writers; bookOwner = p.owner
  }
  return { writers, bookId }
}

export function replay ({ genesis, chain }) {
  let state = null; let prev = null; let prevEntry = null; const warnings = []
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i]; const p = e.page; const h = e.height; const cls = p.page_class; const pl = p.payload
    const fail = reason => ({ valid: false, failed_at: i, reason, state, warnings })
    if (state?.ended) return fail('ENDED')                     // decision 5: every page after DELETE // CHECK:ENDED
    if (p.version !== 1) return fail('VERSION')                                                    // CHECK:VERSION
    if (!CLASSES.includes(cls)) return fail('FIELDS')                                               // CHECK:CLASS_UNKNOWN
    if (cls === 'GENESIS') return fail('FIELDS')                                                    // CHECK:CLASS_GENESIS
    if (i > 0 && cls === 'CREATE_OBJECT') return fail('FIELDS')                                     // CHECK:CLASS_CREATE_LATE
    if (!valuesOk(p)) return fail('FIELDS')                                                         // CHECK:VALUES
    if (i === 0 && e.spends_output_of !== null) return fail('OUTPUT_BINDING')                       // CHECK:BINDING_FIRST
    if (i > 0 && e.spends_output_of !== `${prevEntry.carried_by}:${prevEntry.page_vout}`) return fail('OUTPUT_BINDING') // CHECK:BINDING
    if (i === 0 && p.prev_page_hash !== null) return fail('PREV_HASH')                              // CHECK:PREV_FIRST
    if (i > 0 && p.prev_page_hash !== prev.page_hash) return fail('PREV_HASH')                      // CHECK:PREV
    if (i === 0 && p.page_number !== 0) return fail('PAGE_NUMBER')                                  // CHECK:NUMBER_FIRST
    if (i > 0 && p.page_number !== prev.page_number + 1) return fail('PAGE_NUMBER')                 // CHECK:NUMBER
    if (i === 0 && cls !== 'CREATE_OBJECT') return fail('CHAIN_ID')                                 // CHECK:CHAIN_FIRST_CLASS
    if (i === 0 && p.chain_id !== null) return fail('CHAIN_ID')                                     // CHECK:CHAIN_FIRST_NULL
    if (i > 0 && p.chain_id !== chain[0].page.page_hash) return fail('CHAIN_ID')                    // CHECK:CHAIN_ID
    if (i > 0 && p.book_id !== prev.book_id) return fail('BOOK')                                    // CHECK:BOOK
    if (pageHash(p) !== p.page_hash) return fail('PAGE_HASH')                                       // CHECK:PAGE_HASH
    if (!verifyPage(p.actor, p.page_hash, p.actor_sig)) return fail('SIGNATURE')                     // CHECK:SIGNATURE
    if (cls === 'CREATE_OBJECT') {
      const g = genesisAt(genesis, h - 1)
      if (g.error) return { valid: false, failed_in: 'genesis', failed_at: g.error.at, reason: g.error.reason, state, warnings }
      if (g.bookId === null) return fail('BOOK')                                                    // CHECK:BOOK_MISSING
      if (p.book_id !== g.bookId) return fail('BOOK')                                               // CHECK:BOOK_GENESIS
      if (!g.writers.includes(p.actor)) return fail('NOT_WRITER')                                   // CHECK:NOT_WRITER
    } else if (cls === 'RECOVERY') {
      if (p.actor !== prev.recovery_authority) return fail('NOT_AUTHORIZED')                        // CHECK:RECOVERY_ACTOR
      if (prev.recovery_deadline === null) return fail('RECOVERY_TOO_EARLY')                        // CHECK:RECOVERY_NO_R
      if (!(h > prev.recovery_deadline)) return fail('RECOVERY_TOO_EARLY')                          // CHECK:RECOVERY_HEIGHT
    } else if (p.actor !== state.owner) return fail('NOT_AUTHORIZED')                               // CHECK:NOT_OWNER
    // class fields (§7) and owner after the page
    if (cls === 'GRANT_ACCESS' || cls === 'REVOKE_ACCESS') return fail('UNSUPPORTED')               // CHECK:UNSUPPORTED
    if (cls !== 'DELETE_OBJECT') {
      if (typeof p.recovery_authority !== 'string') return fail('FIELDS')                           // CHECK:F_RA
      if (!Number.isInteger(p.recovery_deadline)) return fail('FIELDS')                             // CHECK:F_R
      if (p.recovery_deadline < 1) return fail('FIELDS')                                            // CHECK:F_R_MIN
      if (p.recovery_deadline >= 500000000) return fail('FIELDS')                                   // CHECK:F_R_MAX
    }
    if (cls === 'CREATE_OBJECT') {
      if (!has(pl, 'object_type')) return fail('FIELDS')                                            // CHECK:F_CREATE_TYPE
      if (!OBJECT_TYPES.includes(pl.object_type)) return fail('FIELDS')                             // CHECK:F_CREATE_TYPE_VALUE
      if (p.owner !== p.actor) return fail('FIELDS')                                                // CHECK:F_CREATE_OWNER
    } else if (cls === 'UPDATE_OBJECT') {
      if (!has(pl, 'version_number')) return fail('FIELDS')                                         // CHECK:F_UPDATE_VERSION
      if (p.owner !== state.owner) return fail('FIELDS')                                            // CHECK:F_UPDATE_OWNER
    } else if (cls === 'TRANSFER_OBJECT' || cls === 'RECOVERY') {
      if (!has(pl, 'new_owner')) return fail('FIELDS')                                              // CHECK:F_NEW_OWNER
      if (p.owner !== pl.new_owner) return fail('FIELDS')                                           // CHECK:F_NEW_OWNER_SET
    } else if (cls === 'DELETE_OBJECT') {
      if (p.owner !== state.owner) return fail('FIELDS')                                            // CHECK:F_DELETE_OWNER
      if (p.recovery_authority !== null) return fail('FIELDS')                                      // CHECK:F_DELETE_RA
      if (p.recovery_deadline !== null) return fail('FIELDS')                                       // CHECK:F_DELETE_R
    }
    if (prev && prev.recovery_deadline !== null && p.recovery_deadline !== null && p.recovery_deadline < prev.recovery_deadline) warnings.push({ at: i, warning: 'R_DECREASE' })
    state = { owner: p.owner, ended: cls === 'DELETE_OBJECT', last_page_hash: p.page_hash, page_count: i + 1 }
    prev = p; prevEntry = e
  }
  return { valid: true, state, warnings }
}
