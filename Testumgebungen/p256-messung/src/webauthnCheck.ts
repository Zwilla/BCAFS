// RFC-0301 T-02: WebAuthn-Prüfung nach §8 (Vorlage mit festen Offsets) plus P-256-ECDSA.
// clientDataJSON wird im Script aus der Challenge neu gebaut und als Ganzes verglichen.
// Nur Messung, kein produktiver Contract (ADR-0013, ADR-0015).
import { assert, ByteString, method, prop, SmartContract, sha256, byteString2Int, reverseByteString, toByteString, slice, len } from 'scrypt-ts'
import { SECP256R1, Point, Signature } from 'scrypt-ts-lib'

export class WebAuthnCheck extends SmartContract {
    @prop()
    static readonly B64URL: ByteString = toByteString('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', true)

    @prop()
    pubKey: Point
    @prop()
    rpIdHash: ByteString
    @prop()
    origin: ByteString

    constructor(pubKey: Point, rpIdHash: ByteString, origin: ByteString) {
        super(...arguments)
        this.pubKey = pubKey
        this.rpIdHash = rpIdHash
        this.origin = origin
    }

    @method()
    static b64char(v: bigint): ByteString {
        return slice(WebAuthnCheck.B64URL, v, v + 1n)
    }

    @method()
    static u8(b: ByteString, i: bigint): bigint {
        return byteString2Int(slice(b, i, i + 1n) + toByteString('00'))
    }

    // Base64URL ohne Auffüllung für genau 32 Byte -> 43 Zeichen
    @method()
    static b64url32(c: ByteString): ByteString {
        let out = toByteString('')
        for (let i = 0n; i < 10n; i++) {
            const n = WebAuthnCheck.u8(c, 3n * i) * 65536n + WebAuthnCheck.u8(c, 3n * i + 1n) * 256n + WebAuthnCheck.u8(c, 3n * i + 2n)
            out += WebAuthnCheck.b64char(n / 262144n) + WebAuthnCheck.b64char((n / 4096n) % 64n) +
                WebAuthnCheck.b64char((n / 64n) % 64n) + WebAuthnCheck.b64char(n % 64n)
        }
        const m = WebAuthnCheck.u8(c, 30n) * 256n + WebAuthnCheck.u8(c, 31n)
        out += WebAuthnCheck.b64char(m / 1024n) + WebAuthnCheck.b64char((m / 16n) % 64n) + WebAuthnCheck.b64char((m % 16n) * 4n)
        return out
    }

    @method()
    public unlock(authData: ByteString, challenge: ByteString, sig: Signature) {
        assert(len(authData) == 37n, 'authenticatorData length')
        assert(slice(authData, 0n, 32n) == this.rpIdHash, 'rpIdHash')
        assert(slice(authData, 32n, 33n) == toByteString('05'), 'flags UP+UV')
        assert(len(challenge) == 32n, 'challenge length')
        const clientDataJSON = toByteString('{"type":"webauthn.get","challenge":"', true) + WebAuthnCheck.b64url32(challenge) +
            toByteString('","origin":"', true) + this.origin + toByteString('","crossOrigin":false}', true)
        const digest = sha256(authData + sha256(clientDataJSON))
        const e = byteString2Int(reverseByteString(digest, 32n) + toByteString('00'))
        assert(SECP256R1.verifySig(e, sig, this.pubKey), 'P-256 signature invalid')
    }
}
