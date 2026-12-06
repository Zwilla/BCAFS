// build_abo.mjs - reference data set for IDEA-036 (subscription and stream payment, freely chosen unit).
// NOT normative: the RFC is missing (ADR-0013). Shows how records are built and checked, with real
// hashes and signatures from throwaway test keys. On chain, the payment channel transactions enforce the
// money; these records are the application layer (offer, payment state, receipt, cancellation).
//   hash = SHA-256("BCAFS abo record v1" || JCS(record without hash and sig))      (like RFC-0300 §6.2)
//   sig  = 65-byte compact r || s || recovery_id over hash, lowercase hex (signPage from page.mjs)
// Usage: node abo-referenz/build_abo.mjs [--write]   (--write writes referenz_abo.json)
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { PrivateKey } from '@bsv/sdk'
import { jcs, signPage, verifyPage } from '../history-replay/page.mjs'

const DOMAIN = 'BCAFS abo record v1'
const sha = b => createHash('sha256').update(b).digest('hex')
const recHash = r => { const { hash, sig, ...body } = r; return sha(Buffer.concat([Buffer.from(DOMAIN), Buffer.from(jcs(body))])) }
const K = Object.fromEntries(['KUNDE', 'ANBIETER', 'FREMD'].map(n => [n, new PrivateKey(sha('BCAFS IDEA-036 test key ' + n), 16)]))
const P = Object.fromEntries(Object.entries(K).map(([n, k]) => [n, k.toPublicKey().toString()]))
const SIGNER = { offer: 'provider', open: 'customer', pay: 'customer', receipt: 'provider' }
const seal = (r, key) => { const h = recHash(r); return { ...r, hash: h, sig: signPage(key, h) } }
const PLACEHOLDER_OUTPOINT = 'aa'.repeat(32) + ':0'   // no real funding transaction in this data set

// ---- hash chain for ticks (PayWord): w_n = seed, w_(i-1) = SHA-256(w_i), root = w_0; tick k reveals w_k
const tickChain = (seedLabel, n) => { const w = [sha('BCAFS tick seed v1 ' + seedLabel)]; for (let i = 0; i < n; i++) w.unshift(sha(Buffer.from(w[0], 'hex'))); return w }
const tickOk = (root, k, pre) => { let x = pre; for (let i = 0; i < k; i++) x = sha(Buffer.from(x, 'hex')); return x === root }

// ---- checker: returns 'OK' or the first error code
export function check (flow) {
  const [offer, open, ...rest] = flow
  const sigOk = r => { const who = r.type === 'cancel' ? r.by_key : (SIGNER[r.type] === 'provider' ? offer.provider : open.customer)
    return r.hash === recHash(r) && verifyPage(who, r.hash, r.sig) }
  if (offer.type !== 'offer' || !sigOk(offer)) return 'OFFER'
  if (open.type !== 'open' || !sigOk(open)) return 'OPEN'
  if (open.offer_hash !== offer.hash || open.provider !== offer.provider) return 'OPEN_BINDING'
  if (open.open_height > offer.valid_until_height) return 'OFFER_EXPIRED'
  if (open.capacity_sat > offer.max_units * offer.price_sat) return 'CAPACITY'
  let lastPay = null; let lastRcpt = null; let ticks = 0
  for (const r of rest) {
    if (r.type === 'tick') {
      if (offer.unit !== 'tick' || r.channel !== open.hash) return 'TICK_CHANNEL'
      if (!(r.k > ticks) || r.k > offer.max_units) return 'TICK_ORDER'
      if (!tickOk(open.tick_root, r.k, r.preimage)) return 'TICK_PREIMAGE'
      ticks = r.k; continue
    }
    if (!sigOk(r) || r.channel !== open.hash) return 'SIG_OR_CHANNEL:' + r.type
    if (r.type === 'pay') {
      if (r.seq !== (lastPay ? lastPay.seq + 1 : 1)) return 'PAY_SEQ'
      if (r.prev !== (lastPay ? lastPay.hash : null)) return 'PAY_PREV'
      if (lastPay && r.paid_sat_total < lastPay.paid_sat_total) return 'PAY_DECREASE'
      if (r.paid_sat_total > open.capacity_sat) return 'PAY_CAPACITY'
      const charged = lastRcpt ? lastRcpt.units_charged_total : (offer.unit === 'block' && lastPay ? lastPay.seq : 0)
      if (r.paid_sat_total > (charged + 1) * offer.price_sat) return 'PAY_TOO_MUCH'   // prepay at most one unit ahead
      lastPay = r
    } else if (r.type === 'receipt') {
      if (!lastPay || r.pay !== lastPay.hash) return 'RECEIPT_BINDING'
      const before = lastRcpt ? lastRcpt.units_charged_total : 0
      if (r.units_charged_total !== before + (r.status === 'ok' ? 1 : 0)) return 'RECEIPT_UNITS'
      lastRcpt = r
    } else if (r.type === 'cancel') {
      const party = { customer: open.customer, provider: offer.provider }[r.by]
      if (!party || r.by_key !== party) return 'CANCEL_PARTY'
      if (r.effective_height !== r.declared_height + 1) return 'CANCEL_EFFECTIVE'
    } else return 'TYPE'
  }
  return 'OK'
}

