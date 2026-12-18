# ADR-0029: Rotation mit Aufforderung, eID ab Werk an, Frist und Zyklus wählt der Kunde

- **Status:** angenommen (Grundsatz, Punkte 1–4); Punkte 5–7 und die empfohlenen Werte sind ein Vorschlag von Claude, **zu bestätigen**
- **Datum:** 18. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - erweitert [ADR-0019](0019-eid-pflicht-gruendung-recovery.md) um die Rotation (dort Variante b, bisher nicht beschlossen); die eID-Pflicht bei Gründung und Recovery bleibt **nicht abwählbar**;
  - legt fest, *wie* der Assistent nach [ADR-0026](0026-wegwerfregel-registeraenderung-verbraucht-schluessel.md) die Rotation „anfordert“, und schließt dort den offenen Punkt „ROOT-Schlüssel freiwillig rotieren, zum Beispiel in festen Abständen“;
  - setzt die Rotationsregeln aus [ADR-0016](0016-rfc-0301-o1-o7-o8.md) (O-8: Signierer + mindestens 1 Wächter + Besitznachweis) und das Quorum aus [ADR-0025](0025-voreinstellung-alles-zwei-von-drei.md) voraus;
  - betrifft [ADR-0028](0028-bcafs-enroll-v1-record-platte-aufnehmen.md): jede Plattenaufnahme löst eine Aufforderung aus;
  - wird im Authority Construction Kit als Einstellung angeboten (Kapitel 03, Kryptografie und Recovery).

## Kontext

ADR-0026 verlangt nach jeder Registeränderung eine Rotation und erklärt eine Registeränderung ohne Rotation für ungültig. Offen blieb, wie der Schlüsselinhaber davon erfährt, wer die Rotation abschließt und wie viel Zeit er dafür hat. Ebenfalls offen blieb die regelmäßige Rotation, die die lange Offenlegung der ROOT-Schlüssel begrenzt (ADR-0026, W-5).

Michael beschrieb den Wunsch zunächst so: „xy stößt sie an sendet quasi dem Gründungscontract neuer key xy verschlüsselt dann nimmt das system den alten und speichert ihn verschlüssselt ab“. Claude wies darauf hin, dass ein privater Schlüssel nie auf die Kette gehört, auch nicht verschlüsselt, und dass der alte Schlüssel nach ADR-0026 vernichtet wird. Michael präzisierte: „ich meine einen legitimen przess das der jenige der den schlüssel tauschen muss informiert wird“.

## Entscheidung

Wortlaut der Nachrichten von Michael Z. (Zwilla), 18. Dezember 2026:

- „er kann die rotation nicht abschließen ermuss sich ja asuweisen über bund id usw.“
- „soll der kunde später selbst im contuction kit machen können wenn er möchte“
- „ab werk an! Der nutzer muss vor und nachteile kennen lernen, nach ablauf der Frist und deren Zeitplan soll der Kunde per regler in tagen wochen moaten Datum seslbt wählen können Zyklus wir geben einen vernünftigen empfohlenen Weg wor nach stadn der Techning dey 2026“

Daraus:

1. **Aufforderung statt Schlüsseltransport.** Das System informiert den Inhaber, dass er rotieren muss. Es transportiert keinen privaten Schlüssel und bewahrt keinen alten auf.
2. **Abschluss nur mit Ausweis.** Der Inhaber schließt die Rotation erst ab, nachdem er sich mit der eID ausgewiesen hat.
3. **eID bei Rotation ist ab Werk an.** Der Kunde kann sie im Construction Kit abschalten. Vorher lernt er Vor- und Nachteile kennen (siehe unten).
4. **Frist und Zyklus wählt der Kunde** per Regler in Tagen, Wochen, Monaten oder als Datum. BCAFS gibt einen empfohlenen Weg nach dem Stand der Technik 2026 vor.

### Ablauf (Vorschlag von Claude)

1. Nach einer Registeränderung oder bei Fälligkeit des Zyklus setzt der Contract für die betroffene Rolle den Vermerk **„Rotation fällig“** mit Frist als absolute Blockhöhe (wie alle Fristen in RFC-0301 §2, Grundsatz 4).
2. Assistent, Wächter-App oder Handy beobachten den Contract-Output und melden die Fälligkeit. **Die Meldung ist nur ein Hinweis:** kein Schlüssel, kein Geheimnis, kein Link, der eine Rotation auslöst. Der Client führt eine Rotation nur aus, wenn der Vermerk im bestätigten Zustand steht (Schutz gegen Phishing mit gefälschten „Rotieren Sie jetzt“-Nachrichten).
3. Der Inhaber erzeugt den neuen Schlüssel auf dem Gerät (on-chip bei Hardware-Rollen).
4. Der eID-Dienst (Variante B, ADR-0019) prüft den Ausweis über eine **Challenge, die an den neuen öffentlichen Schlüssel gebunden ist**, zum Beispiel `SHA-256(Domäne ‖ neuer Public Key ‖ Epoche ‖ Hash des Registerzustands)`. Der Ausweis selbst signiert keinen BSV-Schlüssel (ADR-0014).
5. An den Contract gehen: Bestätigung des eID-Dienstes, Besitznachweis des neuen Schlüssels, die nötigen Mitsignaturen (ADR-0016 bzw. 2 von 3 nach ADR-0025). Danach `epoch + 1`, Vermerk gelöscht, alter Schlüssel vernichtet.

