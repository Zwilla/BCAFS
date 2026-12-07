// RFC-0301 O-9: Größe der einzelnen P-256-Bausteine im Locking-Script (scrypt-ts-lib 0.1.28, affine Koordinaten).
// Aufruf: node parts.js   (vorher: npx tsc -p tsconfig.json und npx scrypt-cli compile -i "src/parts/*.ts")
const pt = { x: 1n, y: 2n }
const rows = [
  ['partInvP', 'PartInvP', 'eine modulare Inverse mod p', (C) => new C(3n)],
  ['partAdd', 'PartAdd', 'eine Punktaddition (affin, 1 Inverse)', (C) => new C(pt)],
  ['partDouble', 'PartDouble', 'eine Punktverdopplung (affin, 1 Inverse)', (C) => new C(pt)],
  ['partMulG', 'PartMulG', 'u1*G: 256 bedingte Additionen, feste Tabelle', (C) => new C(3n)],
  ['partMulP', 'PartMulP', 'u2*Q: 256 Verdopplungen + 256 bedingte Additionen', (C) => new C(pt)],
]
for (const [file, cls, what, make] of rows) {
  const C = require(`./dist/src/parts/${file}`)[cls]
  C.loadArtifact(require(`./artifacts/src/parts/${file}.json`))
  const n = make(C).lockingScript.toHex().length / 2
  console.log(`${cls.padEnd(11)} ${String(n).padStart(9)} B  ${what}`)
}
