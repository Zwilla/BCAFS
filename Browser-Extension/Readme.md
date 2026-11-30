# BCAFS Browser-Erweiterung (Chrome und Safari)

- **Status:** KONZEPT (v0.4) – es existiert noch kein Code
- **Kategorie:** Referenzimplementierung / Browser
- **Datum:** 30. November 2026
- **Voraussetzungen:** RFC-0100, RFC-0101, RFC-0102, RFC-0402
- **Geplant / Bezug:** RFC-0404 „Freigabe, Auslieferung und Wiederherstellung“, RFC-0105 „Lieferweg UHRP“ (beide noch nicht geschrieben)
- **Baut auf:** HUSKY Web-Tool „Husky Hybrid Encryptor“ (Empfänger-Wraps, Passkey-PRF), HUSKY Offline Signer (`husky.txreq@1`, `husky.txres@1`), SESAM (Twist, Wallet-Index, Serial-Finder, Ownership Transfer), Bitcoin-Certified Addresses (BCA, siehe [Quellen](#15-quellen))

---

## Kurz erklärt

Alice verkauft ein PDF auf pdfarena.de.
Bob möchte das PDF kaufen.
Bob sitzt am MacBook und benutzt Chrome.
Sein Handy ist **nicht** mit dem Internet verbunden.

Bob öffnet den Browser.
Die Erweiterung zeigt einen QR-Code.
Bob scannt den QR-Code mit dem Handy.
Das Handy zeigt nur eine Adresse: die Sitzungs-Adresse von Bob.
Bob hält das Handy vor die Kamera.
Der Browser kennt jetzt die Adresse.
Alles, was der Browser für Bob speichert, verschlüsselt er an diese Adresse.
Öffnen kann es nur Bobs Handy.

Bob klickt auf „Kaufen“.
Wieder erscheint ein QR-Code.
Bob scannt ihn und bestätigt mit Face ID.
Das Handy zeigt einen neuen QR-Code.
Bob hält das Handy vor die Kamera vom MacBook.
Fertig: Bob hat bezahlt und kann das PDF lesen.

Im Browser liegt **kein** Geld.
Im Browser liegt **kein** privater Schlüssel.
Eve kann den Browser ausrauben.
Sie findet nur verschlüsselte Daten.
Die kann sie nicht öffnen.

---

## 1. Ziel

Eine Browser-Erweiterung für **Chrome** und **Safari** (macOS, iOS, iPadOS), mit der Nutzer freigegebene BCAFS-Objekte – PDFs, Bilder, ganze Webseiten – **kaufen, empfangen, prüfen und anzeigen**.

Eine gemeinsame Codebasis (WebExtension, Manifest V3). Firefox ist als Nebenprodukt möglich.

---

## 2. Grundsätze

1. **Die Erweiterung ist ein Vertrags-Client.** Sie führt die Regeln des Smart Contracts aus und prüft alles selbst. Sie entscheidet nichts, was nicht auf der Kette oder im signierten Manifest steht.
2. **Der Browser ist ein „Encryptor“.** Er kennt vom Nutzer nur **Public Keys**. Alles, was er für den Nutzer speichert oder weitergibt, verschlüsselt er an die Sitzungs-Adresse – und kann es danach selbst nicht mehr öffnen (Muster des HUSKY Web-Tools, Abschnitt 4.4).
3. **Im Browser liegt kein privater Schlüssel des Nutzers.** Kein Geld, kein Hauptschlüssel, keine Freigabe-Satoshis, kein Sitzungs-Schlüssel.
4. **Das Handy ist die einzige Quelle aller Schlüssel.** Es kann offline sein. Verbindung zum Browser nur über QR-Codes (Bildschirm ↔ Kamera).
5. **Diebstahl der Browser-Daten bringt nur verschlüsselte Daten**, die der Dieb nicht öffnen kann.
6. **Die Sicherheit hängt nicht an der Erweiterung.** Wer sie verändert, gewinnt nichts: Ohne Zahlung kein DEK, ohne passende Hashes keine Anzeige.

---

## 3. Schlüssel

| Schlüssel | Lebensdauer | Wo | Darf |
|---|---|---|---|
| **SESAM-Master** | dauerhaft | nur Handy | alles; Quelle aller anderen Schlüssel |
| **Zahlungs-Schlüssel** | dauerhaft | nur Handy | bezahlen, Freigabe-Satoshis besitzen, Zertifikate ausstellen |
| **Sitzungs-Schlüssel S** | eine Sitzung (Stunden) | **privat: nur Handy** · öffentlich: Browser | Empfänger aller Wraps der Sitzung; `GRANT_ACCESS` geht an S |
| **Besuchs-Schlüssel V** | ein Besuch einer Webseite | Browser (zufällig, wertlos) | gegenüber genau dieser Webseite auftreten, Anfragen signieren |
| **Einmal-Schlüssel E** | eine Verschlüsselung | Browser, sofort gelöscht | Empfänger-Wrap an S (4.4) |
| **Passkey-PRF** (optional) | dauerhaft | Secure Enclave des **eigenen** Computers | Komfort-Wrap zum Öffnen per Touch ID (4.4) |

Was im Browser **nie** liegt:

- ein privater Schlüssel, der etwas öffnen, ausgeben oder ausstellen kann
- Geld oder Satoshis
- ein DEK über die Anzeige eines Dokuments hinaus

### 3.1 Zufälliger, gehärteter Pfad pro Sitzung

Jede Sitzung bekommt einen Ableitungspfad, den es so noch nie gab:

```text
Pfad_i = HMAC-SHA512( SESAM_Master, "BCAFS-PATH" ‖ uint32_be(i) )
         → erste 4 × 31 Bit → p1, p2, p3, p4

S_i    = BIP32( SESAM_Master,  m / B' / p1' / p2' / p3' / p4' )

i      = Sitzungszähler 0, 1, 2, …
B'     = feste BCAFS-Stufe (Nummer noch festzulegen, darf mit keinem Standard kollidieren)
```

Regeln:

1. **Nur gehärtete Stufen.** Bei ungehärteten Stufen lässt sich aus Kind-Schlüssel + öffentlichem Eltern-Schlüssel der private Eltern-Schlüssel berechnen.
2. **Feste erste Stufe `B'`.** Ein Sitzungspfad fällt so nie auf einen Pfad, unter dem Geld liegt (z. B. BIP44).
3. **Aus dem privaten SESAM-Master ableiten, nie aus einer Adresse oder einem Public Key.** Adressen sind öffentlich; ein Pfad daraus wäre für jeden berechenbar.
4. **Kein Speichern nötig.** Das Handy rechnet jeden Pfad aus dem Zähler nach. Wiederfinden wie bei HD-Wallets (Pfade durchzählen, nach z. B. 20 leeren aufhören) oder über den SESAM-Serial-Finder.

Folge: **Wer nur die 24 Wörter hat, findet nichts.** Der SESAM-Twist liefert ohne Biometrie und Hardware-Schlüssel einen falschen Master, also falsche Pfade, also keine Transaktionen, kein Geld, keine Freigaben.

Die Sicherheit kommt vom geheimen SESAM-Master und der gehärteten Ableitung, nicht davon, dass der Pfad „unbekannt“ ist. Der Zufallspfad sorgt zusätzlich für Unverknüpfbarkeit (ca. 2¹²⁴ Möglichkeiten). Die Zufallsquelle muss gut sein (Secure Enclave).

### 3.2 Besuchs-Schlüssel

Für jeden Besuch einer Webseite erzeugt die Erweiterung einen **zufälligen** Schlüssel V. Er wird nicht abgeleitet, hängt mit nichts zusammen und berechtigt zu nichts außer zum Signieren der eigenen Anfragen während dieses Besuchs.

Kein Shop sieht zweimal denselben Schlüssel. Stiehlt Eve V, hat sie einen wertlosen Schlüssel.

---

## 4. Sitzung starten (Login per QR)

```text
Erweiterung                                   Handy (offline, HUSKY)
───────────                                   ──────────────────────
erster Start der Sitzung
→ eigenes Fenster mit QR:
  { Zweck: "BCAFS-Sitzung",
    Rechte: nur lesen/bestellen,
    gültig bis, Zufallszahl }   ───── scannen ───►  zeigt Zweck und Rechte groß an
                                                    [ ] in der Blockchain speichern
                                                    Face ID
                                                    → leitet S_i ab (3.1)
                                                    → signiert Sitzungs-Zertifikat
Kamera liest QR  ◄──────────── vorhalten ────────  QR: Sitzungs-Adresse
                                                        + Public Key von S_i
                                                        + Modifier-Nummer i, Registrierungs-txid
                                                        + Zertifikat
→ prüft die BCA (4.1): Adresse gehört zum Public Key
→ Sitzung aktiv
```

Der QR enthält **nur öffentliche Daten**, etwa 100–200 Byte. Der private Teil von S verlässt das Handy nie.

Warum mehr als die Adresse: Eine Sitzungs-Adresse ist ein Hash. Zum Verschlüsseln braucht der Browser den Public Key selbst; die übrigen Angaben braucht er, um zu prüfen, dass Adresse und Public Key zusammengehören. Blockheader und Merkle-Beweise holt er sich selbst von der Kette.

**Sitzungs-Zertifikat** (vom Handy signiert): Public Key von S, Rechte, Ablaufzeit, Zufallszahl.

**„In der Blockchain speichern“ (optional):** Das Handy schreibt die Sitzung als Transaktion **ohne Gebühr** auf. Für den Browser ist das egal; er prüft nur die Signatur. Die Speicherung ist ein freiwilliges Protokoll für den Nutzer und nicht garantiert (SV Node verwirft unbestätigte Transaktionen nach 14 Tagen).

**Datenschutz:** Das Zertifikat bleibt im Browser. Einem Shop zeigt die Erweiterung nur Nachweise für **dessen** Freigaben, signiert mit einem pro Shop abgeleiteten Schlüssel des Handys. So kann kein Shop Bob über Sitzungen oder andere Shops hinweg wiedererkennen.

**Schutz vor gefälschten QR-Codes:** Eine Webseite kann selbst QR-Codes anzeigen. Deshalb:

- Der Sitzungs-QR erscheint nur in einem **eigenen Fenster der Erweiterung**, nie in der Webseite.
- Das Handy zeigt Zweck und Rechte groß an.
- Das Handy signiert im Sitzungsablauf **niemals** etwas mit Zahlungsrechten.

### 4.1 Sitzungs-IDs nach BCA (Bitcoin-Certified Addresses)

Sitzungs-IDs folgen dem Prinzip der **Bitcoin-Certified Addresses** (BCA, Ducroux 2023, [Quellen](#15-quellen)). BCA ist eine Weiterentwicklung von CGA (RFC 3972): Die Bindung zwischen Adresse und Public Key wird nicht durch eigene Rechenarbeit des Hosts gesichert, sondern durch den Arbeitsnachweis der Miner im Block, der die Registrierung enthält.

**Registrierung (einmal pro Shop, eine Transaktion):**

```text
Inhalt:  SHA-256(Shop-Public-Key)
       + Merkle-Root über N Modifier (N ≤ 32)
→ muss gemined werden
→ Handy speichert: Merkle-Beweis der Transaktion + Blockheader
```

**Sitzungs-ID i (ohne neue Transaktion):**

```text
modifier_i = erste 16 Byte von
             HMAC-SHA256( SESAM_Master, "BCAFS-BCA" ‖ Shop-Kontext ‖ Registrierungs-txid ‖ uint32_be(i) )
             (16 Byte = 128 Bit wie im Paper)

Sitzungs-ID_i = SHA-256( modifier_i ‖ Blockheader ‖ Shop-Kontext ‖ Kollisionszähler ‖ Registrierungs-Tx )
```

Abweichungen gegenüber BCA für IPv6:

| BCA (IPv6) | BCAFS |
|---|---|
| Interface-ID = linke 64 Bit | **volle 256 Bit**, keine Kürzung nötig |
| Subnetz-Präfix | Shop-Kontext (z. B. SHA-256 der Domain) |
| Modifier zufällig, müssen gespeichert werden | Modifier per HMAC aus dem SESAM-Master: für Außenstehende ebenso zufällig, aber **nachberechenbar** |

**Prüfung durch den Verkäufer** (offline möglich, ähnlich SPV):

1. Merkle-Beweis: Registrierungs-Transaktion liegt im Block (Baumhöhe ≤ log2(M_max), M_max = 2²⁸).
2. Arbeitsnachweis des Blockheaders ist gültig: Die linken 16 × (sec + 2) Bit des doppelten SHA-256 sind null, mit sec = ⌊log2(Difficulty) / 16⌋.
3. **Zusätzlich zu BCA:** sec ≥ 2 **und** der Blockheader liegt in der Hauptkette (SPV-Prüfung, z. B. mit `Bitcoin_SV_block-headers-client`).
4. Merkle-Beweis: `modifier_i` gehört zur Merkle-Root in der Transaktion (Baumhöhe ≤ log2(N_max), N_max = 32).
5. `SHA-256(Shop-Public-Key)` steht in der Transaktion.
6. Sitzungs-ID aus den Parametern nachrechnen.
7. Signatur des Shop-Schlüssels über „Sitzungs-ID → S“ prüfen.

Warum Schritt 3: Laut Beweis zu Lemma 2 muss ein gefälschter Block für den Angriff **nicht** veröffentlicht werden. Die Prüfung im Paper kontrolliert nur die Null-Bits des Headers. Ohne Mindestwert könnte Mallory einen eigenen Block mit sec = 0 (32 Null-Bits, billig) bauen. Mit der Hauptketten-Prüfung müsste er einen echten Block minen.

Sicherheit laut Paper (Lemma 2): T_BCA = 2⁵⁹ + 2^(16·sec+92) / (3 · N_max · M_max); mit N_max = 32, M_max = 2²⁸: 2⁵⁹ + 2^(16·sec+59) / 3. Bei sec = 2 (BSV-Difficulty 68,271 × 10⁹ zum Zeitpunkt des Papers) etwa 89 Bit; CGA erreicht auf normalen Geräten praktisch höchstens sec = 1, etwa 73 Bit.

**Geschwister:** Alle Modifier einer Registrierung stecken im selben Merkle-Baum. Der nächste Modifier ergibt eine neue Sitzungs-ID, die für Außenstehende nicht mit der alten verknüpfbar ist, für den Verkäufer aber eindeutig demselben Shop-Schlüssel gehört. Ein benutzter Modifier wird als verbraucht markiert; die alte Sitzungs-ID kommt nie wieder. Nach N Sitzungen folgt eine neue Registrierung.

Als **Anzeige der gültigen Sitzung** dient zusätzlich ein Sitzungs-Satoshi (1Sat Ordinal): Die Inschrift an der unausgegebenen Stelle ist die aktuelle Sitzung, alle älteren sind erledigt.

### 4.2 Sitzung wiederherstellen

```text
Während der Sitzung
  Browser packt den Sitzungs-Zustand per Empfänger-Wrap an S (4.4)
  → Transaktion ohne Gebühr in den Memory Pool
  Der Browser kann diesen Zustand danach selbst nicht mehr lesen.

Beliebiger Computer: "Sitzung wiederherstellen"
  Handy zeigt QR: { neue Sitzungs-Adresse, Public Key von S_neu, i, txid, Zertifikat,
                    txid des letzten Sitzungs-Zustands }
  Browser: neue Sitzung aktiv; der alte Zustand bleibt verschlüsselt
  Bibliothek: aus den öffentlichen Daten der Kette (Freigabe-Satoshis über den
              Beobachter-xpub, öffentliche Angebotsdaten der Verkäufer)
  Inhalte öffnen: wie in 7.1 (Handy-QR oder Passkey am eigenen Computer)
```

Sitzungs-Zustand: Verweise auf Freigaben und erhaltene `GRANT_ACCESS`, Einstellungen – **nur an S verschlüsselt**. **Nie:** Zahlungs-Schlüssel, SESAM-Master, ein Schlüssel, mit dem der Browser selbst öffnen könnte.

| Computer | Ergebnis |
|---|---|
| eigener (beim Koppeln als vertraut markiert) | neue Geschwister-Sitzung, gleiche Dauer |
| fremder | neue Geschwister-Sitzung, **kurz (Vorschlag: 1 Stunde)**, kein Passkey-Wrap, Öffnen nur per Handy-QR |

Das Handy fragt beim Scannen: „Ist das dein Computer?“

Grenzen: Eine Transaktion ohne Gebühr fällt beim SV Node nach 14 Tagen aus dem Memory Pool, falls sie nicht gemined wird. Bis dahin ist die Sitzung ohnehin abgelaufen. Wird sie gemined, liegt sie verschlüsselt dauerhaft auf der Kette und enthält nur abgelaufene Rechte.

### 4.3 Schlüsselwechsel

**Wiederherstellen heißt immer: neuer Schlüssel.** Die Gegenseite akzeptiert ab sofort den neuen Public Key.

Regel für Verkäufer:

> Ein Verkäufer akzeptiert einen neuen Sitzungs-Schlüssel, wenn
> - die neue Sitzungs-ID eine gültige BCA-Geschwister-ID desselben Shop-Schlüssels ist (4.1) **und**
> - der Shop-Schlüssel „Sitzungs-ID → S_neu“ signiert hat **und**
> - der Sitzungs-Satoshi an der unausgegebenen Stelle auf diese Sitzung zeigt.
>
> Ab diesem Zeitpunkt gehen alle neuen `GRANT_ACCESS` an S_neu, Anfragen mit dem alten Schlüssel werden abgelehnt, und die Rechte der alten Sitzung gelten für die neue weiter, aber nur bis zu deren eigenem Ablauf.

Folgen:

- Der Wechsel selbst ist die Sperre der alten Sitzung; eine eigene Sperr-Transaktion ist im Normalfall unnötig.
- Eve kann keine konkurrierende Sitzung anhängen: Dafür bräuchte sie den Shop-Schlüssel des Handys. Den privaten Teil von S_alt hatte der Browser ohnehin nie.
- Die Verknüpfung alt → neu sieht nur der jeweilige Verkäufer; andere Shops sehen einen anderen Shop-Schlüssel.
- Lieferungen, die noch für S_alt verschlüsselt sind: Das Handy rechnet S_alt nach (3.1) und öffnet sie selbst; alternativ `REDELIVERY` an S_neu.

### 4.4 Der Browser als Encryptor (Muster: HUSKY Web-Tool)

Vorbild ist das HUSKY Web-Tool „Husky Hybrid Encryptor“ (`HUSKY/scratchpad/WebServer/husky/husky.html`, `husky/modules/husky.js`). Es fragt nie nach einem privaten Schlüssel: Es verschlüsselt an Public Keys von Empfängern und öffnet nur über Passkey-PRF oder die Wallet.

**Empfänger-Wrap an die Sitzung:**

```text
CEK         = 32 Byte Zufall (oder bei Lieferungen: der DEK)
Daten       → XChaCha20-Poly1305 mit CEK, Header als AAD gebunden

E           = frisches Einmal-Schlüsselpaar (secp256k1)
Z           = ECDH( E_privat, S_öffentlich )
salt        = 32 Byte Zufall
WrapKey     = HKDF-SHA256( Z, salt, "bcafs:v1:session-wrap" )
Wrap        = AES-256-GCM( WrapKey, CEK ), AAD = Header
→ E_privat, Z, WrapKey, CEK sofort löschen

Gespeichert: { E_öffentlich, salt, iv, Wrap, Header, Chiffretext }
Öffnen:      nur mit S_privat – also nur das Handy
```

**Optionaler Komfort-Wrap (nur eigener Computer):**

```text
PRF         = WebAuthn-PRF eines Passkeys in der Secure Enclave des Macs (Touch ID)
WrapKey     = HKDF-SHA256( PRF, salt, "bcafs:v1:passkey-wrap" )
Wrap        = AES-256-GCM( WrapKey, CEK )
```

Ohne Touch ID kommt der PRF-Wert nicht aus der Secure Enclave. Auch dieser Wrap liegt im Browser nur verschlüsselt.

**Abweichungen gegenüber dem HUSKY Web-Tool:**

| HUSKY Web-Tool | BCAFS |
|---|---|
| Kurve P-256 (WebCrypto) | **secp256k1** (wie BSV und BCA), z. B. über ts-sdk (ECIES, BRC-78 `EncryptedMessage` mit frischem Absender-Schlüssel) |
| HKDF-Kontexte `husky:v1:data-key`, `husky:v1:wrap-key` | eigene Kontexte `bcafs:v1:session-wrap`, `bcafs:v1:passkey-wrap`, damit Schlüssel beider Systeme nie verwechselt werden |
| Daten mit AES-GCM | Chunks mit XChaCha20-Poly1305 nach RFC-0101; AES-GCM nur für den Wrap |
| Weg über Metanet/BSV Desktop (`/encrypt` mit `counterparty: "self"`) | entfällt im Normalfall (Handy offline); optional für Desktop-Nutzer |

Hinweis: Die HUSKY-**App** (`HUSKY/src/app/services/crypto/encryption.service.ts`) wendet beim Empfänger-Wrap kein HKDF an (das erzeugte `salt` bleibt ungenutzt) und bildet den PRF-Wrap-Schlüssel als `PRF ⊕ salt1 ⊕ salt2`. Das **Web-Tool** macht beides korrekt mit HKDF. BCAFS folgt dem Web-Tool.

---

## 5. Kaufen

### 5.1 Bestellung

```text
V → pdfarena.de:
  "Ich möchte Handbuch.pdf.
   Freigabe-Satoshi an: <Zahlungs-Schlüssel des Handys für diesen Kauf>
   Lieferung an:        S"
```

### 5.2 Transaktion des Smart Contracts (Verkäufer)

Der Verkäufer legt einen Vertrag **nur für diese Bestellung** an:

```text
pdfarena würfelt eine Nonce k (nur für diese Bestellung)

Vertrag enthält:
  C = Verschlüsselung_k( ECIES_S( DEK ) )        ← Lieferung
  H = SHA-256(k)
  Preis: 5.000 sat
  Freigabe-Satoshi
  Bedingungen:
    – pdfarena erhält das Geld nur, wenn sie k offenlegt (SHA-256(k) = H)
    – der Freigabe-Satoshi geht an den Zahlungs-Schlüssel aus der Bestellung
    – kommt k nicht innerhalb von 24 h: Geld zurück an Bob
  von pdfarena signiert
```

Weil der Vertrag an Bobs Bestellung gebunden ist, kann niemand anderes ihn erfüllen.

### 5.3 Meine Transaktion an den Smart Contract (Handy per QR)

```text
Erweiterung                                   Handy
───────────                                   ─────
baut Zahlung an den Vertrag
→ QR: husky.txreq   ─────────── scannen ───►  liest txHex SELBST (summary nur Anzeige)
                                              zeigt:
                                                zahlst:  5.000 sat an pdfarena.de
                                                erhältst: Freigabe "Handbuch.pdf"
                                                Gebühr:  ca. 25 sat
                                              Face ID → signiert nur Bobs Eingänge
Kamera liest QR ◄──────────── vorhalten ────  QR: husky.txres
→ sendet an die Kette (ARC)
```

- Für den Bau der Zahlung kennt die Erweiterung Bobs Guthaben über einen **Beobachter-xpub**, den das Handy beim Koppeln einmal per QR übergibt. Damit kann sie sehen, aber nie ausgeben.
- Das Offline-Handy muss die Beträge der Eingänge nicht blind glauben: Bei BSV ist der Betrag jedes Eingangs Teil der Signatur (`SIGHASH_FORKID`). Falsche Beträge machen die Signatur ungültig.
- `husky.txreq@1` kennt in `summary.outputs` nur Adresse und Betrag. Für Käufe braucht es ein Zusatzfeld (z. B. `bcafs` mit dem signierten Angebot) oder `husky.txreq@2`.

### 5.4 Einlösen = Liefern

```text
pdfarena löst das Geld ein → muss k offenlegen → k steht auf der Kette
Erweiterung liest k → entschlüsselt C → erhält ECIES_S(DEK)
→ kann es selbst NICHT öffnen (kein S_privat im Browser)
→ Öffnen wie in 7.1: Handy-QR, am eigenen Computer danach per Passkey
```

- **Kein Geld ohne Lieferung, keine Lieferung ohne Geld.**
- k ist danach öffentlich, nützt aber nur dem Besitzer von S_privat – also Bobs Handy.
- Ein k aus einer anderen Bestellung ist wertlos.

### 5.5 Was C enthält

| C enthält | Größe des Vertrags | Datei kommt über |
|---|---|---|
| nur den DEK | klein (einige hundert Byte) | Lieferwege aus Abschnitt 6 |
| DEK + ganzen verschlüsselten Container | so groß wie die Datei | **den Vertrag selbst** (gut für kleine Dateien) |

### 5.6 Grenze

Bob kann vor der Zahlung nicht prüfen, ob C wirklich den richtigen DEK enthält. Nach dem Einlösen kann es **jeder** nachrechnen; da pdfarena C signiert hat, ist ein Betrug **auf der Kette bewiesen**. Vollständig vertrauenslos ginge es nur mit einem Zero-Knowledge-Beweis (im Projektstatus für später vorgesehen).

---

## 6. Laden und Prüfen

Ist die Datei nicht im Vertrag enthalten, probiert die Erweiterung die Lieferwege der Reihe nach:

| Lieferweg | Hinweis |
|---|---|
| UHRP (`container_hash`, RFC-0105) | Standard-SDK, mehrere Hosts, Anzeigen laufen ab |
| Server des Verkäufers | nur erreichbar, solange er läuft |
| Memory Pool / Kette (Transaktion ohne Gebühr) | kostenlos, Zeitfenster nicht garantiert; gemined = dauerhaft |
| Testnet | erlaubt als zusätzlicher Weg, nicht für Freigaben |

Egal woher die Bytes kommen:

1. Manifest-Signatur des Verkäufers prüfen.
2. Container in Chunks zerlegen, **jeden `chunk_hash` prüfen**.
3. Abweichung → nächster Lieferweg. Niemals falsche Daten anzeigen.

---

## 7. Entschlüsseln und Anzeigen

```text
pro Chunk: ChunkKey = HKDF(DEK, "BCAFS-CHUNK", uint32_be(index))
           AAD gemäß RFC-0101 §7
           XChaCha20-Poly1305 entschlüsseln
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
| Geld ausgeben | ❌ im Browser liegt kein Geld und kein Zahlungsschlüssel |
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

---

## 10. Datenschutz – was neue Schlüssel nicht verhindern

Neue Schlüssel pro Besuch verhindern die Wiedererkennung **über BCAFS**. Ein Shop kann Bob trotzdem erkennen an:

- IP-Adresse
- Cookies und lokalem Speicher
- Browser-Fingerabdruck (Bildschirm, Schriften, Sprache …)

Die Erweiterung sendet bei BCAFS-Abfragen keine Cookies und stellt Abfragen über ihren eigenen Service Worker. Echte Anonymität gibt es nur zusätzlich mit Tor oder VPN.

Verbindungen auf der Kette bleiben sichtbar: Bezahlt Bob von einer bekannten Adresse, sieht man das. Wer das vermeiden will, bezahlt ebenfalls von einem Zufallspfad.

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
| SHA-256, HKDF, HMAC, AES-256-GCM (Wraps) | WebCrypto |
| XChaCha20-Poly1305 | nicht in WebCrypto → geprüfte Bibliothek mitliefern (z. B. `@noble/ciphers`) |
| secp256k1-ECDH für Empfänger-Wraps, BCA-Prüfung | ts-sdk (nur öffentliche Operationen im Browser) |
| Passkey-PRF | WebAuthn (`prf`-Erweiterung) |
| QR erzeugen und lesen | mitgelieferte Bibliothek |

### 12.3 Codebasis

```text
Browser-Extension/
 ├─ src/
 │   ├─ content/     Link-Erkennung (bcafs:, uhrp:)
 │   ├─ worker/      Sitzung, Bestellung, Vertrag prüfen, Laden, Bibliothek
 │   ├─ qr/          husky.txreq / husky.txres, Sitzungs-QR, Kamera
 │   ├─ viewer/      PDF, Bild, Sandbox für Webseiten
 │   ├─ wrap/        Empfänger-Wrap an S, Passkey-Wrap (Muster HUSKY Web-Tool)
 │   └─ bcafs/       Manifest, Chunks, Hash, XChaCha20-Poly1305, BCA-Prüfung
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
| 3 | Sitzung per QR, zufälliger Pfad, Sitzungs-Zertifikat, BCA-Sitzungs-IDs, Empfänger-Wraps an S, Wiederherstellen und Schlüsselwechsel |
| 4 | Kauf: Bestellung, Vertrag mit Nonce, Zahlung per `husky.txreq`/`txres` |
| 5 | Bibliothek, `REDELIVERY`, Öffnen per Handy-QR, Passkey-Wrap für den eigenen Computer |
| 6 | Safari macOS, danach iOS mit HUSKY als Träger-App |
| 7 | Webseiten-Viewer mit Sandbox, Wasserzeichen |

---

## 14. Offene Punkte

1. **RFC-0404** (Bestell-Vertrag mit Nonce, Freigabe-Satoshi, `REDELIVERY`, Sitzungs-Zertifikat) und **RFC-0105** (UHRP, `container_hash`) schreiben.
2. **Feste BCAFS-Stufe `B'`** wählen und prüfen, dass sie mit keinem bekannten Standard kollidiert.
3. **Standard-Dauer einer Sitzung** festlegen (Vorschlag: 8 Stunden, einstellbar).
4. **Alltagshandy und Mainnet:** Die HUSKY-Regel „heißes Gerät = nur Testnet“ verbietet Käufe mit dem normalen Handy. Entweder kaltes Gerät Pflicht oder Mainnet auf heißem Gerät bis zu einer Betragsgrenze für gekoppelte Shops.
5. **`husky.txreq@2`** mit Feld für das signierte BCAFS-Angebot und den erhaltenen Freigabe-Satoshi.
6. **Vertragsscript** für Abschnitt 5.2 in sCrypt (Vorlagen: `boilerplate/contracts/escrow.scrypt`, `advancedTokenSale.scrypt`).
7. **QR-Größe:** Eine Kauftransaktion passt in einen QR (knapp 3 KB). Mit BEEF-Beweisen oder mehreren Shop-Nachweisen werden animierte QR-Codes nötig.
8. **Andere BSV-Wallet-Erweiterungen** mit 1Sat-Ordinals-Unterstützung prüfen, damit Freigaben dort ebenfalls sichtbar sind.
9. **Manifest-Parser** im Browser: Grenzen wie im Kernel-Modul (Größe, Tiefe, nur JCS-kanonisch).
10. **Große Dateien:** Laden in Teilen statt vollständig im Speicher.
11. **BCA-Registrierung muss gemined werden.** Die Sicherheit stammt aus dem Arbeitsnachweis des Blocks; eine nie geminte Transaktion ohne Gebühr ergibt keine gültige BCA. Kleine Gebühr oder kostenloses Teranode-Kontingent, Wartezeit bis zum Block.
12. **BCA-Paper geprüft (vollständig gelesen):** Hashfunktion SHA-256, Schlüssel secp256k1, Implementierung auf Bitcoin SV (Registrierung 341 Byte). Lemma 2 ist in sich stimmig. Bleibt: Das Sicherheitsargument setzt voraus, dass die Rechenleistung des Netzes hoch bleibt; BCAFS verlangt deshalb zusätzlich sec ≥ 2 und die Hauptketten-Prüfung (4.1, Schritt 3).
13. **Nutzungsrechte BCA:** Laut Maintainer kann die Technik frei benutzt werden (Stand 30.11.2026). Für das RFC den Beleg dafür (z. B. Erklärung von nChain oder des Autors) im Repo ablegen. Hinweis: Die Lizenz des Papers (CC BY-NC-ND 4.0) betrifft nur den Text, nicht die Nutzung der Technik. Anfrage an Autor und nChain: [Issue #5](https://github.com/Zwilla/BCAFS/issues/5).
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