// ---- example 1: unit "request" (agent), 50 sat per request, one failed request costs nothing
const off1 = seal({ type: 'offer', version: 1, provider: P.ANBIETER, unit: 'request', price_sat: 50, max_units: 10, valid_until_height: 900100,
  terms_ref: sha('Beispiel-Bedingungen: Antwort je Anfrage; Fehlantwort kostenlos'), nonce: sha('offer 1').slice(0, 32) }, K.ANBIETER)
const op1 = seal({ type: 'open', version: 1, customer: P.KUNDE, provider: P.ANBIETER, offer_hash: off1.hash, open_height: 900000,
  capacity_sat: 500, refund_height: 900144, funding_outpoint: PLACEHOLDER_OUTPOINT, tick_root: null }, K.KUNDE)
const ex1 = [off1, op1]
const pay = (open, prev, seq, units, paid) => seal({ type: 'pay', version: 1, channel: open.hash, seq, units_total: units, paid_sat_total: paid, prev: prev ? prev.hash : null }, K.KUNDE)
const rcpt = (open, p, req, res, status, charged) => seal({ type: 'receipt', version: 1, channel: open.hash, pay: p.hash,
  request_hash: sha(req), result_hash: res === null ? null : sha(res), status, units_charged_total: charged }, K.ANBIETER)
{ const p1 = pay(op1, null, 1, 1, 50); const r1 = rcpt(op1, p1, 'Anfrage 1', 'Antwort 1', 'ok', 1)
  const p2 = pay(op1, p1, 2, 2, 100); const r2 = rcpt(op1, p2, 'Anfrage 2', null, 'error', 1)
  const p3 = pay(op1, p2, 3, 3, 100); const r3 = rcpt(op1, p3, 'Anfrage 3', 'Antwort 3', 'ok', 2)
  ex1.push(p1, r1, p2, r2, p3, r3) }

// ---- example 2: unit "block" (subscription), 2 sat per block, customer cancels in block 900003
const off2 = seal({ type: 'offer', version: 1, provider: P.ANBIETER, unit: 'block', price_sat: 2, max_units: 144, valid_until_height: 900100,
  terms_ref: sha('Beispiel-Bedingungen: angefangener Block wird berechnet; Kündigung zum nächsten Block'), nonce: sha('offer 2').slice(0, 32) }, K.ANBIETER)
const op2 = seal({ type: 'open', version: 1, customer: P.KUNDE, provider: P.ANBIETER, offer_hash: off2.hash, open_height: 900000,
  capacity_sat: 288, refund_height: 900144, funding_outpoint: PLACEHOLDER_OUTPOINT, tick_root: null }, K.KUNDE)
const ex2 = [off2, op2]
{ let prev = null; for (let i = 1; i <= 4; i++) { prev = pay(op2, prev, i, i, 2 * i); ex2.push(prev) } }
ex2.push(seal({ type: 'cancel', version: 1, channel: op2.hash, by: 'customer', by_key: P.KUNDE, declared_height: 900003, effective_height: 900004 }, K.KUNDE))

// ---- example 3: unit "tick" (agent stream), 1 sat per tick, hash chain of 10, agent stops after 7 ticks
const chain = tickChain('Beispiel 3', 10)
const off3 = seal({ type: 'offer', version: 1, provider: P.ANBIETER, unit: 'tick', price_sat: 1, max_units: 10, valid_until_height: 900100,
  terms_ref: sha('Beispiel-Bedingungen: 1 sat je Tick'), nonce: sha('offer 3').slice(0, 32) }, K.ANBIETER)
const op3 = seal({ type: 'open', version: 1, customer: P.KUNDE, provider: P.ANBIETER, offer_hash: off3.hash, open_height: 900000,
  capacity_sat: 10, refund_height: 900144, funding_outpoint: PLACEHOLDER_OUTPOINT, tick_root: chain[0] }, K.KUNDE)
