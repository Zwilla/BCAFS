// mutate2.mjs — second stage of the mutation probe (RFC-0300 P1c §2.7): operator mutants instead of disabled checks.
// Every operator occurrence in the code of replay.mjs and page.mjs (comments excluded) is changed on its own:
// === <-> !==, > <-> >=, < <-> <=, && <-> ||, unary ! removed, i > 0 -> i > 1, i === 0 -> i === 1, + 1 -> + 2,
// and the numeric limits 500000000 -> 499999999 / 500000001. Each mutant runs in its own process with a time limit
// (a mutant can loop forever, e.g. in powMod); it must change the result of at least one replay or signature vector.
// Survivors that change nothing observable are listed in EQUIVALENT2 with a reason (key: file:line:column:operator).
// Copies are deleted afterwards. Run: cd Testumgebungen && node history-replay/mutate2.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const EQUIVALENT2 = {
  'replay.mjs:58:79:>->>=': 'sort order of GENESIS entries; differs only for equal page_hash, i.e. byte-identical pages at the same height, which give the same writers and owner in either order',
  'replay.mjs:58:123:<-><=': 'as above (equal page_hash only)',
  'replay.mjs:30:49:<-><=': 'differs only at x = p: then y^2 = 7, and 7 is not a square mod p, so keyOk rejects either way',
  'page.mjs:37:21:>=->>': 'admits r = n only; ECDSA.verify rejects it (SIG_ECDSA), like the disabled SIG_RANGE_R in stage 1 (pair killed, S06)',
  'page.mjs:37:16:||->&&': 'the r range check can no longer fire; same as disabling SIG_RANGE_R in stage 1 (redundant with SIG_ECDSA, pair killed)',
  'page.mjs:38:21:>=->>': 'admits s = n only; ECDSA.verify rejects it (SIG_ECDSA), like the disabled SIG_RANGE_S in stage 1 (pair killed, S05)',
  'page.mjs:38:16:||->&&': 'the s range check can no longer fire; same as disabling SIG_RANGE_S in stage 1 (redundant with SIG_ECDSA, pair killed)'
}
const dir = new URL('./', import.meta.url)
const OPS = [
  [/===/g, '!=='], [/!==/g, '==='], [/>=/g, '>'], [/(?<![=>-])>(?![=>])/g, '>='], [/<=/g, '<'], [/(?<![<])<(?![=<])/g, '<='],
  [/&&/g, '||'], [/\|\|/g, '&&'], [/!(?=[A-Za-z_(])/g, ''], [/i > 0/g, 'i > 1'], [/i === 0/g, 'i === 1'], [/\+ 1\b/g, '+ 2'],
  [/500000000/g, '499999999'], [/500000000/g, '500000001']
]
// only code: skip comment lines, strip trailing // comments and the content of string and regex literals
const codePart = l => { if (/^\s*\/\//.test(l) || /^\s*import /.test(l)) return ''; const i = l.search(/\s\/\/ /); return i < 0 ? l : l.slice(0, i) }
const masked = l => codePart(l).replace(/'[^']*'|`[^`]*`|\/\^[^/]*\//g, m => ' '.repeat(m.length))
const mutants = []
for (const file of ['replay.mjs', 'page.mjs']) {
  const src = readFileSync(new URL(file, dir), 'utf8').split('\n')
  src.forEach((line, n) => {
    const m = masked(line)
    for (const [re, to] of OPS) for (const hit of m.matchAll(re)) {
      const col = hit.index; const from = hit[0]
      mutants.push({ file, n, col, from, to, text: line.slice(0, col) + to + line.slice(col + from.length) })
    }
  })
}
const runner = fileURLToPath(new URL('mutate2_run.mjs', dir))
const results = []
for (const [k, mu] of mutants.entries()) {
  const src = readFileSync(new URL(mu.file, dir), 'utf8').split('\n'); src[mu.n] = mu.text
  const tmp = []; const write = (name, text) => { const u = new URL(name, dir); writeFileSync(u, text); tmp.push(u); return u }
  try {
    let replayUrl; let pageUrl = new URL('page.mjs', dir)
    if (mu.file === 'replay.mjs') replayUrl = write(`.m2-${k}.mjs`, src.join('\n'))
    else {
      pageUrl = write(`.m2-page-${k}.mjs`, src.join('\n'))
      replayUrl = write(`.m2-replay-${k}.mjs`, readFileSync(new URL('replay.mjs', dir), 'utf8').replace("from './page.mjs'", `from './.m2-page-${k}.mjs'`))
    }
    const r = spawnSync(process.execPath, [runner, replayUrl.href, pageUrl.href], { encoding: 'utf8', timeout: 30000 })
    const out = r.error ? 'timeout' : r.stdout.trim()
    results.push({ ...mu, out })
  } finally { for (const u of tmp) unlinkSync(u) }
}
let bad = 0
for (const r of results) {
  const key = `${r.file}:${r.n + 1}:${r.col + 1}:${r.from}->${r.to}`
  const killed = r.out !== 'survived'
  const eq = EQUIVALENT2[key]
  if (!killed && !eq) bad++
  if (!killed || process.argv.includes('-v')) console.log(`${killed ? 'OK  ' : eq ? 'ÄQUI' : 'FAIL'} ${key.padEnd(40)} ${killed ? r.out : eq ?? 'ÜBERLEBT'}`)
}
const killed = results.filter(r => r.out !== 'survived').length
console.log(`\nStufe 2: ${killed}/${results.length} Operator-Mutanten erkannt, ${results.length - killed - bad} äquivalent (begründet), ${bad} überleben ohne Begründung.`)
process.exit(bad === 0 ? 0 : 1)
