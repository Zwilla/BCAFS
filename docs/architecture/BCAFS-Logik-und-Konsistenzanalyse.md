# BCAFS: Logik- und Konsistenzanalyse der Grundsätze und Beschlüsse

**Stand:** 14. Dezember 2026 · **Status:** Analyse zur Besprechung. Nichts hier ist beschlossen. Keine der untersuchten Dateien wurde geändert.
**Auftrag:** Michael Z. (Zwilla): „du machst jetzt eine Analyse … Logik Philosophie diese müssen in den Dokumenten … wie die Faust aufs Auge passen … Logik Philosophie ist gleich Mathematik“. Umsetzung: Claude Code.

## 0. Methode

Wir prüfen die Grundsätze wie ein mathematisches System:

1. **Axiome:** Grundsätze und Beschlüsse werden als Aussagen mit Fundstelle notiert (§1).
2. **Sätze:** Was aus den Axiomen folgt, wird abgeleitet (§2). Passt eine Folgerung, steht dort ✔.
3. **Widersprüche:** Zwei Aussagen, die nicht zugleich wahr sein können, heißen W (§3).
4. **Lücken und ungültige Schlüsse:** Eine Folgerung, die nicht trägt, oder ein fehlendes Axiom heißt L (§4).
5. **Auflösung:** Für jeden Widerspruch wird eine Auflösung vorgeschlagen. Michael entscheidet (§6).

Untersucht wurden:

- ADR-0013 bis ADR-0024;
- RFC-0301 v0.3 und RFC-0302 v0.1;
- der [Genesis-Prüfbericht](BCAFS-Genesis-Smart-Contracts-Pruefbericht.md) (PB);
- das [Diskussionspapier](bcafs-gruendung-und-identitaet-diskussionspapier.md) (DP);
- das [Authority Construction Kit](../../Dokumente/Authority-Construction-Kit/README.md) (ACK), dort Kapitel 00, 01 (ROOT Genesis Constructor), 03, 06 und 11.

## 1. Axiome

**Philosophische Grundlage (ACK 00)**

| Nr. | Aussage | Fundstelle |
|---|---|---|
| P1 | Der Mensch ist Ursprung seiner digitalen Autorität. Die staatliche Identitätsprüfung ist ein externer Nachweis, keine Eigentümerrolle. | ACK 00 README, Z. 19 |
| P2 | Identität, rechtliche Zuordnung, Verwaltung, Beziehungen, Befugnisse und Schlüssel werden getrennt. | ACK 00 Leitbild, Prinzip 2 |
| P3 | Private Daten bleiben privat; Offenlegung ist zweckgebunden. Es gilt Nachweis statt Offenlegung. | Leitbild, Prinzipien 4 und 10 |
| P4 | Die Kontrolle muss bei Schlüsselverlust über eine vorab eingerichtete Recovery-Struktur wiederherstellbar sein. | Leitbild, Prinzip 5 |
| P5 | Rechtsstaatlichkeit bedeutet keine freie Wahl zwingenden Rechts. Staatliche Verfahren werden integriert, nicht ersetzt. | Leitbild, Absatz 2 und Prinzip 9 |
| P6 | Ein öffentlicher Schlüssel ist nicht die Person. Schlüsselbesitz ist nicht Eigentum. | ACK 00 Begriffe |

**Beschlüsse (ADR)**

| Nr. | Aussage | Fundstelle |
|---|---|---|
| B1 | Die eID ist Pflicht bei Gründung und Recovery der ROOT, mit Ersatzweg. | ADR-0019 |
| B2 | Es gilt der Rechtsrahmen des jeweiligen Landes; eID-Mittel aus der ganzen EU sind zugelassen. | ADR-0020 |
| B3 | Es gibt zwei Ebenen. Die ROOT besteht nur aus Ledgern, darunter liegt RFC-0301 ohne ROOT-Befugnis. | ADR-0021 |
| B4 | Ephemere Durchlaufadresse; das letzte Backup ist die Ledger-Seed-Adresse, die sie aufgeladen hat; Platten sind Zeugen. | ADR-0022 |
| B5 | Vorschlag 2 von 3. Der dritte Ledger entsteht nur mit Zustimmung der ersten zwei, dann gründen die drei eine Einheit. Claudes Fassung lautet: „Danach ist jede ROOT-Handlung mit 2 von 3 gültig.“ | ADR-0023 |
| B6 | Privatpersonen wählen das Quorum frei; Unternehmen folgen dem Stand der Technik. | ADR-0024 |

