# BCAFS Authority Construction Kit (ACK)
## Gesamtdokument – Kernidee, Feststellungen und Arbeitsstruktur

**Stand:** 10. Dezember 2026 · **Version:** 0.1 · **Status:** nicht normatives Arbeitsdokument  
**Herkunft:** Gemeinsame Gespräche von Zwilla und ChatGPT vom 9./10. Dezember 2026 (Hessen-Praxistest, Fortsetzung der schreibgeschützten Unterhaltung); Abgleich mit dem Repository am 10. Dezember, Stand [05339d12](https://github.com/Zwilla/BCAFS/commit/05339d12a456bd1befd898f71489d259cab174bd).  
**Geltung:** Keine Änderung bestehender RFCs oder ADRs. Neue Vorschläge bedürfen der Freigabe. Dieses öffentliche Dokument enthält keine persönlichen Ausweisdaten, Rufnummern, Wallet-Adressen oder Geheimnisse.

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

## 9. Offene Kernfragen

Was genau besiegelt der eID-Dienst, wer stellt das Attest aus und wie prüft ein Dritter es? Welches Gründungsurkundenformat, welche ROOT-ID und welcher Hardware-Pfad sind geeignet? Wie unterscheiden sich die persönliche ROOT und RFC-0301-Releaseautorität? Wie wird ein Ausweis- und Gerätewechsel ohne Alt-Schlüssel technisch/rechtlich autorisiert? Wie wird das Register aktualisiert, ohne personenbezogene Daten offenzulegen? Welche Kanäle sind für konkrete Amtsleistungen rechtswirksam? Welche Kosten, Berechtigungszertifikate und Testzugänge sind nötig?

## 10. Quellen und Verbindlichkeit

Repository: [README](../../README.md), [RFC-0301](../../RFC/RFC-0301-Authority-Recovery-Register.md), [ADR-Verzeichnis](../../docs/decisions/README.md), [Ideenkatalog](../../Ideen-Werkstatt/BCAFS-Ideenkatalog.md).  
Offizielle Einstiegslinks aus der Vorgängerunterhaltung: [HBDI Verschlüsselung](https://datenschutz.hessen.de/ueber-uns/verschluesselte-kommunikation), [Mein Justizpostfach](https://mjp.justiz.de/), [AusweisApp Entwickler-FAQ](https://www.ausweisapp.bund.de/softwareentwicklung/faq-fuer-entwicklerinnen-und-entwickler), [FIT-Connect Testzugang](https://docs.fitko.de/fit-connect/docs/getting-started/account/). Die externen Angaben sind übernommene Recherchebefunde, heute nicht live nachgeprüft. Kein Behördenkontakt, keine Registrierung, kein On-Chain-Broadcast durchgeführt. Bestehende ADRs haben Vorrang vor diesem Arbeitsdokument.
