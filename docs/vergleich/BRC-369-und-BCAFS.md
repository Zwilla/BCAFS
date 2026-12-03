# BRC-369 und BCAFS – Vergleich

**Stand: 1. Dezember 2026** (nach RFC-0101 v2.0 aktualisiert) · Verglichen: [BRC-369 „Keyed Content and Conditional Key Release“](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0369.md) (Crumbs, Elon Moist, Ty Everett, Deggen; gemergt am 28. August 2026, PR #233) mit [RFC-0101](../../RFC/RFC-0101.md), [RFC-0402](../../RFC/RFC-0402.md), [RFC-0405](../../RFC/RFC-0405.md) und der geplanten RFC-0404 „Freigabe, Auslieferung und Wiederherstellung“.

---

## 1. Kurz gesagt

BRC-369 regelt, **wie ein verschlüsselter Inhalt an viele Empfänger freigegeben wird**:
einmal verschlüsseln, das Chiffrat offen ablegen, den Schlüssel einzeln an jeden Empfänger geben, der eine Bedingung erfüllt.

BCAFS regelt bisher vor allem, **wie eine Datei gespeichert wird** (RFC-0100, RFC-0101) und **wem eine Freigabe gehört** (RFC-0405).
Wie der Schlüssel zu einem Dritten kommt, regelt [RFC-0404](../../RFC/RFC-0404.md).

**Empfehlung:** RFC-0404 baut auf BRC-369 auf, statt einen eigenen Weg zu erfinden. BCAFS übernimmt dafür vier Ideen (Abschnitt 4) und behält sein Speicherformat.

---

## 2. Was gleich ist

| Thema | BRC-369 | BCAFS |
|---|---|---|
| Einmal verschlüsseln | ein Inhaltsschlüssel `k` pro Inhalt (§2.1) | ein DEK pro Datei (RFC-0101 §4) |
| Speicher sieht nur Chiffrat | Chiffrat offen, nach Hash adressiert (§3.1) | `chunk_hash` über das Chiffrat (RFC-0101 §8) |
| Ablage | UHRP, BRC-26 (§3.1) | UHRP mit `cipher_hash` als Locator ([RFC-0105](../../RFC/RFC-0105.md)) |
| Kanonische Form | RFC 8785 (JCS), dann SHA-256, dann Signatur (§4.2) | RFC 8785 (JCS) für Manifeste (RFC-0100) |
| Stückweise prüfen | Segmente mit eigenem Tag (§2.3) | 4-KiB-Chunks mit eigenem Tag (RFC-0101 §2) |
| Grenze ehrlich benannt | wer den Schlüssel hat, kann den Klartext weitergeben (§9) | Ende des **Rechts**, nicht der Möglichkeit (RFC-0405 §8) |
| Zahlung kein Besitz | Freigabe ≠ Eigentum, Erstattung nimmt nichts zurück (§7.4) | „Eine Zahlung erzeugt keinen Besitz“ (RFC-0402) |

Die Grundhaltung ist also dieselbe. Das spricht dafür, BRC-369 zu nutzen statt daneben zu bauen.

---

## 3. Was sich unterscheidet

| Thema | BRC-369 | BCAFS | Folge |
|---|---|---|---|
| Verfahren | AES-256-GCM | v1.0: XChaCha20-Poly1305 → **v2.0: AES-256-GCM** | seit RFC-0101 v2.0 byte-kompatibel |
| IV/Nonce | fest: `salt (4 B) ‖ i (8 B)` | v1.0: zufällig, 24 Byte → v2.0: wie BRC-369 | seit v2.0 gleich |
| Schlüssel pro Stück | ein Schlüssel für alle Segmente | v1.0: HKDF pro Chunk → v2.0: ein Schlüssel pro Datei | seit v2.0 gleich |
| Hash über | **das ganze** Chiffrat (`content.hash`) | jeden Chunk, Merkle-Wurzel **und** seit v2.0 das ganze Chiffrat (`cipher_hash`) | BCAFS kann zusätzlich einzelne Chunks prüfen |
| Schlüssel aufbewahrt | beim Verleger und bei benannten Freigebenden | beim Eigentümer, gewrappt im Secure Element / Passkey (RFC-0101 §4) | BCAFS schützt den Schlüssel stärker |
| Schlüssel-Zusage | **ja**, `key.digest` vor jedem Empfänger (§2.2) | **nein** | Lücke in BCAFS |
| Freigabe an Dritte | BRC-78 + BRC-42, Protokoll `keyed content release` (§5.2) | nicht festgelegt | Lücke in BCAFS |
| Wer freigibt | benannte Freigebende mit Vollmacht, widerrufbar (§6) | nur der Eigentümer | |
| Epochen | Pflicht bei Gruppen, neuer Schlüssel bei jedem Mitgliederwechsel (§8) | im Projektstatus als RFC-0406 vorgesehen | |
| Zeitlimit | keins; eine Freigabe gilt für immer | Lease mit `valid_until` (RFC-0405) | **BCAFS ergänzt BRC-369** |
| Exklusivität | keine | genau ein Nutzer, auf der Kette durchgesetzt (RFC-0405) | **BCAFS ergänzt BRC-369** |

**Wichtig:** BRC-369 kennt **kein Ablaufdatum und keine Exklusivität**. Eine Freigabe nach BRC-369 ist wie ein Kauf: Der Empfänger behält den Schlüssel. RFC-0405 fügt genau das hinzu, was BRC-369 fehlt. Die beiden schließen sich nicht aus, sie ergänzen sich.

---

## 4. Was BCAFS übernehmen sollte

### 4.1 Schlüssel-Zusage (BRC-369 §2.2)

Der Eigentümer veröffentlicht **vor** jeder Freigabe eine signierte Zusage über den Schlüssel:

```text
key_digest = SHA-256("BCAFS key commitment v1" || DEK)
```

Damit kann ein Empfänger einen erhaltenen DEK prüfen, ohne zu entschlüsseln und ohne den Eigentümer zu fragen.

**Regeln aus BRC-369, die BCAFS mit übernehmen muss:**
- Die Zeichenkette für die Zusage muss sich von jeder Zeichenkette unterscheiden, aus der ein Schlüssel abgeleitet wird. Sonst wäre die veröffentlichte Zusage selbst ein Schlüssel (§2.2.3).
- Die Hash-Form ist Standard. Die Punkt-Form `k · G` macht die Vertraulichkeit vom diskreten Logarithmus abhängig und gilt dauerhaft öffentlich (§2.2, „harvest now, decrypt later“).

**Ort in BCAFS:** Pflichtfeld `key_digest` in jedem Manifest (RFC-0100), vor der Verschlüsselung des Manifests (Abschnitt 6).

### 4.2 Prüfung in fester Reihenfolge (BRC-369 §5.3)

1. Das Chiffrat passt zum Hash (bei BCAFS: `chunk_hash` und `merkle_root`).
2. Der DEK passt zur Zusage (`key_digest`).
3. Der DEK öffnet die Chunks (Poly1305-Tags).

Jede Stufe nennt einen anderen Schuldigen: Speicher, Freigebender oder Eigentümer. Schlägt nur Stufe 3 fehl, ist das ein öffentlicher Beweis gegen den Eigentümer (§5.4).

### 4.3 Freigabe an einen Empfänger (BRC-369 §5.2)

Statt eines eigenen Verfahrens: DEK an den Empfänger verschlüsseln nach BRC-78 mit BRC-42-Ableitung.
- eigenes Protokoll nach BRC-43: `bcafs grant release`; damit erteilt eine Wallet diese Erlaubnis getrennt von gewöhnlichen Nachrichten,
- `keyID` aus dem Objekt abgeleitet, z. B. `SHA-256(object_id ‖ grant_txid)`, damit sich eine Freigabe nicht auf ein anderes Objekt übertragen lässt.

Entschieden: eigener Name `bcafs grant release` (Abschnitt 6).

### 4.4 Neuer Schlüssel für neue Inhalte (BRC-369 §4.3, §8)

Wer einen DEK einmal erhalten hat, behält ihn. Daraus folgt für RFC-0405:
**Jede neue Version eines Objekts braucht einen neuen DEK.** Sonst öffnet der DEK einer abgelaufenen Freigabe auch die neue Version. RFC-0405 §8 Punkt 2 („keine neuen Versionen“) setzt das bisher nur über die Lieferwege durch, nicht über den Schlüssel.

---

## 5. Was BCAFS nicht übernehmen sollte

- **Benannte Freigebende, die den Schlüssel halten (§6):** BCAFS hält den DEK im Secure Element des Eigentümers. Ein Dienst, der den DEK dauerhaft hält, ist genau die Schwäche, die BRC-369 in §9 selbst beschreibt. Für BCAFS höchstens als Option, mit Hinweis auf dieses Risiko.
- **Preis- und Zahlungsprofil (§7):** gehört nicht in den BCAFS-Kern („Dateisystem, keine Bank“). Wer verkaufen will, nutzt BRC-369 §7 direkt; BCAFS verweist darauf über `settlement_ref`.

---

## 6. Entscheidungen des Maintainers (1. Dezember 2026)

| Frage | Entscheidung |
|---|---|
| BRC-369-Kompatibilität (Verkauf über BRC-369-Wallets) | **Optionale Erweiterung**, nicht Teil des Kerns |
| Protokollname für die Übergabe | **eigener Name** `bcafs grant release` (BRC-43, Sicherheitsstufe 2), Übergabe nach BRC-78/BRC-42 |
| Zeichenkette der Zusage | `BCAFS key commitment v1` |
| `key_digest` im Manifest | **Pflichtfeld in jedem Manifest** |

Begründung zum Pflichtfeld: Die Zusage steht ab dem ersten Tag fest und ist für alle späteren Empfänger dieselbe. Steht sie erst in einer Freigabe, könnte sie bei jeder Freigabe anders sein; der Eigentümer könnte unbemerkt verschiedene Schlüssel ausgeben.

Begründung zum eigenen Namen: `keyed content release` setzt nach BRC-369 §5.2 einen `keyID` aus der `content id` eines BRC-369-Descriptors voraus. BCAFS-Objekte haben im Kern keinen solchen Descriptor. Die optionale Erweiterung nutzt für ihre Export-Objekte den Namen aus BRC-369.

**Verschlüsselung:** RFC-0101 wird auf das Segmentformat von BRC-369 umgestellt (**AES-256-GCM**, entschieden am 1. Dezember 2026). Umgesetzt in [RFC-0101 v2.0](../../RFC/RFC-0101.md): Das Chiffrat ist byte-identisch mit BRC-369, die optionale Erweiterung braucht keine zweite Kopie, nur den Descriptor. Die frühere Einschätzung („Wechsel lohnt sich nicht“) ist damit überholt.

---

## 7. Nebenbefund: BRC-234 und die Lease-Varianten

[BRC-234](https://github.com/bsv-blockchain/BRCs/blob/master/opinions/0234.md) (Ty Everett, PR #348) schlägt einen gemeinsamen Zeitplan vor, nach dem Indexer ihre **kostenlose** Abdeckung ab Block 1 000 000 schrittweise einschränken. Ab Stufe 13 deckt sie nur noch Transaktionen mit **`nVersion = 1`** ab.

Für RFC-0405 heißt das: Die kleinen Any-S-Varianten von Lee brauchen `nVersion ≠ 1` (Relax) und fielen später aus dem kostenlosen Index. BRC-215 (`PART_A`) und `signCtxLowS` arbeiten mit `nVersion = 1`. Das stützt die bisherige Standardwahl. BRC-234 ist eine Meinung (Ordner `opinions/`), keine Konsensregel; die Gültigkeit der Transaktionen ändert sich nicht.

Eingetragen in [RFC-0405 §5.5](../../RFC/RFC-0405.md).

---

## 8. Quellen

1. Crumbs, Elon Moist, Ty Everett, Deggen, „BRC-369: Keyed Content and Conditional Key Release“, BRCs-Repository der BSV Association, [peer-to-peer/0369.md](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0369.md), Stand 24. November 2026 (Commit `87bdb58`).
2. T. Everett, „BRC-234: A Shared Schedule for Reducing Free Blockchain Index Coverage“, [opinions/0234.md](https://github.com/bsv-blockchain/BRCs/blob/master/opinions/0234.md).
3. BRC-26 (UHRP), BRC-42, BRC-43, BRC-52, BRC-78, BRC-94, alle im BRCs-Repository; von BRC-369 als Grundlage genannt (§ „Prior Art“).
4. BRCs-Repository, Lizenz Apache 2.0 und Datei `PATENTS` (PRs #379, #381, 11. November 2026): Übernahme von Ideen und Text ist mit Namensnennung möglich.
