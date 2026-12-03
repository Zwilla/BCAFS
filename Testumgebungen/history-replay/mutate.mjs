// mutate.mjs — mutation probe for replay.mjs and page.mjs (RFC-0300 P1-A, criterion A2).
// Every sub-condition carries a "CHECK:<name>" marker on its own line. For each marker a copy of the file is
// written with that check disabled ("return fail(" -> "void (", "return bad" -> "void bad", "return false" -> "void 0", "continue" -> "{}"),
// and all cases of RFC/Testvektoren-RFC-0300.json are replayed with it (page.mjs mutants also run the signature vectors). Each mutant must change the result of
// at least one vector, except the listed equivalent mutants (with reason). Copies are deleted afterwards.
// Run: cd Testumgebungen && node history-replay/mutate.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

export const EQUIVALENT = {
  RECOVERY_NO_R: 'unreachable: every page before a RECOVERY is not DELETE (else ENDED) and therefore carries R (F_R)',
  SIG_RANGE_R: 'redundant with SIG_ECDSA (ECDSA.verify rejects r >= n); the pair SIG_RANGE_R + SIG_ECDSA is killed (S06)',
  SIG_RANGE_S: 'redundant with SIG_ECDSA (ECDSA.verify rejects s >= n); the pair SIG_RANGE_S + SIG_ECDSA is killed (S05)',
  SIG_ECDSA: 'holds for 1 <= r, s < n: then a recovered key equal to actor implies a valid signature; the range is checked explicitly (SIG_RANGE_R, SIG_RANGE_S here, replay_0300.py:70); pairs with them are killed'
}
// checks that only together are not redundant: each pair is disabled at once and must be killed
const PAIRS = { 'page.mjs': [['SIG_RANGE_R', 'SIG_ECDSA'], ['SIG_RANGE_S', 'SIG_ECDSA']] }
const dir = new URL('./', import.meta.url)
const doc = JSON.parse(readFileSync(new URL('../../RFC/Testvektoren-RFC-0300.json', dir), 'utf8'))
const disable = l => l.replace('return fail(', 'void (').replace('return { error', 'void { error').replace('return bad', 'void bad').replace('return false', 'void 0').replace(/\bcontinue\b/, '{}')
const markers = file => readFileSync(new URL(file, dir), 'utf8').split('\n').map(l => l.match(/CHECK:([A-Z_]+)/)?.[1]).filter(Boolean)
const results = []
// direct signature vectors (P1d §7): verifyPage(pub, digest, signature) alone
const sigHits = verifyPage => doc.sig_vectors.filter(v => { try { return verifyPage(v.pub, v.hash, v.sig) !== v.valid } catch { return true } }).map(v => v.id.slice(-3))
for (const file of ['replay.mjs', 'page.mjs']) {
  const src = readFileSync(new URL(file, dir), 'utf8').split('\n')
  for (const names of [...markers(file).map(n => [n]), ...(PAIRS[file] ?? [])]) {
    const name = names.join('+')
    const re = new RegExp(`CHECK:(${names.join('|')})\\b`)
    const tmp = []
    const write = (n, text) => { const u = new URL(n, dir); writeFileSync(u, text); tmp.push(u); return u }
    try {
      let target
      if (file === 'replay.mjs') target = write(`.mutant-${names.join('-')}.mjs`, src.map(l => re.test(l) ? disable(l) : l).join('\n'))
      else {
        write(`.mutant-page-${names.join('-')}.mjs`, src.map(l => re.test(l) ? disable(l) : l).join('\n'))
        target = write(`.mutant-replay-${names.join('-')}.mjs`, readFileSync(new URL('replay.mjs', dir), 'utf8').replace("from './page.mjs'", `from './.mutant-page-${names.join('-')}.mjs'`))
      }
      const { replay } = await import(target.href)
      const hit = doc.cases.filter(c => { try { return !isDeepStrictEqual(replay(structuredClone(c.input)), c.expected) } catch { return true } }).map(c => c.id.slice(-3))
      if (file === 'page.mjs') { const { verifyPage } = await import(new URL(`.mutant-page-${names.join('-')}.mjs`, dir).href); hit.push(...sigHits(verifyPage)) }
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
