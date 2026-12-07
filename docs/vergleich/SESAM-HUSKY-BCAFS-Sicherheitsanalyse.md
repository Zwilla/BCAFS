# SESAM, HUSKY und BCAFS: Sicherheitsanalyse

**NICHT NORMATIV – Technische Grundlagenstudie**

- **Stand:** 7. Dezember 2026
- **Auftrag:** Michael Z. (Zwilla). RFC-0300 §17 Punkt 7 verlangt, den SESAM-Code zu prüfen, bevor die Anbindung festgelegt wird ([RFC-0300.md:477](../../RFC/RFC-0300.md)).
- **Umsetzung:** Claude Code. Alles in dieser Studie wurde Claude von Michael Z. diktiert oder in seinem Auftrag untersucht.
- **Verbindlich bleiben** die bestehenden RFCs und ADRs. Diese Studie ändert keine Regel und trifft keine Architekturentscheidung. Wo sie Möglichkeiten nennt, sind das Beobachtungen, keine Vorschläge zur Übernahme.

## 0. Untersuchte Stände und Methode

| Repository | Branch | Commit |
|---|---|---|
| Zwilla/BCAFS | `main` | `4c433a5ded1ec1898e804fc5097c7ff10fbdc1ea` |
| Zwilla/Bip39Recovery (SESAM) | Standard-Branch | `3ceed08f2e7e7a0eb6be44e9bf789c9ed3aa07e7` (letzte Änderung an `src/aa_sesam` und den Web-Dateien: `7fc6a59eb063ca0ca1770ec9c77ff44e34ff8842`) |
| Zwilla/HUSKY | `lab/husky-p256` | `27f2454556f12883b7430a53d1b32ca08955a2b9`; eID-Dateien zusätzlich in `7ff92f0cf6b434ad0e53c15946801817b4832f57` geprüft (§8a) |

- **Nur gelesen.** Kein Code aus Bip39Recovery oder HUSKY wurde ausgeführt, nichts dort geändert.
- **Pfadangaben:** Pfade ohne Präfix liegen in Bip39Recovery. `HUSKY:` steht für `lab/husky-p256/` im Branch oben.
- **Kennzeichnung:** Aussagen ohne Codebeleg sind mit **[unsicher]** markiert.
- **Kennzeichen-Präfixe:** W = Widerspruch (§9), S = Sicherheitsrisiko (§10), F = offene Frage (§11).

---

## 1. Kurzfassung

1. **SESAM ist überwiegend Prototyp und Platzhalter.**
   - Echt implementiert ist die Ableitungsformel SESAM-Twist (`src/aa_sesam/aa_sesam_twist.c:99–138`). Aufgerufen wird sie nur aus Tests (`src/aa_test/aa_test_19_sesam_twist.c:62`).
   - Simuliert sind Wallet-Ablauf, Biometrie, Security Key, eID und Ledger-Signatur.
   - Ownership Transfer und Audit-Log gibt es nur als Dokumentation.
2. **Zwei verschiedene Ableitungen existieren nebeneinander:**
   - Twist in C: Mnemonic + 32-Byte-Wert + Hardware-Signatur.
   - Web-Pfad: allein die WebAuthn-PRF-Ausgabe wird zum Seed (`src/aa_utils/aa_multicoin.c:510–530`).
   - Keiner der beiden nutzt den anderen.
3. **Private Schlüssel erscheinen im normalen Arbeitsspeicher.**
   - Twist hält Seed, BIP-32-Master und SESAM-Master in einer gewöhnlichen Struktur (`src/aa_sesam/aa_sesam_twist.h:78–79`, `aa_sesam_twist.c:272–278`).
   - Der Web-Pfad schickt den Seed über HTTP an den lokalen Server und zeigt die privaten Schlüssel als WIF im Browser an (`web/25_app_wallet_generation.js:27–37`, `web/26_app_wallet_display.js:107–116`).
4. **HUSKY-P256 hält den privaten Schlüssel in StrongBox** und prüft, dass er nicht exportierbar ist (`HUSKY:app/src/main/java/org/husky/p256/MainActivity.java:85–91`, `:103`).
   - `RecoveryPolicy.java` ersetzt in einer 2-von-3-Rotation öffentliche Schlüssel und stellt keinen privaten wieder her.
   - Sie ist ein Laborverifizierer ohne Speicherung, Verankerung oder Aktivierung (`RecoveryPolicy.java:99–101`) und nicht RFC-0300-konform.
5. **Kurven und Signaturformate passen nicht zusammen.**
   - BCAFS: secp256k1, 65-Byte-Compact-Signatur mit Recovery-ID, direkt über `page_hash`.
   - HUSKY: P-256, DER, SHA-256 über die Nachricht.
   - Eine HUSKY-Signatur kann heute keine BCAFS-Seite unterschreiben und kein BSV-Script mit `OP_CHECKSIG` erfüllen (§7).
