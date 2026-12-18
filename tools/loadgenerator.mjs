#!/usr/bin/env node
// loadgenerator.mjs — Lastgenerator für einen laufenden Regtest-Knoten
//
// Nutzt die RPC-Wallet des Nodes zum Erzeugen, Signieren und Senden von TX.
// Sendet P2PKH- und OP_RETURN-Transaktionen.
// Führt einen Stresstest durch (steigende Last → Pause → Wiederholung).
// Mine-Phase mined Blöcke mit generatetoaddress.
//
// usage:
//   node tools/loadgenerator.mjs [--rpc-url URL] [--rpc-user USER] [--rpc-pass PASS]
//                                [--phase PHASES] [--max-tx RATE] [--tx-interval MS]
//                                [--mine-interval SEC] [--dry-run]
//
// defaults:
//   rpc-url   http://127.0.0.1:18444
//   rpc-user  bcafs
//   rpc-pass  (empty)
//   phase     3
//   max-tx    20
//   tx-interval 200
//   mine-interval 30

import http from 'node:http'
import { writeFileSync } from 'node:fs'
import { randomBytes, randomInt } from 'node:crypto'

// ─── CLI ────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2)
const opts = {
  rpcUrl: 'http://127.0.0.1:18444',
  rpcUser: 'bcafs',
  rpcPass: '',
  phases: 3,
  maxTx: 20,
  txInterval: 200,
  mineInterval: 30,
  dryRun: args.includes('--dry-run')
}
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--rpc-url' && args[i + 1]) { opts.rpcUrl = args[++i] }
  if (args[i] === '--rpc-user' && args[i + 1]) { opts.rpcUser = args[++i] }
  if (args[i] === '--rpc-pass' && args[i + 1]) { opts.rpcPass = args[++i] }
  if (args[i] === '--phase' && args[i + 1]) { opts.phases = parseInt(args[++i]) || 3 }
  if (args[i] === '--max-tx' && args[i + 1]) { opts.maxTx = parseInt(args[++i]) || 20 }
  if (args[i] === '--tx-interval' && args[i + 1]) { opts.txInterval = parseInt(args[++i]) || 200 }
  if (args[i] === '--mine-interval' && args[i + 1]) { opts.mineInterval = parseInt(args[++i]) || 30 }
}

// ─── RPC ────────────────────────────────────────────────────────────────────
function rpc(method, params) {
  params = params || []
  const body = JSON.stringify({ method: method, params: params })
  const auth = Buffer.from(opts.rpcUser + ':' + opts.rpcPass).toString('base64')
  return new Promise(function (resolve, reject) {
    var url = new URL(opts.rpcUrl)
    var req = http.request({
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname || '/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'Authorization': 'Basic ' + auth
      }
    }, function (res) {
      var data = ''
      res.on('data', function (c) { data += c })
      res.on('end', function () {
        try {
          var j = JSON.parse(data)
          if (j.error) reject(new Error('RPC error: ' + JSON.stringify(j.error)))
          else resolve(j.result)
        } catch (e) { reject(new Error('JSON parse failed: ' + e.message + '. Body: ' + data.slice(0, 200))) }
      })
    })
    req.on('error', reject)
    req.write(body)
    req.end()
  })
}

// ─── Buffer helpers ─────────────────────────────────────────────────────────
function buf4LE(n) {
  var b = Buffer.alloc(4)
  b.writeUInt32LE(n, 0)
  return b
}
function buf8LE(n) {
  var b = Buffer.alloc(8)
  b.writeUInt32LE(n, 0)
  b.writeUInt32LE((n / 0x100000000) >>> 0, 4)
  return b
}
function writeVarInt(n) {
  if (n < 0xfd) return Buffer.from([n])
  if (n <= 0xffff) return Buffer.concat([Buffer.from([0xfd]), buf4LE(n)])
  return Buffer.concat([Buffer.from([0xfe]), buf8LE(n)])
}

// ─── TX builder: P2PKH via sendtoaddress ────────────────────────────────────
async function sendP2PKH(fromAddr, destAddr, satoshis) {
  var txid = await rpc('sendtoaddress', [destAddr, satoshis / 1e8])
  return { txid: txid, size: 225, type: 'p2pkh' }
}

