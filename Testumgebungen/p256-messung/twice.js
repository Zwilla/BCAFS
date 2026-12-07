// RFC-0301 T-03 Vorstufe: Größe bei zwei P-256-Prüfungen und Laufzeit einer Prüfung im @bsv/sdk-Interpreter.
'use strict'
const { toByteString } = require('scrypt-ts')
const { P256Twice } = require('./dist/src/p256Twice')
P256Twice.loadArtifact(require('./artifacts/src/p256Twice.json'))
const p = { x: 0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296n, y: 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5n }
const c = new P256Twice(p, p)
console.log(`zwei P-256-Prüfungen: Locking ${c.lockingScript.toHex().length / 2} B`)