**Weitere Vorgaben aus den Dokumenten**

| Nr. | Aussage | Fundstelle |
|---|---|---|
| K1 | Jeder registrierte ROOT-Schlüssel kann unabhängig seine vollen Dateisystembefugnisse ausüben. | ACK 01 Gründungszeremonie, Z. 24; Constructor-README, Z. 12 |
| K2 | Kein Zugriff auf den Ledger-Wallet-Seed. ROOT-Schlüssel werden nicht aus den Recovery-Wörtern abgeleitet. | Gründungszeremonie §0; Constructor-README |
| K3 | Die identitätsgebundene Adresse finanziert die Gründung. | Gründungszeremonie §5; Constructor-README |
| K4 | Keine stillschweigende Ausnahme für Wiederherstellung aus BIP39 oder private Schlüssel-Backups. | PB §5.2 |
| K5 | Genesis mit zwei ROOTs (S0, 2/2), danach `ADD_ROOT` zu 2/3 (S1); Wegwerfschlüssel A0 → A1. | PB §5.1 und §5.3 |
| K6 | Autorisierungsmodell A für ROOT- und Policy-Änderungen, C (Replay) für das History Book. | PB §8 |

## 2. Sätze, die passen ✔

- **S1. Unternehmen handeln über Menschen.** P1 gilt („der Mensch ist Ursprung“), B6 kennt Unternehmen. Daraus folgt: Die Autorität eines Unternehmens kann nur von Menschen abgeleitet sein, die es vertreten. Damit ist die offene Entscheidung 5 logisch vorentschieden: Variante a, über die Vertreter mit eigener eID, ist die einzige, die P1 nicht verletzt. Eine eigene Unternehmensidentität (b) ist zulässig, aber nur zusätzlich zu a.
- **S2. Eine KI ist nie ROOT.** Aus P1 und Leitbild-Prinzip 8 (Mandate, keine eigenmächtige Macht) folgt: Eine KI im Sinne von ACK 16 handelt nur mit einem Mandat einer ROOT, niemals als ROOT.
- **S3. eID-Pflicht und „keine Eigentümerrolle“ vertragen sich.** Nach B1 ist die eID eine notwendige Bedingung der Gründung. Nach P1 ist sie kein Eigentümer. Beides gilt zugleich: Der Staat prüft, der Mensch besitzt. Dass der Staat damit faktisch die Gründung verhindern kann, wenn der eID-Dienst ausfällt, fängt der Ersatzweg auf (B1). Das passt zu P5 („integriert, nicht ersetzt“).
- **S4. B2 löst einen alten Widerspruch.** ACK 06 sagt „deutsche Gerichtsbarkeit ausdrücklich gewählt“, P5 schließt die freie Wahl zwingenden Rechts aus. Mit B2 (Recht des jeweiligen Landes) ist der Widerspruch für neue Länder gelöst. Der Text von ACK 06 steht noch aus (W-6).
- **S5. Zwei Ebenen trennen Befugnisse.** B3 setzt P2 für Befugnisse und Schlüssel sauber um. Dass die Notfall-Instanz in RFC-0301 ohne eID auskommt, widerspricht B1 nicht, solange RFC-0301 keine ROOT-Befugnis hat.
- **S6. Recovery ist vorab eingerichtet.** P4 verlangt eine Struktur, die vorher existiert. Das erfüllen 2 von 3 (B5) und das letzte Backup (B4). Auch ACK 11 sagt, ein Gericht kann verlorene Geheimnisse nicht rekonstruieren. Das passt.
- **S7. Privat-Freiheit und Datenschutz.** Eigene Fotos einer Privatperson fallen vermutlich unter die Haushaltsausnahme der DSGVO, Art. 2 Abs. 2 lit. c **[unsicher]**. Für Unternehmen gilt sie nicht. Die Unterscheidung in B6 folgt damit derselben Linie wie das Datenschutzrecht.
- **S8. Lamport ergibt Sinn mit Wegwerfschlüsseln.** Nach K5 wird jeder ROOT-Schlüssel nur einmal benutzt (A0 → A1). Sein öffentlicher Schlüssel liegt also nur kurz offen. Der Schlüssel des letzten Backups wird dagegen nie rotiert und liegt dauerhaft offen. Genau deshalb braucht nur er ein hashbasiertes Schloss (RFC-0302). Das gilt aber nur, wenn die Wegwerfregel beschlossen wird (siehe L-2).

