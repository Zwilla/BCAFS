# ADR-0020: Jedes Land bringt seinen eigenen Rechtsrahmen mit; eID aus der ganzen EU

- **Status:** angenommen (Grundsatz); technische und rechtliche Form offen
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:** erweitert [ADR-0014](0014-personalausweis-besiegelt-identitaet.md) und [ADR-0019](0019-eid-pflicht-gruendung-recovery.md) von Deutschland auf die EU. Steht in Spannung zu zwei Stellen im Authority Construction Kit (siehe unten). Diese Stellen bleiben bis zu Michaels Freigabe unverändert.

## Kontext

- ADR-0019 macht die eID zur Pflicht bei Gründung und Recovery. Er stützt sich nur auf deutsches Recht (PAuswG, PAuswV).
- Der Behörden-Auftrag zielt auf eine europäische Integration ([Arbeitsauftrag](../behoerdenintegration/Arbeitsauftrag-Europaeische-Behoerdenintegration.md)).
- Michael hat zwischen „mit Ausweis“ und „ohne Ausweis“ abgewogen.

## Entscheidung

Wortlaut: „wenn ich sage mit diesem elektronischen Ausweis, der in der ganzen EU gültig ist, dann machen wir es doch einfach so. Es gibt mehrere rechtliche Rahmen für bcafs, und zwar immer diejenigen der jeweiligen Länder“.

Das heißt:

1. **Mit Ausweis.** Die eID-Pflicht aus ADR-0019 bleibt.
2. **Elektronische Ausweise aus der ganzen EU sind zugelassen, nicht nur der deutsche.**
3. **BCAFS hat keinen einheitlichen Rechtsrahmen.** Es gilt jeweils der Rahmen des betreffenden Landes. Deutschland mit Hessen ist der erste Rahmen, aber nicht der einzige.

## Konsequenzen

- **Das Register muss den Rechtsraum nennen.** Jede Gründung und jede Recovery hält fest, unter welchem Land und welchem eID-Verfahren sie geprüft wurde, zum Beispiel Ländercode und Verfahren. Das genaue Feld legt eine RFC fest (ADR-0013).
- **Die Regeln je Land kommen in eigene Profile.** Ein Profil pro Land beschreibt:
  - welches eID-Verfahren gilt;
  - wie eine Sperre geprüft wird;
  - was beim Ausweiswechsel passiert;
  - welcher Ersatzweg zulässig ist;
  - welche Datenschutzregeln gelten.

  Das deutsche Profil ist das, was ADR-0019 beschreibt.
- **Folge für den Vorschlag in ADR-0019:** Das Commitment aus Name, Vornamen, Geburtsdatum und Geburtsort funktioniert über Ländergrenzen vermutlich nicht. Der grenzüberschreitende eIDAS-Mindestdatensatz enthält nach bisherigem Wissen Familienname, Vornamen, Geburtsdatum und eine eindeutige Kennung, aber keinen Geburtsort **[unsicher, Durchführungsverordnung (EU) 2015/1501 prüfen]**. Ob die eindeutige Kennung einen Ausweiswechsel übersteht, hängt vom Land ab **[unsicher]**.
- **Rechtsgrundlagen, noch nicht gelesen** (alle **[unsicher]**):
  - Verordnung (EU) Nr. 910/2014 (eIDAS): gegenseitige Anerkennung notifizierter eID-Mittel. Die Pflicht dazu gilt für öffentliche Stellen, nicht für private Anbieter.
  - Verordnung (EU) 2024/1183 (eIDAS 2.0): Europäische Brieftasche für die Digitale Identität (EUDI-Wallet).
  - Nicht jeder Mitgliedstaat hat ein notifiziertes eID-Verfahren.
  - Ob und wie ein privates Projekt wie BCAFS die eID anderer Länder auslesen darf, ist rechtlich zu prüfen.
- **Spannung zum Authority Construction Kit:** Zwei Stellen dort sprechen von nur einem Rechtsrahmen.
  - [00-Kernidee](../../Dokumente/Authority-Construction-Kit/00-Kernidee/README.md), Zeile 25: „Deutschland als gewählter Rechtsrahmen“.
  - [06-Recht-und-Datenschutz](../../Dokumente/Authority-Construction-Kit/06-Recht-und-Datenschutz/README.md), Zeile 5: „Gründung mit deutschem Personalausweis; deutsche Gerichtsbarkeit ausdrücklich gewählt“.

  Nach diesem Beschluss gilt das nur für das deutsche Profil. Die Anpassung steht aus.
- **Offene Fragen (einzeln zu entscheiden):**
  - Welches Land gilt für eine ROOT: der Staat, der den Ausweis ausgestellt hat, der Wohnsitz, oder eines nach Wahl?
  - Was gilt, wenn die Mitglieder eines ROOT-Quorums aus verschiedenen Ländern kommen?
  - Was passiert bei einem Umzug in ein anderes Land?
  - Gehören Länder außerhalb der EU dazu?

## Quelle

Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026.
