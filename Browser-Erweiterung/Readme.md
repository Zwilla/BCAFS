# BCAFS Browser-Erweiterung (Chrome und Safari)

- **Status:** KONZEPT (v0.1) – es existiert noch kein Code
- **Kategorie:** Referenzimplementierung / Browser
- **Datum:** 30. November 2026
- **Voraussetzungen:** RFC-0100, RFC-0101, RFC-0102, RFC-0402
- **Geplant / Bezug:** RFC-0404 „Freigabe, Auslieferung und Wiederherstellung“, RFC-0105 „Lieferweg UHRP“ (beide noch nicht geschrieben)

---

## Kurz erklärt

Alice verkauft ein PDF.
Bob möchte das PDF kaufen und lesen.
Bob benutzt Chrome am Computer.
Carol benutzt Safari am iPhone.

Beide installieren die BCAFS-Erweiterung.
Die Erweiterung ist ein Zusatz·programm für den Browser.

Die Erweiterung macht 4 Dinge:

1. Sie zeigt das Angebot von Alice.
2. Sie bezahlt mit der Wallet von Bob.
3. Sie holt das PDF und prüft den Finger·abdruck.
4. Sie zeigt das PDF an.

Die Erweiterung hat **keinen** eigenen Schlüssel.
Der Schlüssel bleibt in der Wallet.
Eve kann die Erweiterung also nicht ausrauben.

---

## 1. Ziel

Eine Browser-Erweiterung, mit der Nutzer in **Chrome** und **Safari** (macOS, iOS, iPadOS) freigegebene BCAFS-Objekte kaufen, laden, prüfen und anzeigen können: PDFs, Bilder und ganze Webseiten.

Eine gemeinsame Codebasis für beide Browser. Firefox ist mit derselben WebExtension-Schnittstelle als Nebenprodukt möglich.

---

## 2. Grundentscheidung: Betrachter, keine Wallet

Die Erweiterung hält **keine privaten Schlüssel**. Alles, was einen Schlüssel braucht, erledigt die Wallet über die BRC-100-Schnittstelle:

| Aufgabe | Ort |
|---|---|
| Links erkennen, Angebot anzeigen | Erweiterung |
| Chunks laden (UHRP, Server, Memory Pool) | Erweiterung |
| `chunk_hash` und Manifest-Signatur prüfen | Erweiterung |
| Kauf bezahlen (OrdLock), Freigabe-Ordinal halten | **Wallet** |
| ECIES-Freigabe öffnen → DEK | **Wallet** |
| Chunks mit dem DEK entschlüsseln, anzeigen | Erweiterung, nur im Speicher |

Damit bleibt die Angriffsfläche klein: Selbst eine kompromittierte Erweiterung kann kein Geld ausgeben und keine Schlüssel stehlen. Jede Zahlung bestätigt der Nutzer in der Wallet.

---

## 3. Architektur

```text
                ┌──────────────────────── Browser ────────────────────────┐
 Webseite  ───► │ Content Script     erkennt bcafs:- und uhrp:-Links      │
                │       │                                                 │
                │       ▼                                                 │
                │ Service Worker     Angebot · Laden · Prüfen · Bibliothek│
                │       │                                                 │
                │       ▼                                                 │
                │ Viewer-Tab         PDF / Bild / Webseite (Sandbox)      │
                └───────┬─────────────────────────────────────────────────┘
                        │ BRC-100
          ┌─────────────┴──────────────┐
          ▼                            ▼
  macOS / Windows / Linux          iPhone / iPad
  bsv-desktop                      Träger-App (HUSKY)
  http://localhost:3321            sendNativeMessage → Secure Enclave
```

### 3.1 Gemeinsame Codebasis

