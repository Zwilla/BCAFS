# ADR-0014: Der Personalausweis besiegelt die Identität; Umzug bei neuem Ausweis

- **Status:** angenommen (Grundsatz); technische Form offen
- **Datum:** 7. Dezember 2026, etwa 13:25 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Die SESAM/HUSKY/BCAFS-Sicherheitsanalyse ließ offen, welche Rolle der Personalausweis haben soll ([Frage F-04](../vergleich/SESAM-HUSKY-BCAFS-Sicherheitsanalyse.md)). Zur Wahl standen:

- Identität bei einer Transaktion,
- einmalige Bindung an einen Schlüssel,
- pseudonyme Master-Identität über die RestrictedID,
- oder keine Rolle.

Vorhanden sind eine Anbindung an die AusweisApp und eine Oberfläche in HUSKY sowie ein Hardwaretest bis zur APDU-Ebene. Der Test lief am 24. Oktober 2025 und endete mit `6982`. Eine erfolgreiche Identifizierung ist nicht nachgewiesen (Studie §8a).

## Entscheidung

Wortlaut des Beschlusses: „Der Personalausweis soll die Identität besiegeln, ganz einfach.“

Ergänzung, gleiche Sitzung: „Und falls der Personalausweis erneuert werden muss, muss ich die Möglichkeit haben, mit einem anderen Schlüssel auf die neue Identität beziehungsweise auf den neuen Personalausweis umziehen zu können.“

## Konsequenzen

- Frage F-04 der Studie ist im Grundsatz beantwortet: Der Personalausweis hat eine Rolle, nämlich das Besiegeln der Identität.
- Die technische Form legt dieser Beschluss **nicht** fest. Nach [ADR-0013](0013-erst-rfcs-dann-implementierung.md) kommt sie zuerst in eine RFC, dann in Code. Zu klären sind:
  1. **Was** wird besiegelt? Zum Beispiel: Ein bestimmter öffentlicher Schlüssel gehört zu einer per Ausweis geprüften Person.
  2. **Wer** stellt das Siegel aus, und wie prüft ein Dritter es?
     - Eine eID-Prüfung liefert nach heutigem Stand ein Ergebnis über einen eID-Server mit Berechtigungszertifikat, keine Signatur des Ausweises über einen BSV-Schlüssel **[unsicher]**.
     - Studie §8 und §8a, Fragen F-07 und F-08.
  3. **Wo** liegt das Siegel, und was ist öffentlich?
     - Die bisherige Idee mit `sha256(RestrictedID:Salt)` und Salt im OP_RETURN macht Person und Adresse verknüpfbar (Risiko S-12).
  4. **Umzug bei neuem Ausweis.** Anforderung laut Ergänzung: Bei Erneuerung des Ausweises muss ein Umzug auf das neue Siegel möglich sein, **auch mit einem anderen Schlüssel**.
     - Der Umzug ersetzt also Ausweis und Schlüssel. Kein alter privater Schlüssel wird wiederhergestellt.
     - Das entspricht dem Muster von `RECOVERY` und `TRANSFER_OBJECT` in RFC-0300 und der Rotation in HUSKY `RecoveryPolicy` (Studie §6, §12). Gewählt ist damit noch keins davon.
     - Die RestrictedID ändert sich vermutlich mit dem Ausweis (F-07). Der Umzug darf deshalb nicht voraussetzen, dass sie gleich bleibt.
     - Offen ist, wer den Umzug freigibt: der alte Schlüssel, der neue Ausweis, beide oder ein Quorum. Offen ist auch der Fall, dass alter Schlüssel und alter Ausweis zugleich fehlen.
     - Ebenfalls offen: Ablauf ohne Erneuerung, Verlust, Widerruf.
  5. **Wie** hängt es mit RFC-0300 zusammen (Eigentümer, `RA`, Recovery) und mit HUSKY-P256 (andere Kurve, Studie §7)?
- Der HUSKY-Identitätsdienst mit Mock-Daten wird nicht als Siegel übernommen (Risiko S-11).

## Quelle und Fundstellen

- Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 7. Dezember 2026
- [docs/vergleich/SESAM-HUSKY-BCAFS-Sicherheitsanalyse.md](../vergleich/SESAM-HUSKY-BCAFS-Sicherheitsanalyse.md), §8a und §11

## Nachtrag (7. Dezember 2026)

Die technische Form kommt nicht in RFC-0301 v1. Sie folgt später nach Variante B, dem Attest eines eID-Dienstes, siehe [ADR-0017](0017-eid-nicht-in-v1.md).