6. **Mehrere BCAFS-Dokumente setzen SESAM-Funktionen voraus, die es nicht gibt** (§9: W-01 bis W-04).
7. **Die eID-Arbeit reicht weiter als das C-Modul** (§8a): AusweisApp-Anbindung und Oberfläche in HUSKY, ein Hardwaretest bis zur APDU-Ebene am 24.10.2025, das Konzept RestrictedID als Pseudonym. Eine erfolgreiche Identifizierung ist nicht nachgewiesen. Der HUSKY-Identitätsdienst arbeitet mit Mock-Daten.

---

## 2. Implementierungsstatus

| Datei | Zeilen | Einstufung | Beleg |
|---|---|---|---|
| `src/aa_sesam/aa_sesam_twist.c` | 568 | **Prototyp**: Ableitung echt, Fingerprint und Adresse Platzhalter, nur aus Tests aufgerufen | `:300–313`, Aufrufe nur in `src/aa_test/` |
| `src/aa_sesam/aa_sesam_wallet.c` | 799 | **Mock**: „Grundgerüst mit Stubs“, Biometrie-Konstante, `rand()` als Signatur, Master per XOR | `:12`, `:265–275`, `:491–495`, `:615–626` |
| `src/aa_sesam/aa_sesam_eidas_npa.c` | 772 | **Platzhalter**: Kopf sagt „All functions … are STUBS“ | `:11–17`; `NOT_IMPLEMENTED` in `:159`, `:203`, `:234`, `:286`, `:347`, `:374`, `:514`, `:772` |
| `src/aa_sesam/aa_sesam_ledger.c` | 332 | **Prototyp**: USB-Suche nur macOS; Linux TODO; keine APDU, keine Signatur | `:41`, `:155–156`, `:314–321` |
| `src/aa_sesam/aa_sesam_ledger_stub.c` | 44 | **Platzhalter**: feste Antworten „not implemented yet“ | ganze Datei |
| `src/aa_sesam/aa_sesam_finder.c` | 713 | **Prototyp**: Hash und Datenblock echt; Blockchain-Abfrage und Contract-Neuerzeugung TODO | `:87–109`, `:297`, `:392`, `:445` |
| `src/aa_api/aa_api_09_sesam.c` | 435 | **Prototyp (MVP)**: Dateien statt Blockchain, ohne Authentifizierung | `:12`, `:50`, `:105`, `:203` |
| `docs/SESAM_OWNERSHIP_TRANSFER.md` | – | **Nur dokumentiert**: C-Dateien „TODO“; `scripts/transfer.py` als „DONE“ markiert, existiert aber nicht | `:392–397` |
| `docs/SESAM_API_AUDIT.md` | – | **Nur dokumentiert**: „TO BE IMPLEMENTED“; `src/sesam_audit.*` existiert nicht | `:4–5` |
| `web/webauthn_prf.js` und `src/aa_utils/aa_multicoin.c` | 546 / – | **Prototyp, lauffähig gedacht**: Passkey mit PRF, Seed, BIP-44, WIF | siehe §3 |
| `HUSKY:…/MainActivity.java` | 225 | **Laborcode** für Gerätetest (StrongBox, Biometrie je Operation) | `:85–110` |
| `HUSKY:…/RecoveryPolicy.java` | 113 | **Laborverifizierer**, Tests nur mit synthetischen Schlüsseln | `:10`, `:99–101`; `HUSKY:FILE-SIGNING-AND-RECOVERY.md`, Abschnitt Recovery |
| `HUSKY:…/FileSignature.java` | 70 | **Laborformat** `HUSKY-FILE-APPROVAL-v1` | `:14`, `:40–53` |

`src/aa_utils/aa_audit_log.c` ist ein Protokoll der Rotor-Suchläufe (`aa_audit_log.h`, „Rotor Audit Log System“). Mit SESAM hat es nichts zu tun.

---

## 3. Schlüsselerzeugung, Ableitung und Determinismus

**SESAM-Twist (C):**

```text
seed       = PBKDF2-BIP39(mnemonic, Passphrase "")                     aa_sesam_twist.c:170
(m, c)     = HMAC-SHA512("Bitcoin seed", seed)                         :69–92
SESAM(m,c) = HMAC-SHA512(Schlüssel = biometric_hash ‖ hardware_sig,
                         Daten     = m ‖ c)                            :99–138, HMAC in :122
```

