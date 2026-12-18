# Projektübergreifender Ideenkatalog – BCAFS / BCA / BSV – Teil 1

**Stand:** 3. Dezember 2026  
**Version:** 1.1 – zwei Teile  
**Status:** Arbeitsdokument – Architektur- und Forschungsgrundlage  
**Ausgangsprojekt:** [Zwilla/BCAFS](https://github.com/Zwilla/BCAFS)  
**Ziel:** Wiederverwendbare Mechanismen aus BCAFS identifizieren, unabhängig von ihrer ursprünglichen Anwendung dokumentieren und für zukünftige Projekte verfügbar halten.  
**Herkunft des Katalogs:** Gemeinsame Unterhaltung von Miguel (Zwilla) und ChatGPT im ChatGPT-Projekt **BSV Promotion (BSV)** am 3. Dezember 2026: Repository-Auswertung, Diskussion zur projektübergreifenden Nutzbarkeit und anschließende Redaktion des Ideenkatalogs durch ChatGPT. Die Erstfassung wurde in die Ideen-Werkstatt übernommen; diese Revision berücksichtigt die von Miguel mitgeteilte Weiterarbeit mit Claude am Repository.  
**Geprüfter Repository-Stand:** [`02461e3`](https://github.com/Zwilla/BCAFS/commit/02461e3aed4a643eaefb16d62dab1c28721c797c), abgerufen am 3. Dezember 2026. Die verlinkte Katalogfassung war byte-identisch mit der Erstfassung (Git-Blob `f5ff1734e3f14a6055b1c722abcf97c08cc9b041`).  
**Umfang:** Teil 1: Grundlagen, Gesamtübersicht, Identität, Historie und Discovery. [Teil 2: Objekte, Speicher, Autorisierung, Anwendungen und Roadmap](BCAFS-Ideenkatalog-Teil-2.md).

### Herkunft und Zuschreibung

- **Repo:** Mechanismus ist im BCAFS-Repository beschrieben; der jeweilige Quellenlink dokumentiert die Fundstelle, nicht zwangsläufig die erstmalige Erfindung.
- **Dialog:** Übertragung oder Synthese aus der gemeinsamen Unterhaltung im Projekt BSV Promotion, einschließlich früherer BCA-/Signer-Überlegungen von Miguel. Keine Behauptung exklusiver Urheberschaft.
- **Miguel:** Ausdrücklich im Repository als Idee von Miguel bezeichnet (Storage-Mempool, 2025/2026 laut Entwurf).
- **Externe Grundlage:** Ein übernommener Standard oder ein anderes Projekt wird, soweit aus der Quelle ersichtlich, zusätzlich benannt. Die Katalogredaktion und vorgeschlagenen Sicherheitsanforderungen stammen aus der gemeinsamen Auswertung; sie sind keine neuen offiziellen RFCs.
- Die Kennzeichnung ersetzt weder einen Prioritätsnachweis für Patente noch eine Lizenzprüfung. Claude wird als Mitwirkender der nachfolgenden Repository-Überarbeitung nach Angabe von Miguel berücksichtigt; einzelne Änderungen werden nicht ohne Beleg Claude zugeschrieben.

---

## 1. Grundgedanke

BCAFS (Blockchain Canonical Addressed File System) ist ein Protokoll für digitale Objekte, Historienführung, Besitznachweise, Discovery und autorisierten Zugriff. Zahlreiche seiner Mechanismen sind nicht auf ein Dateisystem beschränkt.

Die projektübergreifende Architektur sollte zwischen folgenden Fragen unterscheiden:

| Frage | Mechanismus |
|---|---|
| Wer handelt? | Identität und Schlüsselverwaltung |
| Wer darf handeln? | Delegation und Autorisierung |
| Was existiert? | History Book und Objektmodell |
| Was wird benötigt? | Interest Book und Discovery |
| Welche Version ist gemeint? | Content Addressing und Manifest |
| Wo liegen die Daten? | Austauschbare Speicher- und Transportdienste |
| Was wurde wann bestätigt? | Bitcoin-Transaktionen, Blockheader und Merkle-Nachweise |
| Was passiert bei Verlust oder Ausfall? | Recovery und Schlüsselrotation |
| Wurde eine Leistung bezahlt? | Optionale ökonomische Autorisierung |

**Leitprinzip:** Die Blockchain verankert überprüfbare Aussagen und Zustandsübergänge. Speicher halten die Daten. Protokollregeln bestimmen, welche Aussagen und Übergänge gültig sind. Eine Blockchain bestätigt nicht automatisch die Wahrheit einer externen Behauptung.

### Abgrenzung

- **BCA:** Bitcoin-Certified Addresses, insbesondere kryptografische Bindung von Netzwerkadressen und Schlüsseln.
- **BCAFS:** Blockchain Canonical Addressed File System, eine mögliche Anwendung einer weiter gefassten Infrastruktur.
- **SESAM / HUSKY:** Im BCAFS-Repository referenzierte Identitäts-, Schlüsselverwaltungs- und Offline-Signer-Konzepte. Ihre eigenständigen Repositories wurden für diese Fassung nicht geprüft.

Die folgenden IDs (`IDEA-001` usw.) sind neu für diesen Katalog vergeben und keine offiziellen RFC- oder BRC-Nummern.

## 2. Prioritäten und Übersicht

Prioritäten beziehen sich auf die vorgeschlagene projektübergreifende Verwendung, nicht auf den offiziellen Entwicklungsplan von BCAFS.

- **P0:** Grundlegender Baustein oder sicherheitskritische Voraussetzung.
- **P1:** Wertvolle Erweiterung, sobald die Basis definiert ist.
- **P2:** Anwendungsabhängig oder längerfristig.

| ID | Mechanismus | Priorität | Stand im Ausgangsprojekt |
|---|---|---|---|
| IDEA-001 | History Book / deterministischer Zustandsautomat | P0 | Draft, Script-Tests berichtet |
| IDEA-002 | Stabile Identität getrennt von Zustandsidentität | P0 | Draft / finale Content-Addressing-Spezifikation |
| IDEA-003 | Unabhängige UTXO-Ketten pro Entität | P0 | Draft |
| IDEA-004 | Interest Book / Soft-State-Discovery | P1 | Alpha |
| IDEA-005 | Freshness und Schutz vor veralteten Zuständen | P0 | Grundkonzept |
| IDEA-006 | Blockheader als Heartbeat | P0 | Konzept |
| IDEA-007 | Owner-, Device-, Session- und Visit-Keys | P0 | Teilweise BCAFS-Konzept, teilweise Synthese |
| IDEA-008 | Gehärtete, domänengetrennte Schlüsselableitung | P1 | Browser-Konzept |
| IDEA-009 | Offline-Signer und QR-Transporte | P1 | Browser-Konzept, HUSKY referenziert |
| IDEA-010 | Post-Quantum-Schlüsselregistrierung | P0 | Konzept, kein RFC |
| IDEA-011 | Schlüsselrotation und UTXO-basierter Widerruf | P0 | Konzept / Draft |
| IDEA-012 | Recovery und digitaler Totmannschalter | P0 | Draft, Script-Tests berichtet |
| IDEA-013 | Content Addressing | P0 | RFC-0102 FINAL laut Repository |
| IDEA-014 | Signierte kanonische Manifeste und Merkle-Nachweise | P0 | RFC-0100/0101 FINAL laut Repository |
| IDEA-015 | Verschlüsselte Objekte und Schlüssel-Wrapping | P1 | Chunk-Pipeline als Referenz, Freigabe-Draft |
| IDEA-016 | Speicherunabhängigkeit und UHRP-Locator | P1 | RFC-0105 Draft v0.1 |
| IDEA-017 | Zeitlich begrenzte Autorisierung / Lease | P1 | Draft, Script-Tests berichtet |
| IDEA-018 | Wiederherstellung von Zugriffsrechten / Redelivery | P1 | Draft |
| IDEA-019 | Optionale ökonomische Autorisierung | P2 | Alpha |
| IDEA-020 | Verifizierbare Softwareverteilung | P1 | Abgeleitete Anwendung |
| IDEA-021 | Browser als schlüsselarmer Client | P1 | Konzept, kein Browser-Code |
| IDEA-022 | Native Betriebssystemintegration | P2 | Kernel-Konzept |
| IDEA-023 | Datenschutz und Metadatenschutz | P0 | Bedrohungsmodell / Konzept |
| IDEA-024 | BCA-gebundene Netzwerkidentität | P2 | Optionales Zusatzmodul (Beschluss 5.12.2026); Nutzungsrechte offen, nicht blockierend |
| IDEA-025 | Komposition digitaler Objekte | P2 | Manifest-/Directory-Entwürfe |
| IDEA-026 | Selbstbeschreibende Protokolle und Testvektoren | P1 | Teilweise umgesetzt |
| IDEA-027 | Beweisarchiv und Wiederherstellbarkeit historischer Daten | P0 | RFC-0300 v0.4 §13a, Draft |
| IDEA-028 | Storage-Mempool / Markt für Aufbewahrungsverträge | P1 | Entwurf v0.1, RFC-Nummer offen |
| IDEA-029 | Speicherprüfung und leistungsabhängige Vergütung | P1 | Entwurf v0.1, kein produktiver Nachweis |
| IDEA-030 | Delegierte Gebührenfinanzierung | P2 | Entwurf v0.1, Netzwerkverhalten ungeprüft |
| IDEA-031 | Lokaler Speicher und Offline-Souveränität | P1 | Konzept, keine Spezifikation; lokale Ablage offen; dokumentiertes Format und unabhängiges Export-/Recovery-Werkzeug Pflicht |
| IDEA-032 | Ein Schlüssel, mehrere Geräte, gewählter Speicher | P2 | Externe Anregung (X, 29.11.2026), kein Entwurf |
| IDEA-033 | Software-Lieferkette über BCAFS | P1 | Beitrag Michael Z. (Zwilla), verfeinert IDEA-020; Konzept |
| IDEA-034 | Gerätesteuerung über das History Book | P2 | Beitrag Michael Z. (Zwilla); Wiederholschutz per Replay, Absicherung nach Auftragsklasse; Konzept |
| IDEA-035 | Köder-Schlüssel als Einbruchsmelder | P2 | Erste Gedanken, wird vertieft (Michael Z., 5.12.2026) |
| IDEA-036 | Abo und Strom-Bezahlung mit frei wählbarer Einheit | P2 | Beitrag Michael Z. (Zwilla); Zahlungskanal je Einheit (Block, Tick, Anfrage); Konzept |
| IDEA-037 | Die Schreibmaschine: Code als Kette inhaltsadressierter Blöcke | P2 | Beitrag Michael Z. (Zwilla); Skizze, Prototyp mit Gegenprobe (Token-Ebene) |

---

## 3. Identität, Schlüssel und Netzwerk

### IDEA-007 – Rollenbasierte Schlüsselhierarchie

**Herkunft:** Repo – Browser-Konzept/SESAM. Dialog – Owner-/Device-Key-Trennung aus früheren BCA-Überlegungen von Miguel.

**Kern:** Dauerhafte Identität und operativer Zugriff werden getrennt. Das BCAFS-Browser-Konzept unterscheidet SESAM-Master, Besitz-, Sitzungs-, Besuchs- und Einmalschlüssel. Für die gemeinsame BCA-Architektur wird zusätzlich der Device-Key ausdrücklich als eigene Rolle geführt.

| Rolle | Aufgabe |
|---|---|
| Master / Root | Vertrauenswurzel und Ableitung, möglichst offline |
| Owner-Key | Besitz, Delegation, Gerätefreigabe und Schlüsselrotation |
| Device-Key | Authentifizierung eines konkreten Geräts |
| Session-Key | Kurzlebige, zweckgebundene Rechte |
| Visit-Key | Zufällige, isolierte Identität für einen einzelnen Besuch |
| Ephemeral-Key | Einmaliger kryptografischer Austausch |
| Recovery-Key / Authority | Vorab definierte Notfallberechtigung |

**Nutzen:** Router, Browser, IoT-Geräte und KI-Agenten müssen keinen dauerhaften Besitzschlüssel halten.

**Offen:** Zertifikatsformat, Rechteumfang, Gültigkeit, Widerruf, Proof of Possession, Schlüsselkompromittierung und physische Gerätebindung. Rollen sind keine zwingende Ableitungskette.

**Quelle:** [Browser-Erweiterung, Teil 1](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme.md). Device-Key als eigenständige Rolle ist eine projektübergreifende Ergänzung aus dem bisherigen BCA-Konzept.

### IDEA-008 – Gehärtete, domänengetrennte Schlüsselableitung

**Herkunft:** Repo – Browser-Konzept §3; externe Grundlage: BIP32. Dialog – zusätzliche Recovery- und Domänentrennungskriterien.

**Kern:** Anwendungs- und Sitzungskeys werden über getrennte, gehärtete Ableitungspfade erzeugt. Der Browser-Entwurf schlägt eine feste BCAFS-Ableitungsstufe und mittels HMAC erzeugte Pfadkomponenten vor.

**Nutzen:** Trennung von Zahlungs-, Identitäts- und Anwendungskeys; deterministische Wiederauffindbarkeit unter kontrollierten Voraussetzungen.

**Offen:** Eindeutige Domain Separation, standardisierte Ableitungsstufe, Sitzungszähler, Multi-Device-Synchronisierung und Recovery. Eine Gap-Limit-Suche allein kann bei Lücken gültige Schlüssel übersehen. Biometrie ist kein stabiler kryptografischer Seed; gerätegebundene Freigabe und Wiederherstellung müssen separat definiert werden.

**Quelle:** [Browser-Erweiterung, Abschnitt 3](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme.md).

### IDEA-009 – Universeller Offline-Signer

**Herkunft:** Repo – Browser-Konzept/HUSKY. Dialog – Miguels früheres Everything-Signer-Konzept und dessen Erweiterung auf generische Signaturaufträge.

**Kern:** Ein nicht vertrauenswürdiger Online-Client erstellt einen Signaturauftrag. Ein separater Signer prüft ihn, zeigt Zweck und Inhalt an und liefert die signierte Antwort zurück. Die Übertragung kann per QR erfolgen; der Online-Client übernimmt den Broadcast.

**Nutzen:** Ein Signer für Wallets, Zertifikate, Gerätefreigaben, Identitätsregistrierungen und Verträge. Private Hauptschlüssel verbleiben im Signer beziehungsweise Hardware-Wallet.

**Offen:** Kanonisches Request-/Response-Format, Nonce, Chain-ID, Ablauf, Domain Separation, vertrauenswürdige Anzeige, Transaktionsprüfung, Replay-Schutz und mehrteilige QR-Übertragung. Ein QR-Kanal ist weder automatisch authentisiert noch vertraulich. Ledger-Unterstützung ist eine mögliche Erweiterung, nicht für alle Signaturtypen belegt.

**Quelle:** [Browser-Erweiterung, Teil 1](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme.md), [Teil 2](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme-Teil-2.md). Das universelle Signer-Modell ist eine Synthese mit den bisherigen HUSKY-/Everything-Signer-Überlegungen.

### IDEA-010 – Post-Quantum-Schlüsselregistrierung

**Herkunft:** Repo – PQ-Schlüssel-Registrierung; externe Grundlagen: NIST FIPS 203/204/205, BRC-48, BRC-169. Dialog – eigenständiges Migrationsprotokoll und Befund zum Widerrufspfad.

**Kern:** Eine bestehende klassische Identität benennt einen zusätzlichen PQ-Schlüssel in einem kanonischen Datensatz. Alter und neuer Schlüssel signieren den Datensatz; die Registrierung wird in einer Bitcoin-Transaktion verankert. Ein referenzierter früherer Block und der Aufnahmeblock begrenzen das mögliche Signaturzeitfenster unter den üblichen kryptografischen Annahmen.

**Vorgesehene Verfahren:** ML-DSA-65, optional ML-KEM-768 für Schlüsselkapselung; SLH-DSA als hashbasierte Signaturalternative oder zusätzlicher hybrider Schlüssel. Die Auswahl ist algorithmusagil zu gestalten.

**Nutzen:** Identitätskontinuität über Generationen kryptografischer Verfahren, Proof of Possession, überprüfbare Migration und Rotation.

**Kritischer Befund:** Der beschriebene Registrierungs-Output wird weiterhin durch einen klassischen secp256k1-Schlüssel kontrolliert. Ein zukünftiger Angreifer, der diesen Schlüssel brechen kann, könnte den UTXO ausgeben und dadurch den Widerrufsmechanismus missbrauchen. Die historische Verankerung allein schützt nicht den aktuellen Status. **Nachtrag (Commit `0e36bca`):** Neue Registrierungen tragen eine Widerrufssperre (`revoke_hash`, PQ-Skizze §8.2); ein Angreifer mit gebrochenem ECDSA-Schlüssel scheitert damit im Script. Offen bleiben Altregistrierungen ohne `revoke_hash` und der Wettlauf nach Offenlegung von `r` (DEC-004).

**Offen:** PQ-sicheres Zustands- und Widerrufsmodell, Migrationsregeln, Signaturpolitik, Bindung mehrerer Algorithmen, Beweisformate, Reorganisationen und zwei unabhängige Implementierungen. PQ-Schlüssel müssen lokal mit sicherem Zufall entstehen. Öffentliche Wetterdaten oder Blockhashes sind kein Ersatz für einen CSPRNG. Die Registrierung beweist nicht automatisch eine sichere Schlüsselerzeugung oder Nicht-Exportierbarkeit.

**Quelle:** [PQ-Schlüssel-Registrierung](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/identity/PQ-Schluessel-Registrierung.md).

### IDEA-011 – Rotation und Widerruf

**Herkunft:** Repo – PQ-Registrierung und RFC-0300; externe Grundlage: UTXO-Widerrufsmuster BRC-169. Dialog – allgemeine Schlüsselhistorie.

**Kern:** Eine Identität besitzt eine fortlaufende, authentisierte Schlüsselhistorie. Eine neue Registrierung verweist auf die vorige. Ausgeben eines Registrierungs-UTXO kann als Widerrufssignal dienen, sofern das Protokoll die Ausgabe entsprechend interpretiert.

**Nutzen:** Geräte entfernen, gestohlene Schlüssel ersetzen, Rechte entziehen und Algorithmen wechseln, ohne die stabile Identität zu verlieren.

**Offen:** SPV-Einschlussbeweis genügt nicht zum Nachweis eines aktuellen unverbrauchten Outputs. Benötigt werden eine explizite Freshness-/Statusstrategie, ein Umgang mit widersprüchlichen Dienstantworten, Reorganisationen und ein definierter Recovery-Pfad bei Verlust des alten Schlüssels. Die PQ-Schwachstelle aus IDEA-010 ist zwingend mitzubehandeln.

**Quellen:** [PQ-Schlüssel-Registrierung, Abschnitt 8](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/identity/PQ-Schluessel-Registrierung.md), [RFC-0300](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md).

### IDEA-024 – BCA-gebundene Netzwerkidentität

**Herkunft:** Dialog – frühere BCA-/IPv6-Überlegungen von Miguel und ChatGPT. Repo – BCA-Sitzungsadressen und Issue #5; BCA selbst ist keine Erfindung dieses Katalogs.

**Beschluss** Michael Z. (Zwilla), 5. Dezember 2026 ([ADR-0011](../docs/decisions/0011-bca-optional.md)): „BCA ist für BCAFS nicht tragend, sondern ein optionales Zusatzmodul. Integrität und Besitz beruhen allein auf Signatur, Hash und Replay.“ Priorität deshalb P2 statt P0. BCA bleibt nützlich für die Zurechenbarkeit eines Endpunkts (welcher Server oder Mirror geliefert hat) und für unverknüpfbare Sitzungs-IDs; nichts Wesentliches hängt an ihm. Gegen Angriffe wie die Netfilter-Lücke CVE-2026-139281 hilft BCA nicht, sondern nur die Signaturprüfung jeder Nachricht beim Empfänger.

**Kern:** Kryptografische Bindung einer IPv6- beziehungsweise Sitzungsadresse an einen öffentlichen Schlüssel und dessen nachweisbare Registrierung. Eine zusätzliche Owner-Device-Delegation kann Geräte einer dauerhaften Identität zuordnen.

**Nutzen:** Peer-Authentifizierung, Geräteverwaltung, Publisher-Identität, maschinelle Dienstkommunikation und kontrollierte Schlüsselrotation.

**Offen:** Exaktes BCA-Verifikationsverfahren, Routing-/Prefix-Kompatibilität, Adresswechsel, Mobility, NAT-/Netzwerkgrenzen, Zertifikatsprüfung, gegenseitige Authentisierung, Replay-Schutz und vertraulicher Transport. Eine kryptografische Adressbindung ersetzt weder TLS-artige Kanalsicherheit noch den Nachweis rechtlicher Identität. Nutzungs- und Patentrechte vor Implementierung des optionalen Moduls klären.

**Quellen:** [Browser-Erweiterung](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme.md), [Issue #5 – BCA-Nutzungsrechte](https://github.com/Zwilla/BCAFS/issues/5).

### IDEA-035 – Köder-Schlüssel als Einbruchsmelder

**Herkunft:** Hinweis von Michael Z. (Zwilla), 5. Dezember 2026, auf die bekannte Praxis eines Köder-Admin-Kontos („Honey Account“, Honeytoken): Jeder Anmeldeversuch löst einen Alarm aus. Übertragung auf BSV-Schlüssel als Vorschlag von Claude, von Michael Z. aufgenommen mit dem Ziel: „Wir müssen ja auch irgendwie mitbekommen, ob sich jemand an unserem System versucht.“ **Erste Gedanken, wird vertieft.**

**Kern:** Ein Schlüssel, den kein legitimer Ablauf je benutzt, mit einem kleinen Betrag, liegt sichtbar dort, wo ein Angreifer sucht (Wallet-Datei, Backup, Speicherort eines Hosts, Konfiguration). Wird sein Output ausgegeben, ist dieser Ort sicher kompromittiert. Den Alarm liefert die Blockchain selbst: Ein Angreifer kann ihn nicht abschalten, und jeder kann ihn prüfen. Übertragbar auf IDEA-034: eine Köder-Auftragsklasse, deren Auftrag nie legitim ist und das Gerät sperrt.

**Regeln aus der Honeytoken-Praxis:** (1) Der Köder öffnet nichts: keine Rechte, kein Zugriff auf echte Schlüssel oder Daten. (2) Am stärksten innen, wo sonst niemand anklopft; ein offener Dienst mit `admin/admin` alarmiert ständig durch Bots. (3) Die Auswertung läuft außerhalb des überwachten Systems.

**Offen:** Je Speicherort ein eigener Köder, damit der Alarm den Ort verrät; Überwachung des Outputs (eigener Knoten, Header und Merkle-Beweis, Overlay); Höhe des Betrags (lohnend für Angreifer, verkraftbar beim Verlust); Ableitung, damit der Köder nicht als Köder erkennbar ist; Reaktion nach dem Alarm (Schlüsselwechsel, Widerruf IDEA-011, Sperre); Abgrenzung zu Einbruchserkennung im Netz.

**Quellen:** Michael Z. (Zwilla) im Projekt, 5. Dezember 2026; IDEA-011, IDEA-034.

---

## 4. Historie, Konsens und Recovery

### IDEA-001 – History Book als generischer Zustandsautomat

**Herkunft:** Repo – RFC-0300; externe Grundlage: cardtable (Zustandsautomat). Dialog – Abstraktion auf andere Entitäten.

**Kern:** Ein Zustand ist das deterministische Ergebnis der gültigen bestätigten Ereignisse. Eine reine Replay-Funktion berechnet den Zustand ohne lokale Uhr, versteckte Datenbankzustände oder externe Seiteneffekte.

Beispiele für BCAFS-Ereignisse: `CREATE_OBJECT`, `UPDATE_OBJECT`, `TRANSFER_OBJECT`, `GRANT_ACCESS`, `REVOKE_ACCESS`, `DELETE_OBJECT`, `RECOVERY`.

**Übertragbarkeit:** Geräte, KI-Agenten, Softwarepakete, Verträge, Identitäten, Unternehmensfreigaben, Eigentumsregister.

**Offen:** Formale Zustandsübergänge, kanonische Serialisierung, Vollständigkeit der Historie, Reorg-Rollback, Checkpoints, Bootstrap, Archivverfügbarkeit und Regeln für unbestätigte Ereignisse. Bitcoin-Konsens allein erzwingt nicht jede anwendungsspezifische Regel; Client-Replay und Script-Garantien sind getrennt zu spezifizieren.

**Quelle:** [RFC-0300](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md), Draft v0.4; Stand des Repository-Snapshots vom 3. Dezember 2026.

### IDEA-002 – Stabile Entität versus unveränderliche Version

**Herkunft:** Repo – RFC-0300 und RFC-0102. Dialog – Übertragung auf Geräte und Softwareprojekte.

**Kern:** `chain_id` identifiziert die Entität über ihre gesamte Lebensdauer. Die `object_id` identifiziert eine konkrete Inhaltsversion. Eine Version wird nicht durch Änderung derselben Adresse überschrieben.

**Nutzen:** Ein Gerät bleibt dasselbe Gerät, obwohl Schlüssel und Netzwerkadresse wechseln. Ein Softwareprojekt behält seine Identität, obwohl neue Releases entstehen.

**Offen:** Eindeutige Genesis-Regeln, Bindung von Entität und Version, Berechtigungsprüfung, Algorithmuswechsel und Schutz gegen mehrdeutige Namensauflösung.

**Quellen:** [RFC-0300, Abschnitt 5](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md), [RFC-0102](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0102.md).

### IDEA-003 – Eine UTXO-Zustandskette pro Entität

**Herkunft:** Repo – RFC-0300 §5. Dialog – generische Entitätsketten.

**Kern:** Jede Entität hat eine eigene Folge von Zustands-Outputs. Die Buch-Genesis ist ein Vertrauensanker, kein bei jeder Objektänderung auszugebender UTXO. Verschiedene Entitäten können parallel aktualisiert werden; konkurrierende Übergänge desselben Outputs werden durch die Ausgaberegeln serialisiert.

```text
Buch-Genesis / Autorisierungsanker
  ├─ Entität A: CREATE_OBJECT → UPDATE_OBJECT → UPDATE_OBJECT
  ├─ Entität B: CREATE_OBJECT → TRANSFER_OBJECT → UPDATE_OBJECT
  └─ Entität C: CREATE_OBJECT → DELETE_OBJECT
```

**Nutzen:** Kein globaler Schreibengpass pro Buch. Natürliche Partitionierung nach Entität.

**Offen:** Overlay-Indexierung, vollständige Discovery, atomare Übergänge über mehrere Entitäten, Gebührenfinanzierung und Prüfung der zum jeweiligen Zeitpunkt gültigen Genesis-Autorisierung. Ein UTXO garantiert allein nicht, dass die Folgetransaktion einen gültigen neuen Anwendungszustand erzeugt.

**Quelle:** [RFC-0300, Abschnitt 5](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md).

### IDEA-005 – Freshness als eigenes Sicherheitsproblem

**Herkunft:** Repo – Freshness-Konzept. Dialog – eigenständige Status- und Aktualitätspolitik.

**Kern:** Ein gültiger historischer Nachweis ist nicht zwangsläufig aktuell. BCAFS unterscheidet konzeptionell frische, alte, wartende und abgelaufene Informationen.

**Vorschlag:** Für jede relevante Aussage getrennt erfassen: bestätigter Zustand, Referenzblock, Bestätigungstiefe, zuletzt geprüfter Status, maximal toleriertes Alter und gegebenenfalls Ablauf.

**Nutzen:** Schutz vor Rollback auf alte Gerätezertifikate, Softwareversionen oder widerrufene Freigaben.

**Offen:** Freshness-Policy nach Risikoklasse, Offline-Verhalten (fail-open/fail-closed), UTXO-Statusquellen, Quellenausfälle, Eclipse-Angriffe und Reorganisationen. Historischer Beweis, aktueller Status und Datenvollständigkeit sind unterschiedliche Eigenschaften.

**Quellen:** [BCAFS in leichter Sprache, Teil 2](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/BCAFS-in-Leichter-Sprache-Teil-2.md), [RFC-0300](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md).

### IDEA-006 – Blockheader als kryptografischer Heartbeat

**Herkunft:** Repo – Projektstatus und PQ-Registrierung. Dialog – gemeinsame Fortschrittsreferenz für BCA.

**Kern:** Eine validierte Header-Kette liefert eine gemeinsame Fortschrittsreferenz. Ein vorheriger Blockhash in einem signierten Datensatz und dessen späterer Einschluss können eine überprüfbare zeitliche Einordnung liefern.

**Nutzen:** Protokollepochen, Recovery-Fristen, Session-Gültigkeit, Schlüsselregistrierung und zeitliche Einordnung von Zustandsübergängen.

**Offen:** Header-Synchronisierung, Kettenauswahl, Checkpoints, Reorg-Handling und Trennung zwischen Blockhöhe und ziviler Uhrzeit. Blockintervalle sind variabel; Blockheader sind keine präzise Echtzeituhr. Kurzlebige Sitzungen benötigen gegebenenfalls zusätzliche lokale monotone Zeit und Nonces.

**Quellen:** [Projektstatus 03.12.2026](https://github.com/Zwilla/BCAFS/blob/4d4001d8297fd85fd05130a2adfea4790c637a67/Entwicklungsstand/Projektstatus/Projektstatus_03-12-2026_003.md) (aktueller Stand); Fundstelle der Heartbeat-Aussage: [Projektstatus 01.12.2026, Abschnitt 3](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md), [PQ-Schlüssel-Registrierung](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/identity/PQ-Schluessel-Registrierung.md).

### IDEA-012 – Recovery und digitaler Totmannschalter

**Herkunft:** Repo – RFC-0300; externe Grundlage: cardtable. Dialog – digitaler Nachlass, Geräte-Recovery und Notfallarchitektur.

**Kern:** Eine vorab benannte Recovery-Instanz darf nach einer definierten absoluten Blockhöhe handeln. Neue gültige Zustandsseiten können eine spätere Frist setzen. Der Entwurf trennt Recovery von zeitlich begrenzten Lease-Outputs.

**Nutzen:** Verlorene Schlüssel, digitale Nachlassverwaltung, Unternehmensnotfallpläne, Geräteübernahme und autonome Systeme.

**Offen:** Unabhängige Recovery-Keys, Multisig/Threshold-Verfahren, sichere Fristverlängerung, Schutz vor vorzeitigem Recovery und Denial of Service, Gebühren, Benachrichtigung, Konflikte und Rechtmäßigkeit einer Übernahme. Der aktuelle Entwurf weist ausdrücklich darauf hin, dass der kooperative Script-Zweig eine spätere Recovery-Frist in der Folgeseite nicht erzwingt. Die gemeldeten Interpreter-Tests sind kein Mainnet-Sicherheitsnachweis. Wiedererlangte Kontrolle entschlüsselt alte Daten nicht automatisch.

**Präzisierung v0.4:** M-01 (Grok laut RFC) begrenzt den Recovery-Zweig auf einen Eingang, um das beschriebene Pinning mit zusätzlichen Eingängen abzuwehren. Der kooperative Zweig darf im Normalfall weitere Eingänge zur Gebührenreserve verwenden. Im Pin-Fall benötigt der Owner eine ausreichende Reserve und die passende finale Ersatztransaktion. M-02 (absinkende Recovery-Frist) bleibt als Script-Grenze offen; der Replay warnt. Das reale Ersetzungs- und Gebührenverhalten ist noch zu testen.

**Quelle:** [RFC-0300, Abschnitt 12 (Recovery); Script-Zweig in Abschnitt 8](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md).

---

## 5. Kommunikation und Discovery

### IDEA-004 – Interest Book und Soft-State-Discovery

**Herkunft:** Repo – RFC-0403. Dialog – Discovery für Maschinen, Dienste und KI-Agenten.

**Kern:** Flüchtige Interessen werden angekündigt, aggregiert und bei Bedarf erneuert. Ohne Erneuerung verfallen sie. Historie ist dauerhaft **verankert**, Interesse nicht. Dauerhaft **abrufbar** ist Historie nur, wenn jemand sie aufbewahrt (IDEA-027, RFC-0300 §13a).

| Nachricht | Aufgabe |
|---|---|
| `ANNOUNCE` | Interesse anmelden |
| `DIGEST` | Zustände zusammenfassen und abgleichen |
| `ACK` | Empfang bestätigen |
| `RESYNC` | Zustandsabgleich anfordern |

**Nutzen:** Discovery für Dateien, Dienste, IoT-Geräte, Rechenleistung, Agenten und Informationen. Anfragen müssen nicht einzeln auf der Blockchain verankert werden.

**Offen:** Authentisierung, Nachrichtenformat, Topic-Namespace, Nonces, TTL, Rate Limits, Relay-Aggregation, Schleifenvermeidung, Missbrauchs- und Sybil-Schutz, Datenschutz und Netzwerkausfälle. Der RFC-Entwurf garantiert keine Identität, Zahlung oder Autorisierung; seine Skalierbarkeit und Selbstheilung sind Ziele, keine hier nachgewiesenen Eigenschaften.

**Quelle:** [RFC-0403](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0403.md), Alpha 0.1.

---

**Fortsetzung:** [Teil 2 – Objekte, Speicher, Autorisierung, Anwendungen und Roadmap](BCAFS-Ideenkatalog-Teil-2.md).