// ─── TX builder: OP_RETURN via createrawtransaction ─────────────────────────
/**
 * Build and send an OP_RETURN transaction with random data.
 * Uses: createrawtransaction → signrawtransactionwithkey → sendrawtransaction
 */
async function sendOpReturnTx(fromAddr, dataLen) {
  // Get UTXOs for the from address
  var utxos = await rpc('listunspent', [[], 6, [fromAddr]])
  if (!utxos || utxos.length === 0) return null

  // Select UTXOs
  var selected = []
  var selectedTotal = 0
  var fee = 2000
  for (var i = 0; i < utxos.length; i++) {
    selected.push(utxos[i])
    selectedTotal += utxos[i].satoshis
    if (selectedTotal >= 1000 + fee) break
  }
  if (selectedTotal < 1000 + fee) return null

  var change = selectedTotal - 1000 - fee
  var changeAddr = await rpc('getnewaddress')

  // Build raw TX hex manually
  // Version
  var hex = '01000000'

  // Input count
  hex += toHexVarInt(selected.length)

  // Inputs
  for (var j = 0; j < selected.length; j++) {
    var u = selected[j]
    hex += reverseHex(u.txid)
    hex += u.vout.toString(16).padStart(8, '0')
    hex += '00000000' // script length = 0 (placeholder)
  }

  // Output count
  var numOutputs = 2 // OP_RETURN + change
  hex += toHexVarInt(numOutputs)

  // OP_RETURN output (0 satoshis)
  var data = randomBytes(dataLen)
  var dataHex = data.toString('hex')
  hex += '0000000000000000' // 0 satoshis
  hex += toHexVarInt(1 + dataLen) // script length: 1 byte (pushlen) + dataLen bytes
  hex += toHexVarInt(dataLen) // push data length
  hex += dataHex // data

  // Change output (P2PKH)
  hex += satoshiHex(change) // satoshis (8 bytes LE)
  // We need the P2PKH script for the change address
  // Get the address info to build the script
  var changeInfo = await rpc('validateaddress', [changeAddr])
  var pubkeyHash = changeInfo.pubkeyhash
  hex += '1976a914' // OP_DUP OP_HASH160 PUSH20
  hex += pubkeyHash
  hex += '88ac' // OP_EQUALVERIFY OP_CHECKSIG

  // Locktime
  hex += '00000000'

  // Sign
  var privKey = await rpc('dumpprivkey', [fromAddr])
  var signed = await rpc('signrawtransactionwithkey', [hex, [privKey]])
  if (!signed || signed.errors) {
    console.error('Sign error:', JSON.stringify(signed && signed.errors))
    return null
  }

  // Broadcast
  var txid = await rpc('sendrawtransaction', [signed.hex])
  return { txid: txid, size: estimateTxSize(selected.length, 2), type: 'opreturn' }
}

function toHexVarInt(n) {
  if (n < 0xfd) return n.toString(16).padStart(2, '0')
  if (n <= 0xffff) return 'fd' + n.toString(16).padStart(4, '0')
  return 'fe' + n.toString(16).padStart(8, '0')
}

/** Little-endian 8-byte satoshi encoding for raw TX hex */
function satoshiHex(n) {
  var lo = n % 0x100000000
  var hi = Math.floor(n / 0x100000000)
  return lo.toString(16).padStart(8, '0') + hi.toString(16).padStart(8, '0')
}

function reverseHex(hex) {
  var result = ''
  for (var i = hex.length - 2; i >= 0; i -= 2) {
    result += hex.substring(i, i + 2)
  }
  return result
}

function estimateTxSize(inputs, outputs) {
  return 10 + (148 * inputs) + (34 * outputs)
}

