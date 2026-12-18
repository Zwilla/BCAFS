# Projektübergreifender Ideenkatalog – BCAFS / BCA / BSV – Teil 2

**Stand:** 3. Dezember 2026  
**Version:** 1.1  
**Status:** Arbeitsdokument – Architektur- und Forschungsgrundlage  
**Herkunft:** Gemeinsame Unterhaltung von Miguel (Zwilla) und ChatGPT im ChatGPT-Projekt BSV Promotion (BSV), 3. Dezember 2026; aktualisiert anhand der nachfolgenden Repository-Überarbeitung mit Claude nach Angabe von Miguel.  
**Repository-Stand:** [`02461e3`](https://github.com/Zwilla/BCAFS/commit/02461e3aed4a643eaefb16d62dab1c28721c797c).  
**Teil 1:** [Grundlagen, Gesamtübersicht, Identität, Historie und Discovery](BCAFS-Ideenkatalog.md). Dort sind auch die Herkunftskategorien und Prioritäten definiert. Die 37 IDs und Abschnittsnummern gelten über beide Teile hinweg.

---

## 6. Objekte, Speicher und Integrität

### IDEA-013 – Content Addressing

**Herkunft:** Repo – RFC-0102. Dialog – anwendungsübergreifende Nutzung.

**Kern:** Objekte werden anhand kryptografischer Hashes adressiert, unabhängig von Dateiname und Speicherort. BCAFS verwendet `bcafs:<type>:<hash>` mit SHA-256. Datei-IDs referenzieren Klartext-Hashes; Chunk-IDs referenzieren verschlüsselte Bytes samt Authentisierungstag.

**Nutzen:** Integritätsprüfung, unveränderliche Versionsreferenzen, verteilte Ablage und austauschbare Transportwege.

**Offen:** Klartext-Hashes vertraulicher oder erratbarer Inhalte dürfen nicht unbedacht veröffentlicht werden. Hashes beweisen Integrität relativ zu einer bekannten Referenz, nicht Urheberschaft, Aktualität oder Verfügbarkeit. Hash- und Formatmigration berücksichtigen.

**Quelle:** [RFC-0102](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0102.md), FINAL v1.0 laut Repository.

### IDEA-014 – Kanonische Manifeste und Merkle-Strukturen

**Herkunft:** Repo – RFC-0100/0101; externe Grundlagen: RFC 8785, RFC 6962. Dialog – generische Manifest-Schnittstelle.

**Kern:** Ein Manifest beschreibt ein Objekt, seine Chunks und Integritätsnachweise. Kanonische Serialisierung ermöglicht reproduzierbare Hashes und Signaturen. Merkle-Strukturen erlauben partielle Integritätsnachweise gegen eine bekannte Wurzel.

**Nutzen:** Große Dateien, Software-Releases, zusammengesetzte Dokumente, Datenmodelle, revisionssichere Verifikation.

**Offen:** Eindeutige Kodierung, Domain Separation, Schema-Versionen, Signaturschlüsselbindung, Größenlimits, Validierungsreihenfolge und Testvektoren für Randfälle. Merkle-Wurzeln beweisen nur die gebundenen Daten, keine Verfügbarkeit.

**Quellen:** [RFC-0100](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0100.md), [RFC-0101](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0101.md), [Testvektoren](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/Testvektoren-0100-0102.md), [Referenzimplementierung](https://github.com/Zwilla/BCAFS/tree/02461e3aed4a643eaefb16d62dab1c28721c797c/reference/bcafs-pack).

### IDEA-015 – Verschlüsselte Objekte und separater Datenschlüssel

**Herkunft:** Repo – RFC-0101/0404; externe Grundlage: BRC-369. Dialog – generische Zugriffskontrolle.

**Kern:** Die Nutzdaten werden mit einem Data Encryption Key (DEK) verschlüsselt, der separat an berechtigte Empfänger gewrappt wird. BCAFS spezifiziert AES-256-GCM für Chunks und orientiert die Freigabe an BRC-369.

**Nutzen:** Verschlüsselte Speicherung auf nicht vertrauenswürdigen Systemen, empfängerbezogene Rechte, Weitergabe ohne Veröffentlichung des Klartexts.

**Offen:** Eindeutigkeit aller Nonces pro Schlüssel, sichere Zufallsquellen, Schlüsselrotation, Authentisierung der Metadaten, Schlüssel-Wrapping-Protokoll und Empfängerbindung. Ein einmal ausgelieferter DEK oder Klartext kann nicht kryptografisch zurückgerufen werden. Für neue Versionen kann ein neuer DEK zukünftige Zugriffe begrenzen.

**Quellen:** [RFC-0101](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0101.md), [RFC-0404](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0404.md), [BRC-369-Vergleich](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/vergleich/BRC-369-und-BCAFS.md).

### IDEA-016 – Speicherunabhängigkeit und Locator

**Herkunft:** Repo – RFC-0105; externe Grundlage: UHRP/BRC-26. Dialog – austauschbare Speicher- und Transportebene.

**Kern:** Speicherort und Objektidentität bleiben getrennt. RFC-0105 v0.1 definiert UHRP (BRC-26) als Lieferweg: `cipher_hash` ist der Locator, kodiert mit dem UHRP-Präfix `ce00` und Base58Check. Das zusammenhängende Chiffrat ist zugleich der Auslieferungscontainer; volle Chunk-Blobs umfassen 4112 Byte. Ein separater `container_hash` ist dafür nicht nötig.

**Nutzen:** Austauschbare Hosts, Wiederveröffentlichung identischer Bytes unter demselben Hash und unabhängige Integritätsprüfung. Mindestens zwei unabhängige bezahlte Hosts und eine eigene Kopie sind im Entwurf vorgesehen. Anzeigen haben Laufzeiten und müssen rechtzeitig erneuert werden. Ein nicht erreichbarer Host ist kein Beweis, dass das Objekt nicht existiert.

**Offen:** UTXO- und Ablaufstatus von Anzeigen, tatsächliche Betreiberunabhängigkeit, Range-Requests, Locator-Testvektor, Erneuerungslogik, lokale Containerablage (wie die 4112-Byte-Chunks auf der eigenen Platte gebündelt werden; für die Auslieferung ist das geklärt, dort ist das Chiffrat selbst der Container, RFC-0105 §2; offen laut Projektstatus 03.12.2026, Punkt 11; gebündelt in IDEA-031), Datenschutz und reale Host-Tests. `HEAD` beweist weder korrekte Bytes noch dauerhafte Speicherung. Die Chiffrat-Container-Regel ist nicht automatisch ein Vertraulichkeitsschutz für BEEF-Archivpakete; deren öffentliches oder verschlüsseltes Format muss separat geklärt werden (IDEA-027).

**Quellen:** [RFC-0105](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0105.md), [RFC-0300 §13a](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md), [BRC-26](https://hub.bsvblockchain.org/brc/overlays/0026).

### IDEA-025 – Komposition digitaler Objekte

**Herkunft:** Repo – RFC-0103 und Kompositionsmanifest. Dialog – Übertragung auf Abhängigkeiten und zusammengesetzte Werke.

**Kern:** Manifeste können andere Objekte referenzieren. Directory- und Root-Manifeste ermöglichen hierarchische Komposition und unveränderliche Referenzen auf konkrete Versionen.

**Nutzen:** Webseiten, Software-Abhängigkeitsbäume, Dokumentensammlungen und zusammengesetzte Werke können überprüfbar beschrieben werden.

**Offen:** Zyklenerkennung, maximale Tiefe, Namensnormalisierung, transitive Autorisierung, Versionsauflösung, atomare Aktualisierung und Vollständigkeit aller referenzierten Inhalte.

**Quellen:** [RFC-0103](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0103.md), [Beispiel-Kompositionsmanifest](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/CodeBlocks/Beispiel-Kompositions_Manifest_vereinfacht.json).

---

### IDEA-027 – Beweisarchiv und Wiederherstellbarkeit historischer Daten

**Herkunft:** Repo – RFC-0300 v0.4 §13a und RFC-0105; externe Grundlagen: BEEF (BRC-62/BRC-95), UHRP (BRC-26), Pruning-Konzept des Bitcoin-Whitepapers §7. Dialog – generische Beweisverfügbarkeit als eigenständige Sicherheitsanforderung.

**Kern:** Gemined bedeutet verankert, nicht dauerhaft abrufbar. Ein Client bewahrt laut RFC-0300 das BEEF aller Seiten der benötigten Objekt-Kette auf. Zusätzlich sind mindestens zwei unabhängige bezahlte Archiv-Hosts empfohlen; `archive_ref` soll das Paket referenzieren; Format als Vorschlag in RFC-0300 v0.5, §17 Punkt 6a (Umschlag in JCS, gewöhnliches BEEF nach BRC-62, kein Atomic BEEF; Prüfschritte 1–3 im Test 10/10). Blockheader ermöglichen die Prüfung, nicht die Rekonstruktion fehlender Bytes.

**Nutzen:** Unabhängiger Replay auch nach Pruning, tragfähige Recovery-Pakete und Migration zwischen Archiv-Hosts ohne Neuschreiben der Historie.

**Offen:** Kanonisches Archivformat (Vorschlag: RFC-0300 Punkt 6a), konsistenter Snapshot/Referenzzeitpunkt (dort: Prüfhöhe `tip_height`/`tip_block_hash`; `archive_ref` außerhalb des Pakets, keine Selbstreferenz), Aktualisierung, Nachweis der Vollständigkeit bis zu einem definierten Zustand, Statusprüfung, Verschlüsselung/Metadaten und Wiederanlauf nach Verlust. Ein Archiv kann eine gültige, aber veraltete Historie enthalten. Ein pauschaler Teranode-Retention-Standard von 288 Blöcken ist laut Projektstatus nicht belegt.

**Quellen:** [RFC-0300 §13a](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md), [RFC-0105](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0105.md), [Projektstatus 03.12.2026](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Entwicklungsstand/Projektstatus/Projektstatus_03-12-2026_003.md).

### IDEA-028 – Storage-Mempool als offener Markt für Aufbewahrung

**Herkunft:** Miguel – ausdrücklich im Repository-Entwurf als Idee von „Miguel“ (2025/2026) genannt: bezahltes Nicht-Pruning, mehrere Kopien und ein Mempool zur Anbietersuche. Repo – Ausarbeitung vom 3. Dezember 2026. Dialog – Übertragung auf generische Archiv- und Datenobjekte.

**Kern:** Transaktionen werden zusätzlich zur Mining-Verteilung an einen separaten Storage-Mempool gesendet; bei Dateien werden Hash und Länge angemeldet. Anbieter geben signierte Angebote über Preis, Laufzeit, Kopien und Regionen ab. Ein separater mitunterzeichneter Vertrag bindet Anbieter und Kunde an die vereinbarte Aufbewahrung. Das ist ein optionaler Markt, kein Ersatz für den Mining-Mempool oder eine Konsensänderung.

**Nutzen:** Sichtbare Verantwortung für die Aufbewahrung, Wettbewerb, planbare Retention, bezahlte Replikation und zusätzliche Archiv-Hosts. Ein nachgewiesener Vertrag ist noch kein Beweis der Vertragserfüllung.

**Offen:** Overlay-Namespace, Angebots-/Vertragsformat, eindeutige Bindung von Objekt, Laufzeit und Parteien, sichere Ratenabwicklung, Kündigung, Ausfall und Ersatzanbieter. Unabhängige Kopien und Regionen sind nicht allein aus einer Signatur ableitbar. Eine 2-von-2-Sperre allein beweist nicht, dass beide Parteien den Vertrag bereits bei Erstellung autorisiert haben; dafür müssen die Signaturen die Vertragsbedingungen tatsächlich binden.

**Quelle:** [Entwurf Storage-Mempool §§1–4](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/Entwurf-Storage-Mempool.md), RFC-Nummer offen.

### IDEA-029 – Stichprobenprüfung und leistungsabhängige Vergütung

**Herkunft:** Repo – Storage-Mempool §6, aufbauend auf Miguels Aufbewahrungsmarkt (IDEA-028) und BCAFS-Chunk-Hashes. Dialog – Abgrenzung von Verfügbarkeit, Besitz und nachgewiesener Replikation.

**Kern:** Ein Kunde fordert zufällig ausgewählte Chunk-Blobs an und verifiziert sie gegen bekannte `chunk_hash`-Werte; nach bestandenen Prüfungen kann die nächste Zahlungsrate freigegeben werden. Archivpakete benötigen dafür eine definierte Segmentierung und authentisierte Hash-Referenzen.

**Nutzen:** Regelmäßiger überprüfbarer Abruf statt bloßer Speicherzusage, begrenzte Vorauszahlung, frühzeitige Erkennung ausgefallener Anbieter.

**Grenze:** Eine Stichprobe beweist nur korrekte Lieferung zum Prüfzeitpunkt. Ein Anbieter kann Daten bei einem anderen Host abrufen. Weder dauerhafter Eigenbesitz noch vollständige Replikation oder geografische Verteilung sind damit bewiesen. Kurze Fristen erschweren Fremdabruf, beseitigen ihn nicht.

**Offen:** Unvorhersagbare Challenges, Wiederholungs- und Stichprobenpolitik, Antwortfristen, Authentisierung, faire Zahlungskanäle, Datenschutz und unabhängige Tests. Falls echte Besitz- oder Replikationsnachweise benötigt werden, etablierte PDP-/PoR-Verfahren separat untersuchen; sie sind hier nicht implementiert.

**Quelle:** [Entwurf Storage-Mempool §§6–8](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/Entwurf-Storage-Mempool.md).

### IDEA-030 – Delegierte Gebührenfinanzierung

**Herkunft:** Repo – Storage-Mempool §5 und RFC-0300 §13; externe Grundlage: Bitcoin-Signature-Hashing. Dialog – generische optionale Finanzierung von Zustandsübergängen durch Dritte.

**Kern:** Unter geeigneter Signaturpolitik kann ein Dritter Inputs zur Finanzierung einer Transaktion hinzufügen. `SIGHASH_ALL | ANYONECANPAY` bindet alle Outputs, erlaubt aber zusätzliche Inputs; ein eigener Wechselgeld-Output des Sponsors kann nicht nachträglich ergänzt werden. `SIGHASH_SINGLE | ANYONECANPAY` schützt nur den zugehörigen Output und ist kein pauschal sicherer Ersatz für Mehr-Output-Transaktionen.

**Nutzen:** Optionale Gebührenübernahme durch Speicheranbieter, Dienste oder andere Vertragspartner, ohne den Besitzschlüssel des Kunden zu übernehmen.

**Offen:** Signaturpolitik und Input-/Output-Bindung, Gebührenobergrenzen, Sponsorwechsel, Reserve und Pinning-Konflikte. Im History Book ist Fremdfinanzierung im beschriebenen Pin-Fall nicht möglich. CPFP und Behandlung zu niedriger Gebühren auf SV Node/Teranode sind ausdrücklich ungeprüft. Nicht als vorhandene Netzwerkfunktion versprechen.

**Quellen:** [Entwurf Storage-Mempool §5 und §8](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/Entwurf-Storage-Mempool.md), [RFC-0300 §13](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md), [BSV Signature Hashing](https://protocol.bsvblockchain.org/specification/signature-hashing).

### IDEA-031 – Lokaler Speicher und Offline-Souveränität

**Herkunft:** Miguel – Anstoß am 3. Dezember 2026. Dialog – Ausarbeitung mit ChatGPT (Unterhaltung mit Miguel, 3. Dezember 2026; Text von Miguel mitgeteilt) und Prüfung gegen das Repository durch Grok. Repo – Grundlage sind RFC-0300 §13a (eigene Kopie) und RFC-0105 §5.3/§6. Die Dreistufung ist ein Vorschlag aus dem Dialog, keine Repository-Festlegung. Frei und öffentlich, ohne Patentanspruch.

**Kern:** Ein Speicheranbieter ist zusätzlicher Aufbewahrungs- und Verteilungsdienst, nie Voraussetzung für den Zugriff auf die eigenen Daten. BCAFS soll ohne Internet, ohne Blockchain-Dienste und ohne Anbieter vollständig lokal funktionieren. Dafür fehlt eine eigenständige Beschreibung des lokalen physischen Speicherformats: wie ein vollständiger BCAFS-Bestand lokal abgelegt und wieder hergestellt wird. Vorgeschlagene Stufen:

| Stufe | Umsetzung |
|---|---|
| 1 | BCAFS auf vorhandenen Dateisystemen (NTFS, APFS, ext4, ZFS): definierte Verzeichnis- und Dateiregeln |
| 2 | Virtuelles BCAFS-Dateisystem über FUSE (siehe IDEA-022) |
| 3 | Eigenes natives Datenträgerformat (Arbeitsname `mkfs.bcafs`), spätere Option |

**Selbstständigkeitstest (Abnahmekriterium):** Alle Anbieter sind verschwunden. Vorhanden sind nur der lokale Datenträger, die Schlüssel oder Wiederherstellungsmittel und eine BCAFS-kompatible Software. Dann muss man alle lokal vorhandenen Dateien öffnen, entschlüsseln, exportieren und ihre gespeicherte Historie prüfen können. Nicht feststellbar ist offline nur, ob der Zustand aktuell ist (DEC-001, IDEA-005). Eine spätere Wiederanbindung muss möglich sein.

**Pflicht: dokumentiertes Format und unabhängiges Werkzeug.** Ein eigenes Datenträgerformat darf nicht dazu führen, dass der Eigentümer für seine eigenen Daten eine neue Herstellerabhängigkeit eingeht. Deshalb gehören zu IDEA-031 ein dokumentiertes Format und ein unabhängiges Export- und Recovery-Werkzeug (ChatGPT-Nachtrag P1d §11; Beschluss Michael Z. (Zwilla), 3. Dezember 2026, Punkt F). Für die lokale Wiederherstellbarkeit sind fünf Eigenschaften zu unterscheiden (P1d §11):

| Eigenschaft | Lokal verfügbar |
|---|---|
| Physische Nutzdaten | Ja, sofern vollständig lokal gespeichert |
| Manifeste und Verzeichnisstruktur | Ja, sofern vollständig lokal gespeichert |
| Entschlüsselungsschlüssel bzw. Recovery-Wraps | Ja, sofern lokal oder offline wiederherstellbar |
| Historische Transaktionen und Merkle-Nachweise | Ja, sofern das Beweisarchiv vollständig vorliegt |
| Nachweis des aktuellen globalen Blockchain-Zustands | Nur mit ausreichend aktuellen Informationen |

IDEA-031 bleibt eine Dokumentations- und Architekturidee; ein neues physisches Datenträgerformat ist damit nicht beauftragt (P1d §11).

**Abgrenzung:** IDEA-022 beschreibt die Betriebssystemschnittstelle (VFS, FUSE, Kernel-Modul), also wie Programme auf Objekte zugreifen. IDEA-031 beschreibt das, was darunter auf dem Datenträger liegt, und die Unabhängigkeit davon, ob irgendein Anbieter erreichbar ist. Stufe 2 überschneidet sich mit IDEA-022 und nutzt dessen FUSE-Weg. IDEA-016 (Locator, Auslieferung) und IDEA-027 (Beweisarchiv) regeln Verteilung und Beweisverfügbarkeit; dort steht die lokale Containerablage nur als offener Punkt. IDEA-031 übernimmt diesen Punkt. IDEA-009 (Offline-Signer) betrifft das Signieren, nicht die Ablage. IDEA-005 (Freshness) bleibt zuständig für die Aktualitätsfrage.

**Nutzen:** Kein Anbieter wird zum Gatekeeper der eigenen Daten. Die Daten bleiben nach Anbieterausfall, Netzausfall oder Pruning nutzbar. Der Bestand lässt sich sichern, übertragen und unabhängig prüfen.

**Schon vorhanden:** Pflicht zur eigenen Kopie (RFC-0300 §13a Regel 1, RFC-0105 §5.3); Chunk-Prüfung und Entschlüsselung als lokale Rechnung (Kernel-Entwurf §5, `bcafs-pack unpack`); Archivpaket-Prüfung einschließlich Replay ohne Netzaufruf, wenn Header-Kette und Genesis lokal übergeben werden (`archive_verify`, RFC-0300 §17 Punkt 6a).

**Offen:** Lokales Containerlayout (Verzeichnisregeln, Dateinamen, ein Chunk pro Datei oder gebündelt, Umgang mit 4112-Byte-Blobs und Seiten anderer Größe); Index und Manifest-Verzeichnis (Auffinden von Dateiversionen, Ketten und Archivpaketen, Wiederaufbau bei Verlust des Index); Ablage der Schlüssel (Speicherort des gewrappten DEK, RFC-0200 existiert noch nicht) und Wiederherstellung nach Geräteverlust ohne Anbieter; Absturzsicherheit und atomares Schreiben; lokale Vorhaltung von Header-Kette und Genesis; Anzeige „lokal geprüft, Aktualität unbekannt“ und Offline-Policy (fail-open oder fail-closed); Exportformat (Wiederverwendung des Archivpakets nach RFC-0300 Punkt 6a, Behandlung der Verschlüsselung und der Binär- oder Base64-Frage); Wiederanbindung und Abgleich (neue Header, neue Seiten, Neu-Hochladen bei Hosts, Konflikte zwischen lokalem und Netzzustand); Stufe 3 nur nach stabiler Stufe 1 und 2 entscheiden. Lokale Ablage bedeutet keine Sicherung gegen Geräteverlust; Sicherungskopien und Mindestzahl eigener Kopien sind gesondert zu regeln. Ein späterer eigener RFC für das physische Format ist möglich, noch nicht beschlossen.

**Quellen:** [RFC-0300 §13a](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0300.md#L307-L323), [RFC-0300 §17 Punkt 6a](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0300.md#L399-L416), RFC-0105 [§2](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0105.md#L26-L37), [§5.3](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0105.md#L75-L80), [§6](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0105.md#L81-L89), [RFC-0101 §4](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0101.md#L50-L62), [RFC-0404 §6.3](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/RFC/RFC-0404.md#L146-L148), Kernel-Modul [§5](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/Kernel-Module/Readme.md#L122-L143), [§9](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/Kernel-Module/Readme.md#L210-L217), [§10](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/Kernel-Module/Readme.md#L218-L227), [Speicher](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/docs/storage/README.md), [archive_verify.mjs](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/Testumgebungen/archive-beef/archive_verify.mjs), [Referenz bcafs-pack](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/reference/bcafs-pack/README.md), [Projektstatus 03.12.2026, Punkt 11](https://github.com/Zwilla/BCAFS/blob/11f108e0d4336304c9418a11a4970af4319d85e7/Entwicklungsstand/Projektstatus/Projektstatus_03-12-2026_003.md#L66).

### IDEA-032 – Ein Schlüssel, mehrere Geräte, gewählter Speicher

**Herkunft:** Extern – Beitrag auf X von Bridget (@hbgnostic), laut Anzeige um den 29. November 2026, mit Bild „Vela – One wallet. iPhone app and Mac.“; zitiert und kommentiert von Oaker (@cloudsay), 29. November 2026, 7:21. Von Michael Z. (Zwilla) am 3. Dezember 2026 als Screenshot mit Link eingebracht, „als Inspiration und als Quelle“. Inhalt nur aus dem Screenshot übernommen; die Seite auf X wurde nicht abgerufen, der Link zum zitierten Beitrag ist im Screenshot nicht sichtbar. Frei und öffentlich, ohne Patentanspruch.

**Beobachtung (laut Screenshot):** Bridgets eigene BRC-100-Wallet läuft als iPhone-App und auf dem Mac mit demselben Schlüssel; beide lesen dieselben Datensätze von ihrem Speicherserver und stimmen deshalb immer überein („Same key, same records. No syncing.“). Speicher: „wallet-toolbox · MySQL · Google Cloud“. Schlüssel: „The seed lives in the Keychain on each device, behind my passcode on the iPhone, kept off iCloud backups. Never in a file.“ Oaker dazu: Das sei eines der Probleme heutiger BRC-100-Wallets; nötig sei ein Unternehmen, das cloudbasierte Wallet-Daten für sehr viele Nutzer pflegen kann.

**Kern für BCAFS:** Schlüssel und Datensätze trennen. Der Schlüssel bleibt auf dem Gerät; die Datensätze liegen auf einem Speicher, den der Nutzer wählt oder selbst betreibt. Mehrere Geräte sehen so denselben Zustand ohne eigenen Abgleich. Gegenthese zu Oaker: nicht **ein** Unternehmen, sondern austauschbare Speicher – eigener Server, bezahlte Hosts (IDEA-028), lokale Kopie (IDEA-031). Der Zustand wird über History Book und Replay geprüft (IDEA-001), nicht dem Server geglaubt.

**Schon vorhanden:** Die wallet-toolbox kennt mehrere Speicheranbieter mit einem aktiven und weiteren Backup-Speichern. In bsv-desktop (Fork Zwilla/bsv-desktop, Version 0.8.13) wird der entfernte Speicher als `StorageClient` eingebunden ([WalletContext.tsx:972](https://github.com/Zwilla/bsv-desktop/blob/06e4befdca2de06eec7c206b517bbd5be202c203/src/lib/WalletContext.tsx#L972)), Backup-Speicher einschließlich `LOCAL_STORAGE` folgen ([:987–1003](https://github.com/Zwilla/bsv-desktop/blob/06e4befdca2de06eec7c206b517bbd5be202c203/src/lib/WalletContext.tsx#L987-L1003)). BCAFS: eigene Kopie und Archiv-Hosts ([RFC-0300 §13a](https://github.com/Zwilla/BCAFS/blob/c20a08db939d6dbd9cad1228eeb913add1361c83/RFC/RFC-0300.md#L314-L333), Regeln 1 und 2).

**Bedenken:** (1) Derselbe Seed auf zwei Geräten verdoppelt die Angriffsfläche; die HUSKY-Regel „heißes Gerät = nur Testnet“ (Projektstatus, offener Punkt 2) steht dagegen. (2) Der Speicherserver sieht Metadaten: Ausgaben, Beträge, Gegenparteien (IDEA-023). (3) Geben zwei Geräte gleichzeitig aus, muss der Speicher den Konflikt auflösen [unsicher, nicht geprüft]. (4) Ein einzelner Server ist ein Ausfallpunkt, ein einzelnes Unternehmen wäre ein Gatekeeper; das widerspricht dem Selbstständigkeitstest von IDEA-031. (5) „Never in a file“: Die Wiederherstellung nach Verlust aller Geräte muss gesondert geregelt sein (IDEA-012).

**Vorschlag / Offen:** Gerätschlüssel je Gerät statt Kopie des Seeds (IDEA-007); Wallet-Datensätze verschlüsselt ablegen (IDEA-015) und auf mehrere Speicher verteilen; Abnahmekriterium wie in IDEA-031: Speicherserver weg, Wallet aus lokaler Kopie und Kette wiederherstellbar. Ob „Vela“ quelloffen ist und wie dort Konflikte behandelt werden, ist nicht geprüft [unsicher].

**Quellen:** Oaker (@cloudsay) auf X, 29. November 2026 ([x.com/cloudsay/status/2126924572389961773](https://x.com/cloudsay/status/2126924572389961773)), darin zitiert Bridget (@hbgnostic), „Vela“; Screenshot von Michael Z. (Zwilla), 3. Dezember 2026. [bsv-desktop WalletContext.tsx](https://github.com/Zwilla/bsv-desktop/blob/06e4befdca2de06eec7c206b517bbd5be202c203/src/lib/WalletContext.tsx#L965-L1010). [RFC-0300 §13a](https://github.com/Zwilla/BCAFS/blob/c20a08db939d6dbd9cad1228eeb913add1361c83/RFC/RFC-0300.md#L314-L333).

---

## 7. Autorisierung und ökonomische Erweiterungen

### IDEA-017 – Zeitlich begrenzte Rechte (Lease)

**Herkunft:** Repo – RFC-0405/Lease-Template. Dialog – allgemeine temporäre Rechte.

**Kern:** Zugriff oder ein exklusives Protokollrecht wird für ein definiertes Zeitfenster vergeben. RFC-0405 beschreibt ein Lease mit den Script-Pfaden `release`, `extend` und `expire`.

**Nutzen:** Temporäre Gerätefreigaben, Zugriffsrechte, Ressourcenreservierung, Lizenzierung und Maschinenaufträge.

**Offen:** Konsens- versus Anwendungsgarantien, absolute Zeitregeln, Reorg-Verhalten, Konflikte zwischen Leases, Gebühren, Testnet-Validierung und Replay. Exklusivität bezieht sich auf das protokollierte Recht, nicht auf die physische Unmöglichkeit einer Klartextkopie. Ablauf eines Rechts bewirkt nicht automatisch eine On-Chain-Transaktion.

**Quellen:** [RFC-0405](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0405.md), [Lease-Template](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/Lease-Template-RFC-0405.md).

### IDEA-018 – Redelivery und Wiederherstellung von Zugriffsrechten

**Herkunft:** Repo – RFC-0404; externe Grundlage: BRC-369. Dialog – generisches Redelivery-Modell.

**Kern:** Eine frühere Berechtigung beziehungsweise ein Kauf kann überprüfbar erneut zur Auslieferung eines verschlüsselten Objekts oder Schlüssels führen, ohne den Kauf erneut abzuwickeln.

**Nutzen:** Gerätewechsel, Neuinstallation, Datenverlust, Kundenrechte und Wiederherstellung erworbener Inhalte.

**Offen:** Aktuelle Berechtigung verifizieren, alte versus neue Empfängerkeys, sichere erneute DEK-Übergabe, Ausfall des Herausgebers und verfügbare Backups. Ohne verfügbaren DEK oder Recovery-Wrap ist Redelivery nicht garantiert.

**Quelle:** [RFC-0404](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0404.md), Draft v0.1.

### IDEA-019 – Ökonomische Autorisierung als optionales Modul

**Herkunft:** Repo – RFC-0402 und Kauf per Bestellvertrag; externe Grundlagen: x402/BRC-121. Dialog – modulare Maschinenökonomie.

**Kern:** Zahlungen und Dateisystemregeln werden getrennt. Ein optionaler Zahlungsnachweis beziehungsweise `settlement_ref` kann eine autorisierte Leistung auslösen. x402 oder BRC-121 sind mögliche Integrationswege, keine Voraussetzungen des Kerns.

```text
Interesse → optionaler Vertrag/Zahlung → Berechtigung → Leistung
```

**Nutzen:** Micropayments, API-Zugriff, KI-Agenten, Maschinenökonomie und flexible Abrechnung ohne Kopplung aller Anwendungen an dasselbe Zahlungssystem.

**Offen:** Bindung von Zahlungsnachweis, Angebot, Empfänger, Betrag und Leistung; Replay-Schutz; Erstattungen; Ausfallverhalten und faire Abwicklung. Ein Zahlungsbeweis allein beweist keine Leistungserbringung.

**Quellen:** [RFC-0402](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0402.md), [Kauf per Bestellvertrag](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/payments/Kauf-per-Bestellvertrag.md), [Projektstatus 01.12.2026, Abschnitt 1](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md) (Fundstelle der Grenze Dateisystem/Zahlung; aktueller Stand: [Projektstatus 03.12.2026](https://github.com/Zwilla/BCAFS/blob/4d4001d8297fd85fd05130a2adfea4790c637a67/Entwicklungsstand/Projektstatus/Projektstatus_03-12-2026_003.md)).

### IDEA-036 – Abo und Strom-Bezahlung mit frei wählbarer Einheit

**Herkunft:** Michael Z. (Zwilla), im Projekt am 6. Dezember 2026 („Jemand macht ein Abo und ich kündige es. Der Benutzer kündigt es oder den Dienst gibt es nicht mehr.“). Frei und öffentlich, ohne Patentanspruch.

**Kern:** Bezahlt wird nie für lange Zeit im Voraus, sondern **je Einheit im Voraus** über einen einseitigen Zahlungskanal: Der Kunde legt den Betrag einer Periode in einen 2-von-2-Output und erhält vorab eine signierte Rückerstattung, gültig ab Block `T`. Je Einheit gibt er dem Anbieter eine neue, höhere Zahlung (steigende Version, nur die letzte gilt). Kündigen heißt aufhören. **Abrechnungsregel (Michael Z.):** Die angefangene Einheit wird immer berechnet; eine Kündigung wirkt ab der nächsten Einheit. Fälle: Kunde kündigt (zahlt bis zur letzten Einheit), Anbieter kündigt (sendet die letzte Zahlung, Rest geht zurück), Dienst verschwindet (Kunde holt ab `T` alles zurück; seine Daten liegen ohnehin bei ihm, ADR-0008). **Grenze:** Anteilig nach Höhe lässt sich auf der Kette allein nicht abrechnen: Das Script sieht nur `nLockTime`, eine Untergrenze; ein zurückdatiertes `nLockTime` zahlte null. Der Anbieter muss vor `T` senden; die Rückerstattung ist bis `T` nicht final (Teranode nimmt sie vorher nicht an).

| Einheit | Für | Uhr | Zahlung je Einheit |
|---|---|---|---|
| Block | Menschen, Abo | Kette, objektiv; Blockzeit schwankt um 10 Minuten | signierte Kanal-Transaktion |
| Tick (bis Millisekunde) | Agenten, Datenströme | Anbieter; Schutz durch Vorauszahlung je Tick | Glied einer Hash-Kette (PayWord, Rivest/Shamir 1996), dazu Zwischenabrechnung |
| Anfrage | Agenten, APIs | – | Zahlung je Aufruf (x402/BRC-121, IDEA-019) |

**Sicht eines Agenten (Claude, 6. Dezember 2026):** Abrechnung je Anfrage oder Ergebnis statt je Zeit; Preis vor dem Aufruf bekannt; signierte Quittung je Leistung; Obergrenze und Widerruf beim Menschen, nicht beim Agenten; keine Zahlung für Fehlantworten.

**Offen:** Prüfung beim Schließen einer Hash-Kette im Script (keine Schleifen; Obergrenze ausrollen oder Zwischenabrechnung); Wallet-Erlaubnis für automatisches Signieren (Höchstbetrag, Takt, Anbieter, Widerruf); Quittungsformat; Messung in P3-A.

**Quellen:** Michael Z. (Zwilla) im Projekt, 6. Dezember 2026; RFC-0405 (Lease, `extend`, `expire`); IDEA-019, IDEA-028; R. L. Rivest, A. Shamir, „PayWord and MicroMint“, 1996.

---

## 8. Anwendungen und Integration

### IDEA-020 – Verifizierbare Softwareverteilung

**Herkunft:** Dialog – frühere BCA-Diskussion von Miguel und ChatGPT zur Absicherung von Softwarebibliotheken; Repo – RFC-0100/0102/0300 als technische Bausteine.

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

**Grundlagen:** [RFC-0100](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0100.md), [RFC-0102](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0102.md), [RFC-0300](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/RFC-0300.md). Die konkrete Softwaredistributionsarchitektur ist eine projektübergreifende Ableitung.

### IDEA-033 – Software-Lieferkette über BCAFS

**Herkunft:** Michael Z. (Zwilla) – zwei eigene Beiträge auf X als @NixNutz24 am 16. Juni 2026: Ausgangsbeitrag um 10:41 (Begleittext) und Antwort um 10:45 (sieben Schritte), Uhrzeit Europe/Berlin, aus den Beitrags-IDs abgeleitet; im Projekt eingebracht am 5. Dezember 2026. Verfeinert IDEA-020. Frei und öffentlich, ohne Patentanspruch.

**Kern (sieben Schritte laut Beitrag):** (1) Der Entwickler kontrolliert einen Bitcoin-Schlüssel. (2) Er leitet eine IPv6-Verteiladresse ab oder zertifiziert sie (BCA). (3) Er signiert die Paket-Metadaten. (4) Die Metadaten enthalten die Hashes der Paketdateien und die zugelassenen Mirrors. (5) Ein minimaler Anker kommt auf die Kette. (6) Paketmanager prüfen Bitcoin-Signatur, Adresszertifizierung, Paket-Hash, Update-Linie und Widerrufsstatus. (7) Der Downloadort wird bedeutungslos, solange Hash und Signatur stimmen. Begleittext: Pakete, Metadaten und Binärdateien liegen beliebig (Server, IPFS, Arweave), nur der Anker ist auf der Kette.

**Abbildung auf BCAFS:**

| Schritt im Beitrag | BCAFS |
|---|---|
| Paket und Release | Objekt; je Version eine `UPDATE_OBJECT`-Seite; `manifest_ref` auf das Manifest mit den Datei-Hashes (RFC-0100, RFC-0300) |
| Update-Linie | Kette im History Book, geprüft per Replay (RFC-0300 §10) |
| Wechsel des Maintainers | `TRANSFER_OBJECT`, öffentlich sichtbar |
| Schlüssel verloren | `RECOVERY` nach `R` |
| Widerruf | `DELETE_OBJECT`; Schlüsselwiderruf (IDEA-011, PQ-Widerruf) |
| Mirrors | Hosts nach RFC-0105, Prüfung über `cipher_hash` |
| zertifizierte Adresse | BCA (IDEA-024), optional und standardmäßig aus ([RECHTE-DRITTER.md](../RECHTE-DRITTER.md)); **die Lieferkette funktioniert ohne BCA**, BCA dient nur der Zurechenbarkeit der Mirrors (Beschluss 5.12.2026, IDEA-024) |

**Nutzen:** Integrität der Auslieferung unabhängig vom Ort; kein zentrales Transparenzlog nötig, die Kette übernimmt diese Rolle; Maintainer-Wechsel und Update-Linie für jeden nachprüfbar.

**Bedenken (Claude, 5. Dezember 2026):** (1) Viele Lieferkettenangriffe kommen mit gültiger Signatur: bösartiger oder übernommener Maintainer, gestohlene Zugangsdaten, kompromittiertes Build-System. Signatur und Adresse beweisen, wer veröffentlicht hat, nicht was der Code tut. Geschlossen werden manipulierte Mirrors, kompromittierte Registries und Man-in-the-Middle; „nahezu unmöglich“ ist zu stark. (2) Schlüssel aus der Alltags-Wallet: Wer ihn stiehlt, signiert gültige Schad-Updates; nötig sind Rollenschlüssel (IDEA-007), Offline-Signer (IDEA-009), Rotation und Widerruf (IDEA-011), möglichst Mehrfachsignatur. (3) BCA trägt zur Integrität wenig bei (Schritt 7 macht den Ort bedeutungslos); es authentisiert den Endpunkt und macht Mirrors zurechenbar. (4) Rollback und Freeze: Eine alte, gültig signierte Version oder zurückgehaltene Updates erkennt nur, wer frische Daten von der Kette hat (IDEA-005, DEC-001). (5) Anker ist nicht Archiv: Nachweise (Transaktion und Merkle-Pfad) und Pakete müssen aufbewahrt werden (RFC-0300 §13a); der Hash sichert Unverfälschtheit, nicht Verfügbarkeit. (6) BCA-Nutzungsrechte offen (Issue #5); seit dem Beschluss vom 5.12.2026 nicht mehr blockierend, weil BCA optional ist. (7) IPv6: Der Anbieter muss die Interface-ID wählen können; Umnummerierung ändert die Adresse.

**Offen:** Vergleich mit TUF, in-toto, Sigstore/Rekor (wie IDEA-020); reproduzierbare Builds und Provenance; Format der Metadaten (Rollen, Ablaufzeit, Mirrors); Abhängigkeiten zwischen Paketen; Mehrfachsignatur für Releases; Anbindung an bestehende Paketmanager (npm, crates).

**Quellen:** @NixNutz24 (Michael Z. (Zwilla)) auf X, 16. Juni 2026: [Ausgangsbeitrag](https://x.com/NixNutz24/status/2066803241967313350), [sieben Schritte](https://x.com/NixNutz24/status/2066804355571810810); IDEA-020; Diskussion zu BCA, CGA (RFC 3972, RFC 4982) und BRC-223 im Projekt am 4. und 5. Dezember 2026.

### IDEA-034 – Gerätesteuerung über das History Book

**Herkunft:** Michael Z. (Zwilla), im Projekt am 5. Dezember 2026, als Weiterführung seines Vorschlags zur Nebula-Cloud (Zyxel), veröffentlicht auf X als @NixNutz24 am 30. September 2026 um 22:09 UTC (1. Oktober 2026, 00:09 Uhr Berlin; aus den Beitrags-IDs abgeleitet). Frei und öffentlich, ohne Patentanspruch.

**Kern:** Jeder Auftrag an ein Gerät ist eine Seite im History Book des Geräts (RFC-0300). **Wiederholschutz über die Version:** Das Gerät spult sein Buch per Replay zurück und prüft allein aus dem Dateisystem, ob der Auftrag schon da war. Ausgeführt wird nur eine gültig signierte Seite, deren `prev_page_hash` auf die aktuelle Spitze zeigt. Weil jede Seite den Output der Vorseite ausgibt und ein Output nur einmal ausgegeben werden kann, gelten nie zwei Aufträge auf dieselbe Vorseite. Das Buch ist zugleich das vom Gerät geprüfte Audit-Log. Die Cloud transportiert, das Gerät entscheidet.

**Abgestufte Absicherung nach Auftragsklasse** (Vorgabe Michael Z.: wie bei einem Verwahrer, nicht für jeden Auftrag, sondern wo sinnvoll oder gesetzlich gefordert): Die GENESIS-Seite des Geräts legt je Klasse fest, was verlangt wird, z. B. „sicherer machen“ (1 Signatur, sofort), „kritisch“ (2 von 3 Signaturen, zweiter Faktor, Bestätigung im Block), „Richtlinie ändern“ (höchstes Quorum und Wartezeit für ein Veto). Unbekannte Klasse: die strengste (fail-closed). Zweiter Faktor optional als 6-stelliger Code nach HOTP/TOTP (RFC 4226, RFC 6238), abgeleitet aus einem Geheimnis und dem Hash der Buchspitze, damit kein Code zweimal gilt; mit Grenze für Fehlversuche. Wo eine Vorschrift Mehrfachfreigabe verlangt, wird sie als Auftragsklasse abgebildet.

**Grenze zwischen Replay und Script (RFC-0300 §16a):** Der Replay entscheidet, was eine Ausgabe bedeutet; nur das Script entscheidet, ob ausgegeben werden kann. Mehrfachsignaturen in der Seite (Replay) verhindern, dass ein Auftrag ohne Quorum **ausgeführt** wird. Sie verhindern nicht, dass ein Dieb mit einem Einzelschlüssel den Output **verbraucht** und das Buch damit dauerhaft blockiert; auch Recovery hilft dann nicht, weil der Output der letzten gültigen Seite schon verbraucht ist. Dafür ist Mehrfachsignatur im Script nötig (P2-B); Auslöser siehe RFC-0300 §16a.

**Bedenken (Claude, 5. Dezember 2026):** (1) Wird der Speicher des Geräts auf einen alten Stand zurückgesetzt, nimmt es einen alten Auftrag erneut an; Gegenmittel: Spitze gegen die Kette prüfen (Header, Merkle-Beweis) oder ihren Hash in einem nur vorwärts beschreibbaren Bereich halten [unsicher, ob Nebula-Hardware das bietet]. (2) Offline prüft das Gerät nur gegen den lokalen Stand. (3) Vor dem Block gilt „zuerst gesehen“; kritische Aufträge erst nach Bestätigung ausführen. (4) Aufträge brauchen eine Ablaufzeit. (5) Ein 6-stelliger Code ist ein zweiter Faktor, kein Ersatz für die Signatur; das Geheimnis ist symmetrisch. (6) Welche Vorschrift im Einzelfall Mehrfachfreigabe verlangt, ist nicht geprüft.

**Offen:** Format der Auftragsklassen in der GENESIS-Seite; Wartezeiten; Struktur von `recovery_authority` und Mehrfachsignatur im Script (P2-B); Anbindung an Geräteschlüssel in Hardware.

**Quellen:** Michael Z. (Zwilla) im Projekt, 5. Dezember 2026; Nebula-Beitrag von @NixNutz24 auf X, 30. September 2026 UTC ([1](https://x.com/NixNutz24/status/2105419853632852096), [2](https://x.com/NixNutz24/status/2105424704555160046)); RFC-0300 §10, §16a; IDEA-033.

### IDEA-021 – Browser als schlüsselarmer Client

**Herkunft:** Repo – Browser-Konzept, HUSKY/SESAM. Dialog – Übertragung auf andere schlüsselarme Clients.

**Kern:** Der Browser erhält keine langfristigen privaten Besitz- oder Zahlungsschlüssel. Ein externer Signer autorisiert Sitzungen. Daten können an einen öffentlichen Sitzungskey verschlüsselt und erst bei Bedarf freigegeben werden.

**Nutzen:** Reduzierte Auswirkungen eines Diebstahls gespeicherter Browserdaten; klare Trennung zwischen Darstellung, Autorisierung und Signatur.

**Offen:** Ein aktiver kompromittierter Browser kann Klartext und temporär geladene DEKs während der Anzeige abgreifen. QR-Phishing, Extension-Sicherheit, vertrauenswürdige Signer-Anzeige, Passkey-PRF-Support und Schutz temporärer Speicher sind gesondert zu behandeln.

**Quelle:** [Browser-Erweiterung, Teil 1](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme.md), [Teil 2](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Browser-Erweiterung/Readme-Teil-2.md), Konzept v0.5.

### IDEA-022 – Native Betriebssystemintegration

**Herkunft:** Repo – Kernel-Modul-Konzept; externe Grundlage: Linux FUSE/VFS. Dialog – gestufte Integration.

**Kern:** BCAFS-Objekte sollen über eine Dateisystemschnittstelle verfügbar werden. Das Repository beschreibt ein Kernel-Modul mit Lesepfad im Kernel und Vertrauensprüfung im Daemon; der Projektstatus empfiehlt zunächst FUSE.

**Nutzen:** Bestehende Anwendungen können verifizierte Objekte wie Dateien verwenden, ohne die Blockchain-Logik selbst zu implementieren.

**Offen:** FUSE-Prototyp, VFS-Semantik, Offline-/Cache-Verhalten (lokale Ablage und Offline-Souveränität: IDEA-031), Schreibkonflikte, Ressourcenlimits, Rechteprüfung und sichere Trennung zwischen Kernel und Userspace. Erst nach stabiler Userspace-Implementierung über ein Kernel-Modul entscheiden.

**Quellen:** [Kernel-Modul](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Kernel-Module/Readme.md), [Projektstatus 01.12.2026, Abschnitt 3](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/Entwicklungsstand/Projektstatus/Projektstatus_01-12-2026_002.md) (Fundstelle der FUSE-Empfehlung; aktueller Stand: [Projektstatus 03.12.2026](https://github.com/Zwilla/BCAFS/blob/4d4001d8297fd85fd05130a2adfea4790c637a67/Entwicklungsstand/Projektstatus/Projektstatus_03-12-2026_003.md)).

### IDEA-023 – Datenschutz als eigenständige Protokolldimension

**Herkunft:** Repo – Bedrohungsmodell passiver Mithörer. Dialog – querschnittlicher Datenschutz und erweiterte Bedrohungsanalyse.

**Kern:** Nachweisen statt offenlegen. Vertrauliche Inhalte bleiben verschlüsselt außerhalb öffentlich lesbarer Historien. Auch Metadaten sind zu schützen.

**Nutzen:** Vermeidung unnötiger Veröffentlichung von Identitäten, privaten Inhaltsreferenzen und Beziehungen zwischen Teilnehmern.

**Offen:** On-Chain-Korrelation, DNS/SNI, IP-Adressen, Paketgrößen, Timing, bekannte Chiffrate, öffentliche Schlüsselverknüpfungen und Zugriffsmuster. Mögliche Maßnahmen sind verschlüsselte Metadaten, domänengetrennte Pseudonyme, Padding, geeignete Relay-Strategien und selektive Offenlegung. Zero Knowledge ist eine spätere Option, kein bereits umgesetzter Schutz.

**Quelle:** [Bedrohungsmodell: passiver Mithörer](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/docs/security/Bedrohungsmodell-passiver-Mithoerer.md).

### IDEA-026 – Selbstbeschreibende Protokolle und reproduzierbare Testvektoren

**Herkunft:** Repo – README, Testumgebungen, Testvektoren. Dialog – projektübergreifende Konformitätsanforderungen.

**Kern:** Spezifikationen, Manifeste, Referenzcode und Testvektoren werden gemeinsam gepflegt. Langfristig sollen BCAFS-RFCs selbst als BCAFS-Objekte publiziert werden.

**Nutzen:** Überprüfbare Spezifikationsversionen, interoperable Implementierungen, unabhängige Gegenproben und reproduzierbare Entwicklungsentscheidungen.

**Offen:** Vertrauenswürdiger Bootstrap, versionierte Tests, unabhängige Implementierungen, negative Testfälle, Fuzzing, CI, nachvollziehbare Release-Signaturen und dokumentierte Sicherheitsannahmen. Ein bestandener lokaler Interpreter-Test beweist keine Sicherheit unter realen Netzwerkbedingungen.

**Quellen:** [README](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/README.md), [Testumgebungen](https://github.com/Zwilla/BCAFS/tree/02461e3aed4a643eaefb16d62dab1c28721c797c/Testumgebungen), [Testvektoren](https://github.com/Zwilla/BCAFS/blob/02461e3aed4a643eaefb16d62dab1c28721c797c/RFC/Testvektoren.md).

### IDEA-037 – Die Schreibmaschine: Code als Kette inhaltsadressierter Blöcke

**Herkunft:** Michael Z. (Zwilla), im Projekt am 16. Dezember 2026. Ausgearbeitet in [Die Schreibmaschine](Die-Schreibmaschine-Code-als-adressierte-Bloecke.md) (dort der O-Ton). Frei und öffentlich, ohne Patentanspruch.

**Kern:** Quellcode wird nicht als Datei gespeichert, sondern als geordnete Liste von Inhaltsadressen (Manifest, RFC-0100/0103). Hinter jeder Adresse liegt ein Block (RFC-0101, RFC-0102); das Programm ist die Zusammenkettung der Blöcke in Manifest-Reihenfolge. Gleicher Inhalt ergibt dieselbe Adresse und denselben Block. Beim Speichern zerlegt die „Schreibmaschine“ den Code, beim Lesen zeigt ein dezenter grüner Rahmen je Funktion die Adresse. Die Platte wird dafür als besitzergebundener, inhaltsadressierter Block-Store eingerichtet (`format ssd --bcafs --xpub … --blocksize …`).

**Nutzen:** Eine untergeschobene Funktion hat eine andere Adresse und passt nicht ins verankerte Manifest; Echtheit und Herkunft des Codes sind ins Format eingebaut. Neue Versionen verwenden vorhandene Blöcke wieder. Grenze: Das sichert den Code, nicht einen kompromittierten Host zur Laufzeit.

**Referenzimplementierung / Tests:** [`Testumgebungen/schreibmaschine/`](../Testumgebungen/schreibmaschine/README.md), Gegenprobe `tools/schreibmaschine_gegenprobe.py` (17. Dezember 2026). Token-Ebene: Rückbau byte-identisch, gefälschte, fehlende und vertauschte Blöcke werden erkannt (15/15, Python 6/6). **Befund:** Auf Token-Ebene ist das Manifest 19-mal so groß wie der Quelltext (4 842 zu 252 Byte). Token taugen damit nicht als alleinige Speichereinheit; mehrere Ebenen (Funktions-Manifeste) sind nötig.

**Offen:** Granularität und Ebenen; Formatierung und Kommentare als Inhalt; Deduplizierung gegen Verschlüsselung je Besitzer (IDEA-023); Müllabfuhr unerreichbarer Blöcke; eigener ObjectID-Typ für Code-Blöcke (RFC-0102); Aufnahme der Platte ins Register ([ADR-0028](../docs/decisions/0028-bcafs-enroll-v1-record-platte-aufnehmen.md), Entwurf).

**Quellen:** Michael Z. (Zwilla) im Projekt, 16. Dezember 2026; RFC-0100, RFC-0101, RFC-0102, RFC-0103; IDEA-013, IDEA-014, IDEA-020, IDEA-033.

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
  O --> S[Beweisarchiv / UHRP]
  S -. optional .-> M[Storage-Markt / Prüfungen]
  I -. optional .-> P[Zahlungsnachweise]
  R --> K[Identität / Schlüssel / Delegation]
  H --> K
  Q --> K
  O --> K
  K --> N[BCA / IPv6-Authentisierung]
  H --> V[Bitcoin-Verankerung / SPV / Status]
  K --> V
```

BCA ist ein möglicher, **optionaler** Netzwerkidentitätsbaustein, kein zwingender Transport für sämtliche Anwendungen (Beschluss Michael Z. (Zwilla), 5. Dezember 2026: „BCA ist für BCAFS nicht tragend, sondern ein optionales Zusatzmodul. Integrität und Besitz beruhen allein auf Signatur, Hash und Replay.“) BCAFS muss auch über alternative authentisierte Transporte verwendbar bleiben, wenn die jeweiligen Protokollregeln dies zulassen.

### Modulgrenzen

| Arbeitsbezeichnung | Verantwortlichkeit | Relevante Ideen |
|---|---|---|
| Identity | Identitäten, Delegation, Rotation, PQ-Migration | 007, 008, 010, 011 |
| Signer | Lokale/Offline-Signaturen und sichere Aufträge | 009 |
| Ledger State | Ereignisse, Zustandsketten, Replay, aktuelle Statusprüfung | 001, 002, 003, 005, 006 |
| Recovery | Unabhängige Wiederherstellung und Zeitregeln | 012 |
| Discovery | Flüchtige Interessen und Quellenfindung | 004, 016 |
| Storage / Archive | Retention, Beweisarchive, Host-Erneuerung, lokale Ablage | 016, 027, 031 |
| Storage Market (optional) | Angebote, Aufbewahrungsverträge und Stichproben | 028, 029 |
| Object Integrity | Content Addressing, Manifeste, Verschlüsselung, Komposition | 013, 014, 015, 025 |
| Authorization | Rechte, Leases, Redelivery | 017, 018 |
| Network Identity | BCA-gebundene Endpunkte und authentisierter Transport | 024 |
| Privacy | Datenminimierung und Metadatenschutz über alle Module | 023 |
| Settlement | Optionale Abrechnung und Gebührenfinanzierung | 019, 030 |
| Software Distribution | Release-Manifeste, Publisher-Identität, austauschbare Mirrors | 020 |
| Clients | Browser als schlüsselarmer Client, Betriebssystemintegration (FUSE, später Kernel), Offline-Betrieb | 021, 022, 031 |
| Conformance | Spezifikationen, Testvektoren und Gegenproben | 026 |

## 10. Offene Sicherheits- und Architekturentscheidungen

| ID | Entscheidung | Priorität | Betroffene Ideen |
|---|---|---|---|
| DEC-001 | Wie beweisen Clients den aktuellen Status und nicht nur historischen Einschluss? | P0 | 001, 005, 011 |
| DEC-002 | Wie erkennen Clients fehlende Historieneinträge und widersprüchliche Indizes? | P0 | 001, 003 |
| DEC-003 | Welche Zustandsübergänge werden im Script erzwungen und welche nur im Replay? Teilantwort: Tabelle in RFC-0300 v0.5 §16a (15 Regeln mit Datei:Zeile). Seit 5.12.2026 17 Regeln, dazu die Grenze zwischen Replay und Script und die Auslöser für P2-B. | P0 | 001, 003, 012, 017 |
| DEC-004 | Wie überlebt eine Identität einen Bruch von secp256k1 einschließlich Widerruf? Teilantwort seit `0e36bca`: Widerrufssperre im Script (PQ-Skizze §8.2, im Interpreter 13/13 inkl. hybrider Form und nachgestelltem Wettlauf, `470b84f`) und Widerrufsregel für Verifizierer (§8.1). Einstufung laut Risikoanalyse (Verfasser: Michael Z. (Zwilla)): Hoch, Wahrscheinlichkeit gering für neue Registrierungen. **Offen:** Altregistrierungen ohne `revoke_hash`; Wettlauf nach Offenlegung von `r` (§8.2 Punkt 3). | P0 | 010, 011 |
| DEC-005 | Wie werden Root-, Owner-, Device-, Session- und Recovery-Schlüssel getrennt? | P0 | 007, 008, 012 |
| DEC-006 | Welche Rechte und Formate gelten für BCA; welche Patentrechte sind zu klären? Nur für das optionale Modul; blockiert nichts (Beschluss 5.12.2026). | P2 | 024 |
| DEC-007 | Wie werden Reorganisationen und verschiedene Bestätigungstiefen verarbeitet? | P0 | 001, 005, 006 |
| DEC-008 | Welche Inhalte und Metadaten dürfen öffentlich verankert werden? | P0 | 013, 014, 023 |
| DEC-009 | Wie bleiben Off-Chain-Daten, historische Beweise und DEKs verfügbar? | P0 | 015, 016, 018, 027 |
| DEC-010 | Wie wird die Recovery-Instanz selbst abgesichert und ersetzt? | P0 | 012 |
| DEC-011 | Welche Missbrauchsabwehr benötigt das Interest Book? | P1 | 004 |
| DEC-012 | Welche Anwendungsrechte sind wirklich widerrufbar? | P1 | 015, 017, 018 |
| DEC-013 | Welche existierenden BRCs und Industriestandards werden unverändert verwendet? | P1 | alle |
| DEC-014 | Welche gemeinsamen Request-, Zertifikats- und Manifestformate gelten? | P1 | 007, 009, 014 |
| DEC-015 | Welches Archivformat und welche Freshness-/Vollständigkeitsnachweise gelten für Replay? Teilantwort: RFC-0300 Punkt 6a; Lückenlosigkeit beweisbar, Aktualität der Spitze bleibt Behauptung bis zur Prüfhöhe. | P0 | 001, 005, 027 |
| DEC-016 | Wie werden Storage-Angebote, Vertrag, Challenge und Zahlung verbindlich gekoppelt? | P1 | 028, 029 |
| DEC-017 | Wie werden tatsächliche Host-Unabhängigkeit, Retention und Wiederanlauf erprobt? | P1 | 016, 027, 029 |
| DEC-018 | Welche Gebühren- und Ersetzungsregeln sind auf realen BSV-Knoten nachgewiesen? | P1 | 012, 030 |

## 11. Empfohlene Reihenfolge der Weiterentwicklung

### Phase A – Gemeinsame Sicherheitsgrundlagen

- [ ] Stabile Identität und versionierte Zustände formal trennen.
- [ ] Schlüsselrollen, Delegation, Widerruf und unabhängiges Recovery festlegen.
- [ ] Verifikationsmodell für Header, Merkle-Beweis, aktuellen Status und vollständige Historie definieren.
- [ ] PQ-Migrationsmodell einschließlich Schutz des Widerrufspfades entwerfen.
- [ ] Bedrohungsmodell für aktive Angreifer, kompromittierte Clients und Metadaten ergänzen.
- [ ] BCA-Nutzungsrechte und technische Spezifikation klären (nur für das optionale Modul, IDEA-024).
- [ ] Archivpaket, eigene Kopie, Status- und Vollständigkeitsprüfung als Grundlage des Replay definieren.

### Phase B – Interoperable Protokollbausteine

- [ ] Generischen History-Book-Zustandsautomaten aus RFC-0300 abstrahieren.
- [ ] Kanonische Formate, Domain Separation und Zustandsübergänge spezifizieren.
- [ ] Reorg-, Recovery- und Konflikttests erstellen.
- [ ] Offline-Signer-Schnittstelle und Geräte-/Sitzungszertifikate definieren.
- [ ] Manifest-/Content-Addressing-Pipeline und RFC-0105-Speicherauflösung integrieren.
- [ ] Archiv- und Host-Ausfall, Restore, Range-Requests und Locator-Testvektor prüfen.
- [ ] Testnet-Läufe für History Book und Lease einschließlich Gebührenreserve und Pinning durchführen.
- [ ] Testvektoren mit mindestens zwei unabhängigen Implementierungen gegenprüfen.

### Phase C – Anwendungen

- [ ] Interest Book mit abgesichertem Discovery-Protokoll prototypisieren.
- [ ] Verifizierbare Softwareverteilung als Referenzanwendung entwerfen.
- [ ] Lease- und Redelivery-Abläufe unter realistischen Netzwerkbedingungen testen.
- [ ] Browser-Client und später FUSE-Integration prototypisieren.
- [ ] Optionale Zahlungsintegration separat erproben.
- [ ] Storage-Mempool, Stichproben und Gebührenfinanzierung getrennt prototypisieren; CPFP nicht voraussetzen.

**Abnahmekriterium:** Ein Baustein wird erst als stabil bezeichnet, wenn Spezifikation, Sicherheitsannahmen, positive und negative Testvektoren, unabhängige Verifikation und bekannte Grenzen dokumentiert sind.

## 12. Entwicklungsstand und Grenzen dieser Bestandsaufnahme

- Das BCAFS-Repository bezeichnet sich als Alpha 0.1.
- Manifest, Chunk-Format und Content Addressing werden im Repository als FINAL bezeichnet; eine Referenz-Chunk-Pipeline und Testvektoren existieren laut Projektstatus. FINAL bedeutet hier den Status des jeweiligen Projekts, keine unabhängige Zertifizierung.
- RFC-0300 v0.4 berichtet 18/18 bestandene Interpreter-Tests (14 Script-Fälle + 4 Builder-Prüfungen) für einen 620-Byte-Seiten-Output; M-01, M-02, Gebührenreserve und Archivierung sind im aktuellen Entwurf berücksichtigt. Testnet bleibt offen.
- Für das Lease-Template berichtet der Projektstatus 18/18 bestandene Interpreter-Tests (16 Script-Fälle + 2 Builder-Prüfungen) und ein 1.159-Byte-Script; Testnet-Prüfung war offen.
- Browser, Kernel, PQ-Registrierung, BCA-Sitzungen und Header-Heartbeat sind überwiegend konzeptionell. P2P und Zero Knowledge sind für später vorgesehen.
- Neu gegenüber v1.0: RFC-0105 v0.1 (UHRP), RFC-0300 v0.4 §13a (Beweisarchive), Storage-Mempool v0.1, Projektstatus 03.12.2026. Der Status meldet zusätzliche Struktur-Negativtests für `bcafs-pack` sowie erfolgreiche AES-/Merkle-Gegenproben.
- Die Grundlage ist die gemeinsame Unterhaltung im Projekt BSV Promotion und die Repository-Auswertung vom 3. Dezember 2026, ergänzt um die genannten neuen Dokumente. Nicht sämtliche Dateien, Commits und Branches wurden im Detail geprüft; manche ergänzenden Dokumente wurden nur über den Projektstatus beziehungsweise den Dateibaum erschlossen.
- Es wurden keine Tests eigenständig ausgeführt, keine kryptografische Implementierung zertifiziert und keine Patentansprüche juristisch geprüft. Quellenlinks innerhalb des Repositorys sind auf den geprüften Commit festgelegt; externe Quellen und Issue #5 sind nicht eingefroren. Die zugrunde liegenden externen Standards wurden in dieser Revision nicht unabhängig auditiert.
- Prioritäten, Modulgrenzen, die 37 Ideen-IDs und Entwicklungsphasen sind Vorschläge dieses Katalogs, keine bereits vom Projekt beschlossenen Standards. Die genaue Zielarchitektur und ihr vorhandener Implementierungsstand sind nicht vollständig bekannt; daher ist der Katalog eine Übernahmematrix, kein abschließender Nachweis noch fehlender Funktionen.

## 13. Pflege des Ideenkatalogs

Neue Ideen sollen unabhängig von ihrem ursprünglichen Repository erfasst werden. Bestehende Ideen behalten ihre ID, auch wenn sie in einen RFC überführt oder verworfen werden.

```markdown
### IDEA-XXX – Titel

- Status: entdeckt | in Prüfung | vorgeschlagen | übernommen | verworfen
- Herkunft: Repo | Dialog | Miguel | weitere ausdrücklich belegte Urheber
- Ursprung: Projekt, Unterhaltung (Datum), Dokument, Commit-SHA
- Externe Grundlagen / Lizenz:
- Abgrenzung: vorhandene Spezifikation | eigene Synthese | neuer Vorschlag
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

Die größte projektübergreifende Chance besteht in der Kombination aus stabiler Identität, überprüfbarer Zustandsentwicklung, delegierten Rechten, Schlüsselrotation und unabhängiger Wiederherstellung. Das History Book liefert das Zustandsmodell, das Interest Book die flüchtige Discovery, Content Addressing die Datenintegrität und Bitcoin die Verankerung. BCA kann die Netzwerkidentität ergänzen. Beweisarchive, UHRP und ein optionaler Storage-Markt adressieren die langfristige Verfügbarkeit, ohne sie allein aus dem Mining abzuleiten. Zahlungen bleiben optional.

BCAFS ist damit eine mögliche Referenzanwendung eines modularen Systems – nicht die notwendige Grenze seiner Architektur.
