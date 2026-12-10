# 02 – Vertrauensregister

**Status:** ACK-Architekturvorschlag, nicht normativ.

## External Trust Registry
Offizielle Herausgeber, Trust Anchors, Zwischenzertifikate, öffentliche Empfängerschlüssel, Dienstendpunkte, Zuständigkeit und Zweck. Je Eintrag: Typ, Quellen-URL, unveränderte Zertifikats-/Schlüsselreferenz, Fingerprint, Algorithmus, Gültigkeit, Kette, Widerrufsquelle, Abruf- und Prüfzeit, Prüfstatus, Provenienz. Keine Aufnahme als vertrauenswürdig allein aufgrund eines veröffentlichten Fingerprints.

## Internal Authority Registry
ROOT-Referenz, öffentliche Rollenkeys, Besitznachweis, Delegation, Berechtigungsumfang, Gültigkeit, Rotation, Widerruf und Recovery-Historie. Eine persönliche ROOT ist nicht automatisch das Singleton aus RFC-0301.

## Vertrauensdomänen
X.509-Verwaltungs-PKI, TLS, OpenPGP, eID-Attest, WebAuthn und BCAFS-Objektsignaturen separat validieren. Beziehungen als explizite, zweckgebundene Aussagen modellieren, nicht als fiktive gemeinsame CA-Kette.

## Offene Arbeit
Kanonisches Registerformat, unabhängige Trust-Anchor-Bootstraps, Freshness, historische Gültigkeit versus aktueller Status, Negativtests (falscher Fingerprint, abgelaufen, widerrufen, unpassender Zweck), Offline-Regeln.

[Gesamtdokument](../README.md) · [Hessen-Infrastruktur](../04-Behoerdenintegration/README.md)
