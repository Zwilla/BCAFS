# ADR-0026: Wegwerfregel: Nur Änderungen am ROOT-Register verbrauchen einen Schlüssel

- **Status:** angenommen
- **Datum:** 15. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - schließt Lücke L-2 der [Logik- und Konsistenzanalyse](../architecture/BCAFS-Logik-und-Konsistenzanalyse.md);
  - wählt zwischen den beiden Definitionen im [Prüfbericht §5.2](../architecture/BCAFS-Genesis-Smart-Contracts-Pruefbericht.md);
  - setzt [ADR-0025](0025-voreinstellung-alles-zwei-von-drei.md) voraus: Dateioperationen brauchen 2 von 3;
  - betrifft [RFC-0302](../../RFC/RFC-0302-Hashbasiertes-Backup-Schloss.md) (hashbasiertes Backup-Schloss).

## Kontext

Der Prüfbericht §5.2 nennt zwei Bedeutungen für „Wegwerfschlüssel“, die nicht gleichwertig sind:

1. Ein Schlüssel darf genau **eine autorisierte Zustandsänderung** auslösen. Ein PoP oder Testsignaturen davor sind erlaubt.
2. Ein Schlüssel darf **nur eine einzige Nachricht signieren**. Für echte One-Time-Signaturen (WOTS+, Lamport) ist das zwingend.

Seit ADR-0025 brauchen auch Dateioperationen 2 von 3 ROOT-Signaturen. Würde jede Dateioperation als Zustandsänderung zählen, müssten nach jedem Speichern zwei ROOT-Schlüssel rotiert werden. Das ist im Alltag nicht durchführbar. Deshalb muss die Regel festlegen, was einen Schlüssel verbraucht.

## Entscheidung

Claude hat die folgende Regel vorgeschlagen. Michael hat sie mit „ja, schreib ADR-0026 so“ angenommen.

- **Klassische ROOT-Ledger-Schlüssel:** Es gilt Definition 1. Einen Schlüssel verbraucht nur eine Änderung am **ROOT-Register**. Das sind: ein Mitglied aufnehmen, ersetzen oder entfernen, das Quorum ändern, die untere Ebene einsetzen oder ersetzen. Danach wird der Schlüssel aus dem Register entfernt und durch einen neuen ersetzt (K5: A0 → A1).
- **Dateioperationen** verbrauchen keinen ROOT-Schlüssel.
- **Hashbasiertes Schloss des letzten Backups (RFC-0302):** Es gilt Definition 2. Der WOTS+-/Lamport-Schlüssel signiert genau eine Nachricht. PoP und Tests laufen über einen eigenen Schlüssel, nie über das Einmal-Geheimnis.
- **Keine stillschweigenden Ausnahmen:** Wiederherstellung aus Shamir, aus BIP39 oder aus privaten Schlüssel-Backups unterliegt derselben Regel (Prüfbericht §5.2).

## Konsequenzen

- **S8 wird schwächer.** Ein ROOT-Schlüssel, der Dateioperationen signiert, legt seinen öffentlichen Schlüssel bis zur nächsten Registeränderung offen, nicht nur kurz. Der Grund für RFC-0302 bleibt bestehen: Der Schlüssel des letzten Backups wird nie rotiert und liegt am längsten offen.
- **W-5 ist nur teilweise gelöst.** Wenn Dateioperationen mit den ROOT-Schlüsseln auf der Kette signiert werden, sind deren öffentliche Schlüssel dauerhaft sichtbar. Ein Quantenangreifer könnte dann die ROOT statt des Backups angreifen. Mögliche Wege dafür sind:
  - Dateioperationen an die untere Ebene delegieren (RFC-0301, HUSKY), sodass die ROOT-Schlüssel nur Registeränderungen signieren;
  - ROOT-Schlüssel freiwillig rotieren, zum Beispiel in festen Abständen.

  Das muss in der RFC des ROOT-Registers geklärt werden. RFC-0302 §1 muss diese Abhängigkeit nennen.
- **Assistent und Zeremonie:** Nach jeder Registeränderung fordert der Assistent die Rotation der beteiligten Schlüssel an. Eine Registeränderung ohne Rotation ist ungültig.
- **ACK und DP** bleiben bis zu Michaels Freigabe unverändert.

## Quelle

Vorschlag von Claude Code und Zustimmung von Michael Z. (Zwilla) in dieser Sitzung, 15. Dezember 2026.