```text
Browser-Extension/
 ├─ src/
 │   ├─ content/      Link-Erkennung
 │   ├─ worker/       Service Worker: Angebot, Laden, Prüfen, Bibliothek
 │   ├─ viewer/       Viewer-Tab: PDF, Bild, Sandbox für Webseiten
 │   ├─ wallet/       Adapter: HTTP (localhost:3321) und Native Messaging (iOS)
 │   └─ bcafs/        Manifest, Chunks, Hash, XChaCha20-Poly1305
 ├─ chrome/           manifest.json, Packen für den Chrome Web Store
 └─ safari/           Xcode-Projekt (erzeugt mit safari-web-extension-converter)
```

### 3.2 Wallet-Adapter

| Plattform | Wallet | Weg |
|---|---|---|
| macOS, Windows, Linux | bsv-desktop / Metanet Desktop | `HTTPWalletJSON` aus dem ts-sdk, Standard `http://localhost:3321` |
| iOS, iPadOS | Träger-App der Erweiterung (HUSKY) | `browser.runtime.sendNativeMessage` → Swift → Secure Enclave (`husky-hardware-security/ios`) |

Auf iOS gibt es kein `localhost` zu einer anderen App. Deshalb ist dort die Träger-App selbst die Wallet oder leitet an sie weiter.

---

## 4. Abläufe

### 4.1 Kaufen

```text
1. Bob klickt auf einen bcafs:-Link
2. Erweiterung lädt das Angebot (Preis, Zugriffsart, Verkäufer, Schutzstufe)
3. Bob klickt "Kaufen"
4. Wallet zeigt die Zahlung → Bob bestätigt
   createAction: OrdLock-Kauf → Freigabe-Ordinal gehört Bob
5. Erweiterung wartet auf den GRANT_ACCESS-Eintrag von Alice
```

### 4.2 Laden und prüfen

```text
1. Manifest holen, Signatur von Alice prüfen
2. Lieferwege der Reihe nach probieren:
   UHRP (container_hash) → Server von Alice → Memory Pool / Kette
3. Container in Chunks zerlegen, jeden chunk_hash prüfen
   Abweichung → nächster Lieferweg, nie falsche Daten anzeigen
```

### 4.3 Entschlüsseln und anzeigen

```text
1. Wallet öffnet die ECIES-Freigabe → DEK an die Erweiterung
2. Pro Chunk: ChunkKey ableiten (HKDF), AAD bilden, XChaCha20-Poly1305
3. Klartext nur im Speicher → Viewer-Tab
4. Tab schließen → Klartext und DEK verwerfen
```

### 4.4 Bibliothek und Neuanforderung

- „Meine Bibliothek“ listet alle Freigabe-Ordinals aus der Wallet, egal bei welchem Verkäufer gekauft.
- Knopf „Neu anfordern“ löst `REDELIVERY` aus (geplant in RFC-0404).

---

## 5. Sicherer Viewer

| Inhalt | Anzeige |
|---|---|
| PDF | eingebetteter PDF-Viewer (z. B. pdf.js), mitgeliefert |
| Bild | `<img>` aus einer `blob:`-URL |
| **Webseite (HTML)** | **abgeschottete Sandbox-Seite** |

Webseiten sind der gefährlichste Fall: Eine präparierte Seite von Mallory könnte sonst Code mit den Rechten der Erweiterung ausführen und an Wallet-Verbindung und andere Freigaben kommen. Deshalb gilt:

- Anzeige nur in einer **Sandbox-Seite** der Erweiterung (eigener Ursprung, kein Zugriff auf Erweiterungs-APIs).
- Strenge Content-Security-Policy: keine Netzwerkzugriffe nach außen, keine Formulare.
- **Skripte standardmäßig aus.** Der Verkäufer kann sie im Angebot erlauben. Sie laufen dann trotzdem nur in der Sandbox.
- Links in freigegebenen Seiten öffnen in einem normalen Tab, nie innerhalb der Erweiterung.

---

## 6. Schutzstufen im Browser

