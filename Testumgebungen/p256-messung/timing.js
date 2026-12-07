// Laufzeit einer gültigen P-256-Prüfung im @bsv/sdk-Interpreter (Mittel aus 3 Läufen); nutzt measure.js-Bausteine nicht, baut selbst.
'use strict'
const crypto = require('crypto'); const path = require('path')
const { toByteString } = require('scrypt-ts')
const { P256Check } = require('./dist/src/p256Check')
const sdk = require(path.join(__dirname, '..', 'node_modules', '@bsv', 'sdk'))
P256Check.loadArtifact(require('./artifacts/src/p256Check.json'))
const big = b => BigInt('0x' + Buffer.from(b).toString('hex'))
const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
const j = publicKey.export({ format: 'jwk' })
const pt = { x: big(Buffer.from(j.x, 'base64url')), y: big(Buffer.from(j.y, 'base64url')) }
const M = Buffer.from('timing'); const raw = crypto.sign('sha256', M, { key: privateKey, dsaEncoding: 'ieee-p1363' })
const sig = { r: big(raw.subarray(0, 32)), s: big(raw.subarray(32)) }
const c = new P256Check(pt)
;(async () => {
  const u = await c.getUnlockingScript(self => self.unlock(toByteString(M.toString('hex')), sig))
  const lock = sdk.LockingScript.fromHex(c.lockingScript.toHex()), unl = sdk.UnlockingScript.fromHex(u.toHex())
  const ts = []
  for (let i = 0; i < 3; i++) {
    const t = process.hrtime.bigint()
    const ok = new sdk.Spend({ sourceTXID: '00'.repeat(32), sourceOutputIndex: 0, sourceSatoshis: 1, lockingScript: lock, transactionVersion: 1, otherInputs: [], outputs: [], unlockingScript: unl, inputSequence: 0xffffffff, inputIndex: 0, lockTime: 0, memoryLimit: 100_000_000 }).validate()
    ts.push(Number(process.hrtime.bigint() - t) / 1e6); if (!ok) throw new Error('ungültig')
  }
  console.log(`Laufzeit @bsv/sdk Spend, eine P-256-Prüfung: ${ts.map(x => x.toFixed(0)).join(' / ')} ms`)
})()
