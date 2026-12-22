#!/usr/bin/env node
// loadgenerator.mjs — Lastgenerator für einen Regtest-Knoten (SV Node oder Teranode)
//
// Baut und signiert jede Transaktion lokal mit @bsv/sdk (keine Wallet im Knoten nötig) und
// sendet nur die fertige Transaktion per JSON-RPC `sendrawtransaction`.
//
// Ablauf:
//   1. Schlüssel laden oder erzeugen (--key-file).
//   2. Finanzieren: Blöcke an die eigene Adresse minen (Coinbase reift nach 100 Blöcken)
//      oder eine vorhandene Transaktion übergeben (--fund-hex DATEI).
//   3. Fan-out: eine Transaktion verteilt das Geld auf N „Spuren“ (--lanes).
//   4. Phasen: Last (30 s) und Pause (15 s) im Wechsel. Jede Spur gibt ihr Wechselgeld
//      an die nächste Transaktion weiter; je Spur ist höchstens eine Transaktion unterwegs.
//      Typen: OP_FALSE OP_RETURN mit Zufallsdaten (2 von 5) und P2PKH-Zahlung (3 von 5).
//   5. Optional während der Last Blöcke minen (--mine-interval), am Ende Bericht als JSON.
//
// Aufruf (Voraussetzung: cd Testumgebungen && npm install, dort liegt @bsv/sdk):
//   node tools/loadgenerator.mjs --rpc-url URL --rpc-user USER [--rpc-pass PASS]
//        [--phase N] [--max-tx TX/s] [--lanes N] [--fee-rate SAT/kB] [--mine-interval SEK]
//        [--fund-blocks N | --fund-hex DATEI] [--key-file DATEI] [--state-file DATEI] [--fresh]
//        [--allow-chain] [--dry-run]
//   Passwort besser per Umgebungsvariable LOADGEN_RPC_PASS (landet nicht in der Shell-Historie).
//
// Standards: rpc-url http://127.0.0.1:9292 (Teranode; SV Node regtest meist 18332 [prüfen]),
//   phase 3, max-tx 20, lanes 50, fee-rate 1 sat/kB (ADR-0001, Betreiberparameter),
//   mine-interval 30 (0 = aus), fund-blocks 101, key-file ./loadgen-key.wif,
//   state-file ./loadgen-lanes.json (Spuren zwischen den Läufen; --fresh ignoriert sie)
// --dry-run: kein Netz. Baut Finanzierung, Fan-out und je Spur eine Kette lokal und prüft
//   jede Transaktion im Script-Interpreter (Spend).

import http from 'node:http'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes, randomInt } from 'node:crypto'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

// @bsv/sdk aus Testumgebungen/node_modules laden (tools/ hat kein eigenes package.json)
const req = createRequire(new URL('../Testumgebungen/package.json', import.meta.url))
let sdk
try { sdk = await import(pathToFileURL(req.resolve('@bsv/sdk')).href) } catch {
  console.error('Fehlt: @bsv/sdk. Bitte: cd Testumgebungen && npm install'); process.exit(2)
}
const { PrivateKey, Transaction, P2PKH, LockingScript, SatoshisPerKilobyte, Spend, OP, Utils } = sdk.default ?? sdk