- **Prüfsumme:** Die Mnemonic-Prüfsumme wird bewusst nicht geprüft (`:164–167`).
- **`biometric_hash`:** laut Kopf die 32-Byte-Ausgabe von WebAuthn PRF (`aa_sesam_twist.h:111`), keine Biometriedaten.
- **`hardware_sig`:** eine ECDSA-Signatur eines FIDO2-Schlüssels mit 64 bis 72 Byte (`aa_sesam_twist.h:40–41`, `:112`).
- **Selbsttest:** Er prüft nur, ob zwei Läufe gleich sind (`aa_sesam_twist.c:549–551`). Die erwarteten Werte aus `docs/SESAM_API_TWIST.md:127` vergleicht er nicht.

**Web-Pfad:**

```text
prfInput = SHA-256(userId)                                    web/webauthn_prf.js:445–448
prf      = WebAuthn PRF(prfInput), Credential an RP-ID = hostname   :45, :63–65, :343–347
seed     = HMAC-SHA512("WebAuthn PRF Seed", prf)              src/aa_utils/aa_multicoin.c:516–524
Schlüssel = BIP-44 m/44'/coin'/0'/0/0                         aa_multicoin.c:146–182
```

**Was ist reproduzierbar?**

| Wert | reproduzierbar aus | hängt ab von |
|---|---|---|
| BIP-39-Seed | Mnemonic | nichts weiter (Passphrase fest leer) |
| PRF-Ausgabe | demselben Credential auf demselben Authenticator, gleicher RP-ID, gleichem `prfInput` | Hardware (Credential-Geheimnis), Domain, `userId` |
| `hardware_sig` (Twist) | **im Allgemeinen nicht**: Eine FIDO2-Assertion unterschreibt `authenticatorData` (mit steigendem `signCount`) und `clientDataHash` (mit Challenge). Viele Authenticatoren nutzen zufälliges `k` **[unsicher, je Gerät]**. Der Test nutzt eine feste Signatur. | Hardware, Zähler, Challenge |
| SESAM-Master (Twist) | nur, wenn alle drei Eingaben bitgleich wiederkommen | wie oben, also praktisch an die Signaturquelle gebunden (F-01) |
| Web-Wallet | dieselbe PRF-Ausgabe | ein bestimmtes Credential |
| HUSKY StrongBox-Schlüssel | **nicht**, so gewollt (nicht exportierbar) | Gerät; wird bei neuer Biometrie-Registrierung ungültig (`MainActivity.java:91`) |
| Titan-Credentials | nicht | Token |

**Folge:** Ein Recovery-Key ist ein anderes Credential und liefert eine andere PRF-Ausgabe, also eine andere Wallet (`web/webauthn_prf.js:126–133` setzt nur dieselbe `user.id`). Code, der das ausgleicht, habe ich nicht gefunden (F-02).

---

## 4. Lebenszyklus privater Schlüssel

| Ort | erzeugt | verarbeitet | gespeichert | exportiert | normaler Arbeitsspeicher? |
|---|---|---|---|---|---|
| Twist (C) | aus Faktoren rekonstruiert | `ctx`-Struktur | nein | an Aufrufer kopiert (`aa_sesam_twist.c:272–278`) | **ja**; Löschen per `volatile`-Schleife (`:57–62`), kein `mlock` gefunden |
| Wallet-Mock | XOR-Platzhalter (`aa_sesam_wallet.c:623–626`); `bip39_seed` wird nie gesetzt (TODO `:138`) | `ctx` | nein | nein | ja |
| Web-Pfad | PRF im Authenticator, Seed im Browser | Seed als Hex per `fetch` an `/api/multicoin/generate` (`web/25_app_wallet_generation.js:27–37`, Route `src/aa_server/aa_server_routing/aa_routing_06_wallet.c:84`) | Metadaten in `localStorage` (`web/webauthn_prf.js:103–105`) | **WIF im DOM** (`web/26_app_wallet_display.js:107–116`, `src/aa_utils/aa_multicoin.c:20–66`) | **ja**, im Browser und im Server-Prozess |
| HUSKY StrongBox | in StrongBox (`MainActivity.java:85–91`) | Signatur nach Biometrie je Operation (`:115`, `CryptoObject`) | im Keystore | nein; geprüft per `p.getEncoded()==null` und `KeyInfo` (`:102–103`) | **nein** |
| HUSKY Titan | im Token (Plan) | CTAP2 | im Token | nein | nein |

---

## 5. Hardwarebindung und Signaturverfahren

- **SESAM C:** Keine echte Hardwarebindung. Registrierung und Verifikation des Security Keys sind simuliert. `rand()` erzeugt Credential-ID, öffentlichen Schlüssel und Signatur (`aa_sesam_wallet.c:385`, `:391`, `:495`).
- **SESAM Web:** Passkey mit PRF; die RP-ID ist `window.location.hostname` (`web/webauthn_prf.js:45`, `:148`).
  - Eine Attestierung wird nicht angefordert (kein `attestation:` gefunden) und nicht geprüft.
  - Die AAGUID wird als „Hardware Key Serial“ bezeichnet (`:187–198`). Sie kennzeichnet aber ein **Modell**, kein einzelnes Gerät.
  - Ohne Attestierung darf der Client sie durch Nullen ersetzen **[unsicher]** (WebAuthn, Attestation „none“).
