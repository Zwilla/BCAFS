# lease-template

Baut und prüft das BCAFS-Lease-Template (RFC-0405 §5, [Lease-Template-RFC-0405.md](../../RFC/Lease-Template-RFC-0405.md)) im Interpreter `Spend` aus `@bsv/sdk`.

```bash
cd Testumgebungen
npm install
node lease-template/build_lease.mjs
```

`build_lease.mjs` setzt den `expire`-Pfad zusammen (Authentifizierung des Preimage mit `signCtxLowS` + BCAFS-Fix, dann GATE aus BRC-215 und Output-Bindung `OUT_O`), erzeugt für jeden Testfall eine echte Transaktion und lässt `Spend` entscheiden.

Erwartetes Ergebnis: 8 von 8 Testfällen wie vorgesehen, Lock-Script 558 Byte. Einzelheiten in der RFC-Beilage.

`build_lease.mjs` liest das Makro `signCtxLowSFix` aus [`../pushtx-interpreter/lee-makros-bcafs-fix.sx`](../pushtx-interpreter/lee-makros-bcafs-fix.sx) (Brendan Lees Makro + BCAFS-Fix, mit seiner Erlaubnis im Repo).