// ─── CLI ────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2)
const opts = {
  rpcUrl: 'http://127.0.0.1:9292', rpcUser: '', rpcPass: process.env.LOADGEN_RPC_PASS || '',
  phases: 3, maxTx: 20, lanes: 50, feeRate: 1, mineInterval: 30, fundBlocks: 101,
  fundHex: '', keyFile: 'loadgen-key.wif', stateFile: 'loadgen-lanes.json', fresh: args.includes('--fresh'),
  allowChain: args.includes('--allow-chain'), dryRun: args.includes('--dry-run')
}
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : d }
for (let i = 0; i < args.length; i++) {
  const a = args[i]; const v = args[i + 1]
  if (v === undefined) continue
  if (a === '--rpc-url') { opts.rpcUrl = v; i++ }
  else if (a === '--rpc-user') { opts.rpcUser = v; i++ }
  else if (a === '--rpc-pass') { opts.rpcPass = v; i++ }
  else if (a === '--phase') { opts.phases = num(v, 3); i++ }
  else if (a === '--max-tx') { opts.maxTx = num(v, 20); i++ }
  else if (a === '--lanes') { opts.lanes = Math.max(1, num(v, 50)); i++ }
  else if (a === '--fee-rate') { opts.feeRate = num(v, 1); i++ }
  else if (a === '--mine-interval') { opts.mineInterval = num(v, 30); i++ }
  else if (a === '--fund-blocks') { opts.fundBlocks = Math.max(101, num(v, 101)); i++ }
  else if (a === '--fund-hex') { opts.fundHex = v; i++ }
  else if (a === '--key-file') { opts.keyFile = v; i++ }
  else if (a === '--state-file') { opts.stateFile = v; i++ }
}

// ─── RPC (Keep-Alive, damit nicht jede Transaktion eine neue Verbindung öffnet) ─
const agent = new http.Agent({ keepAlive: true, maxSockets: 64 })
function rpc (method, params = []) {
  const body = JSON.stringify({ jsonrpc: '1.0', id: 'loadgen', method, params })
  const url = new URL(opts.rpcUrl)
  const auth = Buffer.from(opts.rpcUser + ':' + opts.rpcPass).toString('base64')
  return new Promise((resolve, reject) => {
    const r = http.request({ agent, hostname: url.hostname, port: url.port || 80, path: url.pathname || '/', method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body), Authorization: 'Basic ' + auth } }, res => {
      let data = ''
      res.on('data', c => { data += c })
      res.on('end', () => {
        if (res.statusCode === 401) return reject(new Error('RPC 401: Benutzer oder Passwort falsch'))
        try {
          const j = JSON.parse(data)
          if (j.error) reject(new Error(j.error.message || JSON.stringify(j.error))); else resolve(j.result)
        } catch { reject(new Error(`RPC ${res.statusCode}: ${data.slice(0, 200)}`)) }
      })
    })
    r.on('error', reject); r.write(body); r.end()
  })
}

// ─── Schlüssel und Scripts ──────────────────────────────────────────────────
function loadKey () {
  if (opts.dryRun) return PrivateKey.fromRandom()
  if (existsSync(opts.keyFile)) return PrivateKey.fromWif(readFileSync(opts.keyFile, 'utf8').trim())
  const k = PrivateKey.fromRandom()
  writeFileSync(opts.keyFile, k.toWif([0xef]) + '\n', { mode: 0o600 })
  console.log(`Neuer Schlüssel in ${opts.keyFile} (nur für Regtest verwenden)`)
  return k
}
const key = loadKey()
const myAddr = key.toPublicKey().toAddress('testnet')   // Regtest nutzt das Testnet-Präfix 0x6f
const myLock = new P2PKH().lock(myAddr)
const feeModel = new SatoshisPerKilobyte(opts.feeRate)

function pushData (d) {
  if (d.length <= 75) return { op: d.length, data: [...d] }
  if (d.length <= 255) return { op: OP.OP_PUSHDATA1, data: [...d] }
  return { op: OP.OP_PUSHDATA2, data: [...d] }
}
const opReturn = d => new LockingScript([{ op: OP.OP_FALSE }, { op: OP.OP_RETURN }, pushData(d)])