| Stufe (RFC-0402, geplant) | Im Browser möglich? |
|---|---|
| `basic` | ja |
| `watermarked` | ja (Wasserzeichen erzeugt der Verkäufer pro Käufer) |
| `protected_display` | **nein** für PDFs und Webseiten |

Einen geschützten Anzeigeweg bieten Browser nur für Video (EME / Widevine / FairPlay). Für PDFs und Webseiten liegt der Klartext im Speicher des Browsers, Screenshots sind möglich. Die Erweiterung zeigt bei Angeboten mit `protected_display` deshalb einen Hinweis und öffnet sie nicht.

---

## 7. Berechtigungen (Manifest V3)

| Berechtigung | Warum |
|---|---|
| `storage` | Einstellungen, Liste der Lieferwege |
| `host_permissions`: `http://localhost:3321/*` | Wallet (bsv-desktop) |
| `optional_host_permissions`: `https://*/*` | UHRP-Hosts und Verkäufer-Server, **erst beim Laden** abgefragt |
| `nativeMessaging` (nur Safari/iOS) | Träger-App |
| `omnibox` | Adressleiste: `bcafs <id>` |

Bewusst **nicht**:

- kein `<all_urls>` dauerhaft
- kein `externally_connectable` mit `"*"` (Fehler der alten `mtw/chrome-extension`)
- kein nachgeladener Code: Manifest V3 verbietet ihn, alle Bibliotheken werden mitgeliefert

---

## 8. Kryptografie im Browser

| Baustein | Quelle |
|---|---|
| SHA-256, HKDF | WebCrypto (`crypto.subtle`) |
| XChaCha20-Poly1305 | **nicht in WebCrypto** → geprüfte Bibliothek mitliefern (z. B. `@noble/ciphers`) |
| secp256k1-Signaturprüfung | ts-sdk |
| ECIES-Entschlüsselung | **Wallet**, nicht die Erweiterung |

---

## 9. Vertrieb

| | Chrome | Safari |
|---|---|---|
| Verpackung | ZIP | Xcode-Projekt, `xcrun safari-web-extension-converter` |
| Verteilung | Chrome Web Store | nur als Teil einer App im App Store (macOS / iOS) |
| Voraussetzung | Entwicklerkonto Chrome Web Store | Apple-Developer-Konto, **Mac mit Xcode** |

Der Safari-Teil lässt sich nicht in einer Linux-Umgebung bauen oder signieren.

---

## 10. Phasen

| Phase | Inhalt |
|---|---|
| 1 | Gerüst Chrome: Manifest V3, Service Worker, Verbindung zu bsv-desktop, UHRP-Download mit Hash-Prüfung |
| 2 | Manifest und Chunks prüfen, Entschlüsseln, PDF-Viewer |
| 3 | Kauf per OrdLock, Bibliothek, `REDELIVERY` |
| 4 | Safari macOS (Xcode), danach iOS mit HUSKY als Träger-App |
| 5 | Webseiten-Viewer mit Sandbox, Wasserzeichen-Anzeige |

---

## 11. Offene Punkte

1. **RFC-0404** (Freigabe-Ordinal, OrdLock, `REDELIVERY`) und **RFC-0105** (UHRP, `container_hash`) müssen geschrieben werden, bevor Phase 3 beginnt.
2. **BRC-100-Aufrufe** für ECIES: Welche Methode der Wallet (`decrypt` mit welchem Protokoll und Gegenpartei) öffnet eine BCAFS-Freigabe? Muss gegen bsv-desktop geprüft werden.
3. **Andere BSV-Wallet-Erweiterungen** mit 1Sat-Ordinals-Unterstützung prüfen, damit Freigaben dort ebenfalls sichtbar sind.
4. **Manifest-Parser** im Browser: dieselben Grenzen wie im Kernel-Modul (Größe, Tiefe, nur JCS-kanonische Eingaben).
5. **Große Dateien:** Der UHRP-Downloader des ts-sdk hält die ganze Datei im Speicher. Für große Objekte ist Laden in Teilen nötig.
