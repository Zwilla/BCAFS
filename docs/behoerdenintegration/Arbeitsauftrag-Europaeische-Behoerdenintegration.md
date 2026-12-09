# Arbeitsauftrag – BCAFS: Europäische Behördenintegration

| Dokumentinformation | Wert |
|---|---|
| Stand | 9. Dezember 2026 |
| Status | **Arbeitsauftrag des Projektinhabers, NICHT NORMATIV.** Keine RFC, kein Beschluss über Architektur |
| Herkunft | Wortlaut von Michael Z. (Zwilla), in dieser Sitzung übergeben. Eingepflegt von Claude Code ohne inhaltliche Änderung; Ausnahme siehe „Hinweise zur Einpflegung“ |
| Bearbeitungsstand | Nur eingepflegt. Keine Behörde kontaktiert, keine E-Mail versandt, keine Recherche begonnen |

---

## 1. Zielsetzung

Ermittlung der technischen, organisatorischen und rechtlichen Voraussetzungen, damit BCAFS europaweit mit staatlichen Behörden digital kommunizieren und rechtswirksam Daten austauschen kann.

Ziel ist es, möglichst übergeordnete Zulassungs-, Registrierungs- und Zertifizierungsverfahren zu nutzen, anstatt mit jeder einzelnen Behörde individuelle Vereinbarungen treffen zu müssen.

## 2. Europäische Ebene – höchste Priorität

Kontaktiere folgende Einrichtungen der Europäischen Kommission:

- DG DIGIT
- Interoperability Test Bed (ITB)
- Interoperability Regulatory Sandbox
- Interoperable Europe Support Centre
- eDelivery

Ermittle:

- Welche offiziellen Testumgebungen existieren?
- Wie kann BCAFS dort registriert und getestet werden?
- Welche technischen Standards müssen eingehalten werden?
- Welche Zertifizierungen und Zulassungen existieren?
- Welche Mitgliedstaaten erkennen diese an?
- Kann BCAFS in den europäischen Softwarelösungskatalog aufgenommen werden?
- Unter welchen Voraussetzungen kann BCAFS das Label „Interoperable Europe Solution“ erhalten?
- Gibt es Möglichkeiten der technischen Zusammenarbeit mit der Europäischen Kommission?
- Existieren bereits vergleichbare Projekte oder Softwarelösungen?

**Warum?** Eine zentrale europäische Anerkennung könnte den Integrationsaufwand auf nationaler, regionaler und kommunaler Ebene erheblich reduzieren.

## 3. Sämtliche europäischen Staaten

Untersuche parallel sämtliche europäischen Staaten, einschließlich der Nicht-EU-Mitgliedstaaten.

Ermittle für jedes Land:

- Staatliche Verwaltungshierarchie
- Übergeordnete und nachgeordnete Verwaltungsorgane
- Zuständige Digitalisierungsbehörden
- Digitale Identitäts- und Authentifizierungssysteme
- Elektronische Behördenpostfächer
- Schnittstellen und Kommunikationsprotokolle
- Registrierungs- und Zulassungsverfahren
- Technische und rechtliche Anforderungen
- Offizielle Ansprechpartner und Kontaktmöglichkeiten
- Verfügbare Test- und Entwicklungsumgebungen

**Warum?** BCAFS soll nicht für jedes Land neu entwickelt werden müssen. Nationale Besonderheiten sollen durch standardisierte Authority Profiles abgebildet werden.

## 4. Hessen als erste praktische Implementierung

Deutschland und insbesondere Hessen dienen als erste praktische Pilotregion.

Ermittle, welche übergeordneten Verwaltungsorgane für Hessen zuständig sind und inwieweit eine Registrierung oder Zulassung bei diesen Organen auch für nachgeordnete Behörden gilt.

**Warum?** Wir benötigen zunächst eine vollständig funktionierende Referenzimplementierung, deren Architektur anschließend auf weitere Regionen und Länder übertragen werden kann.

## 5. Eigenständige Kommunikation durch KI-Agenten

Die Recherche und Korrespondenz sollen weitgehend automatisiert durch KI-Agenten erfolgen.

Die Agenten sollen:

- Offizielle Ansprechpartner ermitteln.
- Individuelle Anfragen formulieren.
- Nach Versandfreigabe E-Mails versenden.
- Eingehende Antworten auswerten.
- Selbstständig notwendige Rückfragen vorbereiten.
- Unbeantwortete Anfragen nachverfolgen.
- Widersprüchliche Aussagen identifizieren.
- Ergebnisse strukturiert dokumentieren.
- Mehrfachanfragen vermeiden.

