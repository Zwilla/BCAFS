// beef_chain.mjs — checks how @bsv/sdk packs a chain of History-Book pages (RFC-0300 §17, point 6a)
// when EVERY page is mined and has its own BUMP.
// Question: does an Atomic BEEF (BRC-95) with the last page as subject keep the older pages?
// BRC-62 line 16: "We step back through the Transaction DAG until every input has a corresponding
// parent transaction with a Merkle path." -> ancestry ends at the first parent with a BUMP.
// Pages are stand-ins (1 input, 1 output, OP_TRUE); each sits alone in its own block, so its
// BUMP is a single leaf with root = txid. No headers are checked here, only the packing.
// Run: cd Testumgebungen && node archive-beef/beef_chain.mjs
import { Beef, MerklePath, Transaction, LockingScript, UnlockingScript, OP } from '@bsv/sdk'

const N = 4
const pages = []
let prev = null
for (let i = 0; i < N; i++) {
  const tx = new Transaction()
  if (prev) tx.addInput({ sourceTransaction: prev, sourceOutputIndex: 0, unlockingScript: new UnlockingScript([]), sequence: 0xffffffff })
  else tx.addInput({ sourceTXID: '00'.repeat(31) + '01', sourceOutputIndex: 0, unlockingScript: new UnlockingScript([]), sequence: 0xffffffff })
  tx.addOutput({ satoshis: 1000 - i, lockingScript: new LockingScript([{ op: OP.OP_TRUE }]) })
  tx.merklePath = new MerklePath(900000 + i, [[{ offset: 0, hash: tx.id('hex'), txid: true }]])
  pages.push(tx); prev = tx
}
const tip = pages[N - 1]
const tipId = tip.id('hex')

let pass = 0; const cases = []
const check = (name, got, want) => { const ok = got === want; if (ok) pass++; cases.push([ok, name, got, want]) }

// (1) plain BEEF (BRC-62) with all pages merged explicitly
const beef = new Beef()
for (const p of pages) beef.mergeTransaction(p)
check('plain BEEF: all pages kept', Beef.fromBinary(beef.toBinary()).txs.length, N)
check('plain BEEF: all pages carry a BUMP', Beef.fromBinary(beef.toBinary()).txs.every(t => t.bumpIndex !== undefined), true)
// (2) same BEEF judged as Atomic with the tip as subject
check('isAtomic(tip) with all pages present', beef.isAtomic(tipId), false)
// (3) Atomic serialisation of the tip
const atomic = Beef.fromBinary(beef.toBinaryAtomic(tipId))
check('Atomic BEEF of tip: pages kept (tip has own BUMP)', atomic.txs.length, 1)
check('Atomic BEEF of tip: oldest page dropped', atomic.findTxid(pages[0].id('hex')) === undefined, true)
// (4) standard SDK path from the tip alone
check('tip.toAtomicBEEF(): pages kept', Beef.fromBinary(tip.toAtomicBEEF()).txs.length, 1)

for (const [ok, name, got, want] of cases) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(44)} = ${String(got).padEnd(5)} (erwartet ${want})`)
console.log(`\n${pass}/${cases.length} Prüfungen wie erwartet. Kette mit ${N} Seiten, jede mit eigenem BUMP; plain BEEF ${beef.toBinary().length} Byte.`)
process.exit(pass === cases.length ? 0 : 1)
