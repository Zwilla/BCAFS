# lease-template

Baut und prüft das BCAFS-Lease-Template (RFC-0405 §5, [Lease-Template-RFC-0405.md](../../RFC/Lease-Template-RFC-0405.md)) im Interpreter `Spend` aus `@bsv/sdk`.

```bash
cd Testumgebungen
npm install
node lease-template/build_lease.mjs
```

`build_lease.mjs` setzt die drei Pfade (`release`, `extend`, `expire`) in ein Script zusammen, erzeugt für jeden Testfall eine echte Transaktion mit echten Signaturen und lässt `Spend` aus `@bsv/sdk` entscheiden.

Erwartetes Ergebnis: 16 von 16 Testfällen wie vorgesehen (release, extend, expire), Drei-Pfad-Script 1159 Byte. Gemeinsame Bausteine liegen in [`../lib/script-lib.mjs`](../lib/script-lib.mjs). Einzelheiten in der RFC-Beilage.

`script-lib.mjs` liest das Makro `signCtxLowSFix` aus [`../pushtx-interpreter/lee-makros-bcafs-fix.sx`](../pushtx-interpreter/lee-makros-bcafs-fix.sx) (Brendan Lees Makro + BCAFS-Fix, mit seiner Erlaubnis im Repo).
