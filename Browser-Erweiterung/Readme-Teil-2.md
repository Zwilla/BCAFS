# BCAFS Browser-Erweiterung (Chrome und Safari) – Teil 2

- **Teil 2 von 2** (Abschnitte 5–15). Anfang: [Teil 1 – Kurz erklärt, Ziel, Grundsätze, Schlüssel, Sitzung](Readme.md)

---

## 5. Freigabe erhalten

Die Erweiterung **kauft nicht und bezahlt nicht**. BCAFS ist ein Dateisystem; wie eine Freigabe zustande kommt (Kauf, Geschenk, Arbeitgeber, Bibliothek, zeitlich begrenzte Freigabe), liegt außerhalb des Kerns.

Für die Erweiterung zählt nur:

```text
Anbieter → GRANT_ACCESS an den Public Key der Sitzung S
           { object_id, valid_from?, valid_until?, terms_ref?, settlement_ref? }
           DEK als Empfänger-Wrap an S (4.4)
Freigabe-Satoshi → Besitz-Schlüssel des Handys
```

- **Zeitlich begrenzte, exklusive Freigaben** (Lease) regelt [RFC-0405](../RFC/RFC-0405.md). Die Erweiterung beachtet `valid_until` und verwirft danach den DEK.
- **`settlement_ref`** ist ein reiner Verweis auf einen externen Beleg (z. B. eine Zahlung). Die Erweiterung zeigt ihn an, prüft ihn aber nicht und erzeugt ihn nicht.
- **Ein möglicher Kaufablauf** (Bestell-Vertrag mit Nonce, Zahlung per Handy-QR) ist als optionale Erweiterung ausgelagert: [`docs/payments/Kauf-per-Bestellvertrag.md`](../docs/payments/Kauf-per-Bestellvertrag.md).

---

## 6. Laden und Prüfen

Die Erweiterung probiert die Lieferwege der Reihe nach:

| Lieferweg | Hinweis |
|---|---|
| UHRP (`cipher_hash` als Locator, [RFC-0105](../RFC/RFC-0105.md)) | Standard-SDK, mindestens zwei Hosts, Anzeigen laufen ab und müssen verlängert werden |
| Server des Verkäufers | nur erreichbar, solange er läuft |
| Memory Pool / Kette (Transaktion ohne Gebühr) | kostenlos, Zeitfenster nicht garantiert; gemined = im Block verankert, **Abruf aber nicht garantiert** (Knoten dürfen alte Blöcke prunen, RFC-0300 §13a) |
| Testnet | erlaubt als zusätzlicher Weg, nicht für Freigaben |

Egal woher die Bytes kommen:

1. Manifest-Signatur des Verkäufers prüfen.
2. Container in Chunks zerlegen, **jeden `chunk_hash` prüfen**.
3. Abweichung → nächster Lieferweg. Niemals falsche Daten anzeigen.

---

## 7. Entschlüsseln und Anzeigen

```text
DEK gegen key_digest prüfen (RFC-0101 §6)
K = SHA-256("metanet keyed content symmetric v1" || DEK)   (RFC-0101 §5)
pro Chunk: AES-256-GCM entschlüsseln, IV = salt || uint64_be(index)   (RFC-0101 §7)
Klartext nur im Arbeitsspeicher → Viewer-Tab
```

| Inhalt | Anzeige |
|---|---|
| PDF | mitgelieferter PDF-Viewer (z. B. pdf.js) |
| Bild | `<img>` aus `blob:`-URL |
| **Webseite** | **abgeschottete Sandbox-Seite** der Erweiterung |

Webseiten-Sandbox:

- eigener Ursprung, kein Zugriff auf Erweiterungs-Schnittstellen
- strenge Content-Security-Policy: keine Verbindungen nach außen, keine Formulare
- **Skripte standardmäßig aus**; der Verkäufer kann sie erlauben, sie laufen trotzdem nur in der Sandbox
- Links öffnen in einem normalen Tab

### 7.1 Dokument öffnen

Der DEK liegt im Browser nur verpackt (an S oder per Passkey). Zum Öffnen:

| Computer | Ablauf | DEK im Browser |
|---|---|---|
| **eigener** | erstes Öffnen: Handy-QR (Handy öffnet den Wrap und gibt den DEK nur für dieses Dokument zurück), Browser legt sofort einen Passkey-Wrap an; danach Touch ID | nur solange der Tab offen ist |
| **fremder** | jedes Öffnen per Handy-QR, kein Passkey-Wrap | nur solange der Tab offen ist |

```text
Erweiterung                                   Handy
───────────                                   ─────
QR: { E_öffentlich, salt, iv, Wrap, Dokument } ─► öffnet mit S_privat
                                                  zeigt: "Handbuch.pdf öffnen?"
Kamera liest QR ◄───────────────────────────────  QR: DEK (nur dieses Dokument)
→ entschlüsseln, anzeigen, Tab zu → DEK gelöscht
```

---

## 8. Bibliothek und Wiederherstellung

- Die Freigabe-Satoshis gehören dem Handy. **Die Blockchain ist die Bibliothek.**
- Neue Sitzung, neuer Rechner, gelöschter Browser: Die Erweiterung fordert per `REDELIVERY` einen neuen `GRANT_ACCESS` an das aktuelle S an.
- Ein Verkäufer akzeptiert `REDELIVERY` **nur**, wenn sie signiert ist
  - vom Schlüssel, dem der Freigabe-Satoshi gehört (Handy), **oder**
  - durch ein gültiges, nicht abgelaufenes Sitzungs-Zertifikat mit passendem Recht.
- Ein Browser-Schlüssel allein ist **nie** ein Beweis.
- „Alle Käufe wiederherstellen“: Das Handy überträgt die Freigabe-Satoshis per SESAM Ownership Transfer (`partial_assets`) an neue Schlüssel; jeder Verkäufer erkennt den `REDELIVERY`-Vermerk. Aus Datenschutzgründen eine Transaktion pro Verkäufer.

---

## 9. Diebstahl der Browser-Daten

| Eve versucht | Ergebnis |
|---|---|
| Geld oder Satoshis bewegen | ❌ im Browser liegt kein Besitz-Schlüssel |
| Bob identifizieren | ❌ Zufallspfade, keine Verbindung zu Bobs Identität |
| andere Käufe finden | ❌ kein Hauptschlüssel im Browser |
| gespeicherte Daten oder Lieferungen öffnen | ❌ alles nur an S verschlüsselt; S_privat ist nie im Browser |
| Passkey-Wraps öffnen | ❌ PRF-Wert nur mit Touch ID aus der Secure Enclave |
| Neulieferung an sich selbst | ❌ braucht Handy-Signatur oder gültiges Zertifikat |
| Freigaben weiterverkaufen | ❌ Satoshis gehören dem Handy |
| nach Ablauf der Sitzung irgendetwas | ❌ Zertifikat abgelaufen |
| gerade angezeigtes Dokument lesen | ⚠️ nur, solange der Tab offen ist |
| Finder hat die 24 Wörter | ❌ ohne Biometrie und Hardware-Schlüssel falscher SESAM-Master |

Grenze: Läuft Schadsoftware auf Bobs Rechner, während er das PDF ansieht, kann sie den Bildschirm mitlesen. Dagegen hilft kein Schlüsselkonzept.

**Ausgelieferter Code (served-code trust):** Das Bedrohungsmodell der BSV Association nennt als Hauptrisiko von Apps mit Wallet-Freigaben: Wer den Code der App ausliefert, kann unter einer Gruppen-Freigabe still Signaturen anfordern ([Threat model – Served-code trust](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/threat-model.md)). Für diese Erweiterung gilt: Sie hält keine Schlüssel und bekommt keine Gruppen-Freigabe; jede Signatur zeigt das Handy einzeln an. Das Risiko bleibt beim optionalen Weg über bsv-desktop – dort Freigaben eng halten und die Erweiterung quelloffen und reproduzierbar bauen (Abschnitt 12.4).

---

## 10. Datenschutz – was neue Schlüssel nicht verhindern