const ex3 = [off3, op3, ...[1, 2, 3, 4, 5, 6, 7].map(k => ({ type: 'tick', channel: op3.hash, k, preimage: chain[k] }))]

// ---- expected results, including manipulated copies
const mod = (flow, i, f, key) => { const c = structuredClone(flow); f(c[i]); if (key) c[i] = seal((({ hash, sig, ...b }) => b)(c[i]), key); return c }
const cases = [
  ['E1 Anfrage, Fehlantwort kostenlos', ex1, 'OK'],
  ['E2 Block-Abo, Kündigung zum nächsten Block', ex2, 'OK'],
  ['E3 Tick-Strom, 7 Ticks', ex3, 'OK'],
  ['N01 Betrag nachträglich geändert (Hash passt nicht)', mod(ex1, 2, r => { r.paid_sat_total = 10 }), 'SIG_OR_CHANNEL:pay'],
  ['N02 Zahlung von fremdem Schlüssel signiert', mod(ex1, 2, () => {}, K.FREMD), 'SIG_OR_CHANNEL:pay'],
  ['N03 Quittung vom Kunden statt vom Anbieter', mod(ex1, 3, () => {}, K.KUNDE), 'SIG_OR_CHANNEL:receipt'],
  ['N04 Zahlung verlangt mehr als eine Einheit Vorschuss', mod(ex1, 2, r => { r.paid_sat_total = 100 }, K.KUNDE), 'PAY_TOO_MUCH'],
  ['N05 Quittung rechnet Fehlantwort ab', mod(ex1, 5, r => { r.units_charged_total = 2 }, K.ANBIETER), 'RECEIPT_UNITS'],
  ['N06 Quittung zu anderer Zahlung', mod(ex1, 3, r => { r.pay = op1.hash }, K.ANBIETER), 'RECEIPT_BINDING'],
  ['N07 Kanal öffnet nach Ablauf des Angebots', mod(ex1, 1, r => { r.open_height = 900101 }, K.KUNDE), 'OFFER_EXPIRED'],
  ['N08 Kapazität über Angebot', mod(ex1, 1, r => { r.capacity_sat = 501 }, K.KUNDE), 'CAPACITY'],
  ['N09 Kündigung wirkt sofort statt zum nächsten Block', mod(ex2, 6, r => { r.effective_height = 900003 }, K.KUNDE), 'CANCEL_EFFECTIVE'],
  ['N10 Zahlungsnummer übersprungen', mod(ex2, 3, r => { r.seq = 3 }, K.KUNDE), 'PAY_SEQ'],
  ['N11 Tick mit falschem Urbild', mod(ex3, 8, r => { r.preimage = chain[3] }), 'TICK_PREIMAGE'],
  ['N12 Tick zählt rückwärts', mod(ex3, 8, r => { r.k = 6; r.preimage = chain[6] }), 'TICK_ORDER'],
  ['N14 Fremder kündigt', mod(ex2, 6, r => { r.by_key = P.FREMD }, K.FREMD), 'CANCEL_PARTY'],
  ['N15 Anbieter kündigt, signiert aber als Kunde ausgewiesen', mod(ex2, 6, r => { r.by_key = P.ANBIETER }, K.ANBIETER), 'CANCEL_PARTY'],
  ['N13 Tick über das Angebot hinaus', [...ex3, { type: 'tick', channel: op3.hash, k: 11, preimage: sha('x') }], 'TICK_ORDER']
]
let pass = 0
for (const [name, flow, want] of cases) { const got = check(flow); const ok = got === want; if (ok) pass++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got}${ok ? '' : ' (erwartet ' + want + ')'}`) }
const out = { _hinweis: 'Referenzdatensatz zu IDEA-036, nicht normativ (ADR-0013). Testschlüssel: privat = SHA-256("BCAFS IDEA-036 test key " + Name). funding_outpoint ist ein Platzhalter.',
  domain: DOMAIN, keys: P, beispiele: { E1_anfrage: ex1, E2_block: ex2, E3_tick: ex3 }, tick_kette: chain }
const json = JSON.stringify(out, null, 2) + '\n'
if (process.argv.includes('--write')) writeFileSync(new URL('./referenz_abo.json', import.meta.url), json)
console.log(`\n${pass}/${cases.length} Fälle wie erwartet. Datensatz ${Buffer.byteLength(json)} Byte, SHA-256 ${sha(json)}.`)
if (pass !== cases.length) process.exit(1)
