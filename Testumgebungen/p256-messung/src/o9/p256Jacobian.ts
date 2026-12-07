// RFC-0301 O-9, Ansatz 1: P-256-ECDSA-Pruefung ohne Inverse je Schritt.
// - Jacobi-Koordinaten (X, Y, Z) fuer a = -3: dbl-2001-b und madd-2007-bl (Explicit-Formulas Database, Bernstein/Lange).
// - Gemeinsame Schleife fuer u1*G + u2*Q (Shamir-Trick): 256 Verdopplungen + 256 Additionen statt 256 + 512.
// - Bits ohne Arrays auf dem Stack (Arrays zwingen jeden Zugriff zu tiefem OP_ROLL; erste Fassung: 1 717 795 B).
// - Schlussvergleich ohne Inverse: r * Z^2 == X (mod p), ebenso fuer r + n.
// Nur Messung, kein produktiver Contract (ADR-0013, ADR-0015). Ausnahmefaelle der Addition (R == +-P) sind nicht behandelt [unsicher, vor T-03 klaeren].
import { assert, ByteString, method, prop, SmartContract, sha256, byteString2Int, reverseByteString, toByteString, lshift, and } from 'scrypt-ts'
import { SECP256R1, Point, Signature } from 'scrypt-ts-lib'

export type JPoint = { x: bigint; y: bigint; z: bigint }

export class P256Jacobian extends SmartContract {
    @prop()
    pubKey: Point

    constructor(pubKey: Point) {
        super(...arguments)
        this.pubKey = pubKey
    }

    @method()
    static dbl(p: JPoint): JPoint {
        const P = SECP256R1.P
        const delta = (p.z * p.z) % P
        const gamma = (p.y * p.y) % P
        const beta = (p.x * gamma) % P
        const alpha = (3n * (((p.x - delta) * (p.x + delta)) % P)) % P
        const x3 = (alpha * alpha - 8n * beta) % P
        const z3 = ((p.y + p.z) * (p.y + p.z) - gamma - delta) % P
        const y3 = (alpha * (4n * beta - x3) - 8n * ((gamma * gamma) % P)) % P
        return { x: x3, y: y3, z: z3 }
    }

    @method()
    static madd(p: JPoint, qx: bigint, qy: bigint): JPoint {
        const P = SECP256R1.P
        const z1z1 = (p.z * p.z) % P
        const u2 = (qx * z1z1) % P
        const s2 = (((qy * p.z) % P) * z1z1) % P
        const h = (u2 - p.x) % P
        const hh = (h * h) % P
        const i = (4n * hh) % P
        const j = (h * i) % P
        const r = (2n * (s2 - p.y)) % P
        const v = (p.x * i) % P
        const x3 = (r * r - j - 2n * v) % P
        const y3 = (r * (v - x3) - ((2n * p.y) % P) * j) % P
        const z3 = ((p.z + h) * (p.z + h) - z1z1 - hh) % P
        return { x: x3, y: y3, z: z3 }
    }

    @method()
    static verify(e: bigint, sig: Signature, q: Point): boolean {
        const n = SECP256R1.n
        const P = SECP256R1.P
        let ok = sig.r > 0n && sig.r < n && sig.s > 0n && sig.s < n
        const sInv = SECP256R1.modInverseBranchlessN(sig.s)
        const u1 = SECP256R1.modReduce(e * sInv, n)
        const u2 = SECP256R1.modReduce(sig.r * sInv, n)

        const gx = SECP256R1.G.x
        const gy = SECP256R1.G.y
        const gq = SECP256R1.addPoints(SECP256R1.G, q)

        let acc: JPoint = { x: 0n, y: 1n, z: 0n }
        let inf = true
        for (let k = 0; k < 256; k++) {
            acc = P256Jacobian.dbl(acc)
            const mask = lshift(1n, BigInt(255 - k))
            let sel = 0n
            if (and(u1, mask) != 0n) sel += 1n
            if (and(u2, mask) != 0n) sel += 2n
            let px = gq.x
            let py = gq.y
            if (sel == 1n) {
                px = gx
                py = gy
            } else if (sel == 2n) {
                px = q.x
                py = q.y
            }
            const s = P256Jacobian.madd(acc, px, py)
            if (sel != 0n) {
                if (inf) {
                    acc = { x: px, y: py, z: 1n }
                } else {
                    acc = s
                }
                inf = false
            }
        }

        const zz = (acc.z * acc.z) % P
        const m1 = (sig.r * zz - acc.x) % P == 0n
        const m2 = sig.r + n < P && ((sig.r + n) * zz - acc.x) % P == 0n
        return ok && !inf && (m1 || m2)
    }

    @method()
    public unlock(msg: ByteString, sig: Signature) {
        const e = byteString2Int(reverseByteString(sha256(msg), 32n) + toByteString('00'))
        assert(P256Jacobian.verify(e, sig, this.pubKey), 'P-256 signature invalid')
    }
}
