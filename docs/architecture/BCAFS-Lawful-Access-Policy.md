# BCAFS / HUSKY – Lawful Access & Compliance Policy
## Rechtmäßige, kryptografisch kontrollierte Behördenkooperation

| Dokumentinformation | Wert |
|---|---|
| Stand | 7. Dezember 2026 |
| Version | 0.1 |
| Status | **NICHT NORMATIV – Architektur- und Diskussionsentwurf** |
| Herkunft | Architekturvorgaben des Projekteigentümers aus der Unterhaltung im Projekt „bip39 recovery“ vom 7. Dezember 2026; ausgearbeitet mit ChatGPT |
| Bezug | HUSKY Root Authority, BCAFS History Book, Authority & Recovery Register, Freigabe und Auslieferung |
| Ablagevorschlag | `docs/architecture/BCAFS-Lawful-Access-Policy.md` |

Dieses Dokument hält die besprochene Architekturidee fest. Es ändert keine bestehenden RFCs, führt keine neue verbindliche Norm ein und ist keine Freigabe für eine Implementierung oder eine Überwachungsmaßnahme. Die nachfolgenden Ereignisnamen, Rollen und Schnittstellen sind Vorschläge.

## 1. Ausgangsszenario und Zielsetzung

Im Rahmen einer rechtmäßigen behördlichen Untersuchung wird von einem Unternehmen oder einem sonstigen Datenverantwortlichen verlangt, bestimmte Verzeichnisse oder Dateien einschließlich ihrer vorhandenen Revisionen zur Verfügung zu stellen.

Die staatliche Autorität muss sich gegenüber dem System digital ausweisen. Ihre institutionelle Identität, die Befugnis der handelnden Person und die konkrete rechtliche Anordnung müssen überprüfbar sein. Erst nach Prüfung und Autorisierung des konkret geforderten Umfangs wird ein fallbezogener Leseschlüssel beziehungsweise eine fallbezogene Schlüsselberechtigung eingerichtet.

Das Ziel ist die kontrollierte Herausgabe authentischer Daten mit überprüfbarer Revisionshistorie, ohne die Eigentümerautorität, private Signaturschlüssel oder nicht betroffene Daten preiszugeben. Das System soll die Erfüllung rechtmäßiger Pflichten ermöglichen, nicht eigenständig entscheiden, ob ein Eingriff rechtmäßig ist.

## 2. Grundsätze

1. **Digitale Identität ist nicht gleich Zugriffsberechtigung.** Ein gültiges Behördenzertifikat belegt eine Identität, nicht automatisch eine Befugnis für beliebige Daten.
2. **Rechtsgrundlage vor Freigabe.** Zuständigkeit, wirksame Anordnung, Umfang, Fristen und gegebenenfalls Rechtshilfeverfahren sind zu prüfen.
3. **Minimaler Zugriff.** Ausschließlich die konkret bezeichneten Dateien, Verzeichnisse und Revisionen werden bereitgestellt.
4. **Read-only.** Ein Leseschlüssel verleiht keine Schreib-, Signatur-, Zahlungs-, Delegations-, Eigentums- oder Recovery-Rechte.
5. **Keine universelle Hintertür.** Kein staatlicher Generalschlüssel, kein globaler Entschlüsselungsschlüssel und keine Wiederherstellung fremder privater Signaturschlüssel.
6. **Nachweisbarkeit.** Anforderung, rechtliche Prüfung, Freigabe und tatsächliche Bereitstellung sollen anhand signierter Nachweise überprüfbar sein.
7. **Vertraulichkeit.** Ausweisdaten, Aktenzeichen, konkrete Dateipfade, Ermittlungsdaten und Schlüsselmaterial werden nicht offen auf der Blockchain veröffentlicht.
8. **Begrenzung und Beendigung.** Weitere Freigaben enden bei Ablauf, Widerruf oder Abschluss des Verfahrens, soweit die anwendbare Anordnung und gesetzliche Pflichten dies zulassen.

