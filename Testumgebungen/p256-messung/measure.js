// RFC-0301 T-01 / T-02: Größe und Ausführung einer P-256-Prüfung (und WebAuthn-Vorlage) im Interpreter.
// Nur Messung. Schlüssel: Wegwerf-P-256 aus Node crypto, nichts geht ins Netz.
// Aufruf: node measure.js   (vorher: npx tsc -p tsconfig.json und scrypt-cli compile)
'use strict'
const crypto = require('crypto')
const path = require('path')
const { toByteString, bsv } = require('scrypt-ts')
const { P256Check } = require('./dist/src/p256Check')
const { WebAuthnCheck } = require('./dist/src/webauthnCheck')
const sdk = require(path.join(__dirname, '..', 'node_modules', '@bsv', 'sdk'))

P256Check.loadArtifact(require('./artifacts/src/p256Check.json'))
WebAuthnCheck.loadArtifact(require('./artifacts/src/webauthnCheck.json'))

const N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n
const big = b => BigInt('0x' + Buffer.from(b).toString('hex'))
const sha = b => crypto.createHash('sha256').update(b).digest()
let pass = 0, fail = 0
const check = (ok, label) => { ok ? pass++ : fail++; console.log((ok ? 'OK   ' : 'FEHL ') + label) }

function keypair(seedLabel) {
  // deterministisch aus Label (Wegwerf-Testschlüssel), damit die Größen reproduzierbar sind
  const d = (big(sha(Buffer.from('BCAFS RFC-0301 T-01 ' + seedLabel))) % (N - 1n)) + 1n
  const ecdh = crypto.createECDH('prime256v1'); ecdh.setPrivateKey(Buffer.from(d.toString(16).padStart(64, '0'), 'hex'))
  const pub = ecdh.getPublicKey()
  const jwk = { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url'), d: Buffer.from(d.toString(16).padStart(64, '0'), 'hex').toString('base64url') }
  return { priv: crypto.createPrivateKey({ key: jwk, format: 'jwk' }), point: { x: big(pub.subarray(1, 33)), y: big(pub.subarray(33)) } }
}
function signSha256(priv, msg) { // wie StrongBox SHA256withECDSA: hasht selbst
  const raw = crypto.sign('sha256', msg, { key: priv, dsaEncoding: 'ieee-p1363' })
  return { r: big(raw.subarray(0, 32)), s: big(raw.subarray(32)) }
}
const rejects = (c, call) => { try { return c.verify(call).success === false } catch (e) { return true } }
const b64url = b => Buffer.from(b).toString('base64url')

async function sizes(contract, call) {
  const lock = contract.lockingScript.toHex().length / 2
  const unlockScript = await contract.getUnlockingScript(call)
  const unlock = unlockScript.toHex().length / 2
  return { lock, unlock, unlockScript }
}
function sdkSpend(lockHex, unlockHex) { // Gegenprüfung im Interpreter von @bsv/sdk (dummy-Transaktion, kein OP_PUSH_TX)
  const spend = new sdk.Spend({
    sourceTXID: '00'.repeat(32), sourceOutputIndex: 0, sourceSatoshis: 1,
    lockingScript: sdk.LockingScript.fromHex(lockHex), transactionVersion: 1, otherInputs: [], outputs: [],
    unlockingScript: sdk.UnlockingScript.fromHex(unlockHex), inputSequence: 0xffffffff, inputIndex: 0, lockTime: 0,
    memoryLimit: 100_000_000
  })
  try { return spend.validate() } catch (e) { return false }
}
function txSize(lock, unlock) { // Schätzung: 1 Eingang (dieser), 1 P2PKH-Ausgang
  const vi = n => n < 0xfd ? 1 : n <= 0xffff ? 3 : 5
  return 4 + 1 + (36 + vi(unlock) + unlock + 4) + 1 + (8 + 1 + 25) + 4
}

;(async () => {
  // ---- T-01: P-256 über SHA-256(M)
  const k = keypair('signer')
  const M = Buffer.from('BCAFS authority challenge v1 Testnachricht')
  const c1 = new P256Check(k.point)
  const sig = signSha256(k.priv, M)
  const call = self => self.unlock(toByteString(M.toString('hex')), sig)
  const s1 = await sizes(c1, call)
  check(c1.verify(call).success === true, 'T-01 gültige Signatur (sCrypt-Interpreter)')
  check(sdkSpend(c1.lockingScript.toHex(), s1.unlockScript.toHex()) === true, 'T-01 gültige Signatur (@bsv/sdk Spend)')
  check(sdkSpend(new P256Check(keypair('fremd').point).lockingScript.toHex(), s1.unlockScript.toHex()) === false, 'T-01 Skript-Ebene: Locking mit fremdem Schlüssel lehnt ab (@bsv/sdk)')
  const bad = self => self.unlock(toByteString(Buffer.from('andere Nachricht').toString('hex')), sig)
  check(rejects(c1, bad), 'T-01 fremde Nachricht abgelehnt')
  const other = signSha256(keypair('fremd').priv, M)
  check(rejects(c1, self => self.unlock(toByteString(M.toString('hex')), other)), 'T-01 fremder Schlüssel abgelehnt')

  // ---- T-02: WebAuthn-Vorlage + P-256
  const g = keypair('guardian0')
  const rpId = 'bcafs.example', origin = 'https://bcafs.example'
  const rpIdHash = sha(Buffer.from(rpId))
  const challenge = sha(Buffer.from('BCAFS RFC-0301 T-02 challenge'))
  const authData = Buffer.concat([rpIdHash, Buffer.from([0x05]), Buffer.from([0, 0, 0, 7])])
  const cdj = Buffer.from(`{"type":"webauthn.get","challenge":"${b64url(challenge)}","origin":"${origin}","crossOrigin":false}`)
  const wsig = signSha256(g.priv, Buffer.concat([authData, sha(cdj)])) // Authenticator signiert authData ‖ SHA-256(clientDataJSON)
  const c2 = new WebAuthnCheck(g.point, toByteString(rpIdHash.toString('hex')), toByteString(origin, true))
  const call2 = (ad, ch, sg) => self => self.unlock(toByteString(ad.toString('hex')), toByteString(ch.toString('hex')), sg)
  const s2 = await sizes(c2, call2(authData, challenge, wsig))
  check(c2.verify(call2(authData, challenge, wsig)).success === true, 'T-02 gültige Assertion (sCrypt-Interpreter)')
  check(sdkSpend(c2.lockingScript.toHex(), s2.unlockScript.toHex()) === true, 'T-02 gültige Assertion (@bsv/sdk Spend)')
  check(sdkSpend(new WebAuthnCheck(g.point, toByteString(rpIdHash.toString('hex')), toByteString('https://evil.example', true)).lockingScript.toHex(), s2.unlockScript.toHex()) === false, 'T-02 Skript-Ebene: anderer origin lehnt ab (@bsv/sdk)')
  const adUP = Buffer.from(authData); adUP[32] = 0x01
  check(rejects(c2, call2(adUP, challenge, signSha256(g.priv, Buffer.concat([adUP, sha(cdj)])))), 'T-02 nur UP (ohne UV) abgelehnt')
  const ch2 = sha(Buffer.from('andere challenge'))
  check(rejects(c2, call2(authData, ch2, wsig)), 'T-02 andere Challenge abgelehnt')
  const adRp = Buffer.from(authData); adRp[0] ^= 1
  check(rejects(c2, call2(adRp, challenge, signSha256(g.priv, Buffer.concat([adRp, sha(cdj)])))), 'T-02 falscher rpIdHash abgelehnt')

  console.log('')
  console.log(`T-01 P-256:          Locking ${s1.lock} B, Unlocking ${s1.unlock} B, Transaktion (1 Ein-, 1 Ausgang) ~${txSize(s1.lock, s1.unlock)} B ohne Vorgänger`)
  console.log(`T-02 WebAuthn+P-256: Locking ${s2.lock} B, Unlocking ${s2.unlock} B, Transaktion ~${txSize(s2.lock, s2.unlock)} B ohne Vorgänger`)
  console.log(`${pass}/${pass + fail} Prüfungen wie erwartet.`)
  process.exit(fail ? 1 : 0)
})()
