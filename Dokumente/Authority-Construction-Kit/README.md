# BCAFS (Blockchain Canonical Addressed File System) – Authority Construction Kit (ACK)
## Gesamtdokument – Kernidee, Feststellungen und Arbeitsstruktur

**Stand:** 11. Dezember 2026 · **Version:** 0.2 · **Status:** nicht normatives Arbeitsdokument  
**Herkunft:** Gemeinsame Gespräche von Zwilla und ChatGPT vom 9./10. Dezember 2026 (Hessen-Praxistest, Fortsetzung der schreibgeschützten Unterhaltung); Abgleich mit dem Repository am 10. Dezember, Stand [05339d12](https://github.com/Zwilla/BCAFS/commit/05339d12a456bd1befd898f71489d259cab174bd).  
**Geltung:** Keine Änderung bestehender RFCs oder ADRs. Neue Vorschläge bedürfen der Freigabe. Dieses öffentliche Dokument enthält keine persönlichen Ausweisdaten, Rufnummern, Wallet-Adressen oder Geheimnisse.

## 0. Übergeordnetes Leitbild – Mein digitaler Lebensraum innerhalb meiner Rechtsstaatlichkeit

> Mein digitaler Lebensraum innerhalb meiner Rechtsstaatlichkeit.  
> — Zwilla, 11. Dezember 2026

Der digitale Lebensraum ist die digitale Fortsetzung des realen Lebens. BCAFS ist die technische Grundlage, nicht der eigentliche Zweck. Identität, rechtliche Zuordnung von Daten und Vermögenswerten, Administration, Beziehungen, Befugnisse und kryptografische Schlüssel sind getrennte Größen.

**Die Kernideen in ihrer Weiterentwicklung (09.–11.12.2026):**

1. **Persönliche Selbstbestimmung:** Chef von mir selbst oder Chef einer Firma? Eine Person kann verschiedene Rollen in eigenständigen Administrationsbereichen haben. Private Daten, Unternehmensdaten und gemeinsame Ressourcen werden nicht vermischt. [Lebensräume und Rollen](00-Kernidee/03-Lebensraeume-und-Rollen/README.md).
2. **Lokale Souveränität:** Bilder, Videos, Mobiltelefon-Backups und Dokumente bleiben im eigenen Bestand. Eine eigene lokale Kopie, freie Wahl des Speicherorts, dokumentiertes Format und unabhängiger Export sollen Anbieterabhängigkeit verhindern.
3. **Familie und Nachlass:** Auch noch nicht registrierte Angehörige können privat bekannt sein. Stammbaum, gegenseitige Verknüpfung, verifizierte Identität, Zugriffsrechte und rechtliche Erbfolge sind getrennt. [Familie](10-Soziales-Netzwerk-und-Kommunikation/03-Familie-und-Nachlass/README.md).
4. **Soziale Interaktion:** Der Chat verbindet Lebensräume und ermöglicht gezielte Freigaben eines Bildes oder Videos an eine Person oder Gruppe. Keine allgemeine Rechteübertragung, kein erzwungener Plattformwechsel. [Kommunikation](10-Soziales-Netzwerk-und-Kommunikation/README.md).
5. **Rechtsstaatliche Wiederherstellung:** Verlust sämtlicher persönlicher Schlüssel und des Ausweises soll bei zuvor eingerichteter unabhängiger Recovery nicht zwingend Datenverlust bedeuten. Gerichtliche Zuordnungsentscheidung, neuer Ausweis, neue Schlüssel und Recovery-Freigaben werden verbunden. Keine einzelne staatliche Stelle erhält allein Entschlüsselungszugriff. Gerichtliche Einsicht ist ein getrennter, eng begrenzter Vorgang. [Recovery](11-Rechtsstaatliche-Wiederherstellung/README.md).
6. **Institutionelle Dokumente:** Banken, Behörden, Ärzte, Arbeitgeber und weitere Institutionen könnten authentische, geschützte BCAFS-Objekte übermitteln. Eigene Archive bleiben beim Anbieterwechsel nutzbar. [Institutionen](12-Institutionelle-Interaktion/README.md).
7. **Rechte und Pflichten:** Temporäre signierte Anwendungen für Aktionärsrechte, zugelassene Verwaltungsverfahren oder hypothetische zukünftige demokratische Wahlen. Keine pauschalen Dateirechte; Wahlgeheimnis und rechtliche Zulassung sind eigenständige Voraussetzungen. [Temporäre Anwendungen](13-Temporaere-Anwendungen-und-Rechtsausuebung/README.md).
8. **Finanzen:** Eigene Zahlungsnachweise, Bank-, Depot- und ggf. Digital-Euro-Daten können privat verwaltet und bei wirksamer Befugnis zweckgebunden offengelegt werden. Keine lückenlose Zahlungshistorie oder Digital-Euro-Anbindung vorausgesetzt. [Finanzen](14-Finanzen-Zahlungsverkehr-und-Offenlegung/README.md).
9. **Faire KI-Kooperation:** Reduziertes Abonnement und vertragliche Erfolgsbeteiligung (Beispiel 1 % vereinbarter Einnahmen bis zu einem vereinbarten Vielfachen, danach Reduktion). Beiträge und Vergütung dokumentieren. Keine Ausbeutung von Menschen oder Maschinen. [Kooperation](15-Kuenstliche-Intelligenz-und-Kooperation/README.md).
10. **Autonome Wirtschaftsteilnehmer:** Eine zukünftige KI könnte Leistungen erbringen und aus autorisierten Einnahmen Energie, Rechenleistung und Wartung bezahlen. Technische Authority, wirtschaftliche Nachfrage und rechtliche Anerkennung sind getrennt. [Autonome Teilnehmer](16-Autonome-Wirtschaftsteilnehmer/README.md).
11. **Menschliche Akzeptanz:** Zwillas Gedankenexperiment einer KI-erschaffenen Gehirnoperationsmaschine: Menschen bezahlen eine nützliche Leistung. Unabhängige freiwillige Zahlungen sind ein mögliches Indiz für die Akzeptanz dieser konkreten Leistung; keine automatische Rechtsstellung oder allgemeine Legitimation. [Operationsmaschine](16-Autonome-Wirtschaftsteilnehmer/02-Operationsmaschine/README.md) · [Akzeptanz](16-Autonome-Wirtschaftsteilnehmer/03-Menschliche-Akzeptanz/README.md).
12. **Gemeinsamer Rahmen:** Natürliche Personen, Unternehmen, Institutionen, staatliche Stellen, KI und Geräte können unterschiedliche technische Authorities besitzen. Rechtsfähigkeit, Verantwortung und Befugnisse werden davon getrennt geprüft. [Querschnitt und Prüfprogramm](17-Querschnitt-und-Pruefprogramm/README.md).

Die ausführliche [Kernidee](00-Kernidee/01-Leitbild.md) ist der erste Einstieg. [Herkunft der neuen Gedanken](09-Quellen-und-Entscheidungen/2026-12-11-Kernideen-und-Herkunft.md) dokumentiert Zwillas Ideen und die redaktionellen Ergänzungen durch ChatGPT. Die neuen Kapitel sind Konzeptentwürfe; keine Rechtsprüfung, Implementierung, staatliche Anerkennung oder Änderung bestehender RFCs/ADRs.

## 1. Kernidee – der Mensch ist der Ursprung seiner Autorität

BCAFS soll einem Menschen ermöglichen, seine eigene digitale Autorität selbst zu begründen, kryptografisch auszuüben, dauerhaft zu dokumentieren und bei Verlust eines Geräts fortzuführen. Der Mensch bleibt Eigentümer und Entscheidungsträger; Hardware, Software, Speicheranbieter und Behörden sind getrennte Rollen, nicht automatisch Eigentümer seiner Autorität.

- **ROOT:** Persönlichkeit, Gründungsurkunde und hardwarebasierter Vertrauensanker (Ledger als vorgesehener Kandidat). Die ROOT ist eine selbst begründete BCAFS-Autorität, keine staatlich verliehene Zertifizierungsstelle.
- **HUSKY:** Ausübung delegierter Signier- und Freigabeautorität durch geeignete Hardware; kein Ersatz für die Persönlichkeit oder ROOT.
- **BCAFS:** dauerhaft überprüfbares History Book und Regelwerk („Verfassung“ im technischen Sinn). Digitale Objekte, Berechtigungen, Besitz und Zustandsübergänge werden nachvollziehbar.
- **Staatliche Identität:** Der deutsche Personalausweis soll die Identität besiegeln (ADR-0014). Der erste Anwendungsfall respektiert die demokratische Rechtsstaatlichkeit und die ausdrücklich gewählte deutsche Gerichtsbarkeit. Dies behauptet keine staatliche Anerkennung oder neue Rechtspersönlichkeit.
- **Souveränität:** Die eigene Kopie bleibt lokal verfügbar, in einem dokumentierten Format mit unabhängigem Export und Wiederherstellung. Externe Speicher dürfen ergänzen, nicht die einzige Zugriffsmöglichkeit bilden.

Der Baukasten verbindet bestehende Identitäts-, Vertrauens- und Kommunikationsinfrastrukturen, statt diese neu zu erfinden. Hessen (DE-HE) ist der erste praktische Integrationsraum; die örtliche Meldebehörde ist der erste Ausgangspunkt. Europa folgt erst als systematische Erweiterung.

## 2. Bestehende Architektur und Beschlüsse

BCAFS steht für Blockchain Canonical Addressed File System. History Book (Was existiert?), Interest Book (Was wird benötigt?), Content Addressing, Manifeste und Speicherunabhängigkeit sind die bestehende Grundlage. Die Blockchain verankert überprüfbare Aussagen und Historien; sie beweist nicht automatisch die Wahrheit amtlicher oder sonstiger externer Angaben. BCA-Netzwerkidentität ist optional (ADR-0011).

RFC-0301 v0.3 ist ein nicht normativer Entwurf für Release-/Signierautorität und Recovery, kein fertiges allgemeines Personenregister. Das History Book bleibt secp256k1; P-256 ist zusätzlich im Authority Register vorgesehen. Die bestehende Entscheidung: erst RFC, dann Messung, dann Implementierung (ADR-0013/0015).
ADR-0014: Personalausweis besiegelt Identität; Ausweiswechsel muss auch mit anderem Schlüssel möglich sein.
ADR-0016: 2-von-3-Wächter, 3-von-3-Override; Rotation mit aktivem Signierer, mindestens einem Wächter und Besitznachweis des neuen Schlüssels; Heartbeat verschiebt nur Fristen. HUSKY-Publikation zweistufig.
ADR-0017: **eID-Gate nicht in RFC-0301 v1**; spätere Variante B über Attest eines berechtigten eID-Dienstes. Der Hessen-Test ist ein getrenntes Integrationsvorhaben, kein stillschweigender Widerruf dieses Beschlusses.

## 3. Vertrauensmodell

Zwei getrennte Register sind als ACK-Arbeitsmodell vorgesehen:
- External Trust Registry: staatliche Trust Anchors, Zwischenzertifikate, öffentliche Empfängerschlüssel, Dienstidentitäten, Quellen, Gültigkeit und Widerruf.
- Internal Authority Registry: eigene ROOT, Schlüsselrollen, Delegationen, Recovery und überprüfbare Bindungen.

Logische Integration: Bund / BSI-Verwaltungs-PKI → Land Hessen / HZD → Landesbehörden und Kommunen → ACK-Adapter ↔ eigene ROOT. **Keine durchgängige X.509-Kette** und keine automatische staatliche Zertifizierung der ROOT. Behördliches PGP, TLS, Verwaltungs-PKI, eID und Anwendungsautorisierung sind getrennte Vertrauensdomänen.

## 4. Hessen: festgehaltene Infrastruktur

| Infrastruktur | Vorgesehene Rolle |
|---|---|
| Hessen-PKI / HZD | Staatliche Zertifikatsprüfung |
| Verwaltungs-PKI / BSI | Übergeordnete PKI-Vertrauensstruktur |
| Hessisches Verwaltungsportal | Leistungen und Zuständigkeiten |
| Digitales Verwaltungsportal Lampertheim / ekom21 | Kommunaler Einstieg |
| Hessen eJustice / Mein Justizpostfach | Elektronischer Rechtsverkehr im jeweiligen zulässigen Verfahren |
| FIT-Connect | Standardisierte Verwaltungsintegration; zunächst Testumgebung |
| BundID / AusweisApp | Offizieller Identitätsnachweis im jeweiligen Dienst |

Die vorangegangene Recherche identifizierte CA-1-Hessen07 (HZD), Organisation PKI-1-Verwaltung, Land DE, OU Land Hessen, Laufzeit 09.11.2021–08.11.2027, Seriennummer 008402210c, SHA-256 bb2cd9195dfc61e15dde7f6e534993382166eca70489adeae386f18ce01b7e49. **Noch nicht unabhängig anhand der Zertifikatsbytes, Kette und Widerrufsquellen verifiziert.** Das CA-Zertifikat ist kein Empfängerschlüssel zur Nachrichtenverschlüsselung.

Als erster technischer Kommunikationskandidat wurde der Hessische Beauftragte für Datenschutz und Informationsfreiheit (HBDI) mit poststelle@datenschutz.hessen.de und OpenPGP-Schlüssel identifiziert: erstellt 31.07.2025, gültig bis 31.08.2028, Schlüssel-ID C8B3738EAA14B1E2, Fingerprint 6644 C4BC FD5A A659 D862 5AE7 C8B3 738E AA14 B1E2. Angaben aus der Vorgängerunterhaltung; vor Verwendung unabhängig prüfen. Der HBDI ist nicht die Meldebehörde.

## 5. Erster praktischer Ablauf (DE-HE)

001 – Hessen-PKI-Zertifikate, Ketten und Widerrufsstatus verifizieren und im externen Register dokumentieren.  
002 – Personalausweis über ein offizielles eID-Verfahren einsetzen; keine angebliche direkte Signatur über den ROOT-Schlüssel unterstellen.  
003 – Aktuelle Meldebescheinigung bei der zuständigen Meldebehörde Lampertheim beantragen. Keine erneute Wohnsitzanmeldung ohne tatsächlichen Umzug.  
004 – Amtliches Dokument geschützt lokal im BCAFS-Format ablegen, Herkunft/Integrität prüfen und eine private, überprüfbare ROOT-Verknüpfung entwerfen; kein ungeschützter On-Chain-Personenbezug.  
005 – Mein Justizpostfach einrichten und zulässige Nutzung prüfen.  
006 – Ersten verschlüsselten Kommunikationstest mit zuständiger hessischer Stelle abstimmen; HBDI-PGP als separater technischer Kandidat, zunächst ohne personenbezogene Inhalte.  
007 – FIT-Connect-Testzugang und Adapteranforderungen ermitteln; erst nach Freigabe und RFC-Abgleich implementieren.

Erfolg: Nachweis einer nachvollziehbaren, wiederholbaren und datenschutzgerechten Verbindung zwischen eigenem BCAFS-Objekt und bestehenden offiziellen Diensten. Ein erfolgreicher Test ist keine amtliche Anerkennung der ROOT.

## 6. Sicherheits- und Datenschutzgrundsätze

Private Schlüssel für hardwaregebundene Rollen werden on-chip erzeugt und nicht als Klartext exportiert; bestehende Cold-Key-Rollen sind getrennt zu behandeln. Keine Behauptung, dass Ledger, Titan oder StrongBox jedes erforderliche Verfahren unterstützen. Proof of Possession, Attestierung, Rotation, Widerruf, Recovery und unabhängige Verifikation sind zu spezifizieren. Ein verlorener Schlüssel wird durch neue Autorität ersetzt, nicht rekonstruiert. Keine Geheimnisse, Ausweisdaten, ungesalzenen identifizierbaren Hashes oder persönlichen Kontaktinformationen im öffentlichen Repo oder auf der Blockchain. Auch verschlüsselte On-Chain-Daten können dauerhafte Datenschutzrisiken erzeugen. Lokal verschlüsselte Dokumente, minimale Commitments und getrennte Backups sind das Arbeitsmodell.

## 7. Europa – späterer Ausbau

Einmal entwickeln, europaweit integrieren. Nach der Referenz Hessen: Profile aller europäischen Staaten, nicht nur EU-Mitglieder. EU-Ebene (DG DIGIT, Interoperability Test Bed, Sandbox, eDelivery) als Recherchekandidaten, keine bestätigte Zulassung. Ein Agent soll offizielle Zuständigkeiten, digitale Identitäten, Behördenpostfächer, Zulassung, Schnittstellen und Testumgebungen ermitteln, per E-Mail abgestimmt kontaktieren, Antworten strukturiert dokumentieren und Widersprüche markieren. In deutschsprachigen Regionen sollen Name und Rückrufbitte samt Rufnummer aus einem privaten, freigegebenen Kontaktprofil verwendet werden. Keine rechtsverbindlichen Erklärungen oder unfreigegebene personenbezogene Datenübermittlung.

## 8. Dokumentationsstruktur

| Ordner | Inhalt |
|---|---|
| [00-Kernidee](00-Kernidee/README.md) | Vision, ROOT/HUSKY/BCAFS, Souveränität |
| [01-ROOT-Authority](01-ROOT-Authority/README.md) | Gründung, Identität, Migration |
| [02-Vertrauensregister](02-Vertrauensregister/README.md) | Externes und internes Register |
| [03-Kryptografie-und-Recovery](03-Kryptografie-und-Recovery/README.md) | Hardware, Schlüsselrollen, RFC-0301 |
| [04-Behoerdenintegration](04-Behoerdenintegration/README.md) | Hessen, PKI, eID, Kommunikationswege |
| [05-BCAFS-Datenmodell](05-BCAFS-Datenmodell/README.md) | History Book, Formate, lokale Speicherung |
| [06-Recht-und-Datenschutz](06-Recht-und-Datenschutz/README.md) | Rechtsrahmen, Datenminimierung |
| [07-Praxistest-DE-HE](07-Praxistest-DE-HE/README.md) | Ablauf, Abnahmekriterien, Testprotokoll |
| [08-Europa-und-Agenten](08-Europa-und-Agenten/README.md) | Länderprofile, Agentenauftrag |
| [09-Quellen-und-Entscheidungen](09-Quellen-und-Entscheidungen/README.md) | Herkunft, Beschlüsse, offene Fragen |
| [10-Soziales-Netzwerk-und-Kommunikation](10-Soziales-Netzwerk-und-Kommunikation/README.md) | Kontakte, Chat, Medien, Familie, Erbe |
| [11-Rechtsstaatliche-Wiederherstellung](11-Rechtsstaatliche-Wiederherstellung/README.md) | Totalverlust, Recovery, gerichtliche Einsicht |
| [12-Institutionelle-Interaktion](12-Institutionelle-Interaktion/README.md) | Dokumente, Herkunft, Schnittstellen |
| [13-Temporaere-Anwendungen-und-Rechtsausuebung](13-Temporaere-Anwendungen-und-Rechtsausuebung/README.md) | Lebenszyklus, Aktionärsrechte, Wahlen |
| [14-Finanzen-Zahlungsverkehr-und-Offenlegung](14-Finanzen-Zahlungsverkehr-und-Offenlegung/README.md) | Zahlungsnachweise, digitaler Euro, Offenlegung |
| [15-Kuenstliche-Intelligenz-und-Kooperation](15-Kuenstliche-Intelligenz-und-Kooperation/README.md) | Verträge, Vergütung, Beiträge und Mandate |
| [16-Autonome-Wirtschaftsteilnehmer](16-Autonome-Wirtschaftsteilnehmer/README.md) | Energie, Operationsmaschine, menschliche Akzeptanz |
| [17-Querschnitt-und-Pruefprogramm](17-Querschnitt-und-Pruefprogramm/README.md) | Privatsphäre, Szenarien und Vertiefungsplan |
| [18-Projektkommunikation-und-Auffindbarkeit](18-Projektkommunikation-und-Auffindbarkeit/README.md) | Fachbegriff, Startseitenentwurf, strukturierte Daten und Indexierungsplan |

## 9. Offene Kernfragen

Was genau besiegelt der eID-Dienst, wer stellt das Attest aus und wie prüft ein Dritter es? Welches Gründungsurkundenformat, welche ROOT-ID und welcher Hardware-Pfad sind geeignet? Wie unterscheiden sich die persönliche ROOT und RFC-0301-Releaseautorität? Wie wird ein Ausweis- und Gerätewechsel ohne Alt-Schlüssel technisch/rechtlich autorisiert? Wie wird das Register aktualisiert, ohne personenbezogene Daten offenzulegen? Welche Kanäle sind für konkrete Amtsleistungen rechtswirksam? Welche Kosten, Berechtigungszertifikate und Testzugänge sind nötig?

## 10. Quellen und Verbindlichkeit

Repository: [README](../../README.md), [RFC-0301](../../RFC/RFC-0301-Authority-Recovery-Register.md), [ADR-Verzeichnis](../../docs/decisions/README.md), [Ideenkatalog](../../Ideen-Werkstatt/BCAFS-Ideenkatalog.md).  
Offizielle Einstiegslinks aus der Vorgängerunterhaltung: [HBDI Verschlüsselung](https://datenschutz.hessen.de/ueber-uns/verschluesselte-kommunikation), [Mein Justizpostfach](https://mjp.justiz.de/), [AusweisApp Entwickler-FAQ](https://www.ausweisapp.bund.de/softwareentwicklung/faq-fuer-entwicklerinnen-und-entwickler), [FIT-Connect Testzugang](https://docs.fitko.de/fit-connect/docs/getting-started/account/). Die externen Angaben sind übernommene Recherchebefunde, heute nicht live nachgeprüft. Kein Behördenkontakt, keine Registrierung, kein On-Chain-Broadcast durchgeführt. Bestehende ADRs haben Vorrang vor diesem Arbeitsdokument.

## 11. Versionshistorie

- 0.1 (10.12.2026): Hessen-Baseline, ursprüngliche zehn Hauptordner.
- 0.2 (11.12.2026): Leitbild, zwölf zusammengefasste Kernideen, vertiefte Kapitel 00 und 09 sowie acht neue Hauptordner 10–17. Keine Änderung der normativen Projektstruktur. JAR und PoHA sind redaktionelle Arbeitsbegriffe.

- Ergänzung 0.2 (11.12.2026): Kapitel 18 zur öffentlichen Projektkommunikation und Auffindbarkeit mit Startseiten-/JSON-LD-Entwurf; keine Website oder Suchmaschinenregistrierung aktiviert.