// Eine Spur hält genau einen unverbrauchten Output: { txid, vout, satoshis }
// Baut eine Transaktion, die ihn ausgibt; Wechselgeld als letzter Output.
async function buildLaneTx (utxo, type) {
  const tx = new Transaction()
  tx.addInput({ sourceTXID: utxo.txid, sourceOutputIndex: utxo.vout, sequence: 0xffffffff,
    unlockingScriptTemplate: new P2PKH().unlock(key, 'all', false, utxo.satoshis, myLock) })
  if (type === 'opreturn') tx.addOutput({ lockingScript: opReturn(randomBytes(randomInt(32, 589))), satoshis: 0 })
  else tx.addOutput({ lockingScript: new P2PKH().lock(PrivateKey.fromRandom().toPublicKey().toAddress('testnet')), satoshis: 1000 })
  tx.addOutput({ lockingScript: myLock, change: true })
  await applyFee(tx, [utxo.satoshis])
  await tx.sign()
  return tx
}

// Gebühr setzen, ohne Quelltransaktionen im Speicher zu halten: @bsv/sdk liest den Eingangsbetrag
// sonst aus `sourceTransaction`; dann wüchse mit jeder Spur eine Kette von Transaktionen im Speicher.
async function applyFee (tx, inputSats) {
  const total = inputSats.reduce((a, b) => a + b, 0)
  const fee = await feeModel.computeFee(tx)
  const fixed = tx.outputs.filter(o => !o.change).reduce((a, o) => a + o.satoshis, 0)
  const change = tx.outputs.filter(o => o.change)
  const rest = total - fixed - fee
  if (rest < change.length) throw new Error(`zu wenig Geld: Eingang ${total}, Ausgänge ${fixed}, Gebühr ${fee}`)
  const each = Math.floor(rest / change.length)
  change.forEach((o, i) => { o.satoshis = each + (i === 0 ? rest - each * change.length : 0) })
}

// Fan-out: verteilt Eingänge [{txid, vout, satoshis}] auf opts.lanes gleiche Outputs
async function buildFanout (inputs) {
  const tx = new Transaction()
  for (const u of inputs) {
    tx.addInput({ sourceTXID: u.txid, sourceOutputIndex: u.vout, sequence: 0xffffffff,
      unlockingScriptTemplate: new P2PKH().unlock(key, 'all', false, u.satoshis, myLock) })
  }
  for (let i = 0; i < opts.lanes; i++) tx.addOutput({ lockingScript: myLock, change: true })
  await applyFee(tx, inputs.map(u => u.satoshis))
  await tx.sign()
  return tx
}
const lanesOf = tx => tx.outputs.map((o, vout) => ({ txid: tx.id('hex'), vout, satoshis: o.satoshis, busy: false, depth: 0 }))

// Prüft Eingang i von tx im Script-Interpreter
function verifyInput (tx, i, sourceSatoshis) {
  const inp = tx.inputs[i]
  return new Spend({ sourceTXID: inp.sourceTXID, sourceOutputIndex: inp.sourceOutputIndex, sourceSatoshis, lockingScript: myLock,
    transactionVersion: tx.version, otherInputs: tx.inputs.filter((_, j) => j !== i), outputs: tx.outputs,
    unlockingScript: inp.unlockingScript, inputSequence: inp.sequence, inputIndex: i, lockTime: tx.lockTime }).validate()
}

// ─── Trockenlauf: alles lokal bauen und im Interpreter prüfen ────────────────
async function dryRun () {
  console.log('[DRY-RUN] Kein Netz. Baue und prüfe lokal.')
  const fund = { txid: randomBytes(32).toString('hex'), vout: 0, satoshis: 50 * 1e8 }
  const fan = await buildFanout([fund])
  let ok = verifyInput(fan, 0, fund.satoshis) ? 1 : 0; let n = 1
  const lanes = lanesOf(fan)
  const perLane = 5; let bytes = 0
  for (const lane of lanes) {
    for (let k = 0; k < perLane; k++) {
      const type = (n % 5) < 2 ? 'opreturn' : 'p2pkh'
      const tx = await buildLaneTx(lane, type)
      n++; if (verifyInput(tx, 0, lane.satoshis)) ok++
      bytes += tx.toBinary().length
      const last = tx.outputs.length - 1
      Object.assign(lane, { txid: tx.id('hex'), vout: last, satoshis: tx.outputs[last].satoshis })
    }
  }
  console.log(`${ok}/${n} Transaktionen im Interpreter gültig (1 Fan-out mit ${opts.lanes} Spuren, je Spur ${perLane} in Kette).`)
  console.log(`Fan-out ${fan.toBinary().length} Byte, Ketten-Tx im Mittel ${Math.round(bytes / (n - 1))} Byte, Gebührensatz ${opts.feeRate} sat/kB.`)
  process.exit(ok === n ? 0 : 1)
}