Neue Schlüssel pro Besuch verhindern die Wiedererkennung **über BCAFS**. Ein Shop kann Bob trotzdem erkennen an:

- IP-Adresse
- Cookies und lokalem Speicher
- Browser-Fingerabdruck (Bildschirm, Schriften, Sprache …)

Die Erweiterung sendet bei BCAFS-Abfragen keine Cookies und stellt Abfragen über ihren eigenen Service Worker. Echte Anonymität gibt es nur zusätzlich mit Tor oder VPN.

Verbindungen auf der Kette bleiben sichtbar: Erhält Bob Freigabe-Satoshis an eine bekannte Adresse, sieht man das. Wer das vermeiden will, nutzt auch dafür Zufallspfade.

---

## 11. Schutzstufen im Browser

| Stufe (RFC-0402, geplant) | Im Browser |
|---|---|
| `basic` | ja |
| `watermarked` | ja (Wasserzeichen erzeugt der Verkäufer pro Käufer) |
| `protected_display` | **nein** für PDFs und Webseiten – nur Video hat im Browser einen geschützten Anzeigeweg (EME) |

Angebote mit `protected_display` zeigt die Erweiterung mit Hinweis an und öffnet sie nicht.

---

## 12. Technik

### 12.1 Berechtigungen (Manifest V3)

| Berechtigung | Warum |
|---|---|
| `storage` | Einstellungen (keine Schlüssel über die Sitzung hinaus) |
| `optional_host_permissions`: `https://*/*` | UHRP-Hosts, Verkäufer, ARC – erst bei Bedarf abgefragt |
| Kamera (im eigenen Tab) | QR-Antworten vom Handy lesen |
| `omnibox` | Adressleiste: `bcafs <id>` |
| `nativeMessaging` (optional) | Safari/iOS: Träger-App |

Bewusst nicht: dauerhaft `<all_urls>`, `externally_connectable` mit `"*"` (Fehler der alten `mtw/chrome-extension`), nachgeladener Code.

### 12.2 Kryptografie

| Baustein | Quelle |
|---|---|
| SHA-256, HKDF, HMAC, AES-256-GCM (Chunks und Wraps) | WebCrypto, keine Zusatzbibliothek nötig |
| secp256k1-ECDH für Empfänger-Wraps, BCA-Prüfung (nur wenn eingeschaltet) | ts-sdk (nur öffentliche Operationen im Browser) |
| Passkey-PRF | WebAuthn (`prf`-Erweiterung) |
| QR erzeugen und lesen | mitgelieferte Bibliothek |

### 12.3 Codebasis

```text
Browser-Erweiterung/
 ├─ src/
 │   ├─ content/     Link-Erkennung (bcafs:, uhrp:)
 │   ├─ worker/      Sitzung, Freigaben prüfen, Laden, Bibliothek
 │   ├─ qr/          Sitzungs-QR, Öffnen-QR, Kamera
 │   ├─ viewer/      PDF, Bild, Sandbox für Webseiten
 │   ├─ wrap/        Empfänger-Wrap an S, Passkey-Wrap (Muster HUSKY Web-Tool)
 │   └─ bcafs/       Manifest, Chunks, Hash, AES-256-GCM, BCA-Prüfung (optional)
 ├─ chrome/          manifest.json, Chrome Web Store
 └─ safari/          Xcode-Projekt (safari-web-extension-converter)
```

Optional für Desktop-Nutzer ohne Offline-Handy: Signieren über bsv-desktop (`HTTPWalletJSON`, `http://localhost:3321`).

### 12.4 Vertrieb

| | Chrome | Safari |
|---|---|---|
| Verpackung | ZIP | Xcode-Projekt |
| Verteilung | Chrome Web Store | nur als Teil einer App im App Store |
| Voraussetzung | Entwicklerkonto | Apple-Developer-Konto, **Mac mit Xcode** |

Der Code ist quelloffen und soll reproduzierbar gebaut werden, damit jeder prüfen kann, dass die Erweiterung genau diese Regeln ausführt.

---

## 13. Phasen

