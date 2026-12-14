# ADR-0023: ROOT mit 2 von 3 Ledgern, gestufte Gründung

- **Status:** angenommen (Grundsatz); technische Form offen
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - konkretisiert [ADR-0021](0021-zwei-ebenen-nur-ledger-als-root.md) (ROOT nur aus Ledgern);
  - vereinbar mit der [Gründungszeremonie](../../Dokumente/Authority-Construction-Kit/01-ROOT-Authority/ROOT-Genesis-Constructor/01-Gruendungszeremonie.md), §0 (mindestens zwei Gründungsschlüssel, Nutzer wählt die Anzahl) und §4 (alle vorgesehenen Gründer bestätigen).

## Kontext

Zur Wahl standen drei Varianten:

- **a:** 2 Ledger, beide müssen zustimmen;
- **b:** 2 Ledger, einer genügt;
- **c:** 3 Ledger, 2 müssen zustimmen.

Claude empfahl c, weil der ROOT-Schlüssel im App-Speicher des Ledgers liegt und schon bei einem Firmware-Update verloren geht.

## Entscheidung

Wortlaut: „Das wohl muss wie in einem ratespiel gemacht werden der Benutzer bekommt vorgeschlagen zwei von drei und ein dritter kann nur existieren wenn die ersten zwei dem zugestimmt haben dann Gründen diese drei eine Einheit“.

Das heißt:

1. **Vorschlag 2 von 3.** Der Gründungsassistent schlägt dem Benutzer schrittweise 2 von 3 vor.
2. **Erst zwei, dann der dritte.** Ledger A und Ledger B werden zuerst aufgenommen. Ledger C kann nur aufgenommen werden, wenn A **und** B ihm zugestimmt haben.
3. **Zu dritt gründen.** Erst danach gründen A, B und C gemeinsam die ROOT als eine Einheit. Ab dann genügen 2 von 3.

## Konsequenzen

- **Ablauf, als Vorschlag [zu bestätigen]:**
  1. A und B liefern je einen öffentlichen Schlüssel und einen Besitznachweis, der an die Zeremonie gebunden ist (Gründungszeremonie §2).
  2. C liefert seinen öffentlichen Schlüssel und Besitznachweis. A und B signieren beide eine Zustimmung, die genau an diesen Schlüssel und Nachweis gebunden ist. Fehlt eine der beiden Zustimmungen, bricht der Assistent ab.
  3. A, B und C signieren dasselbe Genesis-Dokument, darin unter anderem die drei Schlüssel, die Regel 2 von 3 und die beiden Zustimmungen.
  4. Erst dann folgt die Verankerung auf der Kette, mit Mitteln über die Durchlaufadresse (ADR-0022).
  5. Die Schritte 1 bis 3 laufen außerhalb der Kette. Auf der Kette erscheint nur die fertige Einheit, kein Zwischenzustand mit zwei Ledgern **[Vorschlag]**.
- **Prüfregel für Dritte:** Eine Genesis ist nur gültig, wenn sie drei verschiedene Ledger-Schlüssel nennt. Sie muss die Zustimmungen von A und B zu C sowie die Signaturen aller drei enthalten. Derselbe Schlüssel auf mehreren Geräten zählt nur einmal (Gründungszeremonie §2).
- **Danach** ist jede ROOT-Handlung mit 2 von 3 Signaturen gültig. Das Script nutzt secp256k1-Schlüssel der Ledger-App, etwa per OP_CHECKMULTISIG oder einem gleichwertigen Script. Das wird in der RFC des ROOT-Registers festgelegt.
- **Unabhängigkeit:** Ob A, B und C getrennt aufbewahrt werden müssen und ob verschiedene Modelle oder Hersteller Pflicht sind, ist offen. Die Gründungszeremonie §2 sagt dazu: „Hardware-Unabhängigkeit erfordert zusätzliche Prüfung“.
- **Offen, einzeln zu entscheiden:**
  - Darf der Benutzer vom Vorschlag abweichen, etwa mit 3 von 5 oder mit nur 2 Ledgern? Die Gründungszeremonie §0 lässt dem Nutzer die Wahl der Anzahl.
  - Ersatz eines ausgefallenen Ledgers: die verbleibenden zwei nehmen einen neuen auf, nach demselben Muster wie bei C.
  - Lockout, Wartefristen, Veto.

## Quelle

Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026.

## Nachtrag (14. Dezember 2026)

Der Satz „Danach ist jede ROOT-Handlung mit 2 von 3 Signaturen gültig“ ging zunächst über Michaels Wortlaut hinaus (Logik- und Konsistenzanalyse, W-1). [ADR-0025](0025-voreinstellung-alles-zwei-von-drei.md) bestätigt ihn als Voreinstellung.
