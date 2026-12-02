# CodeBlocks

Skizzen und Beispiele zu BCAFS. Kein lauffähiger Code.

| Datei | Inhalt |
|---|---|
| `aa_bcafs_object.h` | Header-Skizze: Objekt-Metadaten, Event-Typen (RFC-0001 §4.2), create/transfer/invalidate |
| `Beispiel-Kompositions_Manifest_vereinfacht.json` | Beschreibt `aa_bcafs_object.h` als Folge benannter Segmente |

## Kompositions-Manifest

Das Kompositions-Manifest ist **kein** Bestandteil der RFCs, sondern ein Gedankenexperiment: Eine Datei wird als Folge inhaltsadressierter Segmente beschrieben, damit gleiche Code-Blöcke in mehreren Dateien nur einmal gespeichert werden müssen.

Konventionen im Beispiel:

- `hash`: SHA-256 über die Bytes des Segments, Hex lowercase (wie RFC-0100).
- `range`: absolute Byte-Offsets in der Datei, halboffen `[start, end)`. Die Segmente liegen lückenlos hintereinander und decken die ganze Datei ab (`0` bis `size`).
- `content_hash`: SHA-256 über die gesamte Datei (RFC-0100 §15).
- `merkle_root`: `null`. Der Merkle-Root wird nach RFC-0101 §10 (RFC 6962) über die **verschlüsselten** Chunks gebildet und hängt vom DEK und vom Salt der Datei ab, die dieses Beispiel nicht festlegt. Ein berechnetes Beispiel mit festem Test-DEK steht in [Testvektoren-0100-0102.md](../RFC/Testvektoren-0100-0102.md) (TV-0101-001, -002).

Die Werte gelten für `aa_bcafs_object.h` im Stand von Commit `daa4014`. Wer den Header ändert, muss das Manifest neu berechnen.

### Nachprüfen

```bash
cd CodeBlocks
sha256sum aa_bcafs_object.h                              # content_hash
head -c 334 aa_bcafs_object.h | tail -c +144 | sha256sum # Segment [143, 334)
```

Allgemein für ein Segment `[start, end)`: `head -c <end> aa_bcafs_object.h | tail -c +<start+1> | sha256sum`.
