// RFC-0301 O-9: ein Baustein der P-256-Pruefung, einzeln gemessen. Nur Messung (ADR-0013, ADR-0015).
import { assert, method, prop, SmartContract } from 'scrypt-ts'
import { SECP256R1, Point } from 'scrypt-ts-lib'

export class PartMulP extends SmartContract {
    @prop() p: Point
    constructor(p: Point) { super(...arguments); this.p = p }
    @method() public unlock(m: bigint, r: Point) { assert(SECP256R1.mulByScalar(this.p, m) == r) }
}
