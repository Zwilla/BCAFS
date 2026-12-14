# ADR-0021: Zwei Ebenen; ROOT nur aus Ledgern

- **Status:** angenommen
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - ordnet [RFC-0301](../../RFC/RFC-0301-Authority-Recovery-Register.md) unter einer ROOT-Ebene ein; RFC-0301 selbst wird erst in einem eigenen Schritt angepasst;
  - [ADR-0019](0019-eid-pflicht-gruendung-recovery.md) und [ADR-0020](0020-rechtsrahmen-je-land-eid-eu-weit.md) gelten für die ROOT-Ebene.

## Kontext

Zur Wahl standen zwei Varianten:

- **A:** zwei Ebenen. Oben steht ein ROOT-Register nur aus Ledger-Geräten. Darunter steht RFC-0301 als Release- und Zugriffsebene.
- **B:** ein Register für alles.

Zwei Dokumente von Michael beschreiben im Kern A:

- der [Genesis-Prüfbericht](../architecture/BCAFS-Genesis-Smart-Contracts-Pruefbericht.md);
- das [Diskussionspapier zu Gründung und Identität](../architecture/bcafs-gruendung-und-identitaet-diskussionspapier.md).

## Entscheidung

Wortlaut: „Ja, zwei Ebenen, nur Ledger als ROOT“.

## Konsequenzen

- **Die ROOT-Ebene** besteht nur aus Schlüsseln, die im Secure Element von Ledger-Geräten entstehen.
  - Nur sie gründet, setzt die untere Ebene ein, ersetzt sie und erteilt Rechte.
  - Für Gründung und Recovery gilt die eID-Pflicht nach ADR-0019 und ADR-0020.
- **Die untere Ebene** ist das Release- und Zugriffsregister nach RFC-0301.
  - Dort sitzen der StrongBox-Signierer, die Wächter und die Notfall-Instanz.
  - Keiner davon hat ROOT-Befugnis.
  - TPM-Schlüssel von Rechnern und Geräteschlüssel von HUSKY erhalten ebenfalls keine ROOT-Befugnis.
- **Offen, einzeln zu entscheiden:**
  - Anzahl der ROOTs bei der Genesis;
  - Quorum-Regel;
  - Lockout;
  - wie die ROOT die untere Ebene einsetzt und ersetzt;
  - Ersatzweg;
  - welches Land für eine ROOT gilt.
- **Hinweis zum Diskussionspapier:** Zeile 5 sagt „ausschließlich auf einem Ledger“. Nach diesem Beschluss ist „nur auf Ledgern“ gemeint. Die Anzahl ist offen.

## Quelle

Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026.