## 3. Widersprüche

**W-1. Dateisystembefugnisse: 1 von n oder 2 von 3?** *(schwer)*
Sei R die Menge der ROOT-Schlüssel, S die Menge der Signaturen einer Handlung und q = 2.

- K1 sagt: Eine Dateioperation ist gültig, wenn |S ∩ R| ≥ 1.
- B5 in Claudes Fassung sagt: Jede ROOT-Handlung ist gültig, wenn |S ∩ R| ≥ 2.

Für Dateioperationen kann nicht beides gelten. Der PB löst das bereits auf: Das Quorum gilt für Änderungen des ROOT-Registers, „die minimale Anzahl und das Quorum für andere Operationen sind getrennt zu entscheiden“ (PB §5.1). Michaels Wortlaut in ADR-0023 („dann gründen diese drei eine Einheit“) sagt nichts über Dateioperationen. Der Satz „jede ROOT-Handlung“ stammt von Claude und geht über den Beschluss hinaus. **Selbstkorrektur in §5.**

**W-2. Wird die Einheit gemeinsam gegründet oder gestuft?** *(mittel)*

- Der PB §5.3 gründet mit 2/2 (S0) und fügt danach C per `ADD_ROOT` hinzu. Der Zwischenzustand steht dann auf der Kette.
- ADR-0023 schlägt vor, alles außerhalb der Kette vorzubereiten und dann in einer Genesis mit allen drei zu gründen. Dieser Vorschlag ist dort als [Vorschlag] markiert.

Michaels Wortlaut erlaubt beides. Es gibt zwei Unterschiede:

- **Sicherheit:** Bei S0 = 2/2 ist die ROOT handlungsunfähig, wenn zwischen Genesis und `ADD_ROOT` ein Ledger ausfällt.
- **Sichtbarkeit:** Bei der Variante aus ADR-0023 bleibt die Aufnahme von C außerhalb der Kette. Sie steht nur im signierten Genesis-Dokument.

**W-3. Eine Adresse, drei Rollen.** *(schwer, berührt die Philosophie)*

- K3: Die identitätsgebundene Adresse finanziert die Gründung.
- B4: Die finanzierende Adresse ist die ephemere Durchlaufadresse, deren Geldgeber das letzte Backup ist.

Daraus folgt:

- Entweder ist die identitätsgebundene Adresse die Durchlaufadresse. Dann ist der Identitätsanker nach der Vernichtung weg, und das widerspricht dem Zweck eines Ankers.
- Oder sie ist die Seed-Adresse. Dann sind Identitätsanker, Geldquelle und letztes Backup eine Adresse. Das verletzt P2, die Trennung von Identität und Schlüssel. Es verletzt auch P3: Person, Backup-Schlüssel und Geldfluss werden öffentlich verknüpfbar (Risiko S-12 aus ADR-0014).

**W-4. Das letzte Backup ruht auf BIP39.** *(mittel)*

- K2 und K4: keine ROOT-Ableitung aus den Recovery-Wörtern, keine stillschweigende BIP39-Ausnahme.
- B4: Das letzte Backup ist der Schlüssel einer Ledger-Seed-Adresse, also aus den 24 Wörtern abgeleitet.

Formal ist das kein Widerspruch. Die Ausnahme ist ausdrücklich beschlossen, nicht stillschweigend. Der Satz in K2 gilt nur für die ROOT-Schlüssel selbst. Inhaltlich gilt aber: Wer die 24 Wörter, eine gültige eID und genug Zeit hat, erlangt am Ende die ROOT. Das muss als bewusste Ausnahme benannt werden.

**W-5. Lamport schützt nur, wenn die ROOT nicht schwächer ist.** *(mittel)*