Rechtsverbindliche Erklärungen und Verpflichtungen bedürfen der persönlichen Freigabe des Projektinhabers.

## 6. Kommunikationsrichtlinien

Die Kommunikation erfolgt grundsätzlich in der jeweiligen Landessprache.

In Deutschland und sämtlichen deutschsprachigen Regionen ist zusätzlich die persönliche Telefonnummer des Projektinhabers anzugeben, verbunden mit der freundlichen Bitte um einen Rückruf.

Standardformulierung:

> „Für einen persönlichen Austausch stehe ich Ihnen gerne zur Verfügung. Über einen Rückruf würde ich mich sehr freuen.“
>
> Miguel P. *(vollständiger Name gemäß zentraler Agentenkonfiguration)*
> Telefon: gemäß zentraler Agentenkonfiguration

## 7. Dokumentation

Sämtliche Erkenntnisse müssen maschinenlesbar und nachvollziehbar gespeichert werden:

- Länderprofile
- Authority Profiles
- Verwaltungshierarchien
- Ansprechpartner
- Technische Spezifikationen
- Gesetzliche Grundlagen
- Registrierungsanforderungen
- Testverfahren
- Korrespondenz
- Bestätigungen
- Offene Fragen
- Bearbeitungsstatus
- Quellen und Zeitstempel

Unterscheide ausdrücklich zwischen recherchierten, vermuteten und offiziell bestätigten Informationen.

Die Ergebnisse sollen später unmittelbar in das BCAFS Authority Construction Kit und das BCAFS History Book integriert werden können.

## 8. Erwartetes Endergebnis

Eine vollständige, fortlaufend aktualisierbare Wissensbasis über die digitale Behördeninfrastruktur Europas.

Der Projektinhaber soll jederzeit feststellen können:

- Mit welcher Behörde BCAFS kommunizieren kann.
- Welche Voraussetzungen dafür erfüllt werden müssen.
- Welche Zulassungen bereits vorliegen.
- Welche übergeordneten Anerkennungen genutzt werden können.
- Welche technischen oder rechtlichen Hindernisse noch bestehen.

Die technische Entwicklung von BCAFS erfolgt unabhängig von diesem Rechercheauftrag.

**Grundprinzip:** Einmal entwickeln, europaweit integrieren.

---

## Hinweise zur Einpflegung (Claude Code, 9. Dezember 2026)

Diese Hinweise ändern den Auftrag nicht. Sie halten fest, was beim Einpflegen aufgefallen ist.

1. **Name:** Im übergebenen Text steht der volle Nachname. Im öffentlichen Repository heißt der Projektinhaber bisher nur „Michael Z.“ bzw. „Miguel (Zwilla)“. Der Nachname ist deshalb hier auf „P.“ gekürzt. Ein Nachname lässt sich aus der Git-Historie nicht mehr entfernen. Der volle Name kann jederzeit ergänzt werden, wenn der Projektinhaber das ausdrücklich möchte.
2. **Telefonnummer:** Es steht keine Nummer im Repository. Sie gehört nur in die zentrale Agentenkonfiguration außerhalb des Repositorys. [ADR-0010](../decisions/0010-keine-telefonnummern.md) betrifft Nummern Dritter. Der Wortlaut dort („… nicht, dass irgendwo eine abgedruckt wird“) ist aber allgemein. Ob die eigene Nummer in E-Mails an Behörden davon ausgenommen ist, entscheidet der Projektinhaber.
3. **Versand:** Laut §5 versenden Agenten E-Mails erst nach Freigabe. Das deckt sich mit der stehenden Regel: Nach außen geht nichts ohne das ausdrückliche Wort des Projektinhabers. „Kontaktiere“ in §2 heißt deshalb: Anfrage vorbereiten, Versand nach Freigabe.
4. **Noch nicht vorhanden:** „Authority Construction Kit“ und „Authority Profiles“ gibt es im Repository noch nicht. Sie sind neue Begriffe dieses Auftrags.
5. **Bezug:**
   - [BCAFS-Lawful-Access-Policy.md](../architecture/BCAFS-Lawful-Access-Policy.md) mit dem „Government Authority Trust Register“, ebenfalls nicht normativ;
   - [ADR-0014](../decisions/0014-personalausweis-besiegelt-identitaet.md) und [ADR-0017](../decisions/0017-eid-nicht-in-v1.md) zur eID;
   - RFC-0300 (History Book).