- **Ledger:** nur die Geräteliste unter macOS. Abruf des xpub und Signatur fehlen (`aa_sesam_ledger.c:314–321`).
- **HUSKY:**
  - P-256 nur in StrongBox, starke Biometrie je Signatur. Eine neue Biometrie-Registrierung macht den Schlüssel ungültig (`MainActivity.java:86–91`).
  - Die Attestierungs-Challenge wird gesetzt, aber nicht unabhängig geprüft. Die Abnahme nennt das als offen (`HUSKY:SECURITY-ADDENDUM.md`, Abnahme Punkt 3).
  - Titan: bisher nur CTAP2 GetInfo, „Noch kein Schlüssel registriert“ (`TitanProbeActivity.java:59–61`).

---

## 6. Ownership Transfer, Audit-Log, Autoritätswechsel

**SESAM Ownership Transfer** gibt es nur als Konzept (`docs/SESAM_OWNERSHIP_TRANSFER.md`):

- **Ablauf:** Eine signierte JSON-Nachricht im OP_RETURN; ein „Watcher Contract migriert Assets automatisch“ (`:11–35`, `:272ff`).
- **Automatische Migration geht so nicht.** Auf BSV ist ein UTXO nur über sein eigenes Locking-Script ausgebbar; eine Nachricht in einem anderen Output bewegt ihn nicht. Das ginge nur, wenn die Assets vorher unter einem Script liegen, das genau diese Nachricht annimmt. Ein solches Script ist nicht beschrieben.
- **Kein Replay-Schutz:** Die Nachricht trägt einen ISO-Zeitstempel, aber keine Nonce, keine Version und keinen Verweis auf den Vorgängerzustand (`:50–69`).
- **Riskanter Beispieltext:** „Neue Mnemonic generieren (z.B. `abandon abandon...`)“ (`:377`). Das ist die öffentlich bekannte Test-Mnemonic.
- **Vergleich RFC-0300:** Dort ist `TRANSFER_OBJECT` an das Ausgeben des vorherigen Seiten-Outputs und an `prev_page_hash` gebunden ([RFC-0300.md:138–139](../../RFC/RFC-0300.md), §6–§10).

**SESAM-Audit-Log:** Es gibt keinen Code (§2).

**HUSKY RecoveryPolicy:**

- **Zustand:** Identität (32 Byte), `epoch` und genau drei Mitglieder STRONGBOX, TITAN_FATHER, TITAN_SON (`:39–55`).
- **Rotation:** genau ein Mitglied wechselt, `epoch + 1`, frische 32-Byte-Challenge, Bindung an alten und neuen Zustands-Hash (`:75–84`).
- **Freigabe:** zwei verschiedene unveränderte Mitglieder plus Besitznachweis des neuen (`:102–112`). FIDO-Pfad: `authData ‖ SHA-256(msg)` mit UP+UV und RP-Hash (`:90–96`).
- **Grenzen** laut Datei selbst: kein Persistieren, keine Verankerung, keine Aktivierung (`:99–101`). Genesis, Fork-Schutz und Nonce-Speicher sind offen (`HUSKY:FILE-SIGNING-AND-RECOVERY.md`, Abschnitt Recovery).

---

## 7. Kryptografische Kompatibilität

| Merkmal | BCAFS (RFC-0300, RFC-0100) | HUSKY-P256 | SESAM |
|---|---|---|---|
| Kurve | secp256k1 ([RFC-0300.md:133](../../RFC/RFC-0300.md)) | secp256r1 (P-256), geprüft (`RecoveryPolicy.java:26–31`) | secp256k1 (BIP-32/44) |
| Was wird signiert | 32-Byte-`page_hash` **direkt** ([RFC-0300.md:138–139](../../RFC/RFC-0300.md)) | `SHA256withECDSA` über die Nachricht: Die Bibliothek hasht **noch einmal** | – (die Signatur ist Eingabe der Ableitung) |
| FIDO-Pfad | – | Digest = SHA-256(`authData ‖ SHA-256(msg)`) | Assertion als Eingabe |
| Format | 65 Byte Compact `r ‖ s ‖ recovery_id` ([RFC-0100.md:178](../../RFC/RFC-0100.md)) | ASN.1 DER, 8–80 Byte, keine Recovery-ID | DER, 64–72 Byte |
| Schlüssel aus Signatur | rückgewinnbar | nicht vorgesehen | – |
| BSV-Script | `OP_CHECKSIG` (nur secp256k1) | eine Prüfung im Script müsste P-256 nachbauen; PoC offen (`HUSKY:SECURITY-ADDENDUM.md`) | – |