| Phase | Inhalt |
|---|---|
| 1 | Gerüst Chrome: Manifest V3, Service Worker, UHRP-Download mit Hash-Prüfung |
| 2 | Manifest und Chunks prüfen, Entschlüsseln, PDF-Viewer |
| 3 | Sitzung per QR, zufälliger Pfad, Sitzungs-Zertifikat, Sitzungs-IDs (4.1; BCA optional), Empfänger-Wraps an S, Wiederherstellen und Schlüsselwechsel |
| 4 | Zeitlich begrenzte, exklusive Freigaben nach RFC-0405 (`valid_until`, Lease) |
| 5 | Bibliothek, `REDELIVERY`, Öffnen per Handy-QR, Passkey-Wrap für den eigenen Computer |
| 6 | Safari macOS, danach iOS mit HUSKY als Träger-App |
| 7 | Webseiten-Viewer mit Sandbox, Wasserzeichen |

---

## 14. Offene Punkte

1. ~~**RFC-0404** und **RFC-0105** schreiben~~ – beide als Entwurf vorhanden; `container_hash` entfällt, Locator ist `cipher_hash` (RFC-0105 §2).
2. **Feste BCAFS-Stufe `B'`** wählen und prüfen, dass sie mit keinem bekannten Standard kollidiert.
3. **Standard-Dauer einer Sitzung** festlegen (Vorschlag: 8 Stunden, einstellbar).
4. **Alltagshandy und Mainnet:** Die HUSKY-Regel „heißes Gerät = nur Testnet“ verbietet Mainnet-Signaturen mit dem normalen Handy (z. B. für Sitzungs-Zertifikate oder `REDELIVERY`). Entweder kaltes Gerät Pflicht oder Ausnahmen für Signaturen, die keine Satoshis bewegen.
5. **Kaufablauf ausgelagert:** `husky.txreq@2` und Vertragsscript stehen jetzt in [`docs/payments/Kauf-per-Bestellvertrag.md`](../docs/payments/Kauf-per-Bestellvertrag.md) (optionale Erweiterung, nicht Kern).
6. **Lease-Script** nach RFC-0405 in sCrypt (Grundlage: `boilerplate/contracts/cltv.scrypt`, OP_PUSH_TX).
7. **QR-Größe:** Sitzungs- und Öffnen-QR passen in einen QR (knapp 3 KB). Mit BEEF-Beweisen oder mehreren Anbieter-Nachweisen werden animierte QR-Codes nötig.
8. **Andere BSV-Wallet-Erweiterungen** mit 1Sat-Ordinals-Unterstützung prüfen, damit Freigaben dort ebenfalls sichtbar sind.
9. **Manifest-Parser** im Browser: Grenzen wie im Kernel-Modul (Größe, Tiefe, nur JCS-kanonisch).
10. **Große Dateien:** Laden in Teilen statt vollständig im Speicher.
11. **Nur bei eingeschaltetem BCA (4.1a): BCA-Registrierung muss gemined werden.** Die Sicherheit stammt aus dem Arbeitsnachweis des Blocks; eine nie geminte Transaktion ohne Gebühr ergibt keine gültige BCA. Kleine Gebühr oder kostenloses Teranode-Kontingent, Wartezeit bis zum Block.
12. **BCA-Paper geprüft (vollständig gelesen):** Hashfunktion SHA-256, Schlüssel secp256k1, Implementierung auf Bitcoin SV (Registrierung 341 Byte). Lemma 2 ist in sich stimmig. Bleibt: Das Sicherheitsargument setzt voraus, dass die Rechenleistung des Netzes hoch bleibt; BCAFS verlangt deshalb zusätzlich sec ≥ 2 und die Hauptketten-Prüfung (4.1a, Schritt 3).
13. **Nutzungsrechte BCA:** Laut Maintainer kann die Technik frei benutzt werden (Stand 30.11.2026). Für das RFC den Beleg dafür (z. B. Erklärung von nChain oder des Autors) im Repo ablegen. Hinweis: Die Lizenz des Papers (CC BY-NC-ND 4.0) betrifft nur den Text, nicht die Nutzung der Technik. Anfrage an Autor und nChain: [Issue #5](https://github.com/Zwilla/BCAFS/issues/5). Seit dem Beschluss vom 5.12.2026 ist BCA optional; der Grundweg in 4.1 braucht diese Rechte nicht ([RECHTE-DRITTER.md](../RECHTE-DRITTER.md)).
14. **Dauer für fremde Computer** festlegen (Vorschlag: 1 Stunde, Öffnen nur per Handy-QR).
15. **WebAuthn mit PRF in Erweiterungen:** prüfen, wie Chrome und Safari Passkeys in Erweiterungsseiten erlauben (Relying-Party-ID, PRF-Unterstützung).
16. **QR-Format für das Öffnen** (Wrap hin, DEK zurück) festlegen, z. B. als `husky.unwrapreq@1` / `husky.unwrapres@1` neben `husky.txreq`/`txres`.
17. **HUSKY-App angleichen:** Empfänger-Wrap und PRF-Wrap in `encryption.service.ts` auf HKDF umstellen wie im Web-Tool (betrifft HUSKY, nicht BCAFS).

---

## 15. Quellen

1. M. Ducroux, „IPv6 Bitcoin-Certified Addresses“, arXiv:2311.15842, 27. November 2023; 2023 IEEE Future Networks World Forum (FNWF), DOI [10.1109/FNWF58287.2023.10520605](https://doi.org/10.1109/FNWF58287.2023.10520605). [https://arxiv.org/abs/2311.15842](https://arxiv.org/abs/2311.15842) – vollständig gelesen (v1, 8 Seiten). Kernpunkte: Abschnitt IV-B (Registrierung, Erzeugung, 8 Prüfschritte), Lemma 2 (Fälschungskosten), Abschnitt V (SHA-256, secp256k1, Implementierung auf BSV; Erzeugung 0,00096 ms gegenüber 696,15 s bei CGA mit sec = 2), Tabelle I (Vergleich BTC/BCH/BSV, Stand Februar 2023).
2. Z. M. Gao, „IPv6 Bitcoins-Certified Addresses“, CoinGeek (Gastbeitrag, Erstveröffentlichung auf zemgao.com), 10. Januar 2024. [https://coingeek.com/ipv6-bitcoins-certified-addresses/](https://coingeek.com/ipv6-bitcoins-certified-addresses/) – Kommentar zu Quelle 1 mit dem Abstract des Papers. Sieht BCA als Baustein für ein IPv6-basiertes Internet und IoT. Die Aussagen „um Größenordnungen“ bzw. „millionenfach effizienter“ als CGA sind Meinung des Autors ohne eigene Messwerte; für Zahlen gilt Quelle 1.
3. T. Aura, „Cryptographically Generated Addresses (CGA)“, RFC 3972, März 2005. [https://www.rfc-editor.org/rfc/rfc3972](https://www.rfc-editor.org/rfc/rfc3972)
4. HUSKY Web-Tool „Husky Hybrid Encryptor“: `HUSKY/scratchpad/WebServer/husky/husky.html`, `husky/modules/husky.js` (Empfänger-Wraps mit ECDH + HKDF, Passkey-PRF, Weg über Metanet/BSV Desktop)
5. HUSKY Offline Signer: `HUSKY/docs/HUSKY_OFFLINE_SIGNER_VISION.md`, `HUSKY_OFFLINE_SIGNER_IMPLEMENTATION_PLAN.md`, Schemata `husky.txreq@1.json`, `husky.txres@1.json`
6. SESAM: `Bip39Recovery/docs/SESAM_TECH_SPEC.md`, `SESAM_OWNERSHIP_TRANSFER.md`, `SESAM_SERIAL_FINDER.md`, `SESAM_WHITEPAPER.md`
7. BSV-Dokumentation zu Transaktionen ohne Gebühr (14 Tage Memory Pool): [docs.bsvblockchain.org](https://docs.bsvblockchain.org/network-topology/nodes/sv-node/frequently-asked-questions/transactions); `bitcoin-sv/src/validation.h`: `DEFAULT_MEMPOOL_EXPIRY = 336` (Stunden)
