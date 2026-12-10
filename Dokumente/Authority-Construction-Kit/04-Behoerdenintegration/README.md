# 04 – Behördenintegration

**Status:** Recherchebaseline aus Vorgängerunterhaltung; externe Angaben noch nicht live nachgeprüft.

## Hessen / DE-HE
BSI-Verwaltungs-PKI, Hessen-PKI/HZD, Hessisches Verwaltungsportal, digitales Verwaltungsportal Lampertheim (kommunaler Einstieg), Hessen eJustice, Mein Justizpostfach, BundID, AusweisApp, FIT-Connect. Zuständigkeit, Zulässigkeit und technische Anbindung je Dienst getrennt prüfen.

### Zertifikatskandidat
CA-1-Hessen07; HZD; O=PKI-1-Verwaltung, C=DE, OU=Land Hessen; 09.11.2021–08.11.2027; Seriennummer 008402210c.
SHA-256: `bb2cd9195dfc61e15dde7f6e534993382166eca70489adeae386f18ce01b7e49`.
Status: übernommen, nicht verifiziert. Originaldatei, DER-Hash, Herausgeber, Key Usage, vollständige Kette und CRL/OCSP gemäß PKI-Policy prüfen. Kein Empfängerschlüssel zur Nachrichtenverschlüsselung.

### OpenPGP-Kandidat
HBDI, poststelle@datenschutz.hessen.de, 31.07.2025–31.08.2028, ID C8B3738EAA14B1E2; Fingerprint `6644 C4BC FD5A A659 D862 5AE7 C8B3 738E AA14 B1E2`. Vor Nutzung Originalschlüssel, Subkeys, Ablauf, Widerruf und Empfängerzuordnung überprüfen. HBDI ist nicht die Meldebehörde; Test getrennt abstimmen.

## Schnittstellen
- [HBDI Verschlüsselung](https://datenschutz.hessen.de/ueber-uns/verschluesselte-kommunikation)
- [AusweisApp Entwickler-FAQ](https://www.ausweisapp.bund.de/softwareentwicklung/faq-fuer-entwicklerinnen-und-entwickler)
- [Mein Justizpostfach](https://mjp.justiz.de/)
- [FIT-Connect Testzugang](https://docs.fitko.de/fit-connect/docs/getting-started/account/)

## Vertiefung
Eigene Unterordner für PKI, eID, Meldebehörden, Justiz, Kommunikationsadapter und FIT-Connect bei der nächsten Revision. Keine Zulassung, Produktionsanbindung oder erfolgreiche Kommunikation behauptet.

[Gesamtdokument](../README.md) · [Praxistest](../07-Praxistest-DE-HE/README.md)
