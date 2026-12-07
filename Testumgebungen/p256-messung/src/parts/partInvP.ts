// RFC-0301 O-9: ein Baustein der P-256-Pruefung, einzeln gemessen. Nur Messung (ADR-0013, ADR-0015).
import { assert, method, prop, SmartContract } from 'scrypt-ts'
import { SECP256R1, Point } from 'scrypt-ts-lib'

export class PartInvP extends SmartContract {
    @prop() x: bigint
    constructor(x: bigint) { super(...arguments); this.x = x }
    @method() public unlock(r: bigint) { assert(SECP256R1.modInverseBranchlessP(this.x) == r) }
}
