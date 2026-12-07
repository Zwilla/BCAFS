// RFC-0301 O-9, Ansatz 1: Größe und Korrektheit der P-256-Prüfung mit Jacobi-Koordinaten und Shamir-Trick.
// Nur Messung. Wegwerf-P-256-Schlüssel aus Node crypto, nichts geht ins Netz.
// Aufruf: node o9.js   (vorher: npx tsc -p tsconfig.json und npx scrypt-cli compile -i "src/o9/*.ts")
'use strict'
const crypto = require('crypto')
const path = require('path')
const { toByteString } = require('scrypt-ts')
const { P256Jacobian } = require('./dist/src/o9/p256Jacobian')
const sdk = require(path.join(__dirname, '..', 'node_modules', '@bsv', 'sdk'))
P256Jacobian.loadArtifact(require('./artifacts/src/o9/p256Jacobian.json'))

const N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n
const big = b => BigInt('0x' + Buffer.from(b).toString('hex'))
const sha = b => crypto.createHash('sha256').update(b).digest()
let pass = 0, fail = 0
const check = (ok, label) => { ok ? pass++ : fail++; console.log((ok ? 'OK   ' : 'FEHL ') + label) }
function keypair(label) { // gleiche Ableitung wie measure.js
  const d = (big(sha(Buffer.from('BCAFS RFC-0301 T-01 ' + label))) % (N - 1n)) + 1n
  const hex = d.toString(16).padStart(64, '0')
  const ecdh = crypto.createECDH('prime256v1'); ecdh.setPrivateKey(Buffer.from(hex, 'hex'))
  const pub = ecdh.getPublicKey()
  const jwk = { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url'), d: Buffer.from(hex, 'hex').toString('base64url') }
  return { priv: crypto.createPrivateKey({ key: jwk, format: 'jwk' }), point: { x: big(pub.subarray(1, 33)), y: big(pub.subarray(33)) } }
}
function sign(priv, msg) {
  const raw = crypto.sign('sha256', msg, { key: priv, dsaEncoding: 'ieee-p1363' })
  return { r: big(raw.subarray(0, 32)), s: big(raw.subarray(32)) }
}
function sdkSpend(lockHex, unlockHex) {
  const spend = new sdk.Spend({
    sourceTXID: '00'.repeat(32), sourceOutputIndex: 0, sourceSatoshis: 1,
    lockingScript: sdk.LockingScript.fromHex(lockHex), transactionVersion: 1, otherInputs: [], outputs: [],
    unlockingScript: sdk.UnlockingScript.fromHex(unlockHex), inputSequence: 0xffffffff, inputIndex: 0, lockTime: 0,
    memoryLimit: 100_000_000
  })
  try { return spend.validate() } catch (e) { return false }
}
const hexOf = m => toByteString(m.toString('hex'))
function rawUnlock(msg, sig) { // Unlocking-Script direkt bauen: msg, r, s (eine öffentliche Methode, kein Selektor)
  return new sdk.UnlockingScript().writeBin([...msg]).writeBn(new sdk.BigNumber(sig.r.toString())).writeBn(new sdk.BigNumber(sig.s.toString())).toHex()
}
async function spend(contract, msg, sig) { // nur Script-Ebene: kein Vorab-Ausführen in TypeScript
  const u = rawUnlock(msg, sig)
  return { ok: sdkSpend(contract.lockingScript.toHex(), u), unlock: u.length / 2 }
}

;(async () => {
  const k = keypair('signer')
  const c = new P256Jacobian(k.point)
  const lock = c.lockingScript.toHex().length / 2
  const M = Buffer.from('BCAFS authority challenge v1 Testnachricht')
  const sig = sign(k.priv, M)

  const t0 = Date.now()
  const good = await spend(c, M, sig)
  const ms = Date.now() - t0
  check(good.ok === true, 'gültige Signatur (@bsv/sdk Spend)')
  const viaScrypt = (await c.getUnlockingScript(self => self.unlock(hexOf(M), sig))).toHex()
  check(viaScrypt === rawUnlock(M, sig), 'selbst gebautes Unlocking-Script gleicht dem von sCrypt')
  check((await spend(c, Buffer.from('BCAFS authority challenge v1 Testnachrichx'), sig)).ok === false, 'geänderte Nachricht lehnt ab')
  check((await spend(new P256Jacobian(keypair('fremd').point), M, sig)).ok === false, 'fremder Schlüssel lehnt ab')
  check((await spend(c, M, { r: sig.r, s: (sig.s + 1n) % N })).ok === false, 's + 1 lehnt ab')
  check((await spend(c, M, { r: sig.r, s: N - sig.s })).ok === true, 'n − s (High-S) wird angenommen, wie bei T-01')
  check((await spend(c, M, { r: 0n, s: sig.s })).ok === false, 'r = 0 lehnt ab')
  for (let i = 0; i < 4; i++) {
    const m = Buffer.from('BCAFS O-9 Zufallsnachricht ' + crypto.randomBytes(8).toString('hex'))
    check((await spend(c, m, sign(k.priv, m))).ok === true, `weitere gültige Signatur ${i + 1}/4`)
  }
  console.log(`O-9 Jacobi + Shamir: Locking ${lock} B, Unlocking ${good.unlock} B, ${ms} ms je Prüfung (@bsv/sdk)`)
  console.log(`${pass}/${pass + fail} Prüfungen wie erwartet.`)
  process.exitCode = fail ? 1 : 0
})()