**Folge:** Eine HUSKY-Signatur über einen `page_hash` ist ECDSA über SHA-256(`page_hash`), auf einer anderen Kurve und in einem anderen Format. Ein BCAFS-Verifizierer nach RFC-0300 §6.2 lehnt sie ab. Daran ändert auch eine Umrechnung des Formats nichts.

---

## 8. eID/eIDAS, externe Abhängigkeiten, Geräteverlust

**`aa_sesam_eidas_npa.c`:**

- **Keine Ausweiskommunikation, keine Identitätsprüfung, keine kryptografische Bindung.**
  - Implementiert sind nur das Anlegen des Kontexts mit fester QTSP-URL (`:101–129`, URL `:115`), das Serialisieren eines Doppelsignatur-Blobs (`:381–471`) und ein OP_RETURN-Script daraus (`:651–736`).
  - PACE, Kartenauslesen, QES, Doppelsignatur, Prüfung, Fernsignatur und Broadcast liefern `NOT_IMPLEMENTED`.
  - Die Verfügbarkeitsprüfung startet `pgrep` per `popen` (`:531`, `:542`).
- **[unsicher]:** Ob der Chip des deutschen Personalausweises überhaupt eine qualifizierte Signatur erzeugen kann, wie der Kopf annimmt (`aa_sesam_eidas_npa.h:29–35`), habe ich nicht geprüft.
- **[unsicher]:** Die rechtlichen Aussagen im Kopf (eIDAS 2.0, AMLR-Schwelle, EUDI-Pflicht ab 2027) sind ungeprüft.

**Externe Abhängigkeiten:**

| Wer | wofür | Beleg |
|---|---|---|
| Governikus AusweisApp2 | eID (geplant) | `aa_sesam_eidas_npa.c:35–41`, `:132–159` |
| Governikus AusweisApp (lokal, Port 24727) | eID-Client der HUSKY-Weboberfläche | `W:services/auth/EIDService.ts:78`, `:90` (§8a) |
| Vergabestelle für Berechtigungszertifikate und eID-Server | Voraussetzung für RestrictedID **[unsicher]** | §8a |
| D-Trust (QTSP) | QES und Zeitstempel (geplant) | `:115`, `:262` |
| TAAL ARC | Broadcast (geplant) | `:745–748` |
| Plattform-Passkey-Anbieter oder FIDO-Token | PRF-Geheimnis | `web/webauthn_prf.js` |
| Google | StrongBox-Attestierung (Wurzel und Widerruf), Titan | `HUSKY:SECURITY-ADDENDUM.md`, Abnahme 3 |
| Ledger | Gerät (nur Suche) | `aa_sesam_ledger.c` |
| lokaler Server | Wallet-Registrierung und -Index als Dateien | `aa_api_09_sesam.c:50`, `:105` |

**Nach vollständiger Zerstörung des Geräts:**

| Was | wiederherstellbar? |
|---|---|
| Twist-Wallet | nur mit Mnemonic **und** demselben PRF-Credential **und** bitgleicher Signatur. Fehlt der Token, ist sie verloren (F-01). |
| Web-PRF-Wallet | nur, wenn dasselbe Credential noch existiert, z. B. ein synchronisierter Plattform-Passkey mit PRF **[unsicher]**. Ein Recovery-Key ergibt eine andere Wallet (§3). |
| SESAM-Wallet-Index, Registrierung | nein, nur lokale Dateien (`aa_api_09_sesam.c:50`, `:105`) |
| Finder | findet Transaktionen aus Serial und Adresse (`aa_sesam_finder.c:96–99`), stellt aber keine Schlüssel her |
| HUSKY StrongBox-Schlüssel | nein, so gewollt (`HUSKY:SECURITY-ADDENDUM.md`, Abnahme Schlusssatz) |
| HUSKY-Autorität | nach Plan ja: Titan Vater und Sohn freigeben einen neuen StrongBox-Schlüssel. Heute nur Prüflogik ohne Aktivierung. |
| BCAFS-Eigentum an Buch und Objekt | ja, über `RECOVERY` durch `RA` nach `R`, mit **neuem** Eigentümerschlüssel ([RFC-0300.md:160](../../RFC/RFC-0300.md)) |
| BCAFS-Datenschlüssel (DEK) | über `REDELIVERY` oder eigenes Backup ([RFC-0404.md:119–150](../../RFC/RFC-0404.md)) |

### 8a. Nachtrag: eID-Altbestand außerhalb des SESAM-C-Moduls

Hinweis von ChatGPT, von Michael Z. weitergegeben. Die Angaben sind von Claude am Code nachgeprüft. Die eID-Arbeit ist umfangreicher als das C-Modul.

