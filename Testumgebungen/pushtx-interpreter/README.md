# pushtx-interpreter

Führt SX-OP_PUSH_TX-Makros im Interpreter `Spend` aus `@bsv/sdk` gegen echte Preimages aus (RFC-0405 §5.5).

```bash
cd Testumgebungen
npm install
node pushtx-interpreter/pushtx_spend.mjs MAKROS.sx [LÄUFE]
```

## Makro-Datei selbst bereitstellen

Die Makros stammen von **Brendan Lee** (RFC-0405, Quelle 14). **Ihre Lizenz ist noch nicht angegeben, deshalb liegen sie nicht im Repository.** Wer die Prüfung nachvollziehen will, legt sie als `.sx`-Datei ab (wird von `.gitignore` erfasst) und übergibt den Pfad. Format: Blöcke `#name` … `end`, eine Zeile pro Schritt.

Lees Original enthält `#signCtxMinimal`, `#signCtx1Byte`, `#signCtx2Byte`, `#signCtx4Byte`, `#signCtxAll` und `#signCtxLowS`.

## BCAFS-Korrektur an `signCtxLowS`

`signCtxLowS` ist bei `nVersion = 1` nur in ~1/2 der Fälle gültig: `00 cat` vor `1add` erzeugt eine Zahl mit überflüssigem Vorzeichenbyte, und Transaktionen mit Version 1 verlangen minimal kodierte Zahlen.

**Die Korrektur ist eine einzige zusätzliche Operation:** `OP_BIN2NUM` nach `00 cat`. Statt

```text
00 cat 1add
```

also

```text
00 cat bin2num 1add
```

Damit: 426 Byte, 1000/1000 gültig bei `nVersion = 1`, alle manipulierten Preimages abgelehnt (`pushtx_spend.mjs`, 2. Dezember 2026). Diese eine Änderung ist eine BCAFS-Anpassung; das umgebende Makro bleibt Lees Werk.

Sobald Lee eine Lizenz nennt, kommen seine Makros mit dieser Lizenz ins Repository.