- RFC-0302 schützt das letzte Backup gegen gebrochenes ECDSA.
- Die ROOT-Ledger signieren aber selbst mit ECDSA auf secp256k1. Ein 2-von-3-Script per OP_CHECKMULTISIG legt alle drei öffentlichen Schlüssel offen.
- Ohne Wegwerfregel (K5) greift ein Quantenangreifer deshalb die ROOT an, nicht das Backup. Der Schutz ist dann wertlos, denn das stärkste Schloss am Nebeneingang hilft nicht, wenn die Haustür schwächer ist.
- Mit Wegwerfregel passt es (S8). RFC-0302 §1 muss diese Abhängigkeit nennen.

**W-6. Veraltete Verweise auf ADR-0017.**
ADR-0017 („eID-Gate nicht in v1“) gilt für die ROOT nicht mehr (ADR-0019). Folgende Stellen nennen ihn trotzdem als geltend:

- ACK 11 („ADR-0017 (eID später) bleibt bestehen“);
- ACK 03 („eID-Gate nicht in v1“);
- DP Z. 45.

Dazu kommen ACK 06 („deutsche Gerichtsbarkeit ausdrücklich gewählt“) und ACK 00 Z. 25 (vgl. ADR-0020). Für RFC-0301 als untere Ebene bleibt ADR-0017 richtig. Die Texte müssen deshalb unterscheiden, welche Ebene gemeint ist.

**W-7. Sighash uneinheitlich.**

- RFC-0301 §7 nutzt `SINGLE|ANYONECANPAY|FORKID`.
- RFC-0302 verlangt `ALL|FORKID`.
- Der PB §3.1 kritisiert RFC-0301.

Für zwei Register sind zwei Regeln möglich, aber nur mit Begründung. Die Korrektur in RFC-0301 steht seit dem Prüfbericht aus.

## 4. Lücken und ungültige Schlüsse

- **L-1. „Antwortet nicht, also kaputt“ (ADR-0022, Punkt 3).** Dieser Schluss ist logisch ungültig. Auch eine abgezogene, gestohlene oder nur getrennte Platte antwortet nicht. Richtig wäre: „Antwortet sie nicht, gilt sie als *nicht verfügbar*. Als *ausgefallen* gilt sie erst, wenn die ROOT das feststellt.“ Bei einer gestohlenen Platte wird damit auch der Widerruf ihres Zeugenschlüssels nötig.
- **L-2. Die Wegwerfregel fehlt.** S8 und W-5 hängen davon ab, ob ROOT-Schlüssel nach jeder Nutzung rotiert werden. Der PB §5.2 nennt zwei nicht gleichwertige Definitionen. Beschlossen ist noch keine.
- **L-3. Wer die untere Ebene einsetzt, fehlt in RFC-0301.** B3 sagt, die ROOT setzt RFC-0301 ein und ersetzt es. RFC-0301 gründet sich bisher aber selbst und hat kein Feld „eingesetzt von ROOT X“.
- **L-4. Wessen Seed?** B4 sagt nicht, zu welchem Gerät der Seed des letzten Backups gehört. Ist es der Seed von Ledger A, dann geben Diebstahl von A und Fund der Wörter zugleich einen ROOT-Schlüssel und das Backup her. Das widerspricht nicht B4, schwächt aber 2 von 3. Ein eigenes Gerät oder ein getrennt verwahrter Seed löst das.
- **L-5. Die Freiheit für Privatpersonen hat keine Grenze im Text.** B6 sagt „wie sie das machen möchte“. Ob das auch die eID-Pflicht (B1) oder „nur Ledger“ (B3) betrifft, ist offen. Claude hat in ADR-0024 angenommen: nein. Diese Annahme ist noch nicht bestätigt.
- **L-6. Das Commitment trägt nicht über Grenzen.** Name, Geburtsdatum und Geburtsort (ADR-0019) sind im EU-Mindestdatensatz vermutlich nicht vollständig enthalten (ADR-0020) **[unsicher]**. Ein Commitment je Länderprofil fehlt.
- **L-7. Die Seriennummer als Kennung (DP §3) ist mit P6 und P3 schwer vereinbar.** Eine Kennung, die vom Ausweis abgeleitet ist, macht den Ausweis zur Person. Das DP stellt sie selbst zurück. Logisch folgt aus P6: Als Kennung taugt nur die Genesis.

## 5. Selbstkorrektur

