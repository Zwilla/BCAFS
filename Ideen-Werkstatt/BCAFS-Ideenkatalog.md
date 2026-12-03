# Projektübergreifender Ideenkatalog – BCAFS / BCA / BSV

**Stand:** 3. Dezember 2026  
**Version:** 1.0  
**Status:** Arbeitsdokument – Architektur- und Forschungsgrundlage  
**Ausgangsprojekt:** [Zwilla/BCAFS](https://github.com/Zwilla/BCAFS)  
**Ziel:** Wiederverwendbare Mechanismen aus BCAFS identifizieren, unabhängig von ihrer ursprünglichen Anwendung dokumentieren und für zukünftige Projekte verfügbar halten.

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
| IDEA-016 | Speicherunabhängigkeit und UHRP-Locator | P1 | Locator-Konzept, RFC-0105 geplant |
| IDEA-017 | Zeitlich begrenzte Autorisierung / Lease | P1 | Draft, Script-Tests berichtet |
| IDEA-018 | Wiederherstellung von Zugriffsrechten / Redelivery | P1 | Draft |
| IDEA-019 | Optionale ökonomische Autorisierung | P2 | Alpha |
| IDEA-020 | Verifizierbare Softwareverteilung | P1 | Abgeleitete Anwendung |
| IDEA-021 | Browser als schlüsselarmer Client | P1 | Konzept, kein Browser-Code |
| IDEA-022 | Native Betriebssystemintegration | P2 | Kernel-Konzept |
| IDEA-023 | Datenschutz und Metadatenschutz | P0 | Bedrohungsmodell / Konzept |
| IDEA-024 | BCA-gebundene Netzwerkidentität | P0 | Konzept, Nutzungsrechte offen |
| IDEA-025 | Komposition digitaler Objekte | P2 | Manifest-/Directory-Entwürfe |
| IDEA-026 | Selbstbeschreibende Protokolle und Testvektoren | P1 | Teilweise umgesetzt |

---

## 3. Identität, Schlüssel und Netzwerk

### IDEA-007 – Rollenbasierte Schlüsselhierarchie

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

**Quelle:** [Browser-Erweiterung, Teil 1](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme.md). Device-Key als eigenständige Rolle ist eine projektübergreifende Ergänzung aus dem bisherigen BCA-Konzept.

### IDEA-008 – Gehärtete, domänengetrennte Schlüsselableitung

**Kern:** Anwendungs- und Sitzungskeys werden über getrennte, gehärtete Ableitungspfade erzeugt. Der Browser-Entwurf schlägt eine feste BCAFS-Ableitungsstufe und mittels HMAC erzeugte Pfadkomponenten vor.

**Nutzen:** Trennung von Zahlungs-, Identitäts- und Anwendungskeys; deterministische Wiederauffindbarkeit unter kontrollierten Voraussetzungen.

**Offen:** Eindeutige Domain Separation, standardisierte Ableitungsstufe, Sitzungszähler, Multi-Device-Synchronisierung und Recovery. Eine Gap-Limit-Suche allein kann bei Lücken gültige Schlüssel übersehen. Biometrie ist kein stabiler kryptografischer Seed; gerätegebundene Freigabe und Wiederherstellung müssen separat definiert werden.

**Quelle:** [Browser-Erweiterung, Abschnitt 3](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme.md).

### IDEA-009 – Universeller Offline-Signer

**Kern:** Ein nicht vertrauenswürdiger Online-Client erstellt einen Signaturauftrag. Ein separater Signer prüft ihn, zeigt Zweck und Inhalt an und liefert die signierte Antwort zurück. Die Übertragung kann per QR erfolgen; der Online-Client übernimmt den Broadcast.

**Nutzen:** Ein Signer für Wallets, Zertifikate, Gerätefreigaben, Identitätsregistrierungen und Verträge. Private Hauptschlüssel verbleiben im Signer beziehungsweise Hardware-Wallet.

**Offen:** Kanonisches Request-/Response-Format, Nonce, Chain-ID, Ablauf, Domain Separation, vertrauenswürdige Anzeige, Transaktionsprüfung, Replay-Schutz und mehrteilige QR-Übertragung. Ein QR-Kanal ist weder automatisch authentisiert noch vertraulich. Ledger-Unterstützung ist eine mögliche Erweiterung, nicht für alle Signaturtypen belegt.

**Quelle:** [Browser-Erweiterung, Teil 1](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme.md), [Teil 2](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme-Teil-2.md). Das universelle Signer-Modell ist eine Synthese mit den bisherigen HUSKY-/Everything-Signer-Überlegungen.

### IDEA-010 – Post-Quantum-Schlüsselregistrierung

**Kern:** Eine bestehende klassische Identität benennt einen zusätzlichen PQ-Schlüssel in einem kanonischen Datensatz. Alter und neuer Schlüssel signieren den Datensatz; die Registrierung wird in einer Bitcoin-Transaktion verankert. Ein referenzierter früherer Block und der Aufnahmeblock begrenzen das mögliche Signaturzeitfenster unter den üblichen kryptografischen Annahmen.

**Vorgesehene Verfahren:** ML-DSA-65, optional ML-KEM-768 für Schlüsselkapselung; SLH-DSA als hashbasierte Signaturalternative oder zusätzlicher hybrider Schlüssel. Die Auswahl ist algorithmusagil zu gestalten.

**Nutzen:** Identitätskontinuität über Generationen kryptografischer Verfahren, Proof of Possession, überprüfbare Migration und Rotation.

**Kritischer Befund:** Der beschriebene Registrierungs-Output wird weiterhin durch einen klassischen secp256k1-Schlüssel kontrolliert. Ein zukünftiger Angreifer, der diesen Schlüssel brechen kann, könnte den UTXO ausgeben und dadurch den Widerrufsmechanismus missbrauchen. Die historische Verankerung allein schützt nicht den aktuellen Status.

**Offen:** PQ-sicheres Zustands- und Widerrufsmodell, Migrationsregeln, Signaturpolitik, Bindung mehrerer Algorithmen, Beweisformate, Reorganisationen und zwei unabhängige Implementierungen. PQ-Schlüssel müssen lokal mit sicherem Zufall entstehen. Öffentliche Wetterdaten oder Blockhashes sind kein Ersatz für einen CSPRNG. Die Registrierung beweist nicht automatisch eine sichere Schlüsselerzeugung oder Nicht-Exportierbarkeit.

**Quelle:** [PQ-Schlüssel-Registrierung](https://github.com/Zwilla/BCAFS/blob/main/docs/identity/PQ-Schluessel-Registrierung.md).

### IDEA-011 – Rotation und Widerruf

**Kern:** Eine Identität besitzt eine fortlaufende, authentisierte Schlüsselhistorie. Eine neue Registrierung verweist auf die vorige. Ausgeben eines Registrierungs-UTXO kann als Widerrufssignal dienen, sofern das Protokoll die Ausgabe entsprechend interpretiert.

**Nutzen:** Geräte entfernen, gestohlene Schlüssel ersetzen, Rechte entziehen und Algorithmen wechseln, ohne die stabile Identität zu verlieren.

**Offen:** SPV-Einschlussbeweis genügt nicht zum Nachweis eines aktuellen unverbrauchten Outputs. Benötigt werden eine explizite Freshness-/Statusstrategie, ein Umgang mit widersprüchlichen Dienstantworten, Reorganisationen und ein definierter Recovery-Pfad bei Verlust des alten Schlüssels. Die PQ-Schwachstelle aus IDEA-010 ist zwingend mitzubehandeln.

**Quellen:** [PQ-Schlüssel-Registrierung, Abschnitt 8](https://github.com/Zwilla/BCAFS/blob/main/docs/identity/PQ-Schluessel-Registrierung.md), [RFC-0300](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md).

### IDEA-024 – BCA-gebundene Netzwerkidentität

**Kern:** Kryptografische Bindung einer IPv6- beziehungsweise Sitzungsadresse an einen öffentlichen Schlüssel und dessen nachweisbare Registrierung. Eine zusätzliche Owner-Device-Delegation kann Geräte einer dauerhaften Identität zuordnen.

**Nutzen:** Peer-Authentifizierung, Geräteverwaltung, Publisher-Identität, maschinelle Dienstkommunikation und kontrollierte Schlüsselrotation.

**Offen:** Exaktes BCA-Verifikationsverfahren, Routing-/Prefix-Kompatibilität, Adresswechsel, Mobility, NAT-/Netzwerkgrenzen, Zertifikatsprüfung, gegenseitige Authentisierung, Replay-Schutz und vertraulicher Transport. Eine kryptografische Adressbindung ersetzt weder TLS-artige Kanalsicherheit noch den Nachweis rechtlicher Identität. Nutzungs- und Patentrechte vor Implementierung klären.

**Quellen:** [Browser-Erweiterung](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme.md), [Issue #5 – BCA-Nutzungsrechte](https://github.com/Zwilla/BCAFS/issues/5).

---

## 4. Historie, Konsens und Recovery

### IDEA-001 – History Book als generischer Zustandsautomat

**Kern:** Ein Zustand ist das deterministische Ergebnis der gültigen bestätigten Ereignisse. Eine reine Replay-Funktion berechnet den Zustand ohne lokale Uhr, versteckte Datenbankzustände oder externe Seiteneffekte.

Beispiele für BCAFS-Ereignisse: `CREATE_OBJECT`, `UPDATE_OBJECT`, `TRANSFER_OBJECT`, `GRANT_ACCESS`, `REVOKE_ACCESS`, `DELETE_OBJECT`, `RECOVERY`.

**Übertragbarkeit:** Geräte, KI-Agenten, Softwarepakete, Verträge, Identitäten, Unternehmensfreigaben, Eigentumsregister.

**Offen:** Formale Zustandsübergänge, kanonische Serialisierung, Vollständigkeit der Historie, Reorg-Rollback, Checkpoints, Bootstrap, Archivverfügbarkeit und Regeln für unbestätigte Ereignisse. Bitcoin-Konsens allein erzwingt nicht jede anwendungsspezifische Regel; Client-Replay und Script-Garantien sind getrennt zu spezifizieren.

**Quelle:** [RFC-0300](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md), Draft v0.3 vom 2. Dezember 2026.

### IDEA-002 – Stabile Entität versus unveränderliche Version

**Kern:** `chain_id` identifiziert die Entität über ihre gesamte Lebensdauer. Die `object_id` identifiziert eine konkrete Inhaltsversion. Eine Version wird nicht durch Änderung derselben Adresse überschrieben.

**Nutzen:** Ein Gerät bleibt dasselbe Gerät, obwohl Schlüssel und Netzwerkadresse wechseln. Ein Softwareprojekt behält seine Identität, obwohl neue Releases entstehen.

**Offen:** Eindeutige Genesis-Regeln, Bindung von Entität und Version, Berechtigungsprüfung, Algorithmuswechsel und Schutz gegen mehrdeutige Namensauflösung.

**Quellen:** [RFC-0300, Abschnitt 5](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md), [RFC-0102](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0102.md).

### IDEA-003 – Eine UTXO-Zustandskette pro Entität

**Kern:** Jede Entität hat eine eigene Folge von Zustands-Outputs. Die Buch-Genesis ist ein Vertrauensanker, kein bei jeder Objektänderung auszugebender UTXO. Verschiedene Entitäten können parallel aktualisiert werden; konkurrierende Übergänge desselben Outputs werden durch die Ausgaberegeln serialisiert.

```text
Buch-Genesis / Autorisierungsanker
  ├─ Entität A: CREATE → UPDATE → UPDATE
  ├─ Entität B: CREATE → TRANSFER → UPDATE
  └─ Entität C: CREATE → REVOKE
```

**Nutzen:** Kein globaler Schreibengpass pro Buch. Natürliche Partitionierung nach Entität.

**Offen:** Overlay-Indexierung, vollständige Discovery, atomare Übergänge über mehrere Entitäten, Gebührenfinanzierung und Prüfung der zum jeweiligen Zeitpunkt gültigen Genesis-Autorisierung. Ein UTXO garantiert allein nicht, dass die Folgetransaktion einen gültigen neuen Anwendungszustand erzeugt.

**Quelle:** [RFC-0300, Abschnitt 5](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md).

### IDEA-005 – Freshness als eigenes Sicherheitsproblem

**Kern:** Ein gültiger historischer Nachweis ist nicht zwangsläufig aktuell. BCAFS unterscheidet konzeptionell frische, alte, wartende und abgelaufene Informationen.

**Vorschlag:** Für jede relevante Aussage getrennt erfassen: bestätigter Zustand, Referenzblock, Bestätigungstiefe, zuletzt geprüfter Status, maximal toleriertes Alter und gegebenenfalls Ablauf.

**Nutzen:** Schutz vor Rollback auf alte Gerätezertifikate, Softwareversionen oder widerrufene Freigaben.

**Offen:** Freshness-Policy nach Risikoklasse, Offline-Verhalten (fail-open/fail-closed), UTXO-Statusquellen, Quellenausfälle, Eclipse-Angriffe und Reorganisationen. Historischer Beweis, aktueller Status und Datenvollständigkeit sind unterschiedliche Eigenschaften.

**Quellen:** [BCAFS in leichter Sprache, Teil 2](https://github.com/Zwilla/BCAFS/blob/main/docs/BCAFS-in-Leichter-Sprache-Teil-2.md), [RFC-0300](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md).

### IDEA-006 – Blockheader als kryptografischer Heartbeat

**Kern:** Eine validierte Header-Kette liefert eine gemeinsame Fortschrittsreferenz. Ein vorheriger Blockhash in einem signierten Datensatz und dessen späterer Einschluss können eine überprüfbare zeitliche Einordnung liefern.

**Nutzen:** Protokollepochen, Recovery-Fristen, Session-Gültigkeit, Schlüsselregistrierung und zeitliche Einordnung von Zustandsübergängen.

**Offen:** Header-Synchronisierung, Kettenauswahl, Checkpoints, Reorg-Handling und Trennung zwischen Blockhöhe und ziviler Uhrzeit. Blockintervalle sind variabel; Blockheader sind keine präzise Echtzeituhr. Kurzlebige Sitzungen benötigen gegebenenfalls zusätzliche lokale monotone Zeit und Nonces.

**Quellen:** [Projektstatus 01.12.2026](https://github.com/Zwilla/BCAFS/blob/main/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md), [PQ-Schlüssel-Registrierung](https://github.com/Zwilla/BCAFS/blob/main/docs/identity/PQ-Schluessel-Registrierung.md).

### IDEA-012 – Recovery und digitaler Totmannschalter

**Kern:** Eine vorab benannte Recovery-Instanz darf nach einer definierten absoluten Blockhöhe handeln. Neue gültige Zustandsseiten können eine spätere Frist setzen. Der Entwurf trennt Recovery von zeitlich begrenzten Lease-Outputs.

**Nutzen:** Verlorene Schlüssel, digitale Nachlassverwaltung, Unternehmensnotfallpläne, Geräteübernahme und autonome Systeme.

**Offen:** Unabhängige Recovery-Keys, Multisig/Threshold-Verfahren, sichere Fristverlängerung, Schutz vor vorzeitigem Recovery und Denial of Service, Gebühren, Benachrichtigung, Konflikte und Rechtmäßigkeit einer Übernahme. Der aktuelle Entwurf weist ausdrücklich darauf hin, dass der kooperative Script-Zweig eine spätere Recovery-Frist in der Folgeseite nicht erzwingt. Die gemeldeten Interpreter-Tests sind kein Mainnet-Sicherheitsnachweis. Wiedererlangte Kontrolle entschlüsselt alte Daten nicht automatisch.

**Quelle:** [RFC-0300, Abschnitt 8](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md).

---

## 5. Kommunikation und Discovery

### IDEA-004 – Interest Book und Soft-State-Discovery

**Kern:** Flüchtige Interessen werden angekündigt, aggregiert und bei Bedarf erneuert. Ohne Erneuerung verfallen sie. Historie bleibt dauerhaft, Interesse nicht.

| Nachricht | Aufgabe |
|---|---|
| `ANNOUNCE` | Interesse anmelden |
| `DIGEST` | Zustände zusammenfassen und abgleichen |
| `ACK` | Empfang bestätigen |
| `RESYNC` | Zustandsabgleich anfordern |

**Nutzen:** Discovery für Dateien, Dienste, IoT-Geräte, Rechenleistung, Agenten und Informationen. Anfragen müssen nicht einzeln auf der Blockchain verankert werden.

**Offen:** Authentisierung, Nachrichtenformat, Topic-Namespace, Nonces, TTL, Rate Limits, Relay-Aggregation, Schleifenvermeidung, Missbrauchs- und Sybil-Schutz, Datenschutz und Netzwerkausfälle. Der RFC-Entwurf garantiert keine Identität, Zahlung oder Autorisierung; seine Skalierbarkeit und Selbstheilung sind Ziele, keine hier nachgewiesenen Eigenschaften.

**Quelle:** [RFC-0403](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0403.md), Alpha 0.1.

---

## 6. Objekte, Speicher und Integrität

### IDEA-013 – Content Addressing

**Kern:** Objekte werden anhand kryptografischer Hashes adressiert, unabhängig von Dateiname und Speicherort. BCAFS verwendet `bcafs:<type>:<hash>` mit SHA-256. Datei-IDs referenzieren Klartext-Hashes; Chunk-IDs referenzieren verschlüsselte Bytes samt Authentisierungstag.

**Nutzen:** Integritätsprüfung, unveränderliche Versionsreferenzen, verteilte Ablage und austauschbare Transportwege.

**Offen:** Klartext-Hashes vertraulicher oder erratbarer Inhalte dürfen nicht unbedacht veröffentlicht werden. Hashes beweisen Integrität relativ zu einer bekannten Referenz, nicht Urheberschaft, Aktualität oder Verfügbarkeit. Hash- und Formatmigration berücksichtigen.

**Quelle:** [RFC-0102](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0102.md), FINAL v1.0 laut Repository.

### IDEA-014 – Kanonische Manifeste und Merkle-Strukturen

**Kern:** Ein Manifest beschreibt ein Objekt, seine Chunks und Integritätsnachweise. Kanonische Serialisierung ermöglicht reproduzierbare Hashes und Signaturen. Merkle-Strukturen erlauben partielle Integritätsnachweise gegen eine bekannte Wurzel.

**Nutzen:** Große Dateien, Software-Releases, zusammengesetzte Dokumente, Datenmodelle, revisionssichere Verifikation.

**Offen:** Eindeutige Kodierung, Domain Separation, Schema-Versionen, Signaturschlüsselbindung, Größenlimits, Validierungsreihenfolge und Testvektoren für Randfälle. Merkle-Wurzeln beweisen nur die gebundenen Daten, keine Verfügbarkeit.

**Quellen:** [RFC-0100](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0100.md), [RFC-0101](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0101.md), [Testvektoren](https://github.com/Zwilla/BCAFS/blob/main/RFC/Testvektoren-0100-0102.md), [Referenzimplementierung](https://github.com/Zwilla/BCAFS/tree/main/reference/bcafs-pack).

### IDEA-015 – Verschlüsselte Objekte und separater Datenschlüssel

**Kern:** Die Nutzdaten werden mit einem Data Encryption Key (DEK) verschlüsselt, der separat an berechtigte Empfänger gewrappt wird. BCAFS spezifiziert AES-256-GCM für Chunks und orientiert die Freigabe an BRC-369.

**Nutzen:** Verschlüsselte Speicherung auf nicht vertrauenswürdigen Systemen, empfängerbezogene Rechte, Weitergabe ohne Veröffentlichung des Klartexts.

**Offen:** Eindeutigkeit aller Nonces pro Schlüssel, sichere Zufallsquellen, Schlüsselrotation, Authentisierung der Metadaten, Schlüssel-Wrapping-Protokoll und Empfängerbindung. Ein einmal ausgelieferter DEK oder Klartext kann nicht kryptografisch zurückgerufen werden. Für neue Versionen kann ein neuer DEK zukünftige Zugriffe begrenzen.

**Quellen:** [RFC-0101](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0101.md), [RFC-0404](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0404.md), [BRC-369-Vergleich](https://github.com/Zwilla/BCAFS/blob/main/docs/vergleich/BRC-369-und-BCAFS.md).

### IDEA-016 – Speicherunabhängigkeit und Locator

**Kern:** Speicherort und Objektidentität bleiben getrennt. Ein Locator-Dienst vermittelt mögliche Quellen; der Client prüft die gelieferten Bytes selbst. Der Projektstatus sieht UHRP (BRC-26) als Lieferweg vor.

**Nutzen:** NAS, SSD, Cloud, dezentrale Speicher, QR-Transfer und andere Transportwege können nebeneinander bestehen. Migration erfordert keine Änderung der Inhaltsidentität.

**Offen:** Locator-Authentisierung, mehrere unabhängige Anbieter, Replikationsregeln, Retention, Backups, Verfügbarkeit, Datenschutz, Kosten und Containerformat für kleine Chunks. Eine Blockchain-Verankerung erhält keine Off-Chain-Datei; auch historische Transaktionsdaten und zugehörige Beweise müssen verfügbar bleiben.

**Quelle:** [Projektstatus 01.12.2026](https://github.com/Zwilla/BCAFS/blob/main/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md), RFC-0105 als geplant beschrieben.

### IDEA-025 – Komposition digitaler Objekte

**Kern:** Manifeste können andere Objekte referenzieren. Directory- und Root-Manifeste ermöglichen hierarchische Komposition und unveränderliche Referenzen auf konkrete Versionen.

**Nutzen:** Webseiten, Software-Abhängigkeitsbäume, Dokumentensammlungen und zusammengesetzte Werke können überprüfbar beschrieben werden.

**Offen:** Zyklenerkennung, maximale Tiefe, Namensnormalisierung, transitive Autorisierung, Versionsauflösung, atomare Aktualisierung und Vollständigkeit aller referenzierten Inhalte.

**Quellen:** [RFC-0103](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0103.md), [Beispiel-Kompositionsmanifest](https://github.com/Zwilla/BCAFS/blob/main/CodeBlocks/Beispiel-Kompositions_Manifest_vereinfacht.json).

---

## 7. Autorisierung und ökonomische Erweiterungen

### IDEA-017 – Zeitlich begrenzte Rechte (Lease)

**Kern:** Zugriff oder ein exklusives Protokollrecht wird für ein definiertes Zeitfenster vergeben. RFC-0405 beschreibt ein Lease mit den Script-Pfaden `release`, `extend` und `expire`.

**Nutzen:** Temporäre Gerätefreigaben, Zugriffsrechte, Ressourcenreservierung, Lizenzierung und Maschinenaufträge.

**Offen:** Konsens- versus Anwendungsgarantien, absolute Zeitregeln, Reorg-Verhalten, Konflikte zwischen Leases, Gebühren, Testnet-Validierung und Replay. Exklusivität bezieht sich auf das protokollierte Recht, nicht auf die physische Unmöglichkeit einer Klartextkopie. Ablauf eines Rechts bewirkt nicht automatisch eine On-Chain-Transaktion.

**Quellen:** [RFC-0405](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0405.md), [Lease-Template](https://github.com/Zwilla/BCAFS/blob/main/RFC/Lease-Template-RFC-0405.md).

### IDEA-018 – Redelivery und Wiederherstellung von Zugriffsrechten

**Kern:** Eine frühere Berechtigung beziehungsweise ein Kauf kann überprüfbar erneut zur Auslieferung eines verschlüsselten Objekts oder Schlüssels führen, ohne den Kauf erneut abzuwickeln.

**Nutzen:** Gerätewechsel, Neuinstallation, Datenverlust, Kundenrechte und Wiederherstellung erworbener Inhalte.

**Offen:** Aktuelle Berechtigung verifizieren, alte versus neue Empfängerkeys, sichere erneute DEK-Übergabe, Ausfall des Herausgebers und verfügbare Backups. Ohne verfügbaren DEK oder Recovery-Wrap ist Redelivery nicht garantiert.

**Quelle:** [RFC-0404](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0404.md), Draft v0.1.

### IDEA-019 – Ökonomische Autorisierung als optionales Modul

**Kern:** Zahlungen und Dateisystemregeln werden getrennt. Ein optionaler Zahlungsnachweis beziehungsweise `settlement_ref` kann eine autorisierte Leistung auslösen. x402 oder BRC-121 sind mögliche Integrationswege, keine Voraussetzungen des Kerns.

```text
Interesse → optionaler Vertrag/Zahlung → Berechtigung → Leistung
```

**Nutzen:** Micropayments, API-Zugriff, KI-Agenten, Maschinenökonomie und flexible Abrechnung ohne Kopplung aller Anwendungen an dasselbe Zahlungssystem.

**Offen:** Bindung von Zahlungsnachweis, Angebot, Empfänger, Betrag und Leistung; Replay-Schutz; Erstattungen; Ausfallverhalten und faire Abwicklung. Ein Zahlungsbeweis allein beweist keine Leistungserbringung.

**Quellen:** [RFC-0402](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0402.md), [Kauf per Bestellvertrag](https://github.com/Zwilla/BCAFS/blob/main/docs/payments/Kauf-per-Bestellvertrag.md), [Projektstatus](https://github.com/Zwilla/BCAFS/blob/main/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md).

---

## 8. Anwendungen und Integration

### IDEA-020 – Verifizierbare Softwareverteilung

**Kern:** Publisher-Identität, signiertes Release-Manifest, Inhalts-Hash und Versionshistorie werden kombiniert. Das Paket darf von beliebigen Quellen ausgeliefert werden, solange es gegen die authentisierte Referenz geprüft werden kann.

```text
Publisher-Identität → signiertes Release-Manifest → Bitcoin-Verankerung
                           ↓
                     beliebige Mirrors
                           ↓
                unabhängige Client-Verifikation
```

**Nutzen:** Schutz vor Manipulation auf Distributionsservern, nachvollziehbare Updates und austauschbare Mirrors; BCA kann zusätzlich den Netzwerkendpunkt authentisieren.

**Offen:** Sicheres Build-System, Provenance, Publisher-Key-Kompromittierung, Mehrfachsignaturen, Anti-Rollback, Update-Policy und Abhängigkeiten. Bestehende Ansätze wie TUF, in-toto und Sigstore sollten vor einer eigenen Spezifikation verglichen werden; dieser Vergleich wurde noch nicht durchgeführt.

**Grundlagen:** [RFC-0100](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0100.md), [RFC-0102](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0102.md), [RFC-0300](https://github.com/Zwilla/BCAFS/blob/main/RFC/RFC-0300.md). Die konkrete Softwaredistributionsarchitektur ist eine projektübergreifende Ableitung.

### IDEA-021 – Browser als schlüsselarmer Client

**Kern:** Der Browser erhält keine langfristigen privaten Besitz- oder Zahlungsschlüssel. Ein externer Signer autorisiert Sitzungen. Daten können an einen öffentlichen Sitzungskey verschlüsselt und erst bei Bedarf freigegeben werden.

**Nutzen:** Reduzierte Auswirkungen eines Diebstahls gespeicherter Browserdaten; klare Trennung zwischen Darstellung, Autorisierung und Signatur.

**Offen:** Ein aktiver kompromittierter Browser kann Klartext und temporär geladene DEKs während der Anzeige abgreifen. QR-Phishing, Extension-Sicherheit, vertrauenswürdige Signer-Anzeige, Passkey-PRF-Support und Schutz temporärer Speicher sind gesondert zu behandeln.

**Quelle:** [Browser-Erweiterung, Teil 1](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme.md), [Teil 2](https://github.com/Zwilla/BCAFS/blob/main/Browser-Erweiterung/Readme-Teil-2.md), Konzept v0.5.

### IDEA-022 – Native Betriebssystemintegration

**Kern:** BCAFS-Objekte sollen über eine Dateisystemschnittstelle verfügbar werden. Das Repository beschreibt ein Kernel-Modul mit Lesepfad im Kernel und Vertrauensprüfung im Daemon; der Projektstatus empfiehlt zunächst FUSE.

**Nutzen:** Bestehende Anwendungen können verifizierte Objekte wie Dateien verwenden, ohne die Blockchain-Logik selbst zu implementieren.

**Offen:** FUSE-Prototyp, VFS-Semantik, Offline-/Cache-Verhalten, Schreibkonflikte, Ressourcenlimits, Rechteprüfung und sichere Trennung zwischen Kernel und Userspace. Erst nach stabiler Userspace-Implementierung über ein Kernel-Modul entscheiden.

**Quellen:** [Kernel-Modul](https://github.com/Zwilla/BCAFS/blob/main/Kernel-Module/Readme.md), [Projektstatus](https://github.com/Zwilla/BCAFS/blob/main/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md).

### IDEA-023 – Datenschutz als eigenständige Protokolldimension

**Kern:** Nachweisen statt offenlegen. Vertrauliche Inhalte bleiben verschlüsselt außerhalb öffentlich lesbarer Historien. Auch Metadaten sind zu schützen.

**Nutzen:** Vermeidung unnötiger Veröffentlichung von Identitäten, privaten Inhaltsreferenzen und Beziehungen zwischen Teilnehmern.

**Offen:** On-Chain-Korrelation, DNS/SNI, IP-Adressen, Paketgrößen, Timing, bekannte Chiffrate, öffentliche Schlüsselverknüpfungen und Zugriffsmuster. Mögliche Maßnahmen sind verschlüsselte Metadaten, domänengetrennte Pseudonyme, Padding, geeignete Relay-Strategien und selektive Offenlegung. Zero Knowledge ist eine spätere Option, kein bereits umgesetzter Schutz.

**Quelle:** [Bedrohungsmodell: passiver Mithörer](https://github.com/Zwilla/BCAFS/blob/main/docs/security/Bedrohungsmodell-passiver-Mithoerer.md).

### IDEA-026 – Selbstbeschreibende Protokolle und reproduzierbare Testvektoren

**Kern:** Spezifikationen, Manifeste, Referenzcode und Testvektoren werden gemeinsam gepflegt. Langfristig sollen BCAFS-RFCs selbst als BCAFS-Objekte publiziert werden.

**Nutzen:** Überprüfbare Spezifikationsversionen, interoperable Implementierungen, unabhängige Gegenproben und reproduzierbare Entwicklungsentscheidungen.

**Offen:** Vertrauenswürdiger Bootstrap, versionierte Tests, unabhängige Implementierungen, negative Testfälle, Fuzzing, CI, nachvollziehbare Release-Signaturen und dokumentierte Sicherheitsannahmen. Ein bestandener lokaler Interpreter-Test beweist keine Sicherheit unter realen Netzwerkbedingungen.

**Quellen:** [README](https://github.com/Zwilla/BCAFS/blob/main/README.md), [Testumgebungen](https://github.com/Zwilla/BCAFS/tree/main/Testumgebungen), [Testvektoren](https://github.com/Zwilla/BCAFS/blob/main/RFC/Testvektoren.md).

---

## 9. Vorgeschlagene projektübergreifende Architektur

Die folgenden Namen sind Arbeitsbezeichnungen, keine existierenden Standards oder bereits implementierten Module.

```mermaid
flowchart TD
  A[BCAFS] --> I[Gemeinsame Protokollschnittstellen]
  B[IoT / Geräte] --> I
  C[KI-Agenten] --> I
  D[Softwareverteilung] --> I
  I --> R[Autorisierung und Recovery]
  I --> H[History / Zustandsmodell]
  I --> Q[Interest / Discovery]
  I --> O[Objekt / Manifest / Speicher]
  I -. optional .-> P[Zahlungsnachweise]
  R --> K[Identität / Schlüssel / Delegation]
  H --> K
  Q --> K
  O --> K
  K --> N[BCA / IPv6-Authentisierung]
  H --> V[Bitcoin-Verankerung / SPV / Status]
  K --> V
```

BCA ist ein möglicher Netzwerkidentitätsbaustein, kein zwingender Transport für sämtliche Anwendungen. BCAFS muss auch über alternative authentisierte Transporte verwendbar bleiben, wenn die jeweiligen Protokollregeln dies zulassen.

### Modulgrenzen

| Arbeitsbezeichnung | Verantwortlichkeit | Relevante Ideen |
|---|---|---|
| Identity | Identitäten, Delegation, Rotation, PQ-Migration | 007, 008, 010, 011 |
| Signer | Lokale/Offline-Signaturen und sichere Aufträge | 009 |
| Ledger State | Ereignisse, Zustandsketten, Replay, aktuelle Statusprüfung | 001, 002, 003, 005, 006 |
| Recovery | Unabhängige Wiederherstellung und Zeitregeln | 012 |
| Discovery | Flüchtige Interessen und Quellenfindung | 004, 016 |
| Object Integrity | Content Addressing, Manifeste, Verschlüsselung, Komposition | 013, 014, 015, 025 |
| Authorization | Rechte, Leases, Redelivery | 017, 018 |
| Network Identity | BCA-gebundene Endpunkte und authentisierter Transport | 024 |
| Privacy | Datenminimierung und Metadatenschutz über alle Module | 023 |
| Settlement | Optionale Abrechnung | 019 |
| Conformance | Spezifikationen, Testvektoren und Gegenproben | 026 |

## 10. Offene Sicherheits- und Architekturentscheidungen

| ID | Entscheidung | Priorität | Betroffene Ideen |
|---|---|---|---|
| DEC-001 | Wie beweisen Clients den aktuellen Status und nicht nur historischen Einschluss? | P0 | 001, 005, 011 |
| DEC-002 | Wie erkennen Clients fehlende Historieneinträge und widersprüchliche Indizes? | P0 | 001, 003 |
| DEC-003 | Welche Zustandsübergänge werden im Script erzwungen und welche nur im Replay? | P0 | 001, 003, 012, 017 |
| DEC-004 | Wie überlebt eine Identität einen Bruch von secp256k1 einschließlich Widerruf? | P0 | 010, 011 |
| DEC-005 | Wie werden Root-, Owner-, Device-, Session- und Recovery-Schlüssel getrennt? | P0 | 007, 008, 012 |
| DEC-006 | Welche Rechte und Formate gelten für BCA; welche Patentrechte sind zu klären? | P0 | 024 |
| DEC-007 | Wie werden Reorganisationen und verschiedene Bestätigungstiefen verarbeitet? | P0 | 001, 005, 006 |
| DEC-008 | Welche Inhalte und Metadaten dürfen öffentlich verankert werden? | P0 | 013, 014, 023 |
| DEC-009 | Wie bleiben Off-Chain-Daten, historische Beweise und DEKs verfügbar? | P0 | 015, 016, 018 |
| DEC-010 | Wie wird die Recovery-Instanz selbst abgesichert und ersetzt? | P0 | 012 |
| DEC-011 | Welche Missbrauchsabwehr benötigt das Interest Book? | P1 | 004 |
| DEC-012 | Welche Anwendungsrechte sind wirklich widerrufbar? | P1 | 015, 017, 018 |
| DEC-013 | Welche existierenden BRCs und Industriestandards werden unverändert verwendet? | P1 | alle |
| DEC-014 | Welche gemeinsamen Request-, Zertifikats- und Manifestformate gelten? | P1 | 007, 009, 014 |

## 11. Empfohlene Reihenfolge der Weiterentwicklung

### Phase A – Gemeinsame Sicherheitsgrundlagen

- [ ] Stabile Identität und versionierte Zustände formal trennen.
- [ ] Schlüsselrollen, Delegation, Widerruf und unabhängiges Recovery festlegen.
- [ ] Verifikationsmodell für Header, Merkle-Beweis, aktuellen Status und vollständige Historie definieren.
- [ ] PQ-Migrationsmodell einschließlich Schutz des Widerrufspfades entwerfen.
- [ ] Bedrohungsmodell für aktive Angreifer, kompromittierte Clients und Metadaten ergänzen.
- [ ] BCA-Nutzungsrechte und technische Spezifikation klären.

### Phase B – Interoperable Protokollbausteine

- [ ] Generischen History-Book-Zustandsautomaten aus RFC-0300 abstrahieren.
- [ ] Kanonische Formate, Domain Separation und Zustandsübergänge spezifizieren.
- [ ] Reorg-, Recovery- und Konflikttests erstellen.
- [ ] Offline-Signer-Schnittstelle und Geräte-/Sitzungszertifikate definieren.
- [ ] Manifest-/Content-Addressing-Pipeline und Speicherauflösung integrieren.
- [ ] Testvektoren mit mindestens zwei unabhängigen Implementierungen gegenprüfen.

### Phase C – Anwendungen

- [ ] Interest Book mit abgesichertem Discovery-Protokoll prototypisieren.
- [ ] Verifizierbare Softwareverteilung als Referenzanwendung entwerfen.
- [ ] Lease- und Redelivery-Abläufe unter realistischen Netzwerkbedingungen testen.
- [ ] Browser-Client und später FUSE-Integration prototypisieren.
- [ ] Optionale Zahlungsintegration separat erproben.

**Abnahmekriterium:** Ein Baustein wird erst als stabil bezeichnet, wenn Spezifikation, Sicherheitsannahmen, positive und negative Testvektoren, unabhängige Verifikation und bekannte Grenzen dokumentiert sind.

## 12. Entwicklungsstand und Grenzen dieser Bestandsaufnahme

- Das BCAFS-Repository bezeichnet sich als Alpha 0.1.
- Manifest, Chunk-Format und Content Addressing werden im Repository als FINAL bezeichnet; eine Referenz-Chunk-Pipeline und Testvektoren existieren laut Projektstatus. FINAL bedeutet hier den Status des jeweiligen Projekts, keine unabhängige Zertifizierung.
- Der History-Book-Entwurf vom 2. Dezember 2026 berichtet 18/18 bestandene Interpreter-Tests für einen 620-Byte-Seiten-Output.
- Für das Lease-Template berichtet der Projektstatus 18/18 bestandene Interpreter-Tests und ein 1.159-Byte-Script; Testnet-Prüfung war offen.
- Browser, Kernel, PQ-Registrierung, BCA-Sitzungen und Header-Heartbeat sind überwiegend konzeptionell. P2P und Zero Knowledge sind für später vorgesehen.
- Die zentrale Grundlage dieser Fassung ist die vorangegangene Repository-Auswertung vom 3. Dezember 2026: Verzeichnisbaum, README, zentrale RFCs, Projektstatus, Browser-Konzept, PQ-Entwurf und passives Bedrohungsmodell. Nicht sämtliche Dateien, Commit-Historien und Branches wurden im Detail gelesen; einige ergänzende Dokumente sind nur über den Projektstatus beziehungsweise den Dateibaum referenziert.
- Es wurden keine Tests eigenständig ausgeführt, keine kryptografische Implementierung zertifiziert und keine Patentansprüche juristisch geprüft. Links verweisen auf den veränderlichen Hauptbranch; für spätere formale Audits sollten konkrete Commit-SHAs festgehalten werden.
- Prioritäten, Modulgrenzen, die 26 Ideen-IDs und Entwicklungsphasen sind Vorschläge dieses Katalogs, keine bereits vom Projekt beschlossenen Standards. Die genaue Zielarchitektur und ihr vorhandener Implementierungsstand sind nicht vollständig bekannt; daher ist der Katalog eine Übernahmematrix, kein abschließender Nachweis noch fehlender Funktionen.

## 13. Pflege des Ideenkatalogs

Neue Ideen sollen unabhängig von ihrem ursprünglichen Repository erfasst werden. Bestehende Ideen behalten ihre ID, auch wenn sie in einen RFC überführt oder verworfen werden.

```markdown
### IDEA-XXX – Titel

- Status: entdeckt | in Prüfung | vorgeschlagen | übernommen | verworfen
- Ursprung: Repository, Dokument, Commit-SHA
- Priorität: P0 | P1 | P2
- Kern:
- Nutzen:
- Abhängigkeiten:
- Sicherheitsannahmen:
- Offene Fragen:
- Referenzimplementierung / Tests:
- Entscheidung und Begründung:
```

## 14. Fazit

Die größte projektübergreifende Chance besteht in der Kombination aus stabiler Identität, überprüfbarer Zustandsentwicklung, delegierten Rechten, Schlüsselrotation und unabhängiger Wiederherstellung. Das History Book liefert das Zustandsmodell, das Interest Book die flüchtige Discovery, Content Addressing die Datenintegrität und Bitcoin die Verankerung. BCA kann die Netzwerkidentität ergänzen. Zahlungen bleiben optional.

BCAFS ist damit eine mögliche Referenzanwendung eines modularen Systems – nicht die notwendige Grenze seiner Architektur.
