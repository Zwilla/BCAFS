// RFC-0301 T-03 (Vorstufe): zwei P-256-Prüfungen in einer Methode, um die Skalierung der Script-Größe zu sehen.
// Nur Messung, kein produktiver Contract.
import { assert, ByteString, method, prop, SmartContract, sha256, byteString2Int, reverseByteString, toByteString } from 'scrypt-ts'
import { SECP256R1, Point, Signature } from 'scrypt-ts-lib'

export class P256Twice extends SmartContract {
    @prop()
    a: Point
    @prop()
    b: Point

    constructor(a: Point, b: Point) {
        super(...arguments)
        this.a = a
        this.b = b
    }

    @method()
    public unlock(msg: ByteString, sa: Signature, sb: Signature) {
        const e = byteString2Int(reverseByteString(sha256(msg), 32n) + toByteString('00'))
        assert(SECP256R1.verifySig(e, sa, this.a), 'sig a')
        assert(SECP256R1.verifySig(e, sb, this.b), 'sig b')
    }
}