// ─── Finanzierung ───────────────────────────────────────────────────────────
// Coinbase aus dem Rohblock (getblock … 0) lesen, ohne getrawtransaction (braucht oft txindex).
// SV Node: Kopf (80) | Anzahl TX | TX …
// Teranode (erkennbar am Feld `num_tx` in `getblock … 1`; dessen `tx` ist leer): Kopf (80) | Anzahl TX | Größe | Anzahl Subtrees | Subtree-Hashes (je 32) | Coinbase …
async function txFromBlock (hash) {
  const verbose = await rpc('getblock', [hash, 1])
  const r = new Utils.Reader(Utils.toArray(await rpc('getblock', [hash, 0]), 'hex'))
  r.read(80); r.readVarIntNum()
  if ('num_tx' in verbose) { r.readVarIntNum(); r.read(32 * r.readVarIntNum()) }
  return Transaction.fromReader(r)
}
const ownOutputs = tx => tx.outputs.map((o, vout) => ({ o, vout }))
  .filter(({ o }) => o.lockingScript.toHex() === myLock.toHex())
  .map(({ o, vout }) => ({ txid: tx.id('hex'), vout, satoshis: o.satoshis }))

async function fund () {
  if (opts.fundHex) {
    const tx = Transaction.fromHex(readFileSync(opts.fundHex, 'utf8').trim())
    const outs = ownOutputs(tx)
    if (!outs.length) throw new Error(`--fund-hex: kein Output an ${myAddr}`)
    return outs
  }
  console.log(`Mine ${opts.fundBlocks} Blöcke an ${myAddr} ...`)
  const hashes = await rpc('generatetoaddress', [opts.fundBlocks, myAddr])
  const mature = hashes.slice(0, opts.fundBlocks - 100)    // Coinbase reift nach 100 Blöcken
  const outs = []
  for (const h of mature) outs.push(...ownOutputs(await txFromBlock(h)))
  if (!outs.length) throw new Error('keine reife Coinbase an die eigene Adresse gefunden')
  return outs
}

// ─── Lastlauf ───────────────────────────────────────────────────────────────
const stats = { sent: 0, failed: 0, byType: { opreturn: 0, p2pkh: 0 }, errors: {}, bytes: 0,
  blocks: [], mempool: [], startedAt: new Date().toISOString() }
let running = true
const sleep = ms => new Promise(r => setTimeout(r, ms))

async function sendOne (lane, type) {
  lane.busy = true
  try {
    const tx = await buildLaneTx(lane, type)
    await rpc('sendrawtransaction', [tx.toHex()])
    const last = tx.outputs.length - 1
    Object.assign(lane, { txid: tx.id('hex'), vout: last, satoshis: tx.outputs[last].satoshis, depth: lane.depth + 1 })
    stats.sent++; stats.byType[type]++; stats.bytes += tx.toBinary().length
  } catch (e) {
    stats.failed++
    const m = e.message.slice(0, 120)
    if (!stats.errors[m]) {
      console.error(`\n  Fehler (erstes Auftreten): ${m}`)
      if (/fee/i.test(m)) console.error('  Hinweis: Gebührensatz mit --fee-rate erhöhen.')
      if (/chain|ancestor|descendant/i.test(m)) console.error('  Hinweis: Kette zu lang. Mehr --lanes oder kürzeres --mine-interval.')
    }
    stats.errors[m] = (stats.errors[m] || 0) + 1
    if (DEAD.test(m)) lane.dead = true                     // Output weg oder leer: Spur aufgeben
    else lane.paused = true                                // sonst bis zum nächsten Block ruhen
  } finally { lane.busy = false }
}