1. In Entscheidung 3 hat Claude eine Tabelle vorgelegt. Dort stand bei c: „Dieb kann allein nichts tun“. Das stimmt nur für Änderungen am ROOT-Register. Unter K1 kann ein einzelner gestohlener ROOT-Ledger mit PIN alle Dateioperationen ausführen. Die Tabelle hat damit die Wirkung von c für Dateioperationen zu günstig dargestellt.
2. Der Satz in ADR-0023 „Danach ist jede ROOT-Handlung mit 2 von 3 Signaturen gültig“ geht über Michaels Wortlaut hinaus (W-1). Er sollte nach Michaels Entscheidung berichtigt werden.

## 6. Vorgeschlagene Auflösungen (zur Entscheidung, eine nach der anderen)

| Reihenfolge | Frage | Vorschlag |
|---|---|---|
| 1 | W-1: Wie viele ROOT-Signaturen braucht eine Dateioperation? | Strukturänderungen 2 von 3, Dateioperationen 1 von 3 (wie K1). Für besonders kritische Dateioperationen ist das Quorum einstellbar, zum Beispiel Löschen. |
| 2 | L-2: Welche Wegwerfregel gilt? | Definition 1 aus PB §5.2: eine autorisierte Zustandsänderung je Schlüssel. |
| 3 | W-3: Was ist die identitätsgebundene Adresse? | Identitätsanker, Geldquelle und Backup werden getrennt. Der Anker ist ein Commitment in der Genesis, keine Adresse. |
| 4 | W-2: Gemeinsame Genesis oder gestuft? | Gemeinsame Genesis zu dritt (ADR-0023). Der PB §5.3 bleibt das Muster für spätere Aufnahmen. |
| 5 | L-4: Wessen Seed ist das letzte Backup? | Ein eigener Seed, getrennt von den drei ROOT-Ledgern verwahrt. |
| 6 | L-5: Grenzen der Privat-Freiheit | B1 und B3 gelten auch privat; frei sind nur Anzahl und Quorum. |
| 7 | W-6, W-7, L-1, L-3: Texte berichtigen | Nach den Entscheidungen 1 bis 6, in getrennten Commits. Verweise in ACK und DP nur mit Michaels Freigabe. |
| danach | Entscheidung 5 (Unternehmen) | Nach S1 ist a logisch geboten; b nur zusätzlich. |

## Quellen

Alle Fundstellen beziehen sich auf den Repository-Stand 63d325b vom 14. Dezember 2026. Die Analyse stammt von Claude Code im Auftrag von Michael Z. (Zwilla). Mit **[unsicher]** markierte Rechtsaussagen sind nicht geprüft.

## Nachträge

- **14.12.2026:** W-1 ist durch [ADR-0025](../decisions/0025-voreinstellung-alles-zwei-von-drei.md) entschieden: Die Voreinstellung ist 2 von 3 für alles, Privatpersonen dürfen senken. Damit ist auch die Tabelle aus Entscheidung 3 für die Voreinstellung wieder zutreffend (§5, Punkt 1). Die Anpassung des Construction Kits steht aus.
- **15.12.2026:** L-2 ist durch [ADR-0026](../decisions/0026-wegwerfregel-registeraenderung-verbraucht-schluessel.md) entschieden. Für die ROOT-Ledger gilt Definition 1: Nur Änderungen am ROOT-Register verbrauchen einen Schlüssel, Dateioperationen nicht. Für das Backup-Schloss (RFC-0302) gilt Definition 2. Folgen: S8 gilt nur noch abgeschwächt, weil ROOT-Schlüssel bis zur nächsten Registeränderung offen liegen. W-5 ist nur teilweise gelöst. Offen bleibt, ob Dateioperationen an die untere Ebene delegiert werden; das klärt die RFC des ROOT-Registers.
- **16.12.2026:** W-3 ist durch [ADR-0027](../decisions/0027-identitaetsanker-geldquelle-backup-getrennt.md) entschieden. Identitätsanker, Geldquelle und letztes Backup sind getrennt. Der Anker ist ein gesalzenes eID-Commitment in der Genesis, keine Adresse. Die Geldquelle ist die Durchlaufadresse, das letzte Backup die Ledger-Seed-Adresse. Offen bleibt der Inhalt des Commitments (L-6). K3 im Construction Kit ist danach falsch formuliert und bleibt bis zur Freigabe unverändert.
