// cli.mjs — packt eine Datei in Chunks + Manifest, oder packt sie wieder aus.
//   node cli.mjs pack   <datei> <ausgabe-ordner>     -> schreibt <hash>.chunk und manifest.json + dek.hex
//   node cli.mjs unpack <ordner> <ziel-datei>        -> prüft und entschlüsselt (braucht dek.hex im Ordner)
// Der DEK wird hier zur Veranschaulichung als dek.hex gespeichert. In der echten BCAFS-Nutzung
// wird er nie im Klartext abgelegt, sondern im Secure Element gewrappt (RFC-0101 §4).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, chmodSync } from 'node:fs'
import { join } from 'node:path'
import { packFile, verifyAndDecrypt } from './pack.mjs'

const [cmd, a, b] = process.argv.slice(2)
if (cmd === 'pack') {
  const data = readFileSync(a)
  const { manifest, blobs, dek } = packFile(data, { name: a.split('/').pop() })
  mkdirSync(b, { recursive: true })
  blobs.forEach((blob, i) => writeFileSync(join(b, manifest.chunks[i] + '.chunk'), blob))
  writeFileSync(join(b, 'manifest.json'), JSON.stringify(manifest, null, 2))
  writeFileSync(join(b, 'dek.hex'), dek.toString('hex'), { mode: 0o600 })   // nur der Eigentümer darf lesen
  chmodSync(join(b, 'dek.hex'), 0o600)   // auch wenn die Datei schon existierte
  console.log(`gepackt: ${manifest.chunk_count} Chunk(s), ${manifest.cipher_length} Byte Chiffrat`)
  console.log(`object_id  = bcafs:file:${manifest.content_hash}`)
  console.log(`merkle_root= ${manifest.merkle_root}`)
  console.log(`-> ${b}/manifest.json`)
} else if (cmd === 'unpack') {
  const manifest = JSON.parse(readFileSync(join(a, 'manifest.json')))
  const dek = Buffer.from(readFileSync(join(a, 'dek.hex'), 'utf8').trim(), 'hex')
  const blobs = manifest.chunks.map(h => readFileSync(join(a, h + '.chunk')))
  const data = verifyAndDecrypt(manifest, blobs, dek)
  writeFileSync(b, data)
  console.log(`geprüft und entschlüsselt: ${data.length} Byte -> ${b}`)
} else {
  console.log('Aufruf: node cli.mjs pack <datei> <ordner>  |  node cli.mjs unpack <ordner> <ziel>')
  process.exit(1)
}
