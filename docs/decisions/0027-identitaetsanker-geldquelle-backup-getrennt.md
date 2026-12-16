# ADR-0027: Identitätsanker, Geldquelle und letztes Backup sind getrennt

- **Status:** angenommen
- **Datum:** 16. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - löst Widerspruch W-3 der [Logik- und Konsistenzanalyse](../architecture/BCAFS-Logik-und-Konsistenzanalyse.md);
  - stützt sich auf [ADR-0019](0019-eid-pflicht-gruendung-recovery.md) (gesalzenes Commitment, Salt nicht öffentlich) und [ADR-0022](0022-durchlaufadresse-seed-backup-platten-als-zeugen.md) (Durchlaufadresse, letztes Backup im Ledger-Seed);
  - übernimmt das Format aus [RFC-0301 §10.2](../../RFC/RFC-0301-Authority-Recovery-Register.md) als Muster;
  - bestätigt die Begründung für [RFC-0302](../../RFC/RFC-0302-Hashbasiertes-Backup-Schloss.md) und [ADR-0026](0026-wegwerfregel-registeraenderung-verbraucht-schluessel.md).
- **Abweichung:** Weicht vom Wortlaut des Authority Construction Kits ab (K3). Siehe Konsequenzen.

## Kontext

Das Construction Kit sagt: „Die identitätsgebundene Adresse finanziert die Gründung“. Das steht in der Gründungszeremonie §5 und im README des ROOT Genesis Constructor (K3). Nach ADR-0022 finanziert aber die ephemere Durchlaufadresse die Genesis. Deren Geldgeber, die Ledger-Seed-Adresse, ist das letzte Backup.

Damit bleiben zwei Lesarten, und beide scheitern:

- **Die Durchlaufadresse ist der Anker.** Dann ist der Anker nach ihrer Vernichtung weg.
- **Die Seed-Adresse ist der Anker.** Dann sind Identitätsanker, Geldquelle und letztes Backup eine öffentliche Adresse. Das verletzt P2 (Trennung von Identität und Schlüssel) und P3 (Private Daten bleiben privat). Es macht außerdem Person, Backup-Schlüssel und Geldfluss verknüpfbar (Risiko S-12, ADR-0014).

## Entscheidung

Claude hat die folgende Trennung vorgeschlagen. Michael hat sie mit „ja, schreib ADR-0027 so“ angenommen.

| Rolle | Was es ist | Wo es steht |
|---|---|---|
| **Identitätsanker** | Keine Adresse, sondern ein gesalzenes eID-Commitment. Der Salt wird nicht veröffentlicht (ADR-0019). | in der Genesis der ROOT |
| **Geldquelle** | die ephemere Durchlaufadresse (ADR-0022), danach vernichtet | nur in der Gründungstransaktion |
| **Letztes Backup** | die Ledger-Seed-Adresse, die die Durchlaufadresse aufgeladen hat (ADR-0022) | einen Schritt zurück auf der Kette |

Eine „identitätsgebundene Adresse“ gibt es danach nicht mehr. Die Bindung an die Person leistet allein das Commitment.

## Konsequenzen

- **Öffentlich verknüpfbar bleibt** die Kette Backup → Durchlaufadresse → Genesis. Das ist gewollt (ADR-0022): Es macht nachprüfbar, welches Backup zu welcher Einheit gehört. Die Person ist daraus nicht ablesbar, solange der Salt privat bleibt. P2 und P3 sind damit erfüllt.
- **Inhalt des Commitments offen (L-6).** RFC-0301 §10.2 nimmt die RestrictedID, ADR-0019 schlägt Name, Vornamen, Geburtsdatum und Geburtsort vor. Ob das über Ländergrenzen trägt (ADR-0020), ist ungeklärt. Das ist eine eigene Entscheidung. Bis dahin legt dieser Beschluss nur fest, *wo* der Anker steht und *dass* er ein Commitment ist, nicht seinen Inhalt.
- **Verwahrung des Salts:** Der Nutzer verwahrt ihn, zum Beispiel verschlüsselt wie das `private_ref` in RFC-0301. Geht der Salt verloren, lässt sich das Commitment nicht mehr nachweisen. Dann bleibt nur der Ersatzweg (ADR-0019).
- **Öffentlicher Schlüssel des Backups:** Wenn die Seed-Adresse die Durchlaufadresse auflädt, liegt ihr öffentlicher Schlüssel dauerhaft offen. Genau dafür gibt es das hashbasierte Schloss (RFC-0302). Das bestätigt die Begründung in ADR-0026.
- **Construction Kit:** Der Satz zu K3 in der Gründungszeremonie §5 und im Constructor-README ist danach falsch formuliert. Beide Stellen bleiben bis zu Michaels Freigabe unverändert.
- **ACK und DP** bleiben bis zu Michaels Freigabe unverändert.

## Quelle

Vorschlag von Claude Code und Zustimmung von Michael Z. (Zwilla) in dieser Sitzung, 16. Dezember 2026.
