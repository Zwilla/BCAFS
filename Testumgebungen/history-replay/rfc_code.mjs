// rfc_code.mjs — checks that the code block in RFC-0300 §10.1 is exactly the function replay() of replay.mjs
// (decision D, Michael Z. (Zwilla), 3 December 2026: the pseudocode becomes real code). Run: cd Testumgebungen &&
// node history-replay/rfc_code.mjs — exit code 0 if identical, 1 otherwise (first differing line is printed).
import { readFileSync } from 'node:fs'

const rfc = readFileSync(new URL('../../RFC/RFC-0300.md', import.meta.url), 'utf8').split('\n')
const src = readFileSync(new URL('replay.mjs', import.meta.url), 'utf8')
const fn = src.slice(src.indexOf('export function replay')).replace(/\n+$/, '').split('\n')
const start = rfc.findIndex((l, i) => l === '```js' && rfc.slice(0, i).some(h => h.startsWith('### 10.1 ')))
const end = rfc.indexOf('```', start + 1)
const block = start < 0 ? [] : rfc.slice(start + 1, end)
const diff = Math.max(block.length, fn.length) && [...Array(Math.max(block.length, fn.length)).keys()].find(i => block[i] !== fn[i])
if (start < 0 || diff !== undefined) {
  console.log(`FAIL RFC-0300 §10.1 weicht von replay.mjs ab (Zeile ${diff + 1} des Blocks, RFC-0300.md:${start + 2 + (diff ?? 0)})`)
  process.exit(1)
}
console.log(`RFC-0300 §10.1 = replay() aus replay.mjs, ${fn.length} Zeilen, RFC-0300.md:${start + 2}–${end}.`)
