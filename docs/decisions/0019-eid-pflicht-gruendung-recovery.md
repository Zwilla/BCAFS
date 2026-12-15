# ADR-0019: eID ist Pflicht bei Gründung und Recovery, mit Ersatzweg

- **Status:** angenommen (Grundsatz); technische Form offen
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:** präzisiert [ADR-0014](0014-personalausweis-besiegelt-identitaet.md). Hebt [ADR-0017](0017-eid-nicht-in-v1.md) für Gründung und Recovery der ROOT auf. Ob die eID in RFC-0301 oder in ein eigenes ROOT-Register kommt, hängt von der offenen Entscheidung „ein Register oder zwei“ ab.

## Kontext

- ADR-0017 nahm das eID-Gate aus RFC-0301 v1.
- Seitdem sind dazugekommen: das ROOT-Modell (Authority Construction Kit, Genesis-Prüfbericht vom 13.12.2026) und der Behörden-Auftrag mit Pilot Hessen.
- Claude legte vier Stellen zur Wahl vor: a) Gründung, b) Recovery und Schlüsselwechsel, c) jede Nutzung, d) überall. Empfohlen war a, plus b als zusätzlicher Faktor mit Ersatzweg.

## Entscheidung

Wortlaut: „Eid wird definitiv verpflichtend“. Dann: „Pflicht bei Gründung und Recovery, mit Ersatzweg, wenn unser Staat einen neuen personalausweis ausstellt, dann haben die doch auch irgendwo einen Eintrag Alter Ausweis gesperrt. Neue Ausweis erstellt“.

## Konsequenzen

- **Gründung:** Eine ROOT entsteht nur nach erfolgreicher eID-Prüfung.
- **Recovery:** Jede Recovery der ROOT verlangt eine erneute eID-Prüfung. Daneben gibt es einen Ersatzweg.
- **Nicht Pflicht:** die tägliche Nutzung, also Login und Freigaben (Variante c ist abgelehnt).
- **Prüfbar nur über einen eID-Dienst mit Berechtigungszertifikat** (Variante B). Der Ausweis signiert keinen BSV- oder P-256-Schlüssel (ADR-0014). Ein solcher Dienst ist damit eine Voraussetzung für die Gründung.

### Neuer Ausweis: was der Staat bereitstellt und was nicht (Stand der Prüfung)

- **Sperrung ist prüfbar.** Der Sperrlistenbetreiber stellt jedem Diensteanbieter eine für ihn berechnete, aktuelle Liste gesperrter Ausweise bereit. Der Anbieter gleicht die angenommenen Ausweise damit ab ([§ 10 PAuswG](https://www.gesetze-im-internet.de/pauswg/__10.html), Speicherung: [§ 19 PAuswG](https://www.gesetze-im-internet.de/pauswg/__19.html)). Der Inhaber kann selbst erfahren, ob sein Ausweis gesperrt ist ([§ 27 PAuswV](https://www.gesetze-im-internet.de/pauswv/__27.html)).
- **Die Verbindung „alter Ausweis → neuer Ausweis derselben Person“ erhält ein privater Anbieter nicht.** Das Personalausweisregister (§ 23 PAuswG) führt die Ausweisbehörde. Ein Auskunftsrecht für private Diensteanbieter wurde nicht gefunden **[unsicher, rechtlich zu prüfen]**. Die sektorspezifische RestrictedID ändert sich vermutlich mit dem neuen Ausweis (ADR-0014) **[unsicher]**.
- **Vorschlag, die Verbindung selbst herzustellen [zu bestätigen]:**
  - Bei der Gründung liest der eID-Dienst Familienname, Vornamen, Geburtsdatum und Geburtsort aus.
  - Nur ein gesalzenes Commitment davon kommt ins Register. Der Salt wird nicht veröffentlicht (ADR-0014, Risiko S-12).
  - Der Umzug auf einen neuen Ausweis gelingt, wenn der neue Ausweis dieselben Angaben liefert und der alte gesperrt oder abgelaufen ist.

### Ersatzweg (Form offen)

Der Ersatzweg greift, wenn die eID-Prüfung nicht gelingt, zum Beispiel:
- der eID-Dienst fällt aus;
- der Ausweis ist abgelaufen und noch nicht ersetzt;
- der PIN-Brief fehlt;
- der Name hat sich geändert (dann passt das Commitment nicht).

Kandidaten, noch nicht entschieden:
- Quorum der verbleibenden ROOTs plus Wartefrist;
- amtliche Bescheinigung über die Namensänderung oder Neuausstellung;
- gerichtliche Entscheidung (ACK Kapitel 11).

Der Ersatzweg darf keine Hintertür ohne Gegenprüfung sein (Genesis-Prüfbericht §5.4).

## Quelle und Fundstellen

- Nachrichten von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026
- [§ 10](https://www.gesetze-im-internet.de/pauswg/__10.html) und [§ 19 PAuswG](https://www.gesetze-im-internet.de/pauswg/__19.html), [§ 27 PAuswV](https://www.gesetze-im-internet.de/pauswv/__27.html), abgerufen am 14.12.2026 über eine Websuche; nicht vollständig gelesen
- [Genesis-Prüfbericht](../architecture/BCAFS-Genesis-Smart-Contracts-Pruefbericht.md), [Authority Construction Kit](../../Dokumente/Authority-Construction-Kit/README.md)

## Nachtrag (14. Dezember 2026)

[ADR-0020](0020-rechtsrahmen-je-land-eid-eu-weit.md) erweitert den Beschluss auf eID-Mittel aus der ganzen EU, jeweils mit dem Rechtsrahmen des betreffenden Landes. Was oben zum neuen Ausweis steht, ist das deutsche Profil.
