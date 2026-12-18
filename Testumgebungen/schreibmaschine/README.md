# Schreibmaschine: kleinster Prototyp (IDEA-037)

**Status:** Skizze, **nicht normativ**. Es gibt keinen RFC dazu; erst die RFCs, dann die Implementierung ([ADR-0013](../../docs/decisions/0013-erst-rfcs-dann-implementierung.md)). Umsetzung von Schritt 2 aus [Die Schreibmaschine §9](../../Ideen-Werkstatt/Die-Schreibmaschine-Code-als-adressierte-Bloecke.md).

**Frage:** Lässt sich eine Funktion in Token zerlegen, je Token über SHA-256 adressieren, als Manifest speichern und aus dem Manifest **byte-identisch** zurückbauen?

## Regeln dieses Prototyps

| Teil | Regel |
|---|---|
| Token | Zeilenende (`\r\n`, `\n`), Leerraum (`[ \t]+`), Zeilenkommentar, Zeichenkette in `"…"` oder `'…'`, Bezeichner, Zahl, die Operatoren `=== !== >= <= && \|\| =>`, sonst ein einzelnes Zeichen (Codepunkt). **Jedes Byte gehört zu genau einem Token**, auch Leerraum und Kommentare. |
| Block | UTF-8-Bytes eines Tokens |
| Adresse | `SHA-256(Block)`, Hex in Kleinbuchstaben (wie die File-ObjectID, RFC-0102 §7). Ein eigener ObjectID-Typ für Code-Blöcke ist nicht festgelegt. |
| Manifest | `{ format, source_object_id, blocks: [Adresse, …] }`, Reihenfolge = Quelltext |
| `manifest_hash` | `SHA-256(JCS(Manifest))` (RFC-0100 §4, RFC-0102 §8) |
| Lesen | Jeden Block erst gegen seine Adresse prüfen, dann aneinanderhängen, dann das Ergebnis gegen `source_object_id` prüfen |

## Aufruf

```bash
cd Testumgebungen
node schreibmaschine/build_schreibmaschine.mjs           # 15 Prüfungen
node schreibmaschine/build_schreibmaschine.mjs --write   # schreibt referenz_schreibmaschine.json
python3 ../tools/schreibmaschine_gegenprobe.py           # Gegenprobe, eigener Tokenizer und eigenes JCS
```

## Ergebnis (17. Dezember 2026)

- Node: **15/15**. Python-Gegenprobe: **6/6**, gleiche Adressliste und gleicher `manifest_hash`.
- Probe der Gegenprobe: Ein gefälschter Block (`if` → `iF`) in einer Kopie von `referenz_schreibmaschine.json` lässt Prüfung 4 und 5 fehlschlagen (Ausgabe 4/6, Exit 1).

```text
manifest_hash   = eff368732ae302b9c9a118b720a5ce98b8b53b28241ce916f3be76371f2fc0dc
beispiel.js     = 252 Byte, 70 Token, 27 eindeutige Blöcke (170 Byte)
Manifest (JCS)  = 4842 Byte
```

| Nr. | Prüfung | Ergebnis |
|---|---|---|
| 01–04 | Token decken jedes Byte ab; Rückbau byte-identisch; passt zu `source_object_id`; jeder Block passt zu seiner Adresse | OK |
| 05 | Beide `if` sind derselbe Block (Deduplizierung) | OK |
| 06 | `manifest_hash` ist reproduzierbar | OK |
| 07 | Gefälschter Block wird vor der Nutzung abgelehnt (`BLOCK_HASH` an der ersten Fundstelle) | OK |
| 08 | Fehlender Block wird gemeldet (`BLOCK_MISSING`) | OK |
| 09 | Zwei vertauschte Adressen: anderer `manifest_hash`, Rückbau scheitert an `SOURCE_HASH` | OK |
| 10 | Ein zusätzliches Leerzeichen ändert genau eine Position; kein neuer Block, weil `"  "` schon existiert | OK |
| 11 | Umbenennen von `hoehe` ändert beide Fundstellen und braucht genau einen neuen Block | OK |
| 12, 15 | UTF-8 mit 2 und 4 Byte je Zeichen (`ö`, Emoji) bleibt byte-genau | OK |
| 13 | CRLF-Quelltext wird byte-identisch zurückgebaut, hat aber eine andere `source_object_id` | OK |
| 14 | Leerer Quelltext: leeres Manifest, `source_object_id` = SHA-256 von nichts | OK |

## Befunde

1. **Der Rückbau ist byte-identisch.** Bei jedem geprüften Fall ergab das Aneinanderhängen der Blöcke wieder den Quelltext.
2. **Das Manifest ist 19-mal so groß wie der Quelltext** (4 842 B zu 252 B), weil jede Adresse 64 Hex-Zeichen hat und ein Token im Mittel 3,6 Byte. Token als Granularität ist für die Speicherung damit ungeeignet. Die Deduplizierung spart 82 Byte Blöcke, das Manifest kostet fast das Sechzigfache. Das stützt den offenen Punkt „mehrere Ebenen“ aus §6 der Skizze: Funktions-Manifeste mit eigener Adresse, darüber das Programm-Manifest.
3. **Leerraum ist Inhalt.** Ein Leerzeichen mehr ändert das Manifest (Prüfung 10). Gewollt ist das für die byte-genaue Prüfung; für die Lesbarkeit der Adressen müsste Formatierung getrennt werden. Das bleibt offen (§6 der Skizze).
4. **Die Deduplizierung liegt im Store, nicht im Manifest.** Gleiche Token haben dieselbe Adresse, das Manifest nennt sie aber an jeder Stelle neu.
5. **Nicht geprüft:** Verschlüsselung der Blöcke (RFC-0101), die Ablage auf einer Platte (`format ssd --bcafs`), Funktions-Ebenen und der Editor mit grünem Rahmen.
