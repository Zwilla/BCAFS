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
// Rules decided by Michael (3 December 2026): the founding GENESIS page carries book_id null (else FIELDS,
// reported with failed_in "genesis"); later GENESIS by the book owner or, after R, its RA; RA and R mandatory on every page except
// DELETE_OBJECT, GENESIS included; CREATE_OBJECT owner == actor; permissions are never delegated implicitly.
import { pageHash, verifyPage } from './page.mjs'

const CLASSES = ['GENESIS', 'CREATE_OBJECT', 'UPDATE_OBJECT', 'TRANSFER_OBJECT', 'GRANT_ACCESS', 'REVOKE_ACCESS', 'DELETE_OBJECT', 'RECOVERY']
const OBJECT_TYPES = ['file', 'directory', 'link']
const has = (o, k) => o !== null && typeof o === 'object' && k in o
// §6.1: only integers with |v| < 2^53, strings, null, arrays and objects; no fractions, no true/false
export const valuesOk = v => typeof v === 'boolean' ? false : typeof v === 'number' ? Number.isSafeInteger(v)
  : (v !== null && typeof v === 'object') ? Object.values(v).every(valuesOk) : true

// Key rule (Grok P1c §3.4, ChatGPT P1d §5; decided by Michael, 3 Dec 2026): 66 hex characters, prefix 02 or 03, x on
// secp256k1. Upper, lower and mixed case are allowed and stay as written (no normalisation; compared as strings).
const FP = 2n ** 256n - 2n ** 32n - 977n
const powMod = (b, e) => { let r = 1n; b %= FP; for (; e > 0n; e >>= 1n) { if (e & 1n) r = r * b % FP; b = b * b % FP } return r }
export const keyOk = k => {
  if (typeof k !== 'string' || !/^0[23][0-9a-fA-F]{64}$/.test(k)) return false
  const x = BigInt('0x' + k.slice(2)); return x < FP && powMod((x * x * x + 7n) % FP, (FP - 1n) / 2n) === 1n
}
const intOk = v => Number.isSafeInteger(v)

// §10.3: genesis state of book bookId after all GENESIS entries confirmed up to block h. Decision E (Michael,
// 3 December 2026): the book is determined by its founding hash. The founding page is the GENESIS entry whose
// page_hash is bookId; its book_id must be present and null, otherwise the book is invalid (FIELDS at that entry).
// Later GENESIS pages of the book count after it in the order (height, page_hash), each only if signed by the owner
// of the last counted one, or by its recovery_authority in a block after its recovery_deadline. Decision B: every GENESIS
// page carries recovery_authority and recovery_deadline (founding page: else FIELDS; later page: else ignored).
// Entries failing a check and GENESIS pages of other books are ignored; list order is not used.
const gOk = (e, h) => {
  const p = e.page
  if (!intOk(e.height)) return false                                               // CHECK:G_ENTRY_HEIGHT
  if (!intOk(e.page_vout)) return false                                            // CHECK:G_ENTRY_VOUT
  if (e.height > h) return false                                                   // CHECK:G_HEIGHT
  if (!valuesOk(p)) return false                                                   // CHECK:G_VALUES
  if (p.version !== 1) return false                                                // CHECK:G_VERSION
  if (p.page_class !== 'GENESIS') return false                                     // CHECK:G_CLASS
  if (p.chain_id !== null) return false                                            // CHECK:G_CHAIN_ID
  if (pageHash(p) !== p.page_hash) return false                                    // CHECK:G_PAGE_HASH
  if (!verifyPage(p.actor, p.page_hash, p.actor_sig)) return false                 // CHECK:G_SIGNATURE
  if (!Array.isArray(p.payload?.writers)) return false                             // CHECK:G_WRITERS_LIST
  if (!p.payload.writers.every(keyOk)) return false                                // CHECK:G_WRITERS_KEYS
  if (!keyOk(p.owner)) return false                                                // CHECK:G_OWNER
  if (!keyOk(p.payload.default_recovery_authority)) return false                   // CHECK:G_DRA
  return true
}
const byHeightHash = (a, b) => a.e.height - b.e.height || (a.e.page.page_hash > b.e.page.page_hash) - (a.e.page.page_hash < b.e.page.page_hash)
export function genesisAt (genesis, h, bookId) {
  const ok = genesis.map((e, gi) => ({ e, gi })).filter(x => gOk(x.e, h)).sort(byHeightHash)
  const f = ok.find(x => x.e.page.page_hash === bookId)
  if (!f) return { writers: null }
  const fp = f.e.page; const bad = { error: { at: f.gi, reason: 'FIELDS' } }
  if (fp.book_id !== null) return bad                                               // CHECK:G_FIRST_BOOK
  if (!keyOk(fp.recovery_authority)) return bad                                     // CHECK:G_FIRST_RA
  if (!Number.isInteger(fp.recovery_deadline)) return bad                           // CHECK:G_FIRST_R
  if (fp.recovery_deadline < 1) return bad                                          // CHECK:G_FIRST_R_MIN
  if (fp.recovery_deadline >= 500000000) return bad                                 // CHECK:G_FIRST_R_MAX
  let last = fp
  for (const { e } of ok) {
    if (e === f.e) continue
    if (e.height < f.e.height) continue                                             // CHECK:G_LATER_HEIGHT
    if (e.page.book_id !== bookId) continue                                         // CHECK:G_LATER_BOOK
    if (!keyOk(e.page.recovery_authority)) continue                                 // CHECK:G_LATER_RA
    if (!Number.isInteger(e.page.recovery_deadline)) continue                       // CHECK:G_LATER_R
    if (e.page.recovery_deadline < 1) continue                                      // CHECK:G_LATER_R_MIN
    if (e.page.recovery_deadline >= 500000000) continue                             // CHECK:G_LATER_R_MAX
    if (e.page.actor !== last.owner) {   // decision B: otherwise only RA of the last counted page, after its R
      if (e.page.actor !== last.recovery_authority) continue                        // CHECK:G_LATER_OWNER
      if (!(e.height > last.recovery_deadline)) continue                            // CHECK:G_RECOVERY_HEIGHT
    }
    last = e.page
  }
  return { writers: last.payload.writers }
}