### Punkte 5–7 (Vorschlag von Claude, zu bestätigen)

5. **Abschalten ist schwerer als Einschalten.** Die Einstellung zu ändern ist selbst eine Registeränderung. Einschalten: 2 von 3. Abschalten: 2 von 3 **plus eID plus Wartefrist** mit Veto für Inhaber und Wächter. Sonst schaltet ein Angreifer mit zwei gestohlenen Schlüsseln zuerst die eID ab und rotiert danach alle aus.
6. **Registeränderung gilt nur vorläufig**, solange die Rotation fehlt. Läuft die Frist ohne Rotation ab, fällt die Änderung zurück (konsequente Lesart von ADR-0026).
7. **Ersatzweg.** Fällt der eID-Dienst aus oder fehlt der PIN-Brief, greift der Ersatzweg aus ADR-0019 auch für die Rotation. Seine Form ist dort noch offen.

### Was der Kunde vor dem Abschalten lesen muss

| | eID bei Rotation **an** (ab Werk) | eID bei Rotation **aus** |
|---|---|---|
| Gestohlene Schlüssel | Zwei gestohlene ROOT-Schlüssel reichen nicht, um den Inhaber auszusperren | Zwei gestohlene ROOT-Schlüssel reichen, um alle anderen auszurotieren |
| Nachweis | Jede Rotation ist einer geprüften Person zugeordnet | Nur Schlüssel belegen die Rotation |
| Aufwand | Ausweis, PIN und Kartenleser oder Handy bei jeder Rotation, also auch nach jeder Plattenaufnahme | Rotation ohne Ausweis, schneller |
| Abhängigkeit | Fällt der eID-Dienst aus, hilft nur der Ersatzweg | keine |
| Kosten | Gebühr je Prüfung beim eID-Dienst möglich **[unsicher]** | keine |
| Datenschutz | Der eID-Dienst erfährt den Zeitpunkt jeder Rotation | – |

### Empfohlene Werte (Stand der Technik 2026, Vorschlag von Claude)

| Einstellung | Empfehlung | Reglerbereich (Vorschlag) | Begründung |
|---|---|---|---|
| Zyklus der regelmäßigen Rotation (ROOT-Ledger-Schlüssel) | **12 Monate** | 1 Monat bis 3 Jahre oder Datum | NIST SP 800-57 Teil 1 Rev. 5 nennt für private Signaturschlüssel eine Nutzungsdauer von 1 bis 3 Jahren **[aus dem Gedächtnis, vor Übernahme ins Kit nachlesen]**; 12 Monate begrenzt zusätzlich die Offenlegung nach ADR-0026 (W-5) |
| Frist nach Registeränderung | **14 Tage** | 1 Tag bis 90 Tage | Zeit für Ausweis, PIN-Brief, Reise und Mitsignierer; kurz genug, dass der verbrauchte Schlüssel nicht lange aktiv bleibt |
| Erinnerungen | 7 Tage und 1 Tag vor Ablauf, dann bei Ablauf | frei | – |

- **Umrechnung:** Auf der Kette steht nur die Blockhöhe. Tage, Wochen, Monate und Datum rechnet das Kit beim Speichern mit 144 Blöcken je Tag in eine Höhe um und zeigt das Datum als „voraussichtlich“ an. Blockhöhe ist keine Uhrzeit (IDEA-006).
- **Werte außerhalb der Empfehlung** sind erlaubt. Das Kit zeigt dann einen Warnhinweis mit den Folgen.
- **Für Unternehmen** gilt ADR-0024 (Stand der Technik): ob dort Ober- und Untergrenzen hart gelten statt nur gewarnt wird, ist offen.

## Konsequenzen

- ADR-0019 gilt erweitert: eID bei Gründung und Recovery Pflicht, bei Rotation ab Werk an und abwählbar.
- RFC-0301 und die RFC zum ROOT-Register brauchen: den Vermerk „Rotation fällig“ mit Fristhöhe, das Feld für die eID-Bestätigung bei `ROTATE_*`, die Einstellung „eID bei Rotation“ und den Zyklus im Registerzustand.
- Das Construction Kit braucht: Regler für Zyklus und Frist, die Vor- und Nachteile-Seite, Warnhinweise außerhalb der Empfehlung.
- **BundID [unsicher, zu prüfen]:** Die BundID ist das Nutzerkonto für Verwaltungsleistungen. Ein privater Betreiber braucht in der Regel einen eigenen eID-Dienst mit Berechtigungszertifikat (ADR-0019, Variante B). Über den Behörden-Pilot Hessen kann die BundID passen.

## Quelle

Nachrichten von Michael Z. (Zwilla) in dieser Sitzung, 18. Dezember 2026; Vorschläge und empfohlene Werte von Claude Code in derselben Sitzung.