**HUSKY**, Commit `7ff92f0cf6b434ad0e53c15946801817b4832f57`; dieselben Dateien liegen am Tip `27f2454`. Sie existieren seit `ad9342b` (7. November 2025). Präfix `W:` = `scratchpad/WebServer/myicecoldwallet/web/src/`.

| Datei | Zeilen | Befund |
|---|---|---|
| `W:services/auth/EIDService.ts` | 381 | WebSocket an `ws://localhost:24727/eID-Client` (`:78`, `:90`); `getRestrictedID()` (`:256–261`); Pseudonym aus RestrictedID per WASM (`:293–295`); `tcTokenURL` ist ein Platzhalter (`:214`) |
| `W:services/identity/EIDService.ts` | 422 | **simulierte Personendaten**, Status `verified` (`:268–294`); Identitäts- und KYC-Daten **unverschlüsselt** in `localStorage`, obwohl der Kommentar „encrypted!“ sagt (`:336–338`, `:359`); `signData()` ist nur SHA-256, **keine Signatur** (`:388–395`) |
| `W:components/auth/EIDSetupDialog.tsx` | 331 | Die PIN wird nur auf Länge 6 geprüft und im Ablauf nicht weitergegeben (`:77–100`) |
| `W:types/eID.ts` | 226 | Typen, `restrictedId` |

**Bip39Recovery**, `docs/micw_the-zeroknowledge_vault/`:

- **Hardwaretest vom 24.10.2025** (`eid/FAILURE_ANALYSIS.md:3–45`), Mac mit Pixel 10 Pro XL als NFC-Lesegerät.
  - Erfolgreich: UDP-Erkennung, WebSocket, TLS 1.2.
  - Danach liefert `IFDTransmit` wiederholt `6982` („Security status not satisfied“).
  - Keine PIN-Verifikation, keine Daten gelesen. Die Ursache ist dort nur vermutet (`:58–105`).
- **Konzept RestrictedID als Pseudonym** (`governments/countries/micw_governments_countries_germany_eid-integration.md:88–105`).
  - On-Chain-Bindung mit `eid_binding_hash = sha256(RestrictedID:Salt)` **und** dem Salt im selben OP_RETURN (`:210–222`).
  - Das Feld `wallet_pubkey` enthält dort eine Adresse (`bc1q…`).
- **Integrationsleitfaden AusweisApp2** (`implementation/api-server/MICW_API_AUSWEISAPP2-INTEGRATION.md`): Web-Flow „✅ Implementiert“ (`:7`). Einen TC-Token-Server habe ich im Code nicht gefunden (kein Treffer in `src/` und `web/`).
- **API ohne Umsetzung:** Sieben eIDAS-Endpunkte sind deklariert (`src/aa_api/aa_api_09_sesam.h:158–286`); `src/` enthält keine Definition.

**Bewertung:**
- Verbindung zur AusweisApp und Oberfläche sind gebaut. Der Hardwaretest kam bis zur APDU-Ebene.
- Eine erfolgreiche Identifizierung mit eigener Software ist **nicht nachgewiesen**.
- QES ist nicht implementiert.
- Der Identitätsdienst in HUSKY ist ein Mock und darf so nicht übernommen werden (S-11).

**Zur RestrictedID [unsicher, nach BSI TR-03110 zu prüfen]:**
- Sie wird je Diensteanbieter-Sektor auf der Karte berechnet und setzt ein Berechtigungszertifikat voraus. In den beiden Konzeptdokumenten fand ich kein Berechtigungszertifikat.
- Mit einem neuen Ausweis ändert sie sich vermutlich. Sie taugt deshalb weder als dauerhafte Identität noch als Geheimnis (F-07).

---

## 9. Widersprüche

