// mutate.mjs — mutation probe for replay.mjs (RFC-0300 P1-A, criterion A2).
// For every line marked "CHECK:<name>" a copy of replay.mjs is written with that check disabled
// ("return fail(" -> "void ("), and all cases of RFC/Testvektoren-RFC-0300.json are replayed with it.
// Each mutant must change the result of at least one vector. The copies are deleted afterwards.
// Run: cd Testumgebungen && node history-replay/mutate.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const dir = new URL('./', import.meta.url)
const src = readFileSync(new URL('replay.mjs', dir), 'utf8').split('\n')
const doc = JSON.parse(readFileSync(new URL('../../RFC/Testvektoren-RFC-0300.json', dir), 'utf8'))
const names = src.map(l => l.match(/CHECK:([A-Z_]+)/)?.[1]).filter(Boolean)
let killed = 0
for (const name of names) {
  const file = new URL(`.mutant-${name}.mjs`, dir)
  writeFileSync(file, src.map(l => new RegExp(`CHECK:${name}\\b`).test(l) ? l.replace('return fail(', 'void (') : l).join('\n'))
  try {
    const { replay } = await import(file.href)
    const hit = doc.cases.filter(c => { try { return !isDeepStrictEqual(replay(structuredClone(c.input)), c.expected) } catch { return true } }).map(c => c.id.slice(-3))
    if (hit.length) killed++
    console.log(`${hit.length ? 'OK  ' : 'FAIL'} ${name.padEnd(20)} -> ${hit.length ? 'schlägt an bei ' + hit.join(', ') : 'KEIN Vektor schlägt an'}`)
  } finally { unlinkSync(file) }
}
console.log(`\n${killed}/${names.length} Prüfungen von mindestens einem Vektor abgedeckt.`)
process.exit(killed === names.length ? 0 : 1)
