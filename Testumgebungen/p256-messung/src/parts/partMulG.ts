// RFC-0301 O-9: ein Baustein der P-256-Pruefung, einzeln gemessen. Nur Messung (ADR-0013, ADR-0015).
import { assert, method, prop, SmartContract } from 'scrypt-ts'
import { SECP256R1, Point } from 'scrypt-ts-lib'

export class PartMulG extends SmartContract {
    @prop() m: bigint
    constructor(m: bigint) { super(...arguments); this.m = m }
    @method() public unlock(r: Point) { assert(SECP256R1.mulGeneratorByScalar(this.m) == r) }
}