// ─── Stress test engine ─────────────────────────────────────────────────────
var LoadGenerator = (function () {
  function LoadGenerator(opts) {
    this.opts = opts
    this.stats = {
      totalSent: 0,
      totalMined: 0,
      totalFailed: 0,
      phase: 0,
      txByType: { opreturn: 0, p2pkh: 0 },
      times: [],
      blockTimes: [],
      mempoolSizes: [],
      sizes: [],
      txids: []
    }
    this.running = false
  }
  LoadGenerator.prototype.start = function () {
    var self = this
    console.log('=== BCAFS Load Generator ===')
    console.log('RPC: ' + this.opts.rpcUrl)
    console.log('Phases: ' + this.opts.phases + ', Max TX/s: ' + this.opts.maxTx + ', TX interval: ' + this.opts.txInterval + 'ms')
    console.log('Mining interval: ' + this.opts.mineInterval + 's')

    if (this.opts.dryRun) {
      console.log('\n[DRY-RUN] No network calls will be made.')
      var perPhase = Math.floor(this.opts.maxTx * this.opts.txInterval / 1000 * 10)
      console.log('  ~' + perPhase + ' TX per phase, ' + (perPhase * this.opts.phases) + ' total')
      console.log('  TX types: opreturn (OP_RETURN), p2pkh')
      return Promise.resolve()
    }

    // Connect and verify
    return rpc('getblockchaininfo').then(function (info) {
      console.log('\nNode connected: ' + info.blocks + ' blocks, chain=' + info.chain + ', pruned=' + info.pruned)
      if (info.chain !== 'regtest') {
        console.warn('WARNING: Expected regtest, got ' + info.chain)
      }

      // Get wallet address
      return rpc('getnewaddress').then(function (addr) {
        console.log('Wallet address: ' + addr)

        // Check balance
        return rpc('getbalance').then(function (balance) {
          console.log('Wallet balance: ' + balance + ' BSV')
          if (parseFloat(balance) < 0.0001) {
            console.log('Low balance — mining coins...')
            return rpc('generatetoaddress', [101, addr]).then(function () {
              console.log('Mined 101 blocks (coinbase + ready)')
              return addr
            })
          }
          return addr
        })
      })
    }).then(function (addr) {
      self.walletAddr = addr
      // Run phases
      self.running = true
      var p = 1
      function runNextPhase() {
        if (p > self.opts.phases || !self.running) {
          if (!self.running) console.log('\nInterrupted.')
          // Final mining
          console.log('\n=== Final mining sweep ===')
          return self.mineBlocks(10).then(function () { return self.report() })
        }
        return self.runPhase(p).then(function () { p++ ; return runNextPhase() })
      }
      return runNextPhase()
    }).catch(function (e) {
      console.error(e)
      process.exit(1)
    })
  }

  LoadGenerator.prototype.runPhase = function (phaseNum) {
    var self = this
    var isOdd = phaseNum % 2 === 1
    var duration = isOdd ? 30 : 15
    var targetRate = isOdd ? this.opts.maxTx : 0

    console.log('\n--- Phase ' + phaseNum + '/' + this.opts.phases + ' ' + (isOdd ? '(LOAD)' : '(PAUSE)') + ' ---')
    console.log('Duration: ' + duration + 's' + (isOdd ? ' Target: ' + targetRate + ' TX/s' : ''))

    var startTime = Date.now()
    var txCount = 0
    var lastMempoolCheck = 0

    return new Promise(function (resolve) {
      function tick() {
        if (Date.now() - startTime >= duration * 1000 || !self.running) {
          console.log('\n  Phase ' + phaseNum + ' done: ' + txCount + ' TX sent')
          resolve()
          return
        }

        if (isOdd && txCount < targetRate * duration) {
          var type = self.pickTxType(txCount)
          self.sendTx(type).then(function (result) {
            if (result) {
              txCount++
              self.stats.totalSent++
              self.stats.txByType[result.type] = (self.stats.txByType[result.type] || 0) + 1
              self.stats.times.push(Date.now())
              self.stats.sizes.push(result.size)
              self.stats.txids.push(result.txid)
            }
            setTimeout(tick, self.opts.txInterval)
          })
        } else {
          setTimeout(tick, 100)
        }

        var now = Date.now()
        if (now - lastMempoolCheck > 5000) {
          rpc('getmempoolinfo').then(function (mp) {
            self.stats.mempoolSizes.push({ time: now, size: mp.size })
            if (isOdd) {
              process.stdout.write('\r  mempool: ' + mp.size + ' TX, sent: ' + txCount)
            }
          }).catch(function () { /* ignore */ })
          lastMempoolCheck = now
        }
      }
      tick()
    })
  }

  LoadGenerator.prototype.pickTxType = function (count) {
    var mod = count % 5
    if (mod < 2) return 'opreturn'
    return 'p2pkh'
  }

  LoadGenerator.prototype.mineBlocks = function (count) {
    var self = this
    return rpc('getblockchaininfo').then(function (info) {
      if (info.blocks < 101) {
        console.log('Mining initial coins...')
        return rpc('getnewaddress').then(function (addr) {
          return rpc('generatetoaddress', [101, addr])
        })
      }
    }).then(function () {
      var i = 0
      function mineNext() {
        if (i >= count || !self.running) return Promise.resolve()
        var t0 = Date.now()
        return rpc('getnewaddress').then(function (addr) {
          return rpc('generatetoaddress', [1, addr])
        }).then(function (blockTxids) {
          var elapsed = Date.now() - t0
          self.stats.totalMined += blockTxids.length
          self.stats.blockTimes.push(elapsed)
          console.log('  Block mined: ' + blockTxids.length + ' TX, ' + elapsed + 'ms')
          i++
          if (i < count) {
            return self.sleep(self.opts.mineInterval * 1000).then(mineNext)
          }
        })
      }
      return mineNext()
    })
  }

  LoadGenerator.prototype.report = function () {
    console.log('\n=== Load Test Report ===')
    console.log('Total TX sent:       ' + this.stats.totalSent)
    console.log('Total TX failed:     ' + this.stats.totalFailed)
    console.log('Total blocks mined:  ' + this.stats.totalMined)
    console.log('TX by type:')
    var types = Object.keys(this.stats.txByType)
    for (var i = 0; i < types.length; i++) {
      var type = types[i]
      console.log('  ' + type.padEnd(15) + ' ' + this.stats.txByType[type])
    }

    if (this.stats.blockTimes.length > 0) {
      var avg = this.stats.blockTimes.reduce(function (a, b) { return a + b }, 0) / this.stats.blockTimes.length
      console.log('Avg block time:      ' + avg.toFixed(0) + 'ms')
    }

    if (this.stats.mempoolSizes.length > 0) {
      var maxMp = 0
      for (var j = 0; j < this.stats.mempoolSizes.length; j++) {
        if (this.stats.mempoolSizes[j].size > maxMp) maxMp = this.stats.mempoolSizes[j].size
      }
      var lastMp = this.stats.mempoolSizes[this.stats.mempoolSizes.length - 1]
      console.log('Max mempool size:    ' + maxMp + ' TX')
      console.log('Final mempool size:  ' + lastMp.size + ' TX')
    }

    if (this.stats.sizes.length > 0) {
      var avgSize = this.stats.sizes.reduce(function (a, b) { return a + b }, 0) / this.stats.sizes.length
      var totalBytes = this.stats.sizes.reduce(function (a, b) { return a + b }, 0)
      console.log('Avg TX size:         ' + avgSize.toFixed(0) + ' bytes')
      console.log('Total data sent:     ' + (totalBytes / 1024 / 1024).toFixed(2) + ' MB')
    }

    var report = { timestamp: new Date().toISOString(), opts: this.opts, stats: this.stats }
    var reportFile = 'loadgen-report-' + Date.now() + '.json'
    writeFileSync(reportFile, JSON.stringify(report, null, 2))
    console.log('\nReport saved to: ' + reportFile)
  }

  LoadGenerator.prototype.sleep = function (ms) {
    return new Promise(function (r) { setTimeout(r, ms) })
  }

  LoadGenerator.prototype.stop = function () { this.running = false }

  return LoadGenerator
})()

// ─── Fix: sendTx had broken .bind() chain ───────────────────────────────────
LoadGenerator.prototype.sendTx = function (type) {
  var self = this
  var addr = this.walletAddr
  if (type === 'opreturn') {
    var dataLen = randomInt(32, 588)
    return sendOpreturnTx(addr, dataLen).catch(function (e) {
      self.stats.totalFailed++
      return false
    })
  } else {
    return rpc('getnewaddress').then(function (destAddr) {
      return sendP2PKH(addr, destAddr, 1000)
    }).catch(function (e) {
      self.stats.totalFailed++
      return false
    })
  }
}

// ─── Run ────────────────────────────────────────────────────────────────────
var gen = new LoadGenerator(opts)
gen.start()

process.on('SIGINT', function () { gen.stop(); process.exit(0) })
process.on('SIGTERM', function () { gen.stop(); process.exit(0) })
