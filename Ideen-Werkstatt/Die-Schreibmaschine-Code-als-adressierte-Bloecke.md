# Die Schreibmaschine – Code als Kette inhaltsadressierter Blöcke

**Stand:** 16. Dezember 2026
**Status:** Gedanken-Skizze / Arbeitsdokument – noch kein RFC, noch keine Spezifikation
**Idee:** Michael Z. (Zwilla)
**Redaktion dieser Fassung:** Claude (Anthropic), nach Diktat/Gespräch mit Michael; keine Behauptung eigener Urheberschaft an der Idee
**Einordnung:** Anwendung von BCAFS *Content Addressing und Manifest* (RFC-0100/0102/0103) und *Chunk* (RFC-0101) auf **Quellcode** statt auf Dateien. Kandidat für einen Ideenkatalog-Eintrag (vorgeschlagen: IDEA-037).

---

## 1. O-Ton (unverändert)

> „Wir bauen eine Schreibmaschine, ich programmiere eine Funktion ganz normal, beim Speichern werden die passenden Blöcke einer SSD ausgesucht und es wird für eine Funktion — Beispiel: da Wort `if` steht in Block xy auf der deterministischen Adresse xy. Die Platte wird formatiert in Abschnitte wie die Adressen und deren Reihenfolge. Das — hmm, stell dir das vor — du liest wie ein menschlicher Leser einen Code, um jede Funktion ein grüner Rahmen, dezent, der hovert: `1xasg…`. Unser Programm besteht in der Zusammenkettung der Daten hinter den Adressen, die wiederum die Blöcke der Platte sind."

Dieses Dokument hält den Gedanken fest und ordnet ihn in BCAFS ein. Es verändert die Idee nicht, es strukturiert sie.

---

## 2. Der Kern in einem Satz

> **Quellcode wird nicht als Datei aus Bytes gespeichert, sondern als geordnete Liste von Inhaltsadressen. Hinter jeder Adresse liegt ein Block auf der Platte; das Programm ist die Zusammenkettung der Daten hinter diesen Adressen, in ihrer Reihenfolge.**

Das ist exakt das BCAFS-Leitprinzip, auf Code angewandt: *Die Adresse verankert, was ein Code-Baustein ist; der Speicher hält den Baustein; das Manifest (die Reihenfolge der Adressen) bestimmt, welches Programm gemeint ist.*

---

## 3. Die drei Bausteine

### 3.1 Deterministische Adresse je Code-Einheit
Jede Code-Einheit — zunächst gedacht als **Wort/Token** (`if`, ein Bezeichner, eine Klammer), später vielleicht als **Funktion** oder **Anweisung** — bekommt eine **deterministische Adresse aus ihrem Inhalt** (Hash = Content Addressing, RFC-0102). Gleicher Inhalt ⇒ gleiche Adresse ⇒ **genau ein Block**.

Folgen daraus:
- **Deduplizierung von Natur aus:** jedes `if` im ganzen System ist derselbe Block. Die Platte speichert jede eindeutige Code-Einheit **einmal**.
- **Integrität von Natur aus:** ändert jemand den Block hinter einer Adresse, ändert sich sein Hash → er passt nicht mehr zur Adresse im Manifest → sofort erkennbar.

### 3.2 Die Platte *ist* der Adressraum
„Die Platte wird formatiert in Abschnitte wie die Adressen und deren Reihenfolge." Die Speicher-Geometrie bildet den **Adressraum** ab: ein Block liegt an der Stelle, die seine Inhaltsadresse vorgibt. Der Speicher ist damit ein **inhaltsadressierter Blockspeicher** (BCAFS Chunk-Ebene, RFC-0101: Blöcke mit `chunk_hash`, verschlüsselt AES-256-GCM, IV = `salt‖index`). Welcher physische Datenträger das hält, ist — wie in BCAFS — austauschbar.

### 3.3 Das Programm = Manifest = Kette der Adressen
Ein Programm ist ein **Manifest** (RFC-0100/0103): eine **geordnete Liste von Adressen**. „Laufen"/„Lesen" heißt: die Daten hinter den Adressen **in Manifest-Reihenfolge aneinanderhängen** → daraus entsteht wieder der vollständige Quelltext, den eine normale Toolchain übersetzt/ausführt.