export function replay ({ genesis, chain }) {
  let state = null; let prev = null; let prevEntry = null; const warnings = []
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i]; const p = e.page; const h = e.height; const cls = p.page_class; const pl = p.payload
    const fail = reason => ({ valid: false, failed_at: i, reason, state, warnings })
    if (state?.ended) return fail('ENDED')                     // decision 5: every page after DELETE // CHECK:ENDED
    if (!intOk(e.height)) return fail('FIELDS')                                                     // CHECK:ENTRY_HEIGHT
    if (!intOk(e.page_vout)) return fail('FIELDS')                                                  // CHECK:ENTRY_VOUT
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
    if (!keyOk(p.actor)) return fail('FIELDS')                     // after SIGNATURE, before authorization // CHECK:K_ACTOR
    if (cls === 'CREATE_OBJECT') {
      const g = genesisAt(genesis, h - 1, p.book_id)
      if (g.error) return { valid: false, failed_in: 'genesis', failed_at: g.error.at, reason: g.error.reason, state, warnings }
      if (g.writers === null) return fail('BOOK')                                                   // CHECK:BOOK_MISSING
      if (!g.writers.includes(p.actor)) return fail('NOT_WRITER')                                   // CHECK:NOT_WRITER
    } else if (cls === 'RECOVERY') {
      if (p.actor !== prev.recovery_authority) return fail('NOT_AUTHORIZED')                        // CHECK:RECOVERY_ACTOR
      if (prev.recovery_deadline === null) return fail('RECOVERY_TOO_EARLY')                        // CHECK:RECOVERY_NO_R
      if (!(h > prev.recovery_deadline)) return fail('RECOVERY_TOO_EARLY')                          // CHECK:RECOVERY_HEIGHT
    } else if (p.actor !== state.owner) return fail('NOT_AUTHORIZED')                               // CHECK:NOT_OWNER
    // class fields (§7) and owner after the page
    if (cls === 'GRANT_ACCESS' || cls === 'REVOKE_ACCESS') return fail('UNSUPPORTED')               // CHECK:UNSUPPORTED
    if (!keyOk(p.owner)) return fail('FIELDS')                                                      // CHECK:K_OWNER
    if (cls !== 'DELETE_OBJECT') {
      if (!keyOk(p.recovery_authority)) return fail('FIELDS')                                       // CHECK:K_RA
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
