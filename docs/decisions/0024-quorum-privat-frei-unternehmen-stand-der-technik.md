# ADR-0024: Quorum für Privatpersonen frei, für Unternehmen nach Stand der Technik

- **Status:** angenommen (Grundsatz); technische und rechtliche Form offen
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - ergänzt [ADR-0023](0023-root-zwei-von-drei-gestufte-gruendung.md): 2 von 3 bleibt der Vorschlag des Assistenten;
  - nutzt die Länderprofile aus [ADR-0020](0020-rechtsrahmen-je-land-eid-eu-weit.md);
  - vereinbar mit der [Gründungszeremonie](../../Dokumente/Authority-Construction-Kit/01-ROOT-Authority/ROOT-Genesis-Constructor/01-Gruendungszeremonie.md), §0: Der Nutzer wählt die Anzahl der Gründungsschlüssel, mindestens zwei.

## Kontext

Zur Wahl stand, ob der Benutzer vom Vorschlag 2 von 3 abweichen darf:

- **a:** nein, 2 von 3 ist fest;
- **b:** 2 von 3 ist der Standard, mehr ist erlaubt, weniger nicht;
- **c:** freie Wahl.

## Entscheidung

Wortlaut: „Wenn der gesetzliche Rahmen eingehalten wird z.b eine privatperson die ihre eigenen Fotos absichert so möge es ihr überlassen sein wie sie das machen möchte aber wenn diese Root einem Unternehmen angehört dann sind die Regularien zu treffen wie sie dort nach Stand der Technik umgesetzt werden müssen“.

Das heißt:

1. **Privatperson:** Die Privatperson wählt das Quorum frei, im gesetzlichen Rahmen. Der Assistent schlägt 2 von 3 vor und warnt bei schwächeren Einstellungen, verbietet sie aber nicht.
2. **Unternehmen:** Gehört die ROOT einem Unternehmen, gelten die Regeln, die für dieses Unternehmen nach Stand der Technik vorgeschrieben sind.

## Konsequenzen

- **Die Genesis nennt die Art des Inhabers**, also Privatperson oder Unternehmen, neben Land und eID-Verfahren (ADR-0020). Das genaue Feld legt die RFC des ROOT-Registers fest.
- **Unternehmensprofile.** Für Unternehmen kommen zu den Länderprofilen Mindestregeln hinzu: Mindestquorum, Trennung der Verwahrung, Protokollierung, Vier-Augen-Prinzip. Welche Vorschriften jeweils gelten, ist rechtlich zu prüfen. Mögliche Quellen, alle **[unsicher, nicht geprüft]**:
  - DSGVO Art. 32 („Stand der Technik“);
  - NIS-2-Richtlinie (EU) 2022/2555 für erfasste Einrichtungen;
  - DORA, Verordnung (EU) 2022/2554, für den Finanzsektor;
  - GoBD für die Buchführung in Deutschland;
  - BSI IT-Grundschutz als Maßstab für den Stand der Technik.
- **Nicht berührt [Annahme, zu bestätigen]:** Die freie Wahl betrifft Anzahl und Quorum der Ledger. Unverändert gelten:
  - eID-Pflicht bei Gründung und Recovery (ADR-0019);
  - ROOT nur aus Ledgern (ADR-0021);
  - gestufte Aufnahme (ADR-0023).
- **Mindestens zwei Gründungsschlüssel** verlangt die Gründungszeremonie §0 auch für Privatpersonen. Ob 1 von 2 als Quorum danach erlaubt ist, folgt aus Punkt 1. Der Assistent muss dann deutlich warnen.
- **Offen:**
  - wie sich ein Unternehmen ausweist: über die eID seiner Vertreter, über eine Identität für juristische Personen nach eIDAS 2.0 oder über das Handelsregister **[unsicher]**;
  - was gilt, wenn eine private ROOT später einem Unternehmen übertragen wird.

## Quelle

Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026.
