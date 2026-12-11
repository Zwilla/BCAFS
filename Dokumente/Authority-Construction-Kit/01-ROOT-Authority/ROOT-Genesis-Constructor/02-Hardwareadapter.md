# Hardwareadapter – Referenzaufbau

**Status:** technische Kandidaten, Geräte nicht im aktuellen Arbeitsschritt getestet.

Der Constructor koordiniert Signaturaufträge; die Signierer sind getrennte Hardware-/App-Adapter. Die erste Arbeitsstation ist ein Mac. Plattformdetails dürfen das Genesis-Format nicht verändern.

| Adapter | Aufgabe | Prüfung |
|---|---|---|
| Ledger-App | unabhängige secp256k1-Gründungsschlüssel | SDK, unabhängige on-chip-Erzeugung, sichere Speicherung bzw. temporäre Rolle, Signatur, Benutzeranzeige, Nicht-Export |
| Android Keystore/StrongBox | erster hardwaregebundener Smartphone-Schlüssel, P-256 | StrongBox-Sicherheitslevel, Attestierung, Challenge, kein stiller TEE-/Software-Fallback |
| Apple CryptoKit/Secure Enclave | unabhängige P-256-Schlüssel auf kompatiblen Macs und iPhone | Verfügbarkeit, lokale Authentifizierung, gerätegebundene Schlüsselreferenz, Signatur, eigene Attestierungsgrenzen |
| WebAuthn/Passkeys | plattformübergreifende Authentifizierung | RP-ID, Challenge, UV, Backup-Eigenschaften; synchronisierte Credentials nicht als unabhängige ROOT-Schlüssel zählen |
| Google Titan | zusätzliche Authentifizierung/Autorisierung | WebAuthn-Signaturkontext; nicht als beliebiger BSV-Signierer unterstellen |
| eID | Identitätsnachweis | berechtigter Dienst, signierter gebundener Nachweis, kein frei programmierbarer eID-Signierer |
| HUSKY PIN Pad | zusätzlicher Wissensnachweis bei Recovery | rate-limitiertes Verfahren, kein Offline-PIN-Prüforakel, keine direkte Schlüsselableitung aus 4 Ziffern |

Bereits vorhandene Ledger-PRNG-App aus dem Recovery-Projekt ist ein Wiederverwendungskandidat, kein Nachweis für fertige ROOT-Funktion. Vor Übernahme Quellcode, SDK und Build-Version erneut prüfen. Keine privaten Zufallsbytes an den Constructor ausgeben.

Vorgesehene Adapteroperationen (Arbeitsnamen, kein verbindliches API): capabilities, create_key, public_key, prove_possession, approve_and_sign. Schlüsselreferenzen dürfen gerätegebunden sein, aber keine geheimen Daten offenlegen. Signaturformate und Verifikation sind je Algorithmus zu definieren. P-256 ist nicht secp256k1; die On-Chain-Durchsetzung gemischter Schlüsseltypen ist offen.

Quellen:
- https://developer.apple.com/documentation/security/protecting-keys-with-the-secure-enclave
- https://developer.apple.com/documentation/cryptokit/secureenclave/p256/signing
- https://developer.apple.com/documentation/authenticationservices/public-private-key-authentication
- https://developer.android.com/privacy-and-security/keystore
- https://developer.android.com/privacy-and-security/security-key-attestation

[Übersicht](README.md)