## 3. Einordnung in HUSKY und BCAFS

| Ebene | Zuständigkeit |
|---|---|
| Authority Policy / Root Authority | Vergabe und Begrenzung kryptografischer Befugnisse |
| Recovery Policy | Wiederherstellung bzw. Wechsel der Eigentümerautorität |
| Security & Jurisdiction Policy | Persönliche Sicherheitsregeln sowie anwendbare gesetzliche Anforderungen |
| Lawful Access & Compliance Policy | Fallbezogene rechtmäßige Auskunft, Beweissicherung und Datenbereitstellung |
| Government Authority Trust Register | Prüfung der institutionellen Vertrauensgrundlagen und ihrer Gültigkeit (Entwurf) |

Die Behördenkooperation ist weder ein Eigentumsübergang noch ein Recovery-Vorgang. Eine Behörde wird durch eine Auskunftsberechtigung nicht zur Root Authority des Eigentümers. Auch die HUSKY-Dateisignatur, APK-Signatur und BSV-Transaktionssignatur sind von der Datenentschlüsselung zu trennen.

## 4. Digitale Identifikation der staatlichen Autorität

Vorgesehen ist ein eigenes Vertrauensprofil für Behörden, Gerichte und sonstige rechtlich zuständige Stellen. Ein Government Authority Trust Register kann Referenzen auf offiziell anerkannte Zertifikatsketten, institutionelle Identitäten, Zuständigkeitsinformationen, Gültigkeitszeiträume und Widerrufsinformationen führen.

Die Prüfung unterscheidet:

- Identität der Institution;
- Identität und dienstliche Bevollmächtigung der handelnden Person;
- Echtheit und Integrität der konkreten Anordnung;
- rechtliche Zuständigkeit im betroffenen Rechtsraum;
- Berechtigung für den konkreten Datenumfang;
- Besitznachweis des fallbezogenen Empfängerschlüssels.

Die Vertrauensanker müssen aus offiziell anerkannten Quellen stammen. Eine selbst erzeugte Blockchain-Identität, ein Behördenname oder ein beliebiger Public Key genügen nicht. Der elektronische Personalausweis kann gegebenenfalls zur Personenidentifikation dienen, ersetzt jedoch keine institutionelle Berechtigung oder gerichtliche Anordnung.

Das Register selbst ist keine staatliche Zulassung und kein Ersatz für die gesetzlich vorgesehene Prüfung.

## 5. Vorgeschlagener Verfahrensablauf

```text
Behörde / Gericht
    │ digitaler Identitäts- und Befugnisnachweis
    ▼
AUTHORITY_IDENTIFICATION
    │ signierte konkrete Anordnung
    ▼
LEGAL_ACCESS_REQUEST
    │ rechtliche und organisatorische Prüfung
    ▼
LEGAL_ACCESS_APPROVAL
    │ fallbezogener Empfängerschlüssel + Besitznachweis
    ▼
CASE_KEY_REGISTRATION
    │ Auswahl der tatsächlich freigegebenen Objekte und Revisionen
    ▼
GRANT_READ_ACCESS
    │ verschlüsselte Bereitstellung + Integritätsnachweis
    ▼
AUDIT_RECORD
    │ Ablauf / Widerruf / Abschluss
    ▼
Ende weiterer Freigaben
```

Die Ereignisnamen sind konzeptionelle Bezeichnungen, keine bereits implementierten RFC-0300- oder RFC-0301-Ereignisse. Die rechtliche und organisatorische Prüfung kann je nach Verfahren durch den Datenverantwortlichen, dessen Rechtsabteilung oder eine sonstige zuständige Stelle erfolgen. Sie darf nicht mit einem automatischen Veto des Eigentümers gegen eine vollziehbare rechtliche Anordnung verwechselt werden. Eine fehlende oder unklare Berechtigung ist an die zuständige Stelle zur Klärung zu geben.

