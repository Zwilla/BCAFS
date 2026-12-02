# lease-template

Baut und prüft das BCAFS-Lease-Template (RFC-0405 §5, [Lease-Template-RFC-0405.md](../../RFC/Lease-Template-RFC-0405.md)) im Interpreter `Spend` aus `@bsv/sdk`.

```bash
cd Testumgebungen
npm install
node lease-template/build_lease.mjs
```

`build_lease.mjs` setzt alle vier Pfade (`release`, `extend`, `recovery`, `expire`) in ein Script zusammen, erzeugt für jeden Testfall eine echte Transaktion mit echten Signaturen und lässt `Spend` aus `@bsv/sdk` entscheiden.

Erwartetes Ergebnis: 21 von 21 Testfällen wie vorgesehen (release, extend, recovery, expire), Vier-Pfad-Script 1673 Byte. Einzelheiten in der RFC-Beilage.

`build_lease.mjs` liest das Makro `signCtxLowSFix` aus [`../pushtx-interpreter/lee-makros-bcafs-fix.sx`](../pushtx-interpreter/lee-makros-bcafs-fix.sx) (Brendan Lees Makro + BCAFS-Fix, mit seiner Erlaubnis im Repo).