Eine neue Code-Version ist ein **neues Manifest**, das überwiegend **dieselben Blöcke** wiederverwendet — git-ähnlich, aber auf der Ebene einzelner Code-Einheiten statt ganzer Dateien.

---

## 4. Die „Schreibmaschine" (Bedienoberfläche)

Für den Menschen bleibt es **ganz normales Programmieren**:
- Du schreibst eine Funktion wie immer.
- **Beim Speichern** zerlegt die Schreibmaschine den Code in Einheiten, berechnet je Einheit die Adresse, legt neue Blöcke an (vorhandene werden wiederverwendet) und speichert das **Manifest** (die Adresskette).
- Beim **Lesen** siehst du den Code als Code — aber um jede Funktion liegt ein **dezenter grüner Rahmen**, der beim **Hover** die Adresse zeigt (z. B. `1xasg…`).

Du **liest wie ein menschlicher Leser**, doch jede Einheit ist transparent eine Inhaltsadresse. Der grüne Rahmen macht das Unsichtbare sichtbar: *das hier ist nicht nur Text, das ist ein verankerter, prüfbarer Baustein.*

---

## 5. Warum das zur Sicherheitsfrage von vorhin passt

Die offene Frage war: **„Woher weiß ich, dass die nächste Funktion die echte ist?"**

In diesem Modell ist die Antwort **ins Format eingebaut**:
- Jede Funktion ist ihre Inhaltsadresse. Eine „andere" Funktion hat zwangsläufig eine **andere Adresse**.
- Das Programm ist das verankerte Manifest. Eine untergeschobene Funktion passt **nicht** zur Adresse an dieser Stelle → sie wird erkannt, bevor sie läuft.
- Provenienz je Baustein: über History Book / Besitzer lässt sich sagen, **wer** welchen Block eingebracht hat.

**Grenze (ehrlich, wie im Gespräch):** Das sichert **Echtheit und Herkunft des Codes**. Es macht einen **kompromittierten Host** nicht sauber — wer zur Laufzeit den Speicher kontrolliert, sieht den zusammengesetzten Code trotzdem. Die Wurzel des Vertrauens bleibt die Verankerung (Blockchain-Manifest) plus Hardware; die Schreibmaschine liefert die *Prüfbarkeit*, nicht die *Unverletzlichkeit der Laufzeit*.

---

## 6. Offene Punkte (ehrlich)

- **Granularität:** Token (`if`), Anweisung, oder Funktion? Feiner = mehr Dedup + feinere Prüfbarkeit, aber mehr Manifest-Overhead. Vermutlich mehrere Ebenen (Token-Blöcke, gebündelt zu Funktions-Manifesten, gebündelt zum Programm-Manifest — ein Merkle-Baum über den Code).
- **Semantik vs. Syntax:** Der Block `if` ist reine Syntax; *Bedeutung* entsteht erst aus Reihenfolge und Kontext der Kette. Zwei gleich aussehende Blöcke mit unterschiedlicher Bedeutung sind derselbe Block — die Bedeutung steckt im Manifest, nicht im Block.
- **Bearbeiten über unveränderlichen Blöcken:** Editieren erzeugt neue Blöcke + neues Manifest; alte Blöcke bleiben (Historie/Undo kostenlos). Müllabfuhr (unerreichbare Blöcke) ist zu klären.
- **Formatierung/Whitespace, Kommentare, Reihenfolge-Stabilität:** Was zählt zum Inhalt einer Einheit? (Sonst springt die Adresse bei jedem Leerzeichen.)
- **Toolchain:** Die Zusammenkettung rekonstruiert Quelltext → normaler Compiler. Oder direkt auf der Kette arbeiten (AST als Manifest)?
- **Performance:** Hash + Block-Lookup je Einheit; Caching nötig. Der grüne Rahmen braucht eine Zuordnung Einheit ↔ AST-Knoten im Editor.

---

## 7. Die Platte einrichten: `format ssd --bcafs --xpub … --blocksize …`

O-Ton Michael: *„das heißt mein `format ssd --bcafs --xpub 345098… --blocksize xy`"*. Genau — das ist das **`mkfs.bcafs`** dieses Modells: Es macht aus einer rohen SSD den besitzergebundenen, inhaltsadressierten Block-Store, in den die Schreibmaschine künftig schreibt.