### 5.1 Inhalt der Datenanforderung

Die Anordnung bzw. der geschützte Verfahrensdatensatz soll mindestens die zuständige Institution, die verifizierte rechtliche Grundlage, die Verfahrensreferenz, den Empfänger, den konkreten Objektumfang, die angeforderten Revisionen, den maßgeblichen Stichtag sowie Fristen und Einschränkungen enthalten. Eine signierte Referenz auf die geprüfte Anordnung verbindet den Vorgang mit der rechtlichen Grundlage. Nicht erforderliche personenbezogene Daten sind zu vermeiden.

### 5.2 Fallbezogener Leseschlüssel

Für jedes Verfahren wird ein eigenständiges, möglichst hardwaregeschütztes Empfängerschlüsselpaar vorgesehen. Der private Empfängerschlüssel verbleibt beim legitimierten Empfänger und wird nicht auf die Blockchain übertragen. Auf der Seite des Datenverantwortlichen werden nach Freigabe die erforderlichen Dateischlüssel ausschließlich für diesen geprüften Empfänger verschlüsselt bereitgestellt.

Der Verfahrensschlüssel ist **kein Master-DEK** und kein Schlüssel für das gesamte Dateisystem. Er vermittelt nur den Zugang zu den ausdrücklich freigegebenen Dateischlüsseln. Die Auswahl des konkreten hardwaregestützten Schlüsselverfahrens und die Kompatibilität mit BRC-78/BRC-42/BRC-43 sind gesondert zu prüfen; P-256-Schlüssel können nicht ohne Weiteres als secp256k1-Schlüssel behandelt werden.

## 6. Verzeichnisse und vollständige verfügbare Revisionshistorie

BCAFS unterscheidet die dauerhafte Identität eines Objekts von der Inhalts-ID einer einzelnen Version. Nach RFC-0300 benennt `bcafs:history:<chain_id>` die Objektkette. Nach RFC-0102 bezeichnet `bcafs:file:<content_hash>` den exakten Dateiinhalt und `bcafs:manifest:<manifest_hash>` ein Manifest.

Ein Verzeichniszugriff muss hinsichtlich Unterverzeichnissen, Links, verschobenen Dateien und historischer Mitgliedschaft ausdrücklich abgegrenzt werden. Die Auswahl erfolgt entsprechend der geprüften Anordnung, nicht durch eine uneingeschränkte Suche nach anderen Daten.

Beispiel einer Freigabe zu einem festgelegten Stichtag:

```text
/Verfahren-relevantes-Verzeichnis/       FREIGEGEBEN
├── Vertrag.pdf
│   ├── Revision 1                     DEK V1
│   ├── Revision 2                     DEK V2
│   ├── Revision 3                     DEK V3
│   └── Revision 4                     DEK V4
└── Abrechnung.pdf
    ├── Revision 1                     DEK A1
    └── Revision 2                     DEK A2

/Andere-Verzeichnisse/                  NICHT FREIGEGEBEN
Zukünftige Revisionen                   NICHT AUTOMATISCH FREIGEGEBEN
```

Jede neue Dateiversion erhält nach RFC-0101 §4 und RFC-0404 §4.3 einen neuen DEK. Alle angeforderten, verfügbaren Versionen benötigen daher ihre jeweils passende Schlüssellieferung. Historische Manifeste und Verzeichnisstände müssen ebenfalls zugänglich sein, soweit sie zum genehmigten Umfang gehören.

Für die Beweissicherung sollen Originalbytes, relevante Manifeste, History-Book-Nachweise und ein geschütztes Übergabeverzeichnis zusammen bereitgestellt werden. Die Verifikation unterscheidet Integrität, Herkunft, Historie und Vollständigkeit. Eine gültige Signatur oder ein Hash beweist nicht automatisch, dass sämtliche jemals existierenden Revisionen vorliegen. Fehlende, nicht verfügbare oder nicht entschlüsselbare Versionen sind transparent auszuweisen. Es dürfen keine historischen Daten nachträglich erfunden werden.

