# Rechte Dritter und Patente

- **Stand:** 5. Dezember 2026
- **Beschluss:** Michael Z. (Zwilla), 5. Dezember 2026: Die Projektlizenz bleibt MIT ([LICENSE](LICENSE)); Rechte Dritter an optionalen Funktionen werden hier gesondert benannt.
- Diese Datei ist **kein Teil der Lizenz**. Sie ergänzt sie um Hinweise.
- Keine Rechtsberatung. Vor einer produktiven Nutzung der unten genannten Funktionen eigene rechtliche Prüfung empfohlen.

---

## 1. Patente der Mitwirkenden

Erklärung des Maintainers Michael Z. (Zwilla), 5. Dezember 2026: Der Maintainer hält keine Patente auf BCAFS, hat keine angemeldet und wird keine gegen Nutzer von BCAFS geltend machen. BCAFS ist frei und öffentlich, ohne Patentanspruch.

Für externe Beiträge ([CONTRIBUTORS.md](CONTRIBUTORS.md)) gilt diese Erklärung nur, soweit ihre Autoren sie bestätigt haben.

Vorbild: Datei `PATENTS` der BSV Association im BRCs-Repository ([bsv-blockchain/BRCs#381](https://github.com/bsv-blockchain/BRCs/pull/381), 11. November 2026).

---

## 2. Rechte Dritter an optionalen Funktionen

BCAFS wird unter der Projektlizenz bereitgestellt. Diese Lizenz umfasst nur die Rechte der BCAFS-Mitwirkenden. Einzelne optionale Funktionen, die in Abschnitt 3 aufgeführt sind, können Gegenstand von Patenten oder anderen Schutzrechten Dritter sein. Diese Funktionen sind **standardmäßig ausgeschaltet**.

Wer eine solche Funktion einschaltet und sie über reine Test- und Versuchszwecke hinaus einsetzt, ist **allein dafür verantwortlich**, die erforderlichen Rechte beim jeweiligen Rechteinhaber zu erwerben und etwaige Lizenzgebühren zu zahlen. Die BCAFS-Mitwirkenden stellen nur die Software bereit. Sie erteilen keine Rechte Dritter, sichern nicht zu, dass solche Rechte bestehen oder nicht bestehen, und haften nicht für ihre Verletzung.

Ob Ausnahmen für private oder Versuchszwecke gelten, richtet sich nach dem Recht des jeweiligen Landes.

**Regel für die Umsetzung:** Eine Funktion aus Abschnitt 3 ist im Code standardmäßig aus. Sie lässt sich nur durch einen ausdrücklichen Schalter einschalten; beim Einschalten wird auf diese Datei hingewiesen.

---

## 3. Betroffene Funktionen

### 3.1 Bitcoin-Certified Addresses (BCA)

| Feld | Angabe |
|---|---|
| Funktion in BCAFS | Sitzungs-IDs und Netzwerkidentität ([Browser-Erweiterung §4.1a](Browser-Erweiterung/Readme.md), IDEA-024 im [Ideenkatalog](Ideen-Werkstatt/BCAFS-Ideenkatalog.md)); nur Konzept, noch nicht umgesetzt; standardmäßig aus. **Für BCAFS nicht tragend** (Beschluss Michael Z. (Zwilla), 5. Dezember 2026): Integrität und Besitz beruhen allein auf Signatur, Hash und Replay |
| Herkunft | M. Ducroux, „IPv6 Bitcoin-Certified Addresses“, [arXiv:2311.15842](https://arxiv.org/abs/2311.15842), IEEE FNWF 2023 |
| Mögliche Rechteinhaber | nach unserem Kenntnisstand die nChain-Gruppe; **nicht bestätigt**, ob überhaupt Schutzrechte bestehen |
| Ansprechpartner für Lizenzen | **nChain Licensing AG**, c/o eMBe Finanz GmbH, Baarerstrasse 8, 6300 Zug, Schweiz (UID CHE-361.314.417; Zweck laut Handelsregister: Erwerb, Halten, Verwaltung, Veräusserung und wirtschaftliche Nutzung von Immaterialgüterrechten) |
| Kontakt | Kontaktformular [nchain.com/contact](https://www.nchain.com/contact), E-Mail contact@nchain.com |
| Stand der Anfrage | [Issue #5](https://github.com/Zwilla/BCAFS/issues/5), offen seit 30. November 2026, noch unbeantwortet |
| Quelle der Anschrift | Handelsregister des Kantons Zug über Zefix ([Auszug](https://zg.chregister.ch/cr-portal/auszug/auszug.xhtml?uid=CHE-361.314.417)), abgerufen am 5. Dezember 2026. Vor einer Kontaktaufnahme bitte den aktuellen Eintrag prüfen. |

**Hinweis zur Umsetzung:** BCA wird in BCAFS nur aus dem veröffentlichten Paper neu geschrieben. Code oder Testdaten aus Repositories unter einschränkenden Lizenzen (nicht-kommerziell, Abtretung von Rechten, Patentvorbehalt, z. B. „Teranode Research License“) werden nicht übernommen.

---

## 4. Sonstige Fremdbestandteile

| Bestandteil | Stand |
|---|---|
| SX-OP_PUSH_TX-Makros (`signCtx*`) von Brendan Lee, Lease-Template (RFC-0405) | Nutzung informell erlaubt; schriftliche Lizenz ausstehend ([CONTRIBUTORS.md](CONTRIBUTORS.md), Projektstatus 03.12.2026, Punkt 18) |
| Texte aus BRCs | Apache 2.0 und `PATENTS` der BSV Association; Übernahme mit Quellenangabe ([docs/vergleich/BRC-369-und-BCAFS.md](docs/vergleich/BRC-369-und-BCAFS.md)) |

---

## 5. Grundsatz zu Kontaktangaben

Bei Rechteinhabern werden nur die Anschrift aus dem Handelsregister und die vom Rechteinhaber selbst veröffentlichten Kontaktwege genannt. **Telefonnummern werden nicht abgedruckt** (Beschluss Michael Z. (Zwilla), 5. Dezember 2026).