| Nr. | Stelle | Aussage | Befund |
|---|---|---|---|
| W-01 | [RFC-0001.md:65](../../RFC/RFC-0001.md), `:263` | SESAM-Twist liefert „deterministische 3-Faktor-Ableitung“ | Twist wird nur aus Tests aufgerufen; die Hardware-Signatur ist im Allgemeinen nicht reproduzierbar (§3) |
| W-02 | [RFC-0404.md:136](../../RFC/RFC-0404.md), `:142` | Wiederherstellung per „SESAM Ownership Transfer (`partial_assets`)“ | Transfer gibt es nur als Konzept (§6); `partial_assets` steht nur in `docs/SESAM_OWNERSHIP_TRANSFER.md:313` |
| W-03 | [Lease-Template-RFC-0405.md:209](../../RFC/Lease-Template-RFC-0405.md) | „Anbindung an das SESAM-Audit-Log“ | Audit-Log nicht implementiert |
| W-04 | [Browser-Erweiterung/Readme.md:67](../../Browser-Erweiterung/Readme.md), `:85`, `:88` | SESAM-Master ist „Quelle aller anderen Schlüssel“ per HMAC und BIP-32 | Verlangt den Master als Rohbytes im Speicher; passt nicht zu nicht exportierbaren StrongBox-Schlüsseln und nicht zum Entwicklungsziel (§12) |
| W-05 | `docs/SESAM_API_IMPLEMENTATION_STATUS.md:4`, `:187` gegen `:180` | „CORE FUNCTIONALITY COMPLETE“, „Biometric authentication (WebAuthn PRF) ✅“ | Dieselbe Datei führt Twist als TODO; PRF ist kein Biometriedatum, Biometrie entsperrt nur den Authenticator |
| W-06 | `aa_sesam_twist.c:122`, `aa_sesam_wallet.c:585–595`, `:623–626` | drei verschiedene Formeln | Twist: HMAC(Faktoren, Master). Wallet-Kommentar: HMAC(Seed, Faktoren). Wallet-Code: XOR |
| W-07 | `docs/SESAM_OWNERSHIP_TRANSFER.md:397` | `scripts/transfer.py` „DONE“ | Datei existiert nicht |
| W-08 | `web/webauthn_prf.js:198`, `aa_api_09_sesam.c:19–31` | AAGUID als „Hardware Key Serial“, Lookup-Schlüssel aus AAGUID und Adresse | Die AAGUID ist für alle Geräte eines Modells gleich |
| W-09 | `HUSKY:RecoveryPolicy.java` gegen [Lease-Template-RFC-0405.md:188](../../RFC/Lease-Template-RFC-0405.md) | 2-von-3: StrongBox, Titan, Titan | Lease-Template empfiehlt 2-von-3: Eigentümer, Erbe, Notar. Andere Rollen, andere Kurve; als `RA` im Script heute nicht nutzbar |
| W-10 | `MICW_API_AUSWEISAPP2-INTEGRATION.md:7`; `W:services/identity/EIDService.ts:336` | Web-Flow „✅ Implementiert“; KYC-Daten „encrypted!“ | Kein TC-Token-Server im Code gefunden; Speicherung unverschlüsselt (§8a) |

---

## 10. Sicherheitsrisiken

| Nr. | Risiko | Beleg | Schwere |
|---|---|---|---|
| S-01 | Private Schlüssel als WIF im DOM, Seed als Hex über HTTP an den lokalen Server | §4 | hoch |
| S-02 | `Access-Control-Allow-Origin: *` am lokalen Server; ob fremde Webseiten Wallet-Endpunkte aufrufen können, hängt an der Preflight-Behandlung **[unsicher, ungeprüft]** | `src/aa_server/aa_server_01_http.c:91`, `aa_api_09_sesam.c:120` | hoch, falls zutreffend |
| S-03 | Wallet-Index und Registrierung ohne Authentifizierung: Wer `user_id` kennt, liest oder überschreibt | `aa_api_09_sesam.c:228–372` | mittel |
| S-04 | Verknüpfbarkeit: Finder-Hash = SHA-256(Serial ‖ Adresse ‖ Zweck), die Adresse ist öffentlich und die Serial durchprobierbar; Marker `SESA` macht Transaktionen erkennbar | `aa_sesam_finder.c:96–99`, `:175`, `:519` | mittel |
| S-05 | Wallet hängt an genau einem Credential und an der RP-ID = Hostname; Domainwechsel oder Token-Verlust heißt Verlust; Recovery-Key ergibt andere Wallet | §3, §8 | hoch |
| S-06 | Mnemonic-Prüfsumme ungeprüft: Ein Tippfehler ergibt still eine andere Wallet | `aa_sesam_twist.c:164–167`, `aa_sesam_wallet.c:115–125` | mittel |
| S-07 | Selbsttest ohne erwartete Werte: Rückschritte bleiben unbemerkt | `aa_sesam_twist.c:549–551` | niedrig |
| S-08 | HUSKY: neue Fingerabdruck-Registrierung macht den einzigen Schlüssel ungültig | `MainActivity.java:91` | Verlustpfad, so gewollt |
| S-09 | Ownership-Transfer-Konzept: kein Replay-Schutz, nicht umsetzbare „automatische Migration“, Beispiel mit öffentlicher Mnemonic | §6 | hoch, falls umgesetzt |
| S-10 | `rand()` für Credential-ID, Schlüssel und Signatur in Mocks | `aa_sesam_wallet.c:385`, `:391`, `:495` | nur Mock, gefährlich bei Auslieferung |
| S-11 | HUSKY-Identitätsdienst: Mock-Daten mit Status `verified`, KYC-Daten unverschlüsselt in `localStorage`, „Signatur“ ist nur ein Hash | §8a | hoch, falls übernommen |
| S-12 | On-Chain-Bindung mit `sha256(RestrictedID:Salt)` und öffentlichem Salt: Der Diensteanbieter kennt die RestrictedID und kann Adresse und Person verknüpfen | §8a | hoch, falls umgesetzt |