**Was dabei geschrieben wird (Superblock):**
- Magic + Version, **Blockgröße** (`--blocksize`), Hash-/Adressfunktion, `salt` (für IV = `salt‖index`, RFC-0101), **Besitzer-xpub** (`--xpub`), ein zunächst leerer **Manifest-Root**.
- Der Datenträger wird „in Abschnitte wie die Adressen und deren Reihenfolge" gelegt (dein O-Ton aus §1): das Layout **ist** der Adressraum.

**Die Flags:**

| Flag | Bedeutung | Wichtige Nebenwirkung |
|---|---|---|
| `--bcafs` | formatiere als BCAFS-Block-Store statt ext4/… | der Store spricht Adressen, nicht Dateinamen |
| `--xpub 345098…` | bindet den Store an eine **Besitzer-Identität** (BCAFS Ownership); aus dem xpub lassen sich Objekt-/Block-Adressen **deterministisch ableiten**, ohne den privaten Schlüssel | Der xpub ist **öffentlich** — er identifiziert und adressiert, er **entschlüsselt nicht**. Der eigentliche Daten-Schlüssel (DEK) wird wie in BCAFS im **Secure Element** entpackt, nicht aus dem xpub gewonnen. (Die Host-/Hardware-Trennung von vorhin.) |
| `--blocksize xy` | Chunk-Größe der Blöcke | klein = mehr Dedup (viele geteilte `if`) + mehr Metadaten-Overhead; groß = weniger Overhead, weniger Dedup. Fix oder inhaltsabhängig (Content-Defined Chunking) zu entscheiden |
| `ssd` (Ziel) | welcher Datenträger | austauschbar — in BCAFS ist Speicher ein Dienst |

**Offene, ehrliche Punkte dazu:**
- **Dedup ↔ Verschlüsselung widersprechen sich:** Verschlüsselt man Blöcke pro Besitzer, sind zwei gleiche `if`-Blöcke nicht mehr byte-gleich → keine globale Dedup mehr. Umgekehrt erlaubt „konvergente Verschlüsselung" (Schlüssel aus dem Inhalt) Dedup, verrät aber, dass zwei Parteien denselben Baustein haben. Das ist eine bewusste Designentscheidung (vgl. Datenschutz IDEA-023).
- **Mehrere xpubs / geteilte Blöcke:** Dürfen Besitzer sich Blöcke teilen? Dann Dedup über Besitzergrenzen vs. Vertraulichkeit abwägen.
- **Der Manifest-Root selbst** sollte verankert werden (Blockchain), sonst ist der *Wurzelzeiger* die ungeprüfte Stelle.
- **Seit ADR-0027: `--xpub` ist NICHT der Identitätsanker.** Der Satz „bindet den Store an eine Besitzer-Identität" in der Flag-Tabelle oben ist überholt. Nach [ADR-0027](../docs/decisions/0027-identitaetsanker-geldquelle-backup-getrennt.md) gibt es keine „identitätsgebundene Adresse" mehr; die Person steckt allein in einem **gesalzenen eID-Commitment in der ROOT-Genesis**. Der `--xpub` darf höchstens den Store an einen **operativen Schlüssel** binden (Adressierung/Ownership im BCAFS-Sinn), nie an die Person. Details in §8.4.

## 8. Vor dem Formatieren: TPM-Nachweis + Besitzer-Signatur (Aufnahme ins Portfolio)

O-Ton Michael: *„das Format-Programm stoppt und fordert erst einmal einen TPM-Nachweis, höchst qualifiziert; dieser wird vom Priv signiert, und die Platte nehme ich damit in mein Portfolio auf."*

Das macht aus `format` keine stille Aktion mehr, sondern eine **Zeremonie**. Bevor **irgendein** Block geschrieben wird, hält das Programm an und verlangt zwei unabhängige Wurzeln:

**Ablauf:**
1. **Stopp.** Keine Formatierung ohne Nachweis.
2. **TPM-Nachweis (höchst qualifiziert).** Die Maschine erbringt einen *high-assurance* Attestations-Nachweis. „Höchst qualifiziert" heißt konkret:
   - **Geräte-Echtheit:** EK-Zertifikatskette bis zum TPM-Hersteller (dieses TPM ist echt).
   - **Plattform-Zustand:** ein **PCR-Quote** (`TPM2_Quote`), signiert mit einem **Attestation Key (AK)**, über einen festgelegten PCR-Satz (Measured Boot) → *in welchem Boot-Zustand* die Maschine ist.
   - **Frische:** ein **Nonce** gegen Wiedereinspielung (sonst ließe sich ein alter, sauberer Nachweis recyceln).