async function mineOne () {
  const t0 = Date.now()
  const [h] = await rpc('generatetoaddress', [1, myAddr])
  const b = await rpc('getblock', [h, 1])
  const n = 'num_tx' in b ? b.num_tx : b.tx.length
  stats.blocks.push({ hash: h, tx: n, ms: Date.now() - t0 })
  return n
}

async function runPhase (p, lanes) {
  const load = p % 2 === 1; const dur = load ? 30 : 15
  console.log(`\n--- Phase ${p}/${opts.phases} ${load ? `(LAST, Ziel ${opts.maxTx} TX/s)` : '(PAUSE)'} ${dur} s ---`)
  const end = Date.now() + dur * 1000
  let lastMine = Date.now(); let lastMp = 0; let rr = 0; let sentInPhase = 0
  while (Date.now() < end && running) {
    const now = Date.now()
    if (opts.mineInterval > 0 && now - lastMine >= opts.mineInterval * 1000) {
      lastMine = now
      mineOne().then(n => {
        lanes.forEach(l => { l.paused = false; l.depth = 0 })
        console.log(`\n  Block: ${n} TX`)
      }).catch(e => console.error('\n  Minen fehlgeschlagen:', e.message))
    }
    if (now - lastMp > 5000) {
      lastMp = now
      saveState(lanes)
      if (lanes.every(l => l.dead)) { console.error('\n  Alle Spuren verbraucht. Der nächste Lauf finanziert neu.'); break }
      rpc('getmempoolinfo').then(mp => { stats.mempool.push({ t: now, size: mp.size }); process.stdout.write(`\r  Mempool ${mp.size} TX, gesendet ${sentInPhase}   `) }).catch(() => {})
    }
    if (load) {
      const due = Math.floor((now - (end - dur * 1000)) / 1000 * opts.maxTx)
      for (let k = 0; k < lanes.length && sentInPhase < due; k++) {
        const lane = lanes[rr++ % lanes.length]
        if (lane.busy || lane.paused || lane.dead) continue
        sendOne(lane, (stats.sent % 5) < 2 ? 'opreturn' : 'p2pkh'); sentInPhase++
      }
    }
    await sleep(10)
  }
  while (lanes.some(l => l.busy)) await sleep(10)
  console.log(`\n  Phase ${p} fertig: ${sentInPhase} TX angestoßen`)
}

// ─── Spuren zwischen den Läufen ─────────────────────────────────────────────
// Gespeichert werden nur Outpoint und Betrag je Spur, gebunden an Adresse und Genesis-Hash
// (nach einem Regtest-Neustart passt die Datei nicht mehr und wird verworfen).
// Teranode hat kein `gettxout`: Ob ein Output noch existiert, zeigt erst der Versand.
// Lehnt der Knoten ab, weil der Eingang fehlt oder verbraucht ist, wird die Spur aufgegeben.
// Gemessen an Teranode (20.12.2026): fehlender Output -> "Missing inputs"; falscher Betrag -> "bad-txns-in-belowout".
const DEAD = /missing|spent|not found|unknown|orphan|conflict|parent|utxo|belowout|script-verify|zu wenig Geld/i
const MIN_LANE = 2000                                       // darunter lohnt keine Transaktion mehr
let genesis = ''; let activeLanes = null
function loadState () {
  if (opts.fresh || !existsSync(opts.stateFile)) return null
  let st
  try { st = JSON.parse(readFileSync(opts.stateFile, 'utf8')) } catch { console.log(`${opts.stateFile} unlesbar, finanziere neu`); return null }
  if (st.address !== myAddr) { console.log(`${opts.stateFile} gehört zu ${st.address}, nicht zu ${myAddr}: finanziere neu`); return null }
  if (st.genesis !== genesis) { console.log(`${opts.stateFile} stammt von einer anderen Kette (Genesis): finanziere neu`); return null }
  const lanes = (st.lanes || []).filter(l => l.satoshis >= MIN_LANE)
    .map(l => ({ txid: l.txid, vout: l.vout, satoshis: l.satoshis, busy: false, depth: 0 }))
  return lanes.length ? lanes : null
}
function saveState (lanes) {
  const live = lanes.filter(l => !l.dead && l.satoshis >= MIN_LANE).map(({ txid, vout, satoshis }) => ({ txid, vout, satoshis }))
  writeFileSync(opts.stateFile, JSON.stringify({ address: myAddr, genesis, savedAt: new Date().toISOString(), lanes: live }, null, 1) + '\n')
}