## 7. Kryptografische Einbindung: vorhandene RFCs nutzen

Das besprochene Konzept benötigt grundsätzlich keine neue Dateiverschlüsselung. RFC-0404 §4 sieht bereits die verschlüsselte Übergabe eines DEK an einen zuvor authentifizierten Empfänger vor. RFC-0404 §5 definiert Auslieferung und Integritätsprüfung; §7 benennt ausdrücklich die Grenze der Kontrolle über bereits übergebene Schlüssel und Klartexte.

| Baustein | Bezug zum bestehenden Stand |
|---|---|
| Dateimanifest | RFC-0100 |
| AES-256-GCM-Chunks, neuer DEK je Version | RFC-0101 §4–§8 |
| Inhalts- und Manifestadressierung | RFC-0102 |
| Verzeichnisstruktur | RFC-0103 (Entwurf) |
| Auslieferung und Speicherverfügbarkeit | RFC-0105 (Entwurf) |
| Revisionshistorie und Eigentümerautorität | RFC-0300 §5–§7, §13a, §14 (Entwurf) |
| Autoritätsregister | RFC-0301 (nicht normativer Entwurf) |
| Empfängerspezifische DEK-Lieferung | RFC-0404 §4–§5 (Entwurf) |
| Ende weiterer Lieferungen | RFC-0405 §8 als verwandtes Prinzip (Entwurf; exklusive Freigabe ist nicht automatisch das Behördenprofil) |

**Abgrenzung zum Ist-Stand:** RFC-0300 §7 und §10.1 behandeln `GRANT_ACCESS` und `REVOKE_ACCESS` gegenwärtig als `UNSUPPORTED` im Replay; die Felder sind noch nicht abschließend festgelegt. RFC-0301 §14 O-1 lässt die Verbindung des Authority & Recovery Register mit der `recovery_authority` von RFC-0300 offen. Eine produktive Durchsetzung des hier beschriebenen Behördenprofils existiert daher noch nicht allein aufgrund der vorhandenen RFCs.

Die bestehende DEK-Lieferung darf nur dann genutzt werden, wenn ein legitimierter Schlüsselhalter die erforderlichen DEKs tatsächlich verfügbar hat. Ein Behördennachweis oder eine gerichtliche Anordnung erzeugt keinen fehlenden DEK. Sind sämtliche zugelassenen Schlüssel und Sicherungen verloren, kann die Blockchain die verschlüsselten Daten nicht eigenständig entschlüsseln.

## 8. Berechtigungsgrenzen und Widerruf

| Handlung | Berechtigung durch einen fallbezogenen Lesezugriff |
|---|---|
| Freigegebene Dateien und Revisionen lesen | Ja |
| Integrität, Signaturen und Historie überprüfen | Ja, soweit die Nachweise zum freigegebenen Umfang gehören |
| Beweismittel kopieren und gesetzlich zulässig sichern | Im Rahmen der Anordnung |
| Originale oder History-Book-Einträge verändern | Nein |
| Nicht betroffene Verzeichnisse lesen | Nein |
| Zukünftige Revisionen automatisch beziehen | Nein; gesonderte Rechtsgrundlage und Autorisierung erforderlich |
| Berechtigungen weiterdelegieren oder erweitern | Nein |
| Private Signaturschlüssel exportieren | Nein |
| Eigentum übertragen oder Recovery auslösen | Nein |

Bei Ablauf oder Widerruf werden weitere Schlüssellieferungen und zusätzliche Freigaben beendet, soweit rechtlich zulässig. Bereits übergebene DEKs und Klartexte können technisch nicht zuverlässig zurückgerufen werden. Ein empfangener Datensatz kann außerhalb von BCAFS kopiert worden sein. Das System darf daher keine rückwirkende kryptografische Löschung oder vollständige Kontrolle über fremde Kopien versprechen.