---

## 11. Offene Fragen

- **F-01:** Welche Hardware soll `hardware_sig` liefern, und erzeugt sie bitgleiche Signaturen über Sitzungen hinweg? Falls nein: Ist Twist als Ableitung überhaupt gemeint, oder nur als Entsperrung?
- **F-02:** Wie soll ein Recovery-Key dieselbe Wallet öffnen, wenn PRF credentialgebunden ist?
- **F-03:** Ist der Web-PRF-Pfad oder Twist die gemeinte SESAM-Ableitung?
- **F-04:** Welche Rolle soll der Personalausweis haben: Identität bei einer Transaktion, einmalige Bindung an einen Schlüssel, pseudonyme Master-Identität über die RestrictedID (§8a), oder keine? **Im Grundsatz beantwortet:** „Der Personalausweis soll die Identität besiegeln“ ([ADR-0014](../decisions/0014-personalausweis-besiegelt-identitaet.md)); Umzug bei neuem Ausweis auch mit anderem Schlüssel muss möglich sein; die technische Form ist offen.
- **F-05:** Soll die SESAM-Anbindung an RFC-0300 Eigentümer oder `RA` stellen? Mit welcher Kurve?
- **F-06:** Ist S-02 (CORS) tatsächlich ausnutzbar? Das ist mit einem lokalen Test zu klären, nicht mit dieser Studie.
- **F-07:** Wie wird eine RestrictedID-Bindung beim neuen Ausweis fortgeführt? Wer stellt das Berechtigungszertifikat, und welcher eID-Server oder eID-Dienst wird gebraucht?
- **F-08:** Woran lag `6982` im Test vom 24.10.2025? Die Fehleranalyse nennt nur Vermutungen.

---

## 12. Bezug zum Entwicklungsziel (Beobachtung, kein Beschluss)

Das von Michael Z. benannte **Entwicklungsziel** ist noch keine RFC-Anforderung: SESAM, HUSKY Wallet und BCAFS sollen dieselbe hardwaregestützte Identitäts- und Autorisierungsinfrastruktur nutzen können. Autorität soll wiederherstellbar sein, ohne einen privaten Signaturschlüssel wiederherzustellen oder offenzulegen.

- **Passt zum Ziel:**
  - BCAFS `RECOVERY`: Ein neuer Eigentümerschlüssel wird eingesetzt, der alte nicht rekonstruiert.
  - HUSKY `RecoveryPolicy`: Öffentliche Schlüssel werden mit zwei Freigaben ersetzt.
  - Beide tauschen Schlüssel aus, statt sie zurückzuholen.
- **Passt nicht zum Ziel:**
  - SESAM-Twist und der Web-PRF-Pfad bauen den privaten Schlüssel aus Faktoren im normalen Speicher wieder auf (§4).
  - Die Schlüsselhierarchie der Browser-Erweiterung setzt das voraus (W-04).
- **Hürde für eine gemeinsame Infrastruktur:** die Kurve.
  - BCAFS und BSV-Script prüfen secp256k1.
  - StrongBox und FIDO2 signieren P-256.
  - Welche Brücke gewählt wird, ist nicht Gegenstand dieser Studie. Möglich wären etwa P-256-Prüfung im Script, secp256k1 in anderer Hardware oder eine Bindung über signierte Zuordnung.
- **Nach §16a** ([RFC-0300.md:417](../../RFC/RFC-0300.md)) wäre eine 2-von-3-Recovery Auslöser 2. Das gilt erst, wenn Mehrfachfreigabe als Anforderung beschlossen ist. Die Struktur bleibt P2-B ([RFC-0300.md:455](../../RFC/RFC-0300.md)).

---

## 13. Quellen

- RFC-0300, RFC-0100, RFC-0001, RFC-0404, Lease-Template-RFC-0405, Browser-Erweiterung/Readme.md (BCAFS, Commit oben)
- SESAM: Quell- und Dokumentdateien wie zitiert (Bip39Recovery, Commit oben). Autoren laut Dateiköpfen: Michael Z., „Mischi P“, „Uschi“ und Claude.
- HUSKY `lab/husky-p256`: `MainActivity.java`, `RecoveryPolicy.java`, `FileSignature.java`, `TitanProbeActivity.java`, `FILE-SIGNING-AND-RECOVERY.md`, `SECURITY-ADDENDUM.md` (Commit oben)
- W3C Web Authentication Level 3 (PRF-Erweiterung, Attestation „none“) und FIDO CTAP 2.1 (`hmac-secret`): als Hintergrund, die Einzelaussagen sind mit [unsicher] markiert
