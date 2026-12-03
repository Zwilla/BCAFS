// mutate2_run.mjs — helper of mutate2.mjs: replays all vectors with one mutant (replay URL, page URL) and prints
// "killed <first vector id>" or "survived". Stops at the first vector whose result differs.
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const [replayUrl, pageUrl] = process.argv.slice(2)
const doc = JSON.parse(readFileSync(new URL('../../RFC/Testvektoren-RFC-0300.json', import.meta.url), 'utf8'))
const { replay } = await import(replayUrl)
const { verifyPage } = await import(pageUrl)
const differs = f => { try { return f() } catch { return true } }
const hit = doc.sig_vectors.find(v => differs(() => verifyPage(v.pub, v.hash, v.sig) !== v.valid)) ??
  doc.cases.find(c => differs(() => !isDeepStrictEqual(replay(structuredClone(c.input)), c.expected)))
console.log(hit ? `killed ${hit.id.slice(8)}` : 'survived')