3. **Besitzer-Signatur — erbracht vom Husky-Root (Secure Element).** Nicht ein Priv auf dem Host signiert, sondern der **Husky-Root** (siehe §8.1). Er signiert eine Aussage, die TPM-Nachweis + Ziel-Store (Manifest-Root/Geräte-ID) + Nonce umschließt → *„Ich, Besitzer X, nehme diese Platte in diesem Plattform-Zustand als mein Eigentum an."*
4. **Aufnahme ins Portfolio.** Daraus entsteht ein **Enrollment-Datensatz** — ein besitzergebundenes Objekt im Portfolio (BCAFS Ownership + History Book), verankert, damit später **prüfbar**: wer, welche Platte, welcher TPM, welcher Zustand, wann.

> **Nachtrag seit 15./16.12. (ADR-0025/0026):** Schritt 3 ist keine einzelne Besitzer-Signatur mehr, sondern eine **ROOT-Handlung mit Quorum 2 von 3** (ADR-0025). Schritt 4 ist eine **Register-Änderung** und **verbraucht deshalb einen ROOT-Schlüssel** mit Pflicht-Rotation danach (ADR-0026) — anders als das spätere Speichern in der Schreibmaschine, das als Dateioperation **keinen** Schlüssel verbraucht. Die genaue Ableitung steht in §8.4, die Felder in §8.5.

### 8.1 Die Signatur macht der Husky-Root