async function main () {
  if (opts.dryRun) return dryRun()
  console.log(`=== BCAFS Lastgenerator === RPC ${opts.rpcUrl}`)
  const info = await rpc('getblockchaininfo')
  console.log(`Knoten: ${info.blocks} Blöcke, chain=${info.chain}`)
  if (/^main/.test(info.chain)) throw new Error('Mainnet: abgebrochen. Der Generator ist nur für Testnetze.')
  if (info.chain !== 'regtest' && !opts.allowChain) throw new Error(`chain=${info.chain}: nur mit --allow-chain`)
  genesis = await rpc('getblockhash', [0])
  let lanes = loadState()
  if (lanes) {
    const sum = lanes.reduce((a, l) => a + l.satoshis, 0)
    console.log(`Spuren aus ${opts.stateFile}: ${lanes.length} mit zusammen ${sum} sat (kein neues Minen)`)
  } else {
    const fan = await buildFanout(await fund())
    await rpc('sendrawtransaction', [fan.toHex()])
    if (opts.mineInterval > 0) await mineOne()
    lanes = lanesOf(fan)
    console.log(`Fan-out ${fan.id('hex').slice(0, 16)}…: ${lanes.length} Spuren zu je ${lanes[0].satoshis} sat`)
  }
  activeLanes = lanes
  saveState(lanes)
  for (let p = 1; p <= opts.phases && running && lanes.some(l => !l.dead); p++) await runPhase(p, lanes)
  if (opts.mineInterval > 0) await mineOne().catch(() => {})
  saveState(lanes)
  report()
}

function report () {
  const secs = (Date.now() - Date.parse(stats.startedAt)) / 1000
  console.log('\n=== Bericht ===')
  console.log(`Gesendet ${stats.sent} (OP_RETURN ${stats.byType.opreturn}, P2PKH ${stats.byType.p2pkh}), Fehler ${stats.failed}`)
  if (stats.sent) console.log(`Mittlere Größe ${Math.round(stats.bytes / stats.sent)} Byte, gesamt ${(stats.bytes / 1048576).toFixed(2)} MiB, Laufzeit ${secs.toFixed(0)} s`)
  if (stats.blocks.length) console.log(`Blöcke ${stats.blocks.length}, TX darin ${stats.blocks.reduce((a, b) => a + b.tx, 0)}`)
  if (stats.mempool.length) console.log(`Mempool max ${Math.max(...stats.mempool.map(m => m.size))} TX`)
  for (const [m, c] of Object.entries(stats.errors)) console.log(`  ${c}× ${m}`)
  const file = `loadgen-report-${Date.now()}.json`
  const { rpcPass, ...safeOpts } = opts                    // Passwort nicht in den Bericht schreiben
  writeFileSync(file, JSON.stringify({ opts: safeOpts, stats }, null, 2))
  console.log(`Bericht: ${file}`)
}

process.on('SIGINT', () => { running = false })
process.on('SIGTERM', () => { running = false })
main().catch(e => { if (activeLanes) saveState(activeLanes); console.error('Abbruch:', e.message); process.exit(1) })