## 9. Audit, Datenschutz und Beweissicherung

Die Audit-Historie soll nachvollziehbar machen, welche Anordnung durch welche zuständige Instanz geprüft wurde, welche Version der Policy galt, welcher Umfang tatsächlich bereitgestellt wurde und wann Freigaben endeten. Ein Nachweis der Bereitstellung ist von einem Nachweis des tatsächlichen Lesens zu unterscheiden.

Auf der öffentlichen Blockchain dürfen grundsätzlich keine Klartext-Aktenzeichen, Namen, Anschriften, Personalnummern, Dateipfade, Anordnungen oder DEKs erscheinen. Vertrauliche Nachweise werden verschlüsselt und zugriffsgeschützt abgelegt. Für öffentliche Verankerungen werden nur erforderliche, datenschutzgeprüfte kryptografische Commitments vorgesehen. Ein einfacher Hash vorhersehbarer personenbezogener Informationen ist nicht automatisch anonym. Auch Transaktionsmetadaten können einen Vorgang verknüpfbar machen; nötigenfalls ist die Audit-Verankerung anders zu gestalten.

Die Aufbewahrung, Benachrichtigung, etwaige Geheimhaltungspflichten und spätere Löschung vertraulicher Verfahrensdaten richten sich nach dem jeweils anwendbaren Recht. Der öffentliche Blockchain-Nachweis darf die gesetzlich gebotene Vertraulichkeit einer Untersuchung nicht unterlaufen.

## 10. Rechtsraum und gesetzliche Vorgaben

Die Jurisdiction Policy soll die tatsächlich einschlägigen Rechtsgrundlagen in versionierter Form erfassen, mit offizieller Quelle, Gültigkeit, zuständiger Stelle und Anwendungsbedingungen. Staatsangehörigkeit und gemeldeter Wohnort können Anhaltspunkte sein; sie bestimmen das anwendbare Recht nicht allein. Bei grenzüberschreitenden Verfahren sind insbesondere Zuständigkeit, Rechtshilfe und zulässige Datenübermittlung zu prüfen.

Für Deutschland und die EU sind beispielsweise folgende Vorschriften als Ausgangspunkte einer fachjuristischen Prüfung relevant:

- [§ 94 StPO](https://www.gesetze-im-internet.de/stpo/__94.html): Sicherstellung und Beschlagnahme zu Beweiszwecken.
- [§ 95 StPO](https://www.gesetze-im-internet.de/stpo/__95.html): Herausgabepflicht.
- [StPO, insbesondere § 95a](https://www.gesetze-im-internet.de/stpo/): gesetzliche Voraussetzungen einer gegebenenfalls zurückgestellten Benachrichtigung bzw. eines Offenbarungsverbots.
- [DSGVO, Art. 5, 6 und 23](https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu): Datenschutzgrundsätze, Rechtmäßigkeit und gesetzliche Beschränkungen, soweit die DSGVO auf die jeweilige Verarbeitung anwendbar ist.

Diese Beispiele sind keine abschließende Rechtsprüfung und begründen für sich genommen keine konkrete Auskunfts- oder Überwachungsbefugnis. Die Verarbeitung durch Strafverfolgungsbehörden kann anderen spezialgesetzlichen Datenschutzregeln unterliegen. Eine technische Freigabe ersetzt keine rechtliche Prüfung.

Die zuvor diskutierten persönlichen Wartefristen und Root-Verkürzungsbefugnisse für neue operative Signaturschlüssel sind von gesetzlichen Herausgabefristen zu unterscheiden. Ob und wie ein Behördenzugriff eine Wartefrist benötigt oder eine beschleunigte Bearbeitung verlangt, muss anhand des konkreten Verfahrens entschieden werden. Die Root Authority darf keine zwingenden gesetzlichen Anforderungen außer Kraft setzen.

## 11. Abgrenzung zu laufendem Monitoring

Die vorliegende Idee betrifft gezielte Herausgabe und Beweissicherung vorhandener Daten und Revisionen. Laufende Überwachung, das Erfassen zukünftiger Handlungen von Beschäftigten oder Telekommunikationsüberwachung sind eigenständige Eingriffe mit eigenen rechtlichen Voraussetzungen. Dieses Profil gewährt keine automatische Überwachungsbefugnis, keine verdeckte Datenerfassung und keinen dauerhaften Zugriff auf neue Revisionen. Eine etwaige gesonderte Behandlung rechtmäßig angeordneter Maßnahmen bedarf unabhängiger rechtlicher und technischer Prüfung.

## 12. Offene Entscheidungen vor einer Implementierung

1. Anerkannte institutionelle Vertrauensanker je Rechtsraum; Gültigkeit und Widerruf von Behördenzertifikaten.
2. Verantwortlichkeiten für rechtliche Prüfung und operative Freigabe; Konflikt- und Eskalationsverfahren.
3. Definition des zulässigen Objekt- und Revisionsumfangs, insbesondere historische Verzeichniszugehörigkeit.
4. Verfügbarkeit historischer DEKs, Manifeste und Chiffrate; dokumentierte Behandlung fehlender Daten.
5. Interoperabilität der fallbezogenen Empfängerschlüssel mit der bestehenden BCAFS-Kryptografie.
6. Einbindung in `GRANT_ACCESS`, `REVOKE_ACCESS` und Authority Register, ohne Recovery- oder Eigentumsrechte zu übertragen.
7. Datenschutzkonforme Audit-Verankerung, Nachweis der Übergabe, Aufbewahrung und Beendigung.
8. Rechtliche Prüfung je Rechtsraum und Verfahren; technische Tests ausschließlich mit synthetischen Beispieldaten vor produktiver Freigabe.

## 13. Quellen und geprüfter Repository-Stand

Primäre Quelle der neuen Architekturidee: Unterhaltung des Projekteigentümers mit ChatGPT im Projekt „bip39 recovery“, 7. Dezember 2026. Rechtliche Ausgangspunkte sind in §10 verlinkt. Die nachstehenden Repository-Dateien wurden zur Abgrenzung vom vorhandenen Stand am 7. Dezember 2026 gelesen; die Blob-SHAs identifizieren die dabei geprüften Inhalte, nicht notwendigerweise den neuesten späteren Stand.

| Quelle | Geprüfter Git-Blob |
|---|---|
| [RFC-0404 – Freigabe, Auslieferung und Wiederherstellung](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0404.md) | `9c00a22f06ac6808c9a267a9b7a46176926e631e` |
| [RFC-0405 – Zeitlich begrenzte, exklusive Freigabe](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0405.md) | `af0d8f19127d783deb1c3bd284b8ac803b0e58c6` |
| [RFC-0300 – History Book](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md) | `481e8366d90c5487932378b3f30348cba7d0869d` |
| [RFC-0301 – Authority & Recovery Register](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0301-Authority-Recovery-Register.md) | `609a756b5e7fe1f7cffa68ecd0ca75b515322046` |
| [RFC-0103 – Directory Manifest Format](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0103.md) | `2e57555e5aa817ba7aed03992c8b4f65f8dd4a65` |

Ergänzende Grundlagen aus der vorausgegangenen Projektdiskussion: [RFC-0100](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0100.md), [RFC-0101](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0101.md), [RFC-0102](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0102.md) und [RFC-0105](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0105.md).

---

**Leitsatz:** Rechtmäßige Behördenkooperation durch digital nachgewiesene Zuständigkeit und fallbezogene Leseberechtigung – nicht durch Offenlegung der Eigentümerschlüssel oder einen universellen Zugriff auf das Dateisystem.

**Dokumentstatus:** Diskussionsentwurf. Keine RFC-Änderung, keine Implementierung, keine tatsächliche Schlüsselvergabe und keine Blockchain-Transaktion vorgenommen.
