// RFC-0301 T-01: eine P-256-ECDSA-Prüfung über SHA-256(M), wie StrongBox SHA256withECDSA.
// Nur Messung, kein produktiver Contract (ADR-0013, ADR-0015).
import { assert, ByteString, method, prop, SmartContract, sha256, byteString2Int, reverseByteString, toByteString } from 'scrypt-ts'
import { SECP256R1, Point, Signature } from 'scrypt-ts-lib'

export class P256Check extends SmartContract {
    @prop()
    pubKey: Point

    constructor(pubKey: Point) {
        super(...arguments)
        this.pubKey = pubKey
    }

    @method()
    public unlock(msg: ByteString, sig: Signature) {
        // SHA-256 big-endian -> nicht-negative Zahl (Script-Zahlen sind little-endian mit Vorzeichen)
        const e = byteString2Int(reverseByteString(sha256(msg), 32n) + toByteString('00'))
        assert(SECP256R1.verifySig(e, sig, this.pubKey), 'P-256 signature invalid')
    }
}
