// mutate.mjs — mutation probe for replay.mjs and page.mjs (RFC-0300 P1-A, criterion A2).
// Every sub-condition carries a "CHECK:<name>" marker on its own line. For each marker a copy of the file is
// written with that check disabled ("return fail(" -> "void (", "return false" -> "void 0", "continue" -> "{}"),
// and all cases of RFC/Testvektoren-RFC-0300.json are replayed with it. Each mutant must change the result of
// at least one vector, except the listed equivalent mutants (with reason). Copies are deleted afterwards.
// Run: cd Testumgebungen && node history-replay/mutate.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

export const EQUIVALENT = {
  RECOVERY_NO_R: 'unreachable: every page before a RECOVERY is not DELETE (else ENDED) and therefore carries R (F_R)',
  SIG_REC_RANGE: 'for recovery_id 4..8 and 255 @bsv/sdk 4.2.1 RecoverPublicKey returns another key (checked with one test key, not proven in general); SIG_RECOVER rejects',
  SIG_ECDSA: 'implied by SIG_RECOVER: a signature whose recovered key equals actor verifies'
}
const dir = new URL('./', import.meta.url)
const doc = JSON.parse(readFileSync(new URL('../../RFC/Testvektoren-RFC-0300.json', dir), 'utf8'))
const disable = l => l.replace('return fail(', 'void (').replace('return { error', 'void { error').replace('return false', 'void 0').replace(/\bcontinue\b/, '{}')
const markers = file => readFileSync(new URL(file, dir), 'utf8').split('\n').map(l => l.match(/CHECK:([A-Z_]+)/)?.[1]).filter(Boolean)
const results = []
for (const file of ['replay.mjs', 'page.mjs']) {
  const src = readFileSync(new URL(file, dir), 'utf8').split('\n')
  for (const name of markers(file)) {
    const re = new RegExp(`CHECK:${name}\\b`)
    const tmp = []
    const write = (n, text) => { const u = new URL(n, dir); writeFileSync(u, text); tmp.push(u); return u }
    try {
      let target
      if (file === 'replay.mjs') target = write(`.mutant-${name}.mjs`, src.map(l => re.test(l) ? disable(l) : l).join('\n'))
      else {
        write(`.mutant-page-${name}.mjs`, src.map(l => re.test(l) ? disable(l) : l).join('\n'))
        target = write(`.mutant-replay-${name}.mjs`, readFileSync(new URL('replay.mjs', dir), 'utf8').replace("from './page.mjs'", `from './.mutant-page-${name}.mjs'`))
      }
      const { replay } = await import(target.href)
      const hit = doc.cases.filter(c => { try { return !isDeepStrictEqual(replay(structuredClone(c.input)), c.expected) } catch { return true } }).map(c => c.id.slice(-3))
      results.push({ file, name, hit })
    } finally { for (const u of tmp) unlinkSync(u) }
  }
}
let bad = 0
for (const { file, name, hit } of results) {
  const eq = EQUIVALENT[name]
  const status = hit.length ? 'OK  ' : eq ? 'ÄQUI' : 'FAIL'
  if (!hit.length && !eq) bad++
  console.log(`${status} ${(file + ':' + name).padEnd(38)} -> ${hit.length ? hit.join(', ') : eq ? 'überlebt, äquivalent: ' + eq : 'ÜBERLEBT'}`)
}
const killed = results.filter(r => r.hit.length).length
console.log(`\n${killed}/${results.length} Mutanten erkannt, ${results.length - killed - bad} äquivalent (begründet), ${bad} überleben ohne Begründung.`)
process.exit(bad === 0 ? 0 : 1)
