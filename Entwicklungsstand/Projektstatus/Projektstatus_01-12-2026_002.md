# BCAFS – Projektstatus
**Stand: 1. Dezember 2026 (abgelöst durch [Projektstatus_03-12-2026_003.md](Projektstatus_03-12-2026_003.md))** · Vorgänger: [Projektstatus_29-11-2026_001.md](Projektstatus_29-11-2026_001.md)

---

## 1. Grundsatz (neu festgehalten)

> **BCAFS ist ein Dateisystem und keine Bank.**

Der Kern regelt: **was es gibt, wo es liegt, wem es gehört und wer es wann nutzen darf.**
Preise, Zahlungen und Belege gehören nicht zum Kern. Der Kern kennt dafür nur den Verweis `settlement_ref` (RFC-0405). Zahlungsthemen sind optionale Erweiterungen (RFC-0402, `docs/payments/`).

Dokumente im Repo haben höchstens 500 Zeilen; längere werden in Teile aufgeteilt (`…-Teil-2.md`).

---

## 2. Seit dem 29. November erledigt

| Bereich | Ergebnis |
|---|---|
| RFC-Konsistenz | Feldnamen snake_case, ObjectID `bcafs:<type>:<hash>`, secp256k1 (33 Byte) im Header, Markdown-Darstellung repariert |
| Testvektoren | `RFC/Testvektoren-0100-0102.md`, berechnet mit `tools/testvektoren.py` (reproduzierbar); RFC-0402-Testvektoren in eigene Datei ausgelagert |
| Beispiel-Manifest | `CodeBlocks/` mit echten SHA-256-Werten, Erklärung in `CodeBlocks/README.md` |
| Leichte Sprache | `docs/BCAFS-in-Leichter-Sprache.md` (2 Teile), Geschichten mit Alice, Bob und Co. |
| Mitwirkende | `CONTRIBUTORS.md` |
| Kernel-Modul | Konzept `Kernel-Module/Readme.md` (`bcafs.ko`, Lesepfad im Kernel, Vertrauen im Daemon) |
| Browser-Erweiterung | Konzept v0.5 `Browser-Erweiterung/Readme.md` (2 Teile): Browser als „Encryptor“ ohne private Schlüssel, Sitzung per QR, BCA-Sitzungs-IDs, Öffnen per Handy-QR oder Passkey |
| Zeitlich begrenzte Freigabe | **RFC-0405** (damals Draft v0.2, heute v0.10): Lease mit Zeitfenster, exklusiv, automatisches Ende, keine Weitergabe; eigene Werke bleiben eigene Objekte |
| Zahlungen | RFC-0402 als optionale Erweiterung gekennzeichnet; Kaufablauf ausgelagert nach `docs/payments/Kauf-per-Bestellvertrag.md` |
| BCA-Nutzungsrechte | Anfrage an Autor und nChain: [Issue #5](https://github.com/Zwilla/BCAFS/issues/5) (noch offen; die `PATENTS`-Erklärung der BSV Association deckt BCA nicht ab) |
| Verschlüsselung | **RFC-0101 v2.0: AES-256-GCM**, IV = `salt ‖ index`, kein AAD, Schlüssel-Zusage `key_digest`; Chiffrat byte-identisch mit BRC-369 (Testvektoren von BRC-369 nachgerechnet, eigene Vektoren mit `@bsv/sdk` gegengeprüft); RFC-0100 v1.4 mit neuen Pflichtfeldern |
| Vergleich mit cardtable | [docs/vergleich/cardtable-und-BCAFS.md](../../docs/vergleich/cardtable-und-BCAFS.md): On-Chain-Zustandsautomat als Blaupause für RFC-0300 (History Book); drei Zweige kooperativ/timeout/recovery; Empfehlung: Recovery-Pfad für RFC-0405 |
| Vergleich mit BRC-369 | [docs/vergleich/BRC-369-und-BCAFS.md](../../docs/vergleich/BRC-369-und-BCAFS.md): RFC-0404 soll auf BRC-369 aufbauen; RFC-0405 v0.9 mit neuem DEK pro Version und Hinweis zu BRC-234 |
| Beitrag zum BSV-Ökosystem | Korrektur der Opcode-Tabelle von BRC-106 eingereicht: [bsv-blockchain/BRCs#392](https://github.com/bsv-blockchain/BRCs/pull/392) |
| Fehlermeldung an cardtable | relative Locktime über `nSequence` seit Genesis nicht durchgesetzt: [prof-faustus/cardtable#1](https://github.com/prof-faustus/cardtable/issues/1) |

---

## 3. Status nach Bereichen

| Bereich | Fortschritt | Bemerkung |
|---|---|---|
| Architektur | ✅ | Grenze Dateisystem / Zahlung festgelegt |
| Manifest, Chunk, Content Addressing (RFC-0100–0102) | ✅ FINAL | offene Punkte siehe Abschnitt 4 |
| Chunk-Pipeline Phase 1 | ✅ Referenz | [reference/bcafs-pack](../../reference/bcafs-pack/README.md): Datei→Chunks→AES-256-GCM→Merkle→Manifest, Testvektoren reproduziert, Rundlauf |
| Directory Manifest (RFC-0103) | 🟡 Draft | |
| Zeitlich begrenzte Freigabe (RFC-0405) | 🟡 Draft v0.10 | Lease-Template geprüft (3 Pfade, 18/18, 1159 B); recovery aus dem Lease entfernt und ins History Book verlegt; Testnet offen |
| Freigabe/Auslieferung (RFC-0404) | 🟡 Draft v0.1 | auf BRC-369; Transport und Testvektoren offen |
| History Book | 🟡 Draft v0.4 ([RFC-0300](../../RFC/RFC-0300.md)); Seiten-Output geprüft (18/18, 620 B, inkl. Pin-Schutz M-01) | Ereignis = Transaktion; 1Sat Ordinals oder PushDrop (Punkt 16); Suche über Overlays (`@bsv/overlay`, [Dienste im BSV-Stack](https://bsvblockchain.com/docs/concepts/architecture/#what-the-services-do)) |
| Locator | 🟡 Draft ([RFC-0105](../../RFC/RFC-0105.md)) | **über UHRP, `cipher_hash` als Locator** (BRC-26; ts-sdk `StorageUploader`/`StorageDownloader`, Overlay `ls_uhrp`; [Dienst „File storage“](https://bsvblockchain.com/docs/concepts/architecture/#what-the-services-do)); RFC-0105 geplant |
| Herzschlag / Blockheader | 🟡 Konzept | Blockheader als fälschungssichere Uhr und Puls; Quelle: Dienst „Block headers“ (Chaintracks, `BlockHeadersService`, [Dienste im BSV-Stack](https://bsvblockchain.com/docs/concepts/architecture/#what-the-services-do)) |
| Kernel-Modul | 🟡 Konzept | Empfehlung: zuerst FUSE |
| Browser-Erweiterung | 🟡 Konzept | Chrome zuerst, Safari mit Xcode |
| Sitzungs-IDs (BCA) | 🟡 Konzept | Nutzungsrechte offen (Issue #5) |
| P2P | 🔴 später | BCA auch für IPv6-Knotenadressen nutzbar |
| Zero Knowledge | 🔴 später | |

---

## 4. Offene Punkte

### Entscheidungen (Maintainer)

1. Standard-Dauer einer Sitzung (Vorschlag 8 h) und auf fremden Computern (Vorschlag 1 h).
2. Alltagshandy und Mainnet (HUSKY-Regel „heißes Gerät = nur Testnet“).
3. Nummer der festen BCAFS-Ableitungsstufe `B'`.

### Lücken in den RFCs

4. ~~Merkle-Baum ab 2 Chunks festlegen~~ – erledigt: RFC 6962 (RFC-0101 v2.1 §10), Testvektoren mit Referenzwerten von Certificate Transparency.
5. ~~Widerspruch Merkle-Pflicht~~ – erledigt: `merkle_root` für jede Datei (RFC-0100 v1.5 §11).
6. ~~HKDF-Parameter festlegen~~ – entfällt mit RFC-0101 v2.0.
7. ~~Leere Datei~~ – erledigt: RFC-0101 §12a.
8. ~~RFC-0001: `valid_from`, `valid_until`, `exclusive` in `GRANT_ACCESS`~~ – erledigt: [RFC-0001 §4.7.1](../../RFC/RFC-0001.md) (v1.1).

### Neue RFCs

9. ~~RFC-0404 „Freigabe, Auslieferung und Wiederherstellung“~~ – Entwurf v0.1 geschrieben: [RFC-0404](../../RFC/RFC-0404.md) (Übergabe des DEK nach BRC-78 mit `protocolID` `bcafs grant release`, Auslieferung über UHRP, `REDELIVERY`, „alle Käufe wiederherstellen“). Offene Punkte: Transport der Lieferung, Testvektoren.
10. ~~RFC-0105 „Lieferweg UHRP“~~ – Entwurf v0.1: [RFC-0105](../../RFC/RFC-0105.md).
11. Objekt-Verankerung über 1Sat Ordinals (Arbeitstitel RFC-0104).
11b. ~~RFC-0300 (History Book) schreiben~~ – Entwurf v0.1: [RFC-0300](../../RFC/RFC-0300.md) (eine Kette pro Objekt, Genesis als Anker, deterministischer Replay, Recovery als Totmannschalter, nur absolute Fristen). Offen: Trägerformat, Testvektoren, SESAM-Anbindung.
11a. Registrierung post-quantensicherer Schlüssel: Skizze [docs/identity/PQ-Schluessel-Registrierung.md](../../docs/identity/PQ-Schluessel-Registrierung.md); Kandidat für eine eigene BRC.

### Technik

12. **Lease-Template (RFC-0405):** alle drei Pfade (`release`, `extend`, `expire`) festgelegt und im Interpreter geprüft (18/18 Testfälle, Drei-Pfad-Script 1159 Byte): [RFC/Lease-Template-RFC-0405.md](../../RFC/Lease-Template-RFC-0405.md), Werkzeug [Testumgebungen/lease-template/](../../Testumgebungen/lease-template/README.md). Offen: Testnet-Test (G-29), eventuelle eigene BRC neben BRC-215.
13. **Chunk-Speicherung in Containern** (für die Auslieferung geklärt: das Chiffrat einer Version ist der Container, RFC-0105 §2; lokale Ablage weiter offen): Ein verschlüsselter Chunk hat 4 112 Byte (RFC-0101 v2.0) und belegt einzeln gespeichert zwei 4-KiB-Blöcke einer SSD. Chunks einer Version deshalb gebündelt in Container-Dateien ablegen (vgl. `container_hash`, RFC-0105 geplant); Format festlegen. Einrichtung des Entwicklungsrechners: [docs/Entwicklungsrechner-Linux.md](../../docs/Entwicklungsrechner-Linux.md).
14. ~~Genesis-Verhalten von `nLockTime` und `OP_CHECKLOCKTIMEVERIFY` bestätigen~~ – **erledigt**: ab Genesis No-ops ([BSV Docs: Script opcodes – Locktime](https://bsvblockchain.com/docs/reference/script-opcodes/#locktime)), Finalität über `nLockTime`/`nSequence` ([Sequence and Locktime](https://protocol.bsvblockchain.org/concepts/sequence-and-locktime)); seit Chronicle (7. April 2026) zusätzlich `OP_SUBSTR`/`OP_LEFT`/`OP_RIGHT` ([Protocol eras](https://protocol.bsvblockchain.org/specification/opcodes#protocol-eras)). Siehe RFC-0405, Abschnitt 5.
15. WebAuthn-PRF in Browser-Erweiterungen prüfen.
16. **Format für Freigaben und Aussagen entscheiden:** 1Sat-Inschrift oder PushDrop. PushDrop hält Datenfelder an einem Schlüssel, der Output bleibt ausgebbar, und die Overlays des SDK nutzen es, auch die UHRP-Anzeigen ([BSV Docs: How Script works – Lock data with PushDrop](https://bsvblockchain.com/docs/concepts/script/#lock-data-with-pushdrop)). Reine, nicht ausgebbare Daten: `OP_FALSE OP_RETURN` ([Scripts that carry data](https://bsvblockchain.com/docs/concepts/script/#scripts-that-carry-data)). Hinweise aus dem [BSV AI Toolkit – 1Color tokens](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/facts/tokens-1color.md): 1Color (BRC-162) ist der Standard für **austauschbare** Token und passt daher nicht für einzelne Freigaben; `@bsv/simple` erzeugt mit `createToken` PushDrop-Token. Das BRC-162-Muster `<Daten> OP_2DROP <beliebiges Script>` zeigt, wie BCAFS-Daten (z. B. `object_id`, `holder`) vor ein Lease-Script gestellt werden können.

### Pflege

17. Alte Branches auf GitHub löschen: `fix/konsistenz-und-testvektoren`, `ccr-56c8c62e-525ai4`.
18. `Kernel-Module/Readme.md`, offener Punkt 6: Platzhalter des Maintainers.

---

## 5. Nächster Schritt (Empfehlung)

Zuerst die RFC-Lücken 4–7 schließen. Danach lassen sich die Testvektoren vervollständigen und die Chunk-Pipeline (Phase 1) bauen.
