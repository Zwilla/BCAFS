# BCAFS Browser-Erweiterung (Chrome und Safari)

- **Status:** KONZEPT (v0.5) – es existiert noch kein Code
- **Kategorie:** Referenzimplementierung / Browser
- **Datum:** 30. November 2026
- **Voraussetzungen:** RFC-0100, RFC-0101, RFC-0102, RFC-0402
- **Bezug:** [RFC-0404](../RFC/RFC-0404.md) „Freigabe, Auslieferung und Wiederherstellung“ (geschrieben, v0.1); [RFC-0105](../RFC/RFC-0105.md) „Lieferweg UHRP“ (Entwurf v0.1)
- **Baut auf:** HUSKY Web-Tool „Husky Hybrid Encryptor“ (Empfänger-Wraps, Passkey-PRF), HUSKY Offline Signer (`husky.txreq@1`, `husky.txres@1`), SESAM (Twist, Wallet-Index, Serial-Finder, Ownership Transfer), Bitcoin-Certified Addresses (BCA, siehe [Quellen](Readme-Teil-2.md#15-quellen))

- **Umfang:** Teil 1 von 2 (Abschnitte 1–4). Fortsetzung: [Teil 2 – Abschnitte 5–15](Readme-Teil-2.md)
---

## Kurz erklärt

Alice stellt ein PDF in BCAFS bereit.
Bob hat eine Freigabe für das PDF bekommen.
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

Bob klickt auf das PDF.
Wieder erscheint ein QR-Code.
Bob scannt ihn und bestätigt mit Face ID.
Das Handy gibt den Schlüssel nur für dieses PDF frei.
Bob hält das Handy vor die Kamera vom MacBook.
Fertig: Bob kann das PDF lesen.

Im Browser liegt **kein** Geld.
Im Browser liegt **kein** privater Schlüssel.
Eve kann den Browser ausrauben.
Sie findet nur verschlüsselte Daten.
Die kann sie nicht öffnen.

---

## 1. Ziel

Eine Browser-Erweiterung für **Chrome** und **Safari** (macOS, iOS, iPadOS), mit der Nutzer freigegebene BCAFS-Objekte – PDFs, Bilder, ganze Webseiten – **empfangen, prüfen und anzeigen**. Kaufen und Bezahlen sind nicht Teil der Erweiterung (Abschnitt 5).

Eine gemeinsame Codebasis (WebExtension, Manifest V3). Firefox ist als Nebenprodukt möglich.

---

## 2. Grundsätze

1. **Die Erweiterung ist ein Vertrags-Client.** Sie führt die Regeln des Smart Contracts aus und prüft alles selbst. Sie entscheidet nichts, was nicht auf der Kette oder im signierten Manifest steht.
2. **Der Browser ist ein „Encryptor“.** Er kennt vom Nutzer nur **Public Keys**. Alles, was er für den Nutzer speichert oder weitergibt, verschlüsselt er an die Sitzungs-Adresse – und kann es danach selbst nicht mehr öffnen (Muster des HUSKY Web-Tools, Abschnitt 4.4).
3. **Im Browser liegt kein privater Schlüssel des Nutzers.** Kein Geld, kein Hauptschlüssel, keine Freigabe-Satoshis, kein Sitzungs-Schlüssel.
4. **Das Handy ist die einzige Quelle aller Schlüssel.** Es kann offline sein. Verbindung zum Browser nur über QR-Codes (Bildschirm ↔ Kamera).
5. **Diebstahl der Browser-Daten bringt nur verschlüsselte Daten**, die der Dieb nicht öffnen kann.
6. **Die Sicherheit hängt nicht an der Erweiterung.** Wer sie verändert, gewinnt nichts: Ohne Freigabe kein DEK, ohne passende Hashes keine Anzeige.

---

## 3. Schlüssel

| Schlüssel | Lebensdauer | Wo | Darf |
|---|---|---|---|
| **SESAM-Master** | dauerhaft | nur Handy | alles; Quelle aller anderen Schlüssel |
| **Besitz-Schlüssel** | dauerhaft | nur Handy | Freigabe-Satoshis besitzen, Zertifikate ausstellen |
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
    Rechte: nur lesen,
    gültig bis, Zufallszahl }   ───── scannen ───►  zeigt Zweck und Rechte groß an
                                                    [ ] in der Blockchain speichern
                                                    Face ID
                                                    → leitet S_i ab (3.1)
                                                    → signiert Sitzungs-Zertifikat
Kamera liest QR  ◄──────────── vorhalten ────────  QR: Sitzungs-Adresse
                                                        + Public Key von S_i
                                                        + Modifier-Nummer i, Registrierungs-txid
                                                        + Zertifikat
→ prüft die Sitzungs-ID (4.1): gehört zum Public Key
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
- Das Handy signiert im Sitzungsablauf **niemals** etwas, das Satoshis bewegt.

### 4.1 Sitzungs-IDs

**Beschluss Michael Z. (Zwilla), 5. Dezember 2026:** BCA ist für BCAFS nicht tragend, sondern ein optionales Zusatzmodul. Deshalb gibt es einen **Grundweg ohne BCA**; BCA ist ein Zusatz, standardmäßig aus ([RECHTE-DRITTER.md](../RECHTE-DRITTER.md)).

**Grundweg (ohne BCA, keine Transaktion):** *(Vorschlag, nicht festgelegt)*

```text
modifier_i    = erste 16 Byte von HMAC-SHA256( SESAM_Master, "BCAFS-SID" ‖ Shop-Kontext ‖ uint32_be(i) )
Sitzungs-ID_i = SHA-256( modifier_i ‖ Shop-Kontext )
```

Prüfung durch den Verkäufer:

1. Der Shop-Schlüssel (pro Shop abgeleiteter Schlüssel des Handys, Abschnitt 4) ist dem Verkäufer bekannt, z. B. aus der ersten Sitzung.
2. Signatur des Shop-Schlüssels über „Sitzungs-ID → S“ samt Shop-Kontext und Ablaufzeit ist gültig.

Für Außenstehende sehen die IDs zufällig aus und lassen sich nicht verknüpfen; das Handy kann sie aus dem SESAM-Master nachberechnen.

**Was der Grundweg nicht leistet:** Die Bindung zwischen ID und Schlüssel ist nur über die Signatur nachweisbar, nicht über einen Arbeitsnachweis auf der Kette, und es gibt keinen verankerten Zeitpunkt der Registrierung. Wer das braucht, schaltet BCA ein (4.1a).

### 4.1a Zusatz: Sitzungs-IDs nach BCA (Bitcoin-Certified Addresses), optional

Wenn eingeschaltet, folgen Sitzungs-IDs dem Prinzip der **Bitcoin-Certified Addresses** (BCA, Ducroux 2023, [Quellen](Readme-Teil-2.md#15-quellen)). BCA ist eine Weiterentwicklung von CGA (RFC 3972): Die Bindung zwischen Adresse und Public Key wird nicht durch eigene Rechenarbeit des Hosts gesichert, sondern durch den Arbeitsnachweis der Miner im Block, der die Registrierung enthält.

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

Sitzungs-Zustand: Verweise auf Freigaben und erhaltene `GRANT_ACCESS`, Einstellungen – **nur an S verschlüsselt**. **Nie:** Besitz-Schlüssel, SESAM-Master, ein Schlüssel, mit dem der Browser selbst öffnen könnte.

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
> - die neue Sitzungs-ID eine gültige Geschwister-ID desselben Shop-Schlüssels ist (4.1 Grundweg; bei eingeschaltetem BCA nach 4.1a) **und**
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
Daten       → AES-256-GCM nach RFC-0101 v2.0 (Chunks, IV = salt ‖ index)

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
| Daten mit AES-GCM | ebenfalls AES-256-GCM, aber im Chunk-Format nach RFC-0101 v2.0 (kompatibel mit BRC-369) |
| Weg über Metanet/BSV Desktop (`/encrypt` mit `counterparty: "self"`) | entfällt im Normalfall (Handy offline); optional für Desktop-Nutzer |

Hinweis: Die HUSKY-**App** (`HUSKY/src/app/services/crypto/encryption.service.ts`) wendet beim Empfänger-Wrap kein HKDF an (das erzeugte `salt` bleibt ungenutzt) und bildet den PRF-Wrap-Schlüssel als `PRF ⊕ salt1 ⊕ salt2`. Das **Web-Tool** macht beides korrekt mit HKDF. BCAFS folgt dem Web-Tool.


---

**Weiter:** [Teil 2 – Freigabe erhalten, Laden, Öffnen, Bibliothek, Sicherheit, Technik, Phasen, offene Punkte, Quellen](Readme-Teil-2.md)
