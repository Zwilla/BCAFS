# BCAFS / SESAM / HUSKY – Projektstatus
**Stand: 29. November 2026**

---

## 1. Vision (Kurz)

**BCAFS** = Blockchain Canonical Addressed File System  
Ein dezentrales, kryptografisch auditierbares Dateisystem mit radikaler Trennung:

| Sphäre | Inhalt | Speicherort |
|--------|--------|-------------|
| **Gehirn (Brain)** | Manifeste, Verzeichnisstruktur, Zugriffsrechte, History Book, Audit-Trail | BSV-Blockchain (1Sat Ordinals / OP_RETURN) |
| **Körper (Body)** | Eigentliche Dateidaten (4-KiB-Chunks, verschlüsselt) | Lokale SSD / verteilte Peers |

**Kernparadigma:** „Copy is Dead“  
Dateien werden nicht kopiert, sondern über Content-Hashes referenziert (Hardlinks). Deduplizierung und extrem effiziente Synchronisation sind die Folge.

---

## 2. Identität & Sicherheit (SESAM + HUSKY)

### SESAM (3-Faktor-Wallet)
- **Mnemonic** (BIP-39) + **Biometrie** + **Hardware-Signatur** (FIDO2 / Secure Enclave / StrongBox)
- **SESAM-Twist**: Deterministische Ableitung  
  `BIP-32 Master → HMAC-SHA512(biometric_hash || hardware_sig)`
- Implementierung: `aa_sesam_twist.c` / `.h` (Kern fertig, Self-Tests bestanden)
- Weitere Module: Serial-Finder, Index (ECIES-verschlüsselt on-chain), Audit-Log, Ownership Transfer, eIDAS/nPA-Stubs

### HUSKY (Client-Security-Framework)
- Secure Element / Secure Enclave / TEE
- Nicht-exportierbare CryptoKeys
- Trusted Types, Anti-DevTools, UltraSecurePasswordInput
- Passkey-PRF + Hybrid-Verschlüsselung (bereits live unter husky.mytokenwallet.com)
- SecureWalletService als Vorlage für DEK-Wrapping

---

## 3. Architekturentscheidungen (bereits getroffen)

| Thema | Entscheidung |
|-------|--------------|
| **Versionierung** | Immutable: `dateiname_v1.txt`, `dateiname_v2.txt` … (nie überschreiben) |
| **Verlinkung** | Content-Addressed Hardlinks – gleiche Datei in mehreren Verzeichnissen = gleicher Hash |
| **Verschlüsselung** | 4-KiB-Chunks + AEAD (XChaCha20-Poly1305 oder AES-GCM) + DEK mit Secure-Element-Key gewrappt |
| **Trust Anchor** | Publisher-Signatur + Policy-Engine (z. B. „nur Apple-signierte Updates in /system/“) |
| **History Book** | Append-only, signierte Manifest-Updates on-chain |
| **Export** | Einziger echter „Copy“-Vorgang – bewusster Export aus dem System heraus |

---

## 4. Was bereits existiert

### Code & Implementierung
- `aa_sesam_twist.c/h` – Produktionsnah, deterministisch, Self-Tests grün
- `aa_sesam_wallet.c/h` – Auth-Flow-Struktur (noch Stubs für Biometrie/FIDO2)
- `aa_sesam_eidas_npa.c/h` – Stubs für QES / Dual-Signatur
- Husky Hybrid Encryptor (Browser-basiert, Passkey-PRF)
- MyTokenWallet + Paymail-Infrastruktur (the-internet-of-money.com)

### Dokumentation (umfangreich)
- BCAFS Whitepaper v2.0
- SESAM_V11_IMPLEMENTATION_GUIDE
- SESAM_TECH_SPEC, API-Index, Audit, Compliance, Ownership Transfer
- Serial-Finder, MEP Proof Matrix, Ledger-Integration
- BUILD_STATUS, Integration-Pläne (UINT178, xPub-Recovery)

### Infrastruktur
- BSV-Signatur-Pipeline funktioniert (nachgewiesen mit „ich bin zwilla“)
- Hardware-Binding-Konzepte (YubiKey, Secure Enclave, StrongBox)

---

## 5. Was noch fehlt (Priorisierte Roadmap)

### Phase 1 – Fundament (jetzt)
1. **ManifestManager**  
   Verzeichnisse, Versionierung (`_vN`), Hardlinks, Content-Hash-Verwaltung
2. **Chunk-Pipeline**  
   Datei → 4-KiB-Blöcke → verschlüsseln → Hash → lokaler Speicher
3. **Publisher-Policy + Signaturprüfung**  
   Trust-Anchor-Validierung vor dem Schreiben ins History Book
4. **DEK-Wrapping**  
   Anbindung an bestehenden Secure-Element-CryptoKey (HUSKY)

### Phase 2 – On-Chain
5. History-Book-Schreiben (1Sat Ordinals / OP_RETURN)
6. Genesis-Seite (Formatierungs-Urkunde)
7. Serial-Finder & Index on-chain

### Phase 3 – Verteilung & Erweiterungen
8. Locator / Chunk-Discovery
9. Einfache P2P-Chunk-Verteilung
10. Zero-Knowledge (später, via sCrypt / SnarkJS) – Proof of Storage, private Access Control

---

## 6. Empfohlene nächste Schritte

**Sofort sinnvoll:**
- ManifestManager (TypeScript) skizzieren und implementieren
- ChunkService an den bestehenden SecureWalletService anbinden
- Publisher-Signaturprüfung als festen Gatekeeper einbauen

**Noch nicht priorisieren:**
- Vollständige ZKP-Integration
- Komplexe Smart Contracts (sCrypt Boilerplate ist Referenz, aber nicht Blocker)
- Globale P2P-Distribution

---

## 7. Status-Zusammenfassung

| Bereich              | Fortschritt | Bemerkung                          |
|----------------------|-------------|------------------------------------|
| Architektur          | ✅ fertig   | Klar und konsistent                |
| SESAM-Twist          | ✅ \~90 %    | Kern implementiert & getestet      |
| Client-Security (HUSKY) | ✅ stark  | Bereits produktionsnah             |
| Manifest & Linking   | 🟡 Konzept  | Design klar, Code fehlt            |
| Chunk-Pipeline       | 🟡 Konzept  | Design klar, Code fehlt            |
| History Book         | 🟡 Konzept  | Signatur-Pipeline vorhanden        |
| P2P / Locator        | 🔴 später   | Nach Fundament                     |
| Zero-Knowledge       | 🔴 später   | sCrypt-Tools existieren            |

**Gesamteinschätzung:**  
Das Fundament (Sicherheit + Identität + Architektur) ist überdurchschnittlich weit.  
Der eigentliche Dateisystem-Körper (Chunks + Manifeste) ist der nächste große, aber klar abgegrenzte Block.

---

*Dokument erstellt aus allen bisherigen Spezifikationen, Code-Artefakten und Architekturentscheidungen.*