Quelle: `~/IdeaProjects/husky` → `lab/HUSKY/lab/husky-root/src/main.rs`. Der Husky-Root ist eine **Ledger-App im Secure Element** mit einem **eigenen, nicht aus dem Seed abgeleiteten** secp256k1-Schlüssel, der das SE nie verlässt. Genau das löst den Fallstrick aus §8 („der Priv muss in Hardware signieren"): Der private Schlüssel existiert nie im Host-RAM.

Sein Signaturschema — unmittelbar als Enrollment-Signatur verwendbar:

- **Schlüssel im SE:** App-privater Skalar in der NVM (`AtomicStorage`), mit Hardware-RNG erzeugt, gegen 0 und Kurvenordnung geprüft; **kein Kommando exportiert ihn oder signiert rohe Daten**.
- **Domänentrennung:** signiert wird nicht ein nackter Fremd-Hash, sondern `SHA-256( DOMAIN ‖ root_pub33 ‖ nutzlast )`. Für Besitznachweise `DOMAIN = "HUSKY-ROOT-LAB-POP-v1\0"`, für Rechteabgaben `"HUSKY-ROOT-LAB-DELEGATION-v1\0"`. Das verhindert Signatur-Wiederverwendung über Protokolle hinweg.
- **Deterministisch (RFC 6979)** + **Selbstverifikation** vor dem Senden; Antwort `root_pub33 ‖ len ‖ DER`.
- **Pflicht-Bestätigung am Gerät** (`NbglReview` zeigt Root-Pubkey + Challenge) — menschliche Freigabe auf dem Ledger-Schirm, nicht auf dem Host.
- **Delegation-Record v1** trägt bereits die passenden Felder: `action, purpose, curve, subject, epoch, delay_s, reference, attestation, nonce, scope`.

**Zuordnung Enrollment → Husky-Delegation-Record:**

| Enrollment-Bedarf | Feld im Husky-Record |
|---|---|
| hochwertiger TPM-Nachweis (PCR-Quote-Hash) | `attestation` (32 B) |
| Frische gegen Replay | `nonce` + `epoch` |
| welche Platte/welcher Store | `subject` / `reference` (z. B. Manifest-Root) |
| worauf begrenzt (z. B. „nur Formatieren") | `scope` (z. B. `bcafs.format`) |
| wer (Besitzer-Wurzel) | `root_pub33` = Husky-Root-Pubkey |

**Ehrlich einzuordnen:**
- Die aktuelle App ist ausdrücklich eine **Laborfassung** (Domain- und Bildschirmtexte sagen „LAB", „Not an authority grant", „Sign test proof?"). Das **Schema** taugt als Vorbild; die App ist noch kein produktiver Autoritätsgeber.

### 8.2 Richtung der Vertrauenskette — in den Unterlagen bereits beantwortet

Quelle: `husky-root/DELEGATION.md` (+ `README.md`). Die in §8.1 offen gelassene Frage ist dort entschieden:

```
HUSKY ROOT (Ledger, secp256k1, verlässt das Gerät nie)
  └─ signiert einen angezeigten Delegations-Record: „Schlüssel K darf Zweck P in Scope S, Epoch E"
       └─ K (z. B. StrongBox-Schlüssel) tut die eigentliche Arbeit
```

- **Der Husky-Root IST die Autoritätswurzel** — ein unabhängiger, **nicht aus den 24 Wörtern ableitbarer** SE-Schlüssel. Vertrauen fließt **von ROOT nach unten** (ROOT *APPROVEt* untergeordnete Schlüssel), nicht von einer Wallet-`--xpub` nach oben. ROOT signiert **nie** rohe Hashes, APKs oder Wallet-Transaktionen — nur angezeigte Records.
- **Folge für die Format-Zeremonie:** Der **operative Schlüssel der Maschine/des Stores** ist der **`subject` K**; dessen TPM-/StrongBox-Kette steckt in `attestation` (= SHA-256 der Attestation-Chain **des Subject-Keys**). **ROOT APPROVEt** K mit passendem `purpose`/`scope` → dieser signierte Record **ist** die Aufnahme ins Portfolio. Store-Besitz hängt damit an ROOT bzw. an dem von ROOT freigegebenen K; der Wallet-`--xpub` ist davon getrennt.

**Zwei harte Vorgaben aus den Unterlagen, die nicht übergangen werden dürfen:**
- **„Sign BCAFS Record" braucht eine eigene Domain** und ist derzeit *disabled/not implemented*. Die heutige `purpose`-Liste kennt nur `APK_SIGN` und `RELEASE_MANIFEST`. Ein BCAFS-Enrollment ist also ein **noch zu definierender** Record-Typ mit eigener Domänentrennung, nicht der generische LAB-Delegation-Record.
- **„No authority registration before recovery":** Bevor irgendeine produktive Autorität (auch ein BCAFS-Enrollment) vergeben wird, muss **SSKR-Backup/Recovery des ROOT verifiziert** sein — sonst bedeutet ein verlorener Lab-Ledger den **unwiederbringlichen** Verlust der Autorität. SSKR ist aktuell *not implemented*.

**Zwei Hardware-Wurzeln, die sich gegenseitig binden:**
- **TPM** = *Zeuge* der Plattform (Gerät + Boot-Zustand) — **keine ROOT-Befugnis** (BCAFS ADR-0021, siehe §8.3).
- **Priv (im Secure Element / Hardware-Wallet)** = Wurzel des *Besitzers*.
- Die Co-Signatur verknüpft „diese Maschine, dieser Zustand" mit „mein Eigentum" — die Platte ist danach nicht nur beschriftet, sondern **nachweislich eingeschrieben**.

**Ehrliche Grenzen:**
- Ein PCR-Quote belegt **Messwerte**, nicht die Abwesenheit *jeder* Schadsoftware; ein tiefer Firmware-Befall kann in engen Grenzen täuschen. Aber er **erkennt** die üblichen Persistenz- und Boot-Manipulationen — genau das Werkzeug gegen „der Wurm ist schon drin".
- Die Besitzer-Signatur muss **in Hardware** entstehen (SE/Hardware-Wallet). Signiert der Priv auf einem möglicherweise verseuchten Host, kann die Signatur selbst gefälscht werden — dann ist die Zeremonie wertlos.
- **Geräte-Identität der Platte:** In BCAFS bereits entschieden (ADR-0022, siehe §8.3): Platten weisen sich per **SPDM** (DMTF DSP0286) aus und werden von der ROOT als **Zeugen** ins Register getragen; wo SPDM fehlt, bleibt der Fall offen. Der **formatierte Store** wird zusätzlich über seinen Manifest-Root-Hash gebunden. (Meine frühere TCG-Opal-Vermutung ist damit überholt.)

### 8.3 In BCAFS normativ bereits entschieden (ADR-0021, ADR-0022, ADR-0004)

Quellen: `docs/decisions/0021-zwei-ebenen-nur-ledger-als-root.md`, `0022-durchlaufadresse-seed-backup-platten-als-zeugen.md`, `0004-recovery-pflicht-genesis.md`. Sie bestätigen die Richtung aus §8.2 **und korrigieren zwei Annahmen von mir**:

- **Zwei Ebenen; ROOT nur aus Ledgern (ADR-0021).** Nur im Ledger-SE erzeugte Schlüssel sind ROOT; nur sie gründen, setzen die untere Ebene (RFC-0301) ein und erteilen Rechte. **Wörtlich: „TPM-Schlüssel von Rechnern und Geräteschlüssel von HUSKY erhalten keine ROOT-Befugnis."** → Das **TPM ist Zeuge des Plattform-Zustands, nicht Besitzer**. (Korrigiert meine §8-Formulierung „TPM = Wurzel des Besitzers".)
- **Platten bezeugen sich selbst; die ROOT trägt sie ins Register ein (ADR-0022).** Genau dein „Platte ins Portfolio aufnehmen": *„Die ROOT trägt jede Datenplatte und jede Sicherungsplatte mit ihrem Geräteschlüssel als Zeugen ein."* Eine Platte weist sich über **SPDM** (DMTF DSP0286, NVMe Security Send/Receive) aus — Geräteschlüssel + Herstellerzertifikat. Grenzen laut ADR-0022: SPDM signiert nur SPDM-Nachrichten (keine beliebigen Daten), Kurven meist P-256/P-384, verbreitet v. a. bei Server-SSDs; die Signatur bezeugt **das Laufwerk, nicht die Datenintegrität** — Letztere belegen die BCAFS-Hashes. (Korrigiert meine TCG-Opal-Vermutung.)
- **Nur verschlüsselte Daten auf der Platte; Dateischlüssel liegen nicht darauf** (ADR-0022) — deckt sich mit der Host-/SE-Trennung.
- **Weitere Speicherziele (ADR-0022):** BCAFS kann auf Wunsch **zwei Platten gleichzeitig** spiegeln, und die **Blockchain** ist ein weiteres Ziel (weist sich über Blockköpfe + Merkle aus). Warnung dort: Spiegelung ist keine Versionssicherung — nur die signierte, fortlaufende BCAFS-Historie schützt vor Löschbefehl/Fehler/Erpressersoftware.
- **Recovery-Pflicht (ADR-0004):** Jede Seite außer DELETE trägt `recovery_authority` + `recovery_deadline`; ohne Recovery friert ein Buch nach Schlüsselverlust ein. Entspricht „No authority before recovery" aus husky.

**Einordnung für die Format-Zeremonie:** Der Besitzer an der Spitze ist eine **Ledger-ROOT**. TPM-Nachweis (Plattform) und SPDM-Platten-Signatur (Laufwerk) sind **Zeugen** darunter, ohne ROOT-Befugnis. Die ROOT trägt die Platte als Zeugen ins Register — das **ist** die Aufnahme ins Portfolio. Der Wallet-`--xpub` bleibt davon getrennt.

### 8.4 Seit dem 15./16. Dezember normativ nachgezogen (ADR-0025, ADR-0026, ADR-0027)

Quellen: `docs/decisions/0025-voreinstellung-alles-zwei-von-drei.md`, `0026-wegwerfregel-registeraenderung-verbraucht-schluessel.md`, `0027-identitaetsanker-geldquelle-backup-getrennt.md` (+ `RFC/RFC-0302`). Diese Beschlüsse präzisieren die Format-Zeremonie an drei Stellen und machen zwei meiner Formulierungen aus §7/§8 überholt.

**(a) ADR-0027 — es gibt keinen „Besitzer-`--xpub`" als Identitätsanker.** Ich hatte Identität, Geldquelle und Backup in einer Adresse vermischt. ADR-0027 trennt sie:

| Rolle | Was es ist | Wo es steht |
|---|---|---|
| **Identitätsanker** | gesalzenes eID-Commitment, Salt privat (ADR-0019) | ROOT-Genesis |
| **Geldquelle** | ephemere Durchlaufadresse, danach vernichtet (ADR-0022) | nur in der Gründungstransaktion |
| **Letztes Backup** | Ledger-Seed-Adresse, die die Durchlaufadresse auflud (ADR-0022) | einen Schritt zurück auf der Kette |

Für die Schreibmaschine: Der `--xpub` bindet den Store höchstens an einen **operativen Schlüssel** (Ownership/Adressierung), **nie** an die Person. Die Personenbindung leistet allein das Commitment in der ROOT-Genesis. (Korrigiert §7.)

**(b) ADR-0026 — Aufnehmen kostet einen ROOT-Schlüssel, Speichern nicht.** Zwei Klassen, und genau diese Ökonomie macht das Modell alltagstauglich:
- **Register-Änderung** (Platte als Zeugen aufnehmen = dein „ins Portfolio") → verbraucht **einen ROOT-Schlüssel**; danach **Pflicht-Rotation** (K5: A0 → A1). Eine Aufnahme **ohne** Rotation ist ungültig.
- **Dateioperation** (die Schreibmaschine speichert ein neues Manifest) → verbraucht **keinen** ROOT-Schlüssel.

**(c) ADR-0025 — die Aufnahme braucht ein Quorum 2 von 3.** Die Platten-Aufnahme ist eine ROOT-Handlung → Voreinstellung **2 von 3 Ledgern** (ADR-0023), nicht eine einzelne Signatur wie in §8 Schritt 3 skizziert. Privatpersonen dürfen senken (ADR-0024), Unternehmen nach Stand der Technik.

**(d) RFC-0302 (nur Hintergrund).** Der Schlüssel des *letzten* Backups wird nie rotiert und liegt am längsten offen → hashbasiertes Einmal-Schloss (Lamport/WOTS+). Betrifft die Schreibmaschine nicht direkt, erklärt aber, warum die Rolle „letztes Backup" aus (a) gesondert geschützt wird.

### 8.5 Der Enrollment-/Register-Datensatz (konkrete Felder)

Jetzt lässt sich der Datensatz **ableiten statt raten**: Struktur aus dem Husky-Delegation-Record (§8.1), Rolle „ROOT trägt Platte als Zeugen ein" aus ADR-0022, Rollentrennung aus ADR-0027, Schlüssel-Ökonomie aus ADR-0026, Quorum aus ADR-0025, Recovery-Pflicht aus ADR-0004.

**Record-Typ:** noch zu definieren, mit **eigener Domänentrennung** (§8.2: „Sign BCAFS Record" braucht eine eigene Domain und ist heute *not implemented*). Arbeitstitel: `DOMAIN = "BCAFS-ENROLL-v1\0"`, `scope = bcafs.enroll.disk`. Signiert wird nicht ein nackter Hash, sondern `SHA-256( DOMAIN ‖ root_pub33 ‖ record_body )` (wie beim Husky-Root, RFC 6979, Selbstverifikation).

**Felder:**

| Gruppe | Feld | Inhalt / Herkunft |
|---|---|---|
| **Kopf** | `record_type`, `version` | `bcafs-enroll`, `v1` |
| | `domain` | `BCAFS-ENROLL-v1\0` (ADR-0026/husky §8.1) |
| **Autorität** | `root_quorum` | `m-of-n`, Vorgabe 2/3 (ADR-0025/0023) |
| | `root_pubs[]` | die mitzeichnenden ROOT-Ledger-Pubkeys (33 B je) |
| | `consumes_root_key` | `true` → Register-Änderung (ADR-0026) |
| | `rotation_ref` | Zeiger auf den **neuen** Schlüssel A1 nach Rotation (ADR-0026) |
| **Subject = Platte** | `subject_devkey` | Geräteschlüssel-Pubkey der Platte (SPDM, ADR-0022) |
| | `subject_attestation` | SHA-256 der SPDM-Zertifikatskette (Hersteller → Geräteschlüssel), DSP0286 |
| | `store_root` | Manifest-Root-Hash des frisch formatierten Stores (§7) |
| | `blocksize`, `address_fn` | aus dem Superblock (§7) |
| | `salt_commit` | **Hash** des Store-`salt`, nicht der Salt selbst |
| **Plattform-Zeuge (TPM)** | `platform_attestation` | SHA-256 des PCR-Quote (`TPM2_Quote`, AK-signiert) |
| | `ek_cert_chain_hash` | SHA-256 der EK-Zertifikatskette (Geräte-Echtheit) |
| | `pcr_set` | welche PCRs gemessen wurden (Measured Boot) |
| **Frische / Bindung** | `nonce` | gegen Replay (husky-Record) |
| | `epoch` | Gültigkeits-Epoche (husky-Record) |
| | `timestamp` | Zeitpunkt (Berlin) |
| **Identität (getrennt)** | `identity_ref` | Zeiger auf das **eID-Commitment** in der ROOT-Genesis (ADR-0027/0019) — **nicht** die Person, **nicht** ein xpub; Salt bleibt privat |
| **Recovery** | `recovery_authority`, `recovery_deadline` | Pflicht außer bei DELETE (ADR-0004) |
| **Signatur** | `sigs[]` | je mitzeichnendem ROOT: `root_pub33 ‖ DER`; Quorum erfüllt bei ≥ m gültigen |

**Zuordnung Enrollment → Husky-Delegation-Record** (erweitert die Tabelle aus §8.1):

| Enrollment-Feld | Husky-Record-Feld |
|---|---|
| `subject_devkey` | `subject` |
| `store_root` | `reference` |
| `platform_attestation` / `subject_attestation` | `attestation` (32 B) |
| `nonce`, `epoch` | `nonce`, `epoch` |
| `scope = bcafs.enroll.disk` | `scope` |
| Zweck „Platte aufnehmen" | `purpose` (neuer Typ, heute nur `APK_SIGN`/`RELEASE_MANIFEST`) |
| `root_pubs[]` | `root_pub33` (je Unterschrift) |

**Was bewusst NICHT im Record steht** (Datenschutz, ADR-0027/0019/0022):
- die **Person** selbst (nur das gesalzene Commitment, referenziert);
- der **Salt** des Commitments (privat verwahrt, ADR-0019);
- der **Daten-Schlüssel (DEK)** (bleibt im Secure Element, §7/ADR-0022);
- die **Durchlaufadresse** und die **Seed-Adresse** (Geldquelle/Backup, ADR-0027) — sie gehören nicht in den Platten-Enrollment.

**Ehrlich einzuordnen:**
- Der Record-Typ und seine Domain sind in husky **noch nicht implementiert** (§8.2). `BCAFS-ENROLL-v1` ist ein Vorschlag, kein spezifiziertes Format.
- **„No authority before recovery" (ADR-0004 / husky SSKR):** Bevor der erste produktive Enrollment-Record vergeben wird, muss das Recovery/Backup der ROOT verifiziert sein. SSKR ist aktuell *not implemented*.

## 9. Nächste mögliche Schritte

1. Diesen Gedanken als **IDEA-037** in den Ideenkatalog aufnehmen (Verweise auf RFC-0100/0101/0102/0103). → Erledigt (17. Dezember 2026): [IDEA-037](BCAFS-Ideenkatalog-Teil-2.md).
2. **Kleinster Prototyp:** eine Funktion nehmen, in Token zerlegen, je Token SHA-256-Adresse, Manifest schreiben, aus dem Manifest den Quelltext rekonstruieren und prüfen, dass er **byte-identisch** ist (Gegenprobe im Stil der BCAFS-Testumgebungen, Grundsatz G-30). → Erledigt (17. Dezember 2026): [`Testumgebungen/schreibmaschine/`](../Testumgebungen/schreibmaschine/README.md), 15/15, Python-Gegenprobe 6/6. **Befund:** Auf Token-Ebene ist das Manifest 19-mal so groß wie der Quelltext (4 842 zu 252 Byte); das spricht für mehrere Ebenen (§6, Granularität).
3. **Editor-Skizze:** Code-Ansicht mit dezentem grünem Rahmen je Funktion, Hover zeigt die Adresse (`1xasg…`).
4. **Record-Typ `BCAFS-ENROLL-v1` als RFC/ADR festschreiben** (eigene Domänentrennung, Felder aus §8.5), abhängig von „No authority before recovery" (ADR-0004) und der noch offenen husky-Domain „Sign BCAFS Record" (§8.2). → Als Entwurf bereits angelegt: [ADR-0028](../docs/decisions/0028-bcafs-enroll-v1-record-platte-aufnehmen.md).

---

*Dieses Dokument hält eine Idee von Michael Z. (Zwilla) fest. Es ist bewusst eine Skizze, kein normativer RFC. Verweise auf BCAFS-RFCs benennen die Einordnung, nicht eine fertige Spezifikation.*
