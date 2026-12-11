# 09 – Quellen, Entscheidungen und offene Fragen

**Stand:** 10.12.2026 · Repository-Baseline [05339d12](https://github.com/Zwilla/BCAFS/commit/05339d12a456bd1befd898f71489d259cab174bd).

## Herkunft
Gespräche von Zwilla und ChatGPT vom 9./10. Dezember 2026 (Hessen, ROOT/HUSKY/BCAFS, Authority Construction Kit und Europa-Agenten); der zuletzt schreibgeschützte Dialog wurde in die neue Unterhaltung übernommen. Repository-Abgleich am 10. Dezember. Frühere projektspezifische Quellen: [Ideenkatalog](../../../Ideen-Werkstatt/BCAFS-Ideenkatalog.md), [Teil 2](../../../Ideen-Werkstatt/BCAFS-Ideenkatalog-Teil-2.md). Die neue Ordnerstruktur und Registry-Felder sind redaktionelle Arbeitsvorschläge, keine verabschiedeten ADRs.

## Bestehende Beschlüsse
- [ADR-0011](../../../docs/decisions/0011-bca-optional.md): BCA optional.
- [ADR-0013](../../../docs/decisions/0013-erst-rfcs-dann-implementierung.md): zuerst RFCs.
- [ADR-0014](../../../docs/decisions/0014-personalausweis-besiegelt-identitaet.md): Personalausweis besiegelt Identität, Umzug bei Ausweiswechsel.
- [ADR-0015](../../../docs/decisions/0015-rfc-0301-architektur.md): separates Authority Register; kein aus eID abgeleiteter Key.
- [ADR-0016](../../../docs/decisions/0016-rfc-0301-o1-o7-o8.md): Wächter, Rotation, HUSKY-Veröffentlichung zweistufig.
- [ADR-0017](../../../docs/decisions/0017-eid-nicht-in-v1.md): eID später nach Variante B, nicht in RFC-0301 v1.
- [RFC-0301](../../../RFC/RFC-0301-Authority-Recovery-Register.md): v0.3 DRAFT, nicht normativ. Repo-README nennt noch v0.1; maßgeblich für diese Dokumentation ist die RFC-Datei.

## Übernommene externe Quellen
Siehe [Behördenintegration](../04-Behoerdenintegration/README.md). Zertifikatsdaten, Schlüssel und Zugangsbedingungen noch unabhängig zu verifizieren. Kein Behördenkontakt, keine Anmeldung, kein Blockchain-Broadcast durch diese Dokumentation.

## Offene Fragen
ACK-01 ROOT-Urkunde und ID; ACK-02 ROOT/HUSKY-Hardwarepfad; ACK-03 eID-Attest, Berechtigung und Ausweiswechsel; ACK-04 Registerformat und Widerruf; ACK-05 lokale Ablage und Offline-Recovery; ACK-06 Rechtsrahmen und Datenschutz; ACK-07 Testzugänge und zuständige Ansprechpartner; ACK-08 europäische Profile. Nummerierung ist eine neue Arbeitsstruktur.

## Pflege
Pro neuem Thema Quelle, Datum, Status (Feststellung, Beschluss, Vorschlag, offen, verifiziert), Verantwortlichkeit und Änderungsverlauf dokumentieren. Bestehende RFCs/ADRs nicht stillschweigend ändern.

[Gesamtdokument](../README.md)

## Ergänzung 11.12.2026

[Herkunft der neuen Kernideen und Gesprächsprotokoll](2026-12-11-Kernideen-und-Herkunft.md). Enthält die chronologische Zuordnung der persönlichen, sozialen, rechtsstaatlichen, institutionellen und KI-bezogenen Ideen; Arbeitsbegriffe und redaktionelle Ergänzungen werden separat gekennzeichnet. Die neuen Konzepte sind keine angenommenen ADRs.
