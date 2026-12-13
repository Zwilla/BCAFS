# BCAFS / HUSKY ROOT
## Technischer Prüfbericht: BSV Smart Contracts als Grundlage des Genesis-Festplatteneintrags

**Stand:** 13. Dezember 2026  
**Version:** 0.1 – Prüfbericht und Architekturvorschlag, nicht normativ  
**Geltungsbereich:** BCAFS-Dateisystem, Genesis, ROOT-Autoritäten, Hardware-Signaturen, Wegwerfschlüssel, Explorer, Speicher und Vertragsmigration  
**Herkunft:** Architekturvorgaben aus der Unterhaltung des BCAFS-/HUSKY-Projekts mit dem Auftraggeber; Abgleich mit den unten genannten Projektquellen und öffentlichen technischen Spezifikationen.  
**Prüfstatus:** Dokumenten- und Architekturprüfung. Vorhandene Labormessungen ausgewertet, nicht erneut ausgeführt. Keine Blockchain-Transaktion gesendet, keine Produktionsschlüssel verwendet, keine Repositories verändert. Keine formale Verifikation oder vollständige Code-/Sicherheitsauditierung.

---

## 1. Ergebnis und Entwicklungsfreigabe

**BSV ist als Ausführungsplattform für einen UTXO-basierten Genesis- und Autoritätsmechanismus grundsätzlich geeignet.** Es ist möglich, einen Zustandsübergang nicht nur auf seine Signaturen zu prüfen, sondern auch die Form und den Inhalt seines Nachfolge-Outputs zu erzwingen. Dafür muss der tatsächlich ausgeführte Locking Script den Transaktionskontext zuverlässig authentisieren und die erlaubte Folgetransaktion prüfen. [E1–E4]

Für BCAFS sind drei Dinge zu unterscheiden: (1) die unveränderliche Gründung des Dateisystems; (2) die jeweils gültigen, fortschreibbaren Smart Contracts; (3) die außerhalb des Scripts zu erbringende Datenverfügbarkeit, Hardware-Sicherheit und Entschlüsselung. Der Genesis-Eintrag ist der Vertrauensanker für alle drei Ebenen, aber kein ausführbarer Dateisystemtreiber.

Die Prüfung ergab insbesondere:

| Befund | Bewertung |
|---|---|
| UTXO-Zustandsautomaten, Hashes, secp256k1, M-of-N | Grundmechanismen vorhanden; konkreten Covenant testen. |
| P-256 für Android StrongBox und Apple Secure Enclave | Bereits im eigenen BCAFS-Labor untersucht; optimierter Verifikator 158.167 Byte, noch nicht vollständig abgesichert. |
| Wegwerfschlüssel und gleichberechtigtes ROOT-Quorum | Realisierbar als Zustandsmaschine, aber genaue Verbrauchs- und Quorumregeln müssen normiert werden. |
| Post-Quanten-Signaturen in BSV | Experimentelle Mainnet-Demonstrationen für WOTS+ und SLH-DSA veröffentlicht; keine Freigabe für BCAFS. |
| Leserechte, Datenträger, Verschlüsselung, tatsächliche Vernichtung | Nicht allein durch Bitcoin Script erzwingbar. |
| Bestehende RFCs | Teilweise inkompatibel mit dem neuen ROOT-Modell. Änderung erforderlich, nicht einfach unverändert übernehmen. |

**Freigabeempfehlung:** GO für ein isoliertes Genesis-Contract-Labor auf lokalen Wegwerf-Testdaten. NO-GO für einen produktiven, unwiderruflichen Genesis-Eintrag mit echten Daten oder ROOT-Geräten, bis Zustandsübergänge, Signaturverifikation, Schlüsselverlust, Datenzugriff und Wiederanlauf nach Fehlern nachgewiesen sind.

## 2. Abgleich mit dem tatsächlichen Projektstand

Geprüfter BCAFS-Quellstand: Commit `ab57175aeb3906be479de3175fcd7813457a2b73`. Die nachfolgenden Befunde beziehen sich auf die über GitHub gelesenen Dateien, nicht auf einen unbestätigten lokalen Arbeitsstand.

### 2.1 RFC-0300 – History Book

RFC-0300 v0.7 (Draft) unterscheidet bereits Buch-Genesis und Objektketten. Eine Datei bzw. ein Verzeichnis erhält eine eigene Historie. Die Genesis-Kette muss nicht für jede Dateiänderung ausgegeben werden. `book_id` ist der Hash der ersten Genesis-Seite; bei dieser Seite ist das Feld selbst `null`. Die RFC legt auch fest, dass die Berechtigung für `CREATE_OBJECT` in Block h nach dem Genesis-Zustand von Block h−1 ermittelt wird. [P1]

Das ist ein sinnvoller Ausgangspunkt für Parallelität. Die RFC unterscheidet aber ausdrücklich zwischen Bitcoin-Konsens und Replay: Ein Teil der Objektberechtigungen und der Folgezustände wird erst vom BCAFS-Client überprüft. Die vorhandenen Script-Zweige sind daher nicht gleichbedeutend mit einem vollständig konsenserzwungenen Dateisystem.

Konflikt: Die RFC verlangt für nicht beendete Seiten einschließlich Genesis eine `recovery_authority` und `recovery_deadline`. Der neue ROOT-Ansatz ohne Rekonstruktion privater Schlüssel darf nicht unbesehen den bisherigen Einzel- bzw. Notfallberechtigungen untergeordnet werden. Falls Authority-Recovery als Ersetzung eines verlorenen Schlüssels durch verbleibende ROOTs bestehen bleibt, muss sie neu definiert werden. Die Felder einfach zu entfernen würde nach dem alten Replay zur Ablehnung führen.

### 2.2 RFC-0301 – Authority & Recovery Register

RFC-0301 v0.3 vom 7. Dezember 2026 ist nicht normativ. Er definiert bereits ein UTXO-Singleton mit fortgeschriebenem Zustand, Epochennummer, Autoritätswechseln, P-256, OP_PUSH_TX und absoluten Blockhöhen. Der ursprüngliche Zweck umfasst Freigaben von Releases und Signier-Apps, nicht automatisch sämtliche Dateisystemoperationen. [P2]

Bisher: ein aktiver Signierer, drei Wächter, Notfall-Instanz, Heartbeat, Vetos und Fristen. Die Entscheidungen ADR-0015/0016/0017 sehen spezifische Rollen und einen späteren Übergang des History Book auf dieses Register vor. [P3]

Neu: mindestens zwei gleichberechtigte ROOT-Autoritäten bei der Gründung, Erweiterung beispielsweise auf 2-of-3, keine Shamir-Recovery, Wegwerfschlüssel, Hardware-Mischbetrieb. Das ist eine Änderung des Sicherheitsmodells und nicht bloß ein neuer Schlüsseltyp. Ein neuer ADR muss entscheiden, ob RFC-0301 als separates Release-Register weiterbesteht oder durch ein allgemeines ROOT-Register ersetzt bzw. erweitert wird. Notfall-Schlüssel und alte Sonderrechte dürfen nicht als versteckte Umgehung des neuen Quorums erhalten bleiben.

### 2.3 HUSKY ROOT LAB

Der gelesene README-Stand `lab/husky-root` beschreibt Version 0.1.1 (Blob `01cbc71495c9f35f595df7b74f887b96de5c007d`). Der Prototyp erzeugt einen unabhängigen secp256k1-Skalar in der Ledger-Anwendung; er liegt im App-RAM bzw. app-privaten NVM und ist kein undurchsichtiger OS-Key-Handle. Der vorhandene Proof-of-Possession ist absichtlich auf eine Testdomäne begrenzt. Die beschriebenen CI-Ziele sind Nano S Plus und Nano X, nicht der ursprüngliche Nano S. Hardwareverhalten und Upgrade-Persistenz sind laut README nicht nachgewiesen. Shamir/SSKR ist dort noch als geplante Funktion aufgeführt. [P4]

Konsequenz: Keine bestehende Produktions-ROOT voraussetzen. Shamir/SSKR-Planungen entfernen bzw. historisch kennzeichnen. Der alte PoP darf nicht als Genesis-Autorisierung missverstanden werden. Für den ursprünglichen Nano S ist ein eigener, exakt zur Firmware passender Build- und Hardwaretest nötig. [E12]

## 3. Was BSV-Konsens tatsächlich erzwingen kann

| Mechanismus | Durchsetzung und Grenze |
|---|---|
| `OP_CHECKSIG`, `OP_CHECKMULTISIG` | Native secp256k1-Transaktionssignaturen. Kein universeller Verifikator für P-256/P-521. M-of-N allein erzwingt keinen Nachfolge-Contract. |
| `OP_IF`, `OP_VERIFY`, Vergleiche, Rechenoperationen | Verzweigungen und Bedingungen; alle erreichbaren Pfade müssen geprüft werden. Keine unbeschränkten Laufzeitschleifen; Compiler rollen Berechnungen aus. |
| `OP_SHA256`, `OP_HASH256`, `OP_CAT`, `OP_SPLIT` | Hash-Commitments, strukturierte Nachrichten, Merkle-Proofs und weitere Verifikationsalgorithmen. Hash beweist keine Verfügbarkeit oder Eigentümerschaft. |
| Stateful Contract / Covenant | Authentisiertes Transaktions-Preimage, Ausgabeprüfung (`hashOutputs`), strikte Serialisierung; kann Fortführung und Zustandsregeln erzwingen. |
| UTXO-Verbrauch | Ein Outpoint kann in der gültigen Kette nur einmal ausgegeben werden. Kein Beweis, dass ein privater Schlüssel physisch gelöscht oder nur einmal zum Signieren verwendet wurde. |
| Zeitregeln | Absolute `nLockTime` plus nicht-finales `nSequence` und authentisierte Prüfung. CLTV/CSV bei Post-Genesis-UTXOs keine wirksamen Sperr-OpCodes. Keine zuverlässige direkte Abfrage der aktuellen Blockhöhe im Script. |
| P-256, P-521, PQ | Eigene Verifikatoren in Script grundsätzlich denkbar; konkrete Implementierung, Limits, Kosten und Sicherheitsprüfung erforderlich. |
| Externe Daten, Sensoren, eID, Attestierung | Nur über überprüfbare Commitments, Beweise oder Signaturen von definierten Instanzen. Kein selbstständiger Netzwerkzugriff durch Script. |

Quellen: [E1–E5]. Ein Smart Contract läuft bei der Validierung einer Transaktion, die seinen Output ausgibt. Er arbeitet nicht im Hintergrund, führt keine periodischen Aufgaben aus und kann nicht beliebig andere UTXOs oder Dateien auslesen. Ein Wechsel wird nur wirksam, wenn eine geeignete Transaktion gebaut, signiert, übertragen und akzeptiert wird.

### 3.1 Wichtige Grenze der Ausgabeprüfung

Ein bereitgestelltes Preimage darf nicht einfach als wahr angenommen werden. Es muss über ein geprüftes Verfahren an den wirklichen Spend gebunden werden. Erst danach kann beispielsweise `hashOutputs` mit den vom Script rekonstruierten Ausgaben verglichen werden. `SIGHASH_ALL` bindet alle Outputs; `SIGHASH_SINGLE` nur den zum Eingangsindex gehörenden Output. `ANYONECANPAY` lässt fremde Eingänge zu. Für Gebührenflexibilität kann das sinnvoll sein, für Genesis-Regeln ist es ohne zusätzliche Constraints gefährlich.

RFC-0301 §7 verwendet `SINGLE|ANYONECANPAY|FORKID`. Damit sind zusätzliche Outputs nicht über diesen Hash gebunden. Falls BCAFS mehrere Contract-Outputs atomar begründen bzw. ändern soll, muss die gesamte erforderliche Output-Menge nachgewiesen werden. Auch die Behauptung „Eingang 0, Ausgang 0“ ist nicht automatisch durch ein BIP143-ähnliches Preimage allein bewiesen; die Indexannahme und der genaue Sighash-Modus müssen durch die Konstruktion abgesichert oder als Client-Konvention deklariert werden. [P2, E3–E4]

**Empfehlung für Labor v0:** zunächst restriktive Ausgabeform und `ALL|FORKID`; Gebühren- und Change-Regeln explizit spezifizieren. Erst nach Negativtests flexiblere Sighash-Modi einführen. Keine unbeschränkte `OP_CODESEPARATOR`- oder alternativen Spend-Pfade, die die Zustandsbedingungen umgehen können.

## 4. Genesis des BCAFS-Dateisystems

### 4.1 Drei unterschiedliche Identitäten

- ROOT-Identität: dauerhafte Referenz auf die Gründung eines Autoritätsverbunds.
- Dateisystem-ID: dauerhaftes BCAFS-Buch; kann einem ROOT-Verbund zugeordnet werden, ohne mit ihm identisch sein zu müssen.
- Physischer Datenträger: austauschbare lokale Instanz. Ein Plattentausch ändert nicht automatisch Dateisystem-ID oder Eigentumsberechtigung.

Die BCAFS-`book_id` aus RFC-0300 und die Register-ID (Genesis-Outpoint) aus RFC-0301 sollen beibehalten und eindeutig verknüpft werden, statt unbemerkt eine dritte konkurrierende ID zu erzeugen. Die ursprüngliche Identitätstransaktion kann als weitere Referenz aufgenommen werden. Eine Referenz auf die TXID der gerade entstehenden eigenen Transaktion darf nicht in deren gehashten Daten verlangt werden: Das wäre ein Selbstbezug.

### 4.2 Konzeptioneller Aufbau einer Genesis-Transaktion

```text
Genesis-Transaktion
│
├─ Genesis-Metadaten (unveränderlich, Manifest/Hash)
│   ├─ BCAFS-Format und Versionsnummer
│   ├─ initiale Autoritätsliste und Quorum
│   ├─ Referenz auf Identitätsgründung, soweit vorhanden
│   ├─ Registry der erlaubten Contract-Templates / Code-Hashes
│   └─ Commitments für initiale Dateisystem- und Speicherregeln
│
├─ Authority-UTXO (lebender, fortschreibbarer Zustand)
│   └─ ROOTs, Quorum, Epoche, zulässige Übergänge
│
└─ optional: weitere initiale Contract-Outputs
    └─ z. B. Geräte-/Policy-Register oder Root-Directory
```

Ein unspendbarer Datenoutput ist eine permanente Referenz, kein ausführbarer Authority Contract. Die tatsächlich zu erzwingende Regel muss in einem spendbaren Locking Script stehen. Ein Code-Hash allein beweist weder, dass der zugehörige Code verfügbar ist, noch dass das vorliegende Script ihn korrekt ausführt.

Initiale Genesis muss durch den Explorer und die Gründer geprüft werden: Es gibt keinen vorherigen BCAFS-Contract, der seine eigene Gründung erzwingt. Die beiden ersten ROOTs müssen die konkret vereinbarte Genesis signieren. Die Builder-/Script-Konstruktion muss verhindern, dass diese Signaturen für eine andere Gründung wiederverwendet werden. Die Funding-Inputs allein sind kein Beweis der Zustimmung der ROOTs.

### 4.3 Was im Genesis-Manifest stehen sollte

| Feld (Entwurf) | Inhalt |
|---|---|
| `protocol_version`, `network` | BCAFS-Version und eindeutige Netzdomäne. |
| `identity_ref`, `genesis_nonce` | Identitätsreferenz und zufälliger Gründungswert; keine privaten Schlüssel. |
| `initial_authority_set` | Geordnete Liste der Schlüssel-IDs, Algorithmus-IDs, öffentlichen Schlüssel bzw. Commitments, Quorum. |
| `contract_templates` | Version, Code-Hash, ABI-/Serialisierungs-ID je zugelassenem Contract. |
| `authority_policy` | Regeln für Erweiterung, Entzug, Rotation, Upgrade und Verlust. |
| `filesystem_policy` | Objektmodell, Zugriffs- und Verschlüsselungsschema, initiale Directory-/Manifestreferenz. |
| `storage_policy` | Lokale Kopie, Backup-/Provider-Modell, Integritäts- und Abrufregeln. |

Diese Felder sind ein Vorschlag, kein fertiges Binärformat. Die bestehende RFC-0100-Kanonisierung, RFC-0102-Content-IDs und RFC-0300-Seitenstruktur müssen bei der Normierung berücksichtigt werden. Ein öffentliches Commitment für vertrauliche Daten benötigt geeignete Salts bzw. Verschlüsselung; Hashes vorhersehbarer Werte schützen nicht vor Wörterbuchangriffen.

## 5. ROOT-Contract und Wegwerfschlüssel

### 5.1 Gleichberechtigung durch einen gemeinsamen Zustandsautomaten

Die Benutzerentscheidung lautet: Zwei ROOTs können einen dritten gleichberechtigten ROOT autorisieren; damit ist beispielsweise 2-of-3 möglich. Das bedeutet nicht, dass die ersten beiden Geräte den privaten Schlüssel des dritten erzeugen. Jedes Gerät erzeugt seinen eigenen Schlüssel intern; die vorhandenen ROOTs genehmigen dessen öffentlichen Schlüssel und dessen Rollen-/Algorithmusparameter.

**Vorschlag für Labor v0, noch kein endgültiger Beschluss:** Das jeweils aktuelle Quorum genehmigt alle Änderungen des ROOT-Registers, auch Quorum-Änderungen. Neu aufzunehmende ROOTs zählen bei ihrer eigenen Aufnahme nicht zum alten Quorum. Kein ROOT hat automatisch mehr Stimmgewicht als ein anderer. Geräte sind austauschbar, Mitglieds-IDs bleiben bei einer zulässigen Rotation erhalten. Die minimale Anzahl und das Quorum für andere Operationen sind getrennt zu entscheiden.

| Übergang | Vorbedingung / Nachbedingung |
|---|---|
| `GENESIS` | Zustimmung der beiden Gründer; gültige, verschiedene Mitglieder; Startzustand. |
| `ADD_ROOT` | Altes Quorum, Besitznachweis (PoP) des neuen Schlüssels, kein Duplikat; neue Menge und explizites Quorum. |
| `REMOVE_ROOT` | Altes Quorum; keine Unterschreitung der erlaubten Mindestanzahl; kein unmögliches Quorum. |
| `ROTATE_KEY` | Altes Quorum; frischer, gültiger Nachfolgeschlüssel je verbrauchtem Mitglied; gleiche Mitglieds-ID. |
| `CHANGE_QUORUM` | Altes Quorum; neuer Wert innerhalb der erlaubten Grenzen; keine automatische 1-of-N-Hintertür. |
| `UPGRADE_CONTRACT` | Altes Quorum und bereits im Genesis-Code definierte Migrationsregel; Nachfolger exakt gebunden. |

`ADD_ROOT` und `ROTATE_KEY` können in derselben Transaktion erfolgen. Das vermeidet einen Zwischenzustand mit bereits verbrauchten Schlüsseln. Ein Schlüssel-Duplikat darf nicht über andere Kodierung, neue Mitglieds-ID oder alternative Algorithmus-Bezeichnung eine zweite Stimme erhalten. Gleiche physische Hardware hinter mehreren Schlüsseln lässt sich allein aus Public Keys nicht ausschließen.

### 5.2 Bedeutung von „Wegwerfschlüssel“

Es gibt zwei mögliche Definitionen, die nicht gleichwertig sind:

1. Ein Schlüssel darf genau **eine autorisierte Zustandsänderung** auslösen. Derselbe klassische Schlüssel könnte davor einen PoP oder technische Testsignaturen erzeugen; danach wird er aus dem Register entfernt.
2. Ein Schlüssel darf **nur eine einzige Nachricht signieren**, auch vor der Blockchain-Bestätigung. Diese Definition ist für echte One-Time-Signaturen (WOTS+) zwingend.

Die zweite Definition ist strenger. Ein `PoP` mit demselben WOTS+-Schlüssel und später eine zweite ROOT-Signatur wären unzulässig. Hier braucht es entweder einen separaten Attestierungs-/Testschlüssel oder ein eigens konstruiertes, geprüftes Verfahren ohne zweiten Signaturvorgang mit demselben WOTS+-Geheimnis. Ein gewöhnlicher PoP ist ohnehin kein Nachweis, dass später die Geräte-UI korrekt arbeitet.

Für klassische Hardware-Schlüssel muss entschieden werden, ob die erste oder die zweite Definition gilt. Keine stillschweigende Ausnahme für Shamir, Wiederherstellung aus BIP39 oder private Schlüssel-Backups. Ein nicht signierender dritter ROOT wird durch einen Übergang anderer Mitglieder nicht automatisch verbraucht.

### 5.3 Beispiel: Wachstum von zwei auf drei ROOTs

```text
Zustand S0: [A0, B0]       Quorum 2/2

ADD_ROOT + ROTATE_KEY
  A0 und B0 autorisieren exakt diesen Nachfolgezustand.
  A1, B1 und C0 werden unabhängig auf ihrer Hardware erzeugt.
  Erforderliche Nachweise gemäß der gewählten Wegwerfregel.

Zustand S1: [A1, B1, C0]   Quorum 2/3

Nächster Übergang, z. B. signiert durch A1 und C0:
Zustand S2: [A2, B1, C1]   Quorum 2/3
```

Zustand S1 muss eine gültige Fortsetzung genau des aktuellen S0-Outpoints sein. Nach Bestätigung kann der alte Outpoint nicht erneut ausgegeben werden. Die alten autorisierenden Schlüssel werden inaktiv; physische Löschung ist Sache der jeweiligen Hardware. Der Explorer behält nur die öffentlichen historischen Nachweise.

### 5.4 Verlust, Absturz und Reorg

2-of-2 toleriert keinen vollständigen Schlüssel-/Geräteverlust; 2-of-3 toleriert den Ausfall eines Mitglieds. Das ist keine Wiederherstellung des verlorenen Geheimnisses, sondern die Autorisierung eines Ersatzschlüssels durch die verbleibenden Mitglieder. Sind weniger als zwei Mitglieder erreichbar, ist im vorgeschlagenen Modell Schluss. Ein versteckter Notfallpfad würde die Sicherheitsannahme ändern.

Eine Signatur kann vor Broadcast erzeugt, aber niemals bestätigt werden. Deshalb vor dem Signieren Nachfolgeschlüssel persistent auf den Zielgeräten anlegen, deren Verfügbarkeit prüfen und den vollständigen signierten Spend (keine privaten Schlüssel) dauerhaft lokal sichern. Bei WOTS+ vor Freigabe der Signatur persistent die konkrete Nachricht als verbraucht markieren; eine zweite Nachricht ist auch bei Mempool-Konflikt verboten. Dieselben gesicherten Bytes dürfen erneut gesendet werden. Gebührenstrategie und Wiederanlauf müssen vorab feststehen. Eine verlorene, nicht rekonstruierbare Signatur oder ein unminbarer Spend kann einen ROOT blockieren.

Alte Schlüssel nicht vorschnell physisch vernichten: Der Bestätigungs- und Reorg-Horizont ist festzulegen. Auch nach diesem Horizont existiert keine absolute Unumkehrbarkeit. Der Test muss eine tiefe Reorganisation nach Löschung modellieren. Die Architektur muss das verbleibende Lockout-Risiko ausdrücklich akzeptieren oder eine zulässige Autoritätsersetzung vorsehen. Keine Wiederbelebung eines WOTS+-Schlüssels zur Signatur einer anderen Nachricht.

## 6. Hardware- und Signaturprüfung

| Plattform | Geeignetes Verfahren | Prüfung in BSV / Status |
|---|---|---|
| Ledger | secp256k1, modell-/SDK-abhängig P-256/P-521 | secp256k1 nativ; P-256 eigener Verifikator; P-521 nicht im Projekt nachgewiesen. |
| Android StrongBox | ECDSA P-256 | Direkte Script-Prüfung mit eigenem P-256-Verifikator. Hardware-Level per Android-Attestierung separat prüfen. |
| Apple Secure Enclave | ECDSA P-256 | Eigener P-256-Verifikator; gerätegebundene Key-Referenzen und Zugriffspolitik separat testen. |
| Google Titan | FIDO2/WebAuthn (z. B. ES256) | P-256 plus Bindung an Authenticator-Daten, Challenge, RP-ID und Flags. Nicht dasselbe wie beliebige Rohdigest-Signatur. |
| TPM 2.0 | Algorithmus abhängig vom TPM | Unterstützte Kurve und Signaturformat prüfen; Plattformnachweis ist keine ROOT-Autorität. |

Quellen [P2, P4, E6–E9, E12]. Für Apple wird kein pauschal verfügbarer P-256-Hardware-Attestierungsnachweis behauptet. CryptoKit `dataRepresentation` eines Secure-Enclave-Schlüssels ist nicht automatisch ein exportierter Klartextskalar; Verhalten geräte-/API-spezifisch prüfen. Auf Android darf eine nicht unterstützte StrongBox-Anforderung nicht stillschweigend auf Software oder TEE zurückfallen, wenn die Policy StrongBox verlangt. Auf Ledger ist die App-Speicherisolation kein formal nachgewiesener Schutz gegen alle Seitenkanäle.

### 6.1 Bereits vorhandener P-256-Verifikator im BCAFS-Labor

Quelle: `Testumgebungen/p256-messung/README.md` am oben genannten Commit. [P5]

| Variante | Locking Script | Lokale Messung im SDK |
|---|---:|---:|
| sCrypt-Library, affine Punktoperationen | 2.248.910 B | 7,4–9,2 s |
| WebAuthn + affine P-256-Prüfung | 2.250.658 B | nicht separat angegeben |
| Zwei affine P-256-Prüfungen | 4.480.264 B | nicht angegeben |
| Jacobi + gemeinsame Skalarmultiplikation, Array-Bits | 1.717.795 B | 2,7 s |
| Jacobi + gemeinsame Skalarmultiplikation, Bitmasken | **158.167 B** | **0,5–0,6 s** |

Die letzte Variante reduziert die Script-Größe gegenüber der affinen Version um Faktor 14,2 (rund 93 %). Die vorhandene Dokumentation meldet 11/11 erwartete Prüfergebnisse für die optimierte Variante. Der Begriff „Shamir-Trick“ bezeichnet hier ausschließlich eine gemeinsame elliptische Skalarmultiplikation und hat nichts mit dem ausgeschlossenen Shamir Secret Sharing zu tun.

**Blocker:** Die optimierte Variante behandelt laut Projekt-README Sonderfälle gemischter Punktaddition und `Q = ±G` nicht vollständig. Ein öffentlicher Schlüssel mit `Q = G` ist mathematisch gültig. Eine Implementierung muss Punkt im Unendlichen, Sonderfälle, Feld- und Skalargrenzen, gültige Kurvenpunkte, kanonische Kodierung und die korrekte Interpretation des Digests behandeln oder ihre Unerreichbarkeit beweisen. Keine Produktionsnutzung vor unabhängigen Testvektoren und Audit. Die SDK-JavaScript-Laufzeit ist keine Aussage zur tatsächlichen Node-Performance. Die neue optimierte Mehrfachsignatur-Größe wurde nicht gemessen.

### 6.2 Einheitliches Autorisierungsformat

Vorschlag: Jeder ROOT autorisiert eine kanonisch serialisierte Absicht, die mindestens die Protokolldomäne, Netzwerk, Genesis/Register-ID, aktuellen Outpoint, Epoche, Operation, vollständiges Nachfolgezustands-Commitment, Ausgabe-Commitment, Sighash-Modus und gegebenenfalls Fristen/Locktime umfasst. Bei Bedarf werden weitere relevante Transaktionsfelder authentisiert. Die Nachricht wird im Script aus dem authentisierten Kontext rekonstruiert, nicht vom Host als beliebiger Digest vorgegeben.

RFC-0301 §7 bindet P-256 bereits an Operation, Outpoint, `hashOutputs` und Epoche. Für ein neues, auch zeitabhängiges Modell ist zusätzlich zu prüfen, ob `nLockTime`, `nSequence`, alle relevanten Inputs/Outputs und der Netzwerkbezug ausreichend mitautorisiert werden. Bei `SINGLE|ANYONECANPAY` sind diese Bindungen nicht automatisch identisch mit einer vollständigen Transaktionssignatur. [P2]

Signaturadapter müssen das Hashverhalten exakt festlegen: RFC-0300 signiert `page_hash` als Digest direkt; RFC-0301 verwendet bei StrongBox `SHA256withECDSA` über M. Das sind unterschiedliche Schnittstellen. Doppelte Hashbildung oder ein anderer DER-/Raw-Parser führt zu Inkompatibilität. WebAuthn signiert Authenticator-Daten plus ClientData-Hash; Browser-JSON ist nicht garantiert bytegleich mit einer selbst gewählten Feldreihenfolge. Der bisherige feste Template-Ansatz muss mit echten Geräten geprüft werden. Besitznachweise, Genesis und spätere ROOT-Transitions benötigen getrennte Domänen.

## 7. Post-Quanten-Signaturen: tatsächlich vorhandene Möglichkeiten

Rúnar dokumentiert WOTS+- und SLH-DSA-Verifikation als in Bitcoin Script kompilierbare Funktionen. Die BSV Association und der Entwickler Darren Kellenschwiler veröffentlichen Mainnet-Demonstrationen für den 7. bzw. 8. Dezember 2026. Die Beispielwallets sind laut Quelle experimentell und nicht für produktive Werte freigegeben. [E10–E11]

| Demonstration | Locking Script | Lock-TX | Spend-TX | Reine PQ-Signatur |
|---|---:|---:|---:|---:|
| WOTS+ | 19.636 B | 19.839 B | 2.454 B | 2.144 B |
| SLH-DSA-SHA2-128s | 188.631 B | 188.836 B | 8.147 B | 7.856 B |

Das sind veröffentlichte einmalige Beispieltransaktionen, keine Messwerte für fortgeschriebene BCAFS-Contracts. Ich habe die veröffentlichten Angaben und Demo-Beschreibung abgeglichen, die Transaktionen nicht eigenständig über einen eigenen Node validiert. Der Demo-Code leitet Geheimnisse aus Wallet-HMACs wieder ab; dies verletzt unser gewünschtes unabhängiges, nicht rekonstruierbares Wegwerfmodell, wenn unverändert übernommen. Die Demos autorisieren die ECDSA-Signatur mit der PQ-Signatur. Für BCAFS muss insbesondere geprüft werden, dass Sighash-Flags und sämtliche sicherheitsrelevanten Zustandsfelder im hybriden Verfahren gebunden bleiben.

WOTS+ ist ein echtes Einmalverfahren und passt zum Wegwerfgedanken. SLH-DSA (FIPS 205) ist ein standardisiertes zustandsloses Verfahren und kann auch mit absichtlich nur einmal verwendeten Schlüsseln betrieben werden. [E13] Beides sind Kandidaten; daraus folgt keine Verfügbarkeit einer On-Chip-Implementierung für Ledger, StrongBox oder Apple. Eine normale App, die PQ-Geheimnisse im Host-RAM verarbeitet, erfüllt nicht das festgelegte Hardware-Prinzip. Ein PQ-Verifikator in Script allein genügt also nicht.

Ein rein klassischer M-of-N-Verbund schützt nicht gegen einen Angreifer, der genügend öffentliche elliptische Schlüssel tatsächlich brechen kann. Eine optionale PQ-Signatur neben einem alternativen klassischen Spend-Pfad schafft keine durchgängige PQ-Sicherheit. Soll diese später erreicht werden, muss die Genesis-Migrationsregel einen Wechsel autorisieren, solange der alte Pfad noch als sicher gilt, oder von Anfang an einen unabhängigen PQ-Schutz erzwingen. Es gibt keine automatische Sicherheit durch größere elliptische Schlüssel wie P-521.

## 8. Architektur für Dateisystem- und Daten-Contracts

| Contract / Ebene | Aufgabe | Grenzen / Vorschlag |
|---|---|---|
| Genesis-Manifest | Format, ursprüngliche Regeln, initiale Autorität, Template-Hashes | Unveränderlich, veröffentlichte Referenz; nicht selbst alle zukünftigen Regeln ausführbar. |
| Authority Contract | ROOT-Mitglieder, Quorum, Epochennummer, Rotation, Upgrade | Singleton mit strikt gebundenem Nachfolger; wenige administrative Transaktionen. |
| Device/Capability Contract | Registrierung, eng definierte Rechte, Sperre und Delegation | Geräte besitzen keine impliziten Dateirechte. Ein alter Capability-UTXO benötigt eine wirksame Widerrufsstrategie. |
| Object/History Contract | Datei-/Directory-Versionen, Besitzwechsel, Tombstones | Eine Kette pro Objekt, `prev_page_hash` und Spend-Bindung. RFC-0300 als Grundlage. |
| Access/Lease Contract | Zeitlich oder funktional begrenzte Rechte | Kann Ausgabe von Berechtigungs-UTXOs regeln; Entschlüsselung und lokaler Zugriff bleiben Client-Aufgaben. |
| Storage Contract | Hash-Integrität, vereinbarte Vergütung / Beweise | Keine Garantie der Datenverfügbarkeit durch Hash allein. |
| Lifecycle/Migration | Vertragswechsel und kontrollierte Stilllegung | Keine Änderung alten Scripts, sondern Spend in erlaubten Nachfolger. |

**Kritischer Architekturkonflikt:** Ein Objekt-Contract kann nicht einfach den jeweils neuesten Authority-UTXO in der Blockchain nachschlagen. Eine off-chain signierte Behauptung über den aktuellen Zustand kann veraltet sein. Ein Beweis, dass ein Registerzustand einmal existierte, ist kein Beweis, dass er noch aktuell und unspent ist.

| Autorisierungsmodell | Konsequenz |
|---|---|
| A – Jede Operation verbraucht Authority-UTXO | Starke gemeinsame Zustandsbindung, aber globale Serialisierung und große Scripts bei jeder Dateiänderung. |
| B – Separat ausgegebene Capabilities | Parallelität, geringer ROOT-Aufwand; Widerruf nicht automatisch sofort wirksam. Begrenzung auf Operation/Objekt/Epoche und explizite Spend-/Expiry-Regeln nötig. |
| C – Replay gegen bestätigte Genesis-Historie | Hohe Parallelität wie RFC-0300; unerlaubte Operationen können trotzdem Bitcoin-konsensgültig sein und werden erst durch BCAFS abgelehnt. |

Empfehlung: A für ROOT-/Policy-Änderungen, C als bestehende Ausgangsbasis für History Book, B als zu testende Erweiterung für besonders kritische Dateioperationen. Wenn der Auftraggeber verlangt, dass jede Objektoperation miner-seitig erzwungen wird, ist C allein ausdrücklich nicht ausreichend. Es muss vorher geklärt werden, welche Rechte sofort und global widerrufbar sein müssen. Es wäre irreführend, B ohne weiteren Nachweis als vollständige on-chain Revocation auszugeben.

## 9. BCAFS Data Explorer, Datenschutz und Datenzugriff

Der Explorer ist die Referenzimplementierung zur Rekonstruktion des Dateisystemzustands. Seine Eingabe ist die Genesis-ID bzw. ein vertrauenswürdig gepinnter Genesis-Outpoint. Er findet die Genesis, überprüft die verknüpften Manifeste/Template-Hashes, verfolgt die tatsächlich ausgegebenen Authority- und Objekt-Outpoints, führt den normierten Replay aus, zeigt Schlüsselhistorien, Rollen, Quorum, Objektversionen, Tombstones und Speicherreferenzen und prüft Datenhashes. Er muss zwischen „bestätigt“, „unbestätigt“, „unvollständig“, „widersprüchlich“ und „nicht verfügbar“ unterscheiden. Ein Reorg erfordert Neuaufbau des betroffenen Zustands.

Ein Explorer ist kein Konsensersatz und kein ROOT. Er darf keine privaten Schlüssel benötigen, um öffentliche Informationen zu prüfen. Für den Beweis einer aktuellen unspent-Spitze reichen einzelne SPV-/Merkle-Inklusionsbeweise nicht aus. Ein vertrauenswürdiger aktueller Header-/Chain-Kontext, UTXO-/Spend-Informationsquellen, überprüfbare Historie und ein definiertes Modell für fehlende Daten sind notwendig. Der Index darf mehrere Provider verwenden, lokale Daten importieren und die eigene Historie verifizieren; fehlende Daten niemals als Beweis eines unveränderten Zustands darstellen.

**Dateisystemzugriff:** Lesen, Anzeigen, Schreiben und physisches Löschen werden lokal vom BCAFS-Treiber bzw. dem jeweiligen Datenprovider ausgeführt. Ein Blockchain-Contract kann die erforderlichen Autorisierungsdatensätze verifizieren, aber keinen Computer zwingen, Daten anzuzeigen oder zu vernichten. Bereits kopierte Klartextdateien lassen sich nicht durch Widerruf zurückholen. `DELETE_OBJECT` ist zunächst ein logischer Tombstone. Keine personenbezogenen Daten, Klartext-Dateinamen, privaten Schlüssel oder unverschlüsselte Nutzdaten unnötig dauerhaft veröffentlichen.

**Trennung der Geheimnisse:** Der Verzicht auf ROOT-Key-Recovery darf nicht zum versehentlichen Verlust aller Datei-Entschlüsselungsschlüssel führen. Signaturschlüssel und Datenverschlüsselungsschlüssel erfüllen unterschiedliche Aufgaben. Der Zugriff auf alte Chiffrate muss über eine separat definierte, autorisierte Schlüssel-/Envelope-Architektur bestehen bleiben. Möglich sind neu verpackte Dateischlüssel für berechtigte Geräte oder ein anderes bewusst ausgewähltes Verfahren. Kein ROOT-Privatschlüssel wird dafür exportiert oder rekonstruiert. Ob auch Datenverschlüsselungsschlüssel zwingend einmalig sein und endgültig vernichtet werden sollen, ist noch zu entscheiden. Ohne erreichbares Entschlüsselungsmaterial sind Daten selbst bei intakter ROOT-Historie verloren.

RFC-0105 und die Storage-Dokumentation verlangen eigene Kopien, externe Verteilung (u. a. UHRP) und On-Chain-Verankerung. [P6] Diese Aufteilung bleibt sinnvoll: Lokale Chiffrat-/Manifest-/Historienkopien plus verifizierbare Provider-Abrufe. Eine Genesis-TXID allein liefert nicht zwangsläufig sämtliche Nutzdaten oder Entschlüsselungsberechtigungen.

## 10. Größen, Gebühren und Betriebsgrenzen

Entscheidend sind Locking Script, Unlocking Script, vollständige Transaktionsgröße, Kosten für die Ausführung und der bei jedem Übergang neu veröffentlichte Nachfolgezustand. Ein zustandsbehafteter Vertrag mit großem Verifikator zahlt dessen Größenkosten bei jeder Fortschreibung erneut. Die Demo-Wallet-Spend-Größen sind daher keine Schätzung für einen BCAFS-Singleton.

| Script allein, dezimale KB | 1 sat/kB (Beispiel) | 100 sat/kB (Beispiel) |
|---|---:|---:|
| P-256 affin, 2.248.910 B | ca. 2.249 sat | ca. 224.891 sat |
| P-256 optimiert, 158.167 B | ca. 159 sat | ca. 15.817 sat |
| WOTS+ Demo, 19.636 B | ca. 20 sat | ca. 1.964 sat |
| SLH-DSA Demo, 188.631 B | ca. 189 sat | ca. 18.864 sat |

Reine Modellrechnung mit Aufrundung auf ganze Satoshis; keine aktuellen oder garantierten Miner-Gebührensätze. 100 sat/kB entspricht etwa der publizierten Rate der PQ-Demos. Zusätzliche TX-Felder, Signaturen, mehrere Verifikatoren und Outputs fehlen. Die optimierte Variante ist noch nicht freigegeben. Bei 10.000 Fortschreibungen eines 158.167-Byte-Scripts fallen allein für dessen erneute Ausgabe rund 1,58 GB dezimal an. Daher große ROOT-Contracts nicht für jeden Dateiblock verbrauchen.

BSV-Script-Konsens, Node-Implementierung und individuelle Annahmepolicy sind zu unterscheiden. Auch ein konsensgültiges großes Script kann an Betreibergrenzen, Gebühren, Stack-/Speicherressourcen oder Zeitlimits scheitern. Die konkreten Limits werden anhand gepinnter SV-Node-/Teranode-Versionen und der tatsächlich genutzten Miner gemessen; keine pauschale Behauptung unbegrenzter praktischer Rechenleistung. [P1, E1]

## 11. Priorisierte Risiken und Abnahmetests

### 11.1 Risikoübersicht

| ID | Schwere | Risiko | Erforderliche Maßnahme |
|---|---|---|---|
| R01 | kritisch | Covenant erlaubt beliebige Nachfolger / verbrennt Register | Ausgabebindung und alle Spend-Pfade unabhängig prüfen. |
| R02 | kritisch | Quorum-Bypass durch doppelte Schlüssel, neue ROOTs oder Downgrade | Altes Quorum, eindeutige IDs, Algorithmus-/Key-Normalisierung, Policy-Untergrenzen. |
| R03 | kritisch | P-256-Verifikationsfehler / elliptische Sonderfälle | Unabhängige Referenz, adversariale Vektoren, Vollständigkeit. |
| R04 | kritisch | Wegwerfschlüssel verbraucht, gültiger Spend fehlt oder geht verloren | Crash-sicheres Journal, persistente Nachfolger, identischer Rebroadcast. |
| R05 | kritisch | Daten bleiben verschlüsselt, obwohl ROOT-Wechsel gelingt | Separater, geprüfter Datenzugriffs- und Envelope-Lifecycle. |
| R06 | hoch | Veraltetes Quorum oder Capability wird weiter genutzt | Definierte aktuelle Zustandsquelle, Widerruf-/Ablaufmodell. |
| R07 | hoch | Signaturen nicht an sämtliche relevanten TX-Felder gebunden | Kanonisches Intent-Format, authentisiertes Preimage, Negativtests. |
| R08 | hoch | Reorg nach Rotation, Geräteverlust oder ungewollte Löschung | Bestätigungspolitik, Verlustszenarien, nachgewiesener Wiederanlauf. |
| R09 | hoch | Software-/TEE-Fallback als Secure Element ausgegeben | Hardware-Policy, Attestierung soweit verfügbar, echte Gerätetests. |
| R10 | hoch | Contract kann nicht migriert werden oder Upgrade umgeht Regeln | Expliziter Upgrade-Pfad und überprüfte Nachfolger; keine Admin-Hintertür. |
| R11 | hoch | Indexer verschweigt Transaktionen oder Nutzdaten fehlen | Mehrere Quellen, lokale Historie, Unvollständigkeit sichtbar machen. |
| R12 | hoch | PQ-Verfahren im Host statt Secure Element / WOTS-Mehrfachnutzung | On-Chip-Nachweis und strikt persistenter Einmalzustand. |

### 11.2 Testkatalog (geplant, nicht ausgeführt)

| Test | Erwartetes Ergebnis |
|---|---|
| T01 Genesis mit A+B, korrekter Commit | Gültig; beide Gründer gebunden, eindeutige ID. |
| T02 Genesis mit nur A / zwei Kopien von A | Ablehnung durch Genesis-Verifikation. |
| T03 2-of-2 → 2-of-3, danach A+C / B+C / A+B | Jede zulässige Kombination erfolgreich; neuer ROOT gleichberechtigt. |
| T04 Ein Signierer, doppelter Index, neuer ROOT zählt als alte Stimme | Script lehnt ab. |
| T05 Gleiches Public Key in anderer Kodierung oder falsche Algorithmus-ID | Ablehnung; keine doppelte Stimme. |
| T06 Beliebiger Nachfolge-Code, fehlender Authority-Output, geändertes Quorum | Script lehnt ab. |
| T07 Signierter Intent mit geänderter Epoche, Outpoint, Operation oder Ausgabe | Script lehnt ab. |
| T08 Zusätzlicher Output / falscher Sighash / modifizierte Locktime und Sequence | Abweisung, sofern Feld sicherheitsrelevant; erlaubte Flexibilität exakt definiert. |
| T09 Replays nach Rotation / parallele Spends desselben Outpoints | Keine zweite gültige Fortschreibung derselben bestätigten Spitze. |
| T10 Quorum unterschritten, alle ROOTs verloren | Expliziter, dokumentierter Lockout; keine Hintertür. |
| T11 Stromausfall vor/nach Signatur und Broadcast; WOTS-Rebuild | Nur identischer signierter Spend erneut sendbar; kein zweites WOTS-Intent. |
| T12 P-256 NIST-/unabhängige Vektoren und Sonderfälle | Übereinstimmung mit Referenz; ungültige Punkte, r/s-Grenzen, DER-Fehler abgewiesen. |
| T13 StrongBox, Apple und Ledger; gültige und falsche Geräte-Policy | Gewählte Hardware- und Signaturbedingungen nachgewiesen; kein Fallback. |
| T14 Echte Titan-Antworten, falsche Challenge/RP/Flags, variable JSON-Felder | Definierte gültige Assertions erfolgreich; manipulierte abgewiesen. |
| T15 Reorg und unvollständiges Archiv | Explorer meldet Unsicherheit, korrigiert Zustand; kein falscher Besitznachweis. |
| T16 Widerruf bei parallelem Datei-Update; alter Capability-Stand | Ergebnis gemäß explizit definierter Konsens-/Replay-Policy. |
| T17 Entschlüsselung nach ROOT-/Gerätewechsel und Restore lokaler Datenkopie | Autorisierte Daten bleiben lesbar, entzogene Geräte erhalten keine neuen Schlüssel. |
| T18 Knotenprüfung, Script-Größe, RAM, CPU, Gebühren, mehrere Miner | Messprotokoll mit Versionen und Policy; keine Freigabe allein anhand SDK-Interpreter. |
| T19 Upgrade zu neuer Contract-Version; unerlaubter Downgrade | Nur vorab erlaubte Migration möglich. |
| T20 PQ- und klassische Signaturkombinationen; jeweils eine fehlt | Jeder als zwingend definierte Nachweis wird tatsächlich erzwungen. |

## 12. Entwicklungsplan und offene Entscheidungen

**AP0 – Spezifikation und ADR:** Aktuelle Vorgaben schriftlich erfassen: Genesis mit zwei ROOTs, gleichberechtigte Erweiterung, kein Shamir, Rolle von Wegwerfschlüsseln. Bestehende RFC-0300/0301 und HUSKY-README nicht stillschweigend überschreiben. Ein neues ADR und ein separater RFC-Entwurf sollen die Änderungen nachvollziehbar machen.

**AP1 – Referenzmodell:** Zustandsautomat, kanonische Bytes, Testvektoren und deterministischer Replay unabhängig vom Script entwickeln. Genauer Signatur-Intent, Registry und Zustands-Hash festlegen. Modell für Crash/Reorg und verlorene Schlüssel einschließen.

**AP2 – Genesis-Covenant:** In der vorhandenen BCAFS-Testumgebung zunächst mit secp256k1 entwickeln. 2-of-2 → 2-of-3, Rotation und Spend-Bindung demonstrieren. Hierbei bewusst kleine künstliche UTXOs verwenden. sCrypt als vorhandenes Werkzeug nutzen; Rúnar als Vergleich, nicht automatisch die gesamte Toolchain wechseln.

**AP3 – Hardware-Mischbetrieb:** Optimierten P-256-Verifikator korrigieren, unabhängig prüfen und auf einem realen Node messen. Danach gemischtes secp256k1/P-256-Quorum mit StrongBox, Apple und Ledger. Titan-WebAuthn als gesonderten Adapter behandeln. Signaturformat, PoP und Key-Lifecycle auf echten Testgeräten nachweisen.

**AP4 – Dateisystem-/Explorer-Anbindung:** Genesis-Verweis, Authority-Register, History Book und Capability-/Replay-Modell integrieren. Explorer muss den gesamten Zustand auch aus einem lokalen Archiv reproduzieren können. Eigenständiges Datenverschlüsselungs- und Zugriffskonzept verabschieden.

**AP5 – Experimentelle PQ-Erweiterung:** Rúnar-WOTS+/SLH-DSA-Verifikatoren und Hardwaresignierer getrennt prüfen. Kein Schlüsselmaterial aus bestehender Wallet ableiten. Kein produktiver Einsatz ohne vollständigen Lebenszyklus und Audit.

**AP6 – Abnahme:** Lokaler Interpreter → unabhängiger Interpreter → Regtest/Knoten → ausdrücklich genehmigte minimale Netzwerk-Demonstration. Compiler, Commit, Artefakthash, Node-Version, Tests, Transaktionsgrößen, TXIDs und bekannte Grenzen dokumentieren. Erst nach Freigabe der Genesis- und Migrationsregeln produktive Anwendung planen.

### Entscheidungen, die der Auftraggeber noch treffen muss

1. Bedeutet Wegwerfprinzip „ein Zustandsübergang“ oder wirklich „eine einzige signierte Nachricht“ auch für ECDSA?
2. Sind sämtliche ROOT-Änderungen stets durch zwei Mitglieder zu genehmigen oder ändert sich das Quorum mit der Mitgliederzahl? Gibt es eine unveränderliche Untergrenze? Gilt das Quorum auch für gewöhnliche Dateioperationen?
3. Existiert bei Verlust des Quorums bewusst kein weiterer Pfad, oder sollen vorher autorisierte, gleichberechtigte Ersatz-ROOTs vorgesehen werden? Kein Shamir und keine Schlüsselrekonstruktion in beiden Fällen.
4. Soll RFC-0301 ein separates Release-/Signier-App-Register bleiben oder zum allgemeinen Dateisystem-ROOT-Register weiterentwickelt werden?
5. Welche Dateioperationen müssen durch Miner erzwungen werden und welche dürfen erst im BCAFS-Replay validiert werden? Wie schnell muss ein Widerruf wirksam sein?
6. Welche Migrationsrechte müssen bereits die Genesis-Scripts enthalten? Welche Änderungen bleiben grundsätzlich verboten?
7. Welche Lebensdauer haben Datenverschlüsselungsschlüssel, und wie bleiben Daten nach Gerätewechsel lesbar, ohne ROOT-Geheimnisse zu sichern?

**Nächster konkreter Auftrag:** AP0 und AP1 durchführen und anschließend mit den vorhandenen Testumgebungen AP2 beginnen. Kein neues paralleles Repository erforderlich, solange BCAFS bereits geeignete Labore und RFC-Strukturen besitzt. Der Name „BCAFS Genesis Contract Laboratory“ ist ein Arbeitsvorschlag, keine bereits angelegte Komponente.

---

## 13. Quellen und Nachvollziehbarkeit

### Eigene Projektquellen (GitHub, eingesehen am 13.12.2026)

- [P1] [RFC-0300 – History Book](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/RFC/RFC-0300.md), insbesondere §§5–10, 13, 16a, 17. Draft v0.7.
- [P2] [RFC-0301 – Authority & Recovery Register](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/RFC/RFC-0301-Authority-Recovery-Register.md), insbesondere §§3–10 und 13. Draft v0.3.
- [P3] [ADR-0015](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/docs/decisions/0015-rfc-0301-architektur.md), [ADR-0016](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/docs/decisions/0016-rfc-0301-o1-o7-o8.md), [ADR-0017](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/docs/decisions/0017-eid-nicht-in-v1.md). ADR-0016 vollständig gelesen, übrige über RFC-/Entscheidungsreferenzen und Suchauszüge berücksichtigt.
- [P4] [HUSKY ROOT LAB 0.1.1 – README](https://github.com/Zwilla/HUSKY/blob/lab/husky-root/lab/husky-root/README.md), Blob `01cbc71495c9f35f595df7b74f887b96de5c007d`.
- [P5] [BCAFS P-256-Messung T-01/T-02 und O-9](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/Testumgebungen/p256-messung/README.md). Messumgebung laut Projekt: scrypt-ts 1.4.5, scrypt-ts-lib 0.1.28, Compiler 1.20.0, @bsv/sdk 4.2.1.
- [P6] [Storage-Übersicht](https://github.com/Zwilla/BCAFS/blob/ab57175aeb3906be479de3175fcd7813457a2b73/docs/storage/README.md) und RFC-0105 (über Repository-Suchauszüge).

### Externe technische Quellen (abgerufen am 13.12.2026)

- [E1] [BSV Script Opcodes](https://bsvblockchain.com/docs/reference/script-opcodes/).
- [E2] [BSV Sequence and Locktime](https://protocol.bsvblockchain.org/concepts/sequence-and-locktime).
- [E3] [sCrypt – Stateful Contracts, BSV](https://docs.scrypt.io/bsv-docs/how-to-write-a-contract/stateful-contract/).
- [E4] [sCrypt – Sighash Types](https://docs.scrypt.io/bsv-docs/advanced/sighash-type/) und [Script Context](https://docs.scrypt.io/bsv-docs/how-to-write-a-contract/scriptcontext/).
- [E5] [sCrypt SmartContract API](https://docs.scrypt.io/bsv-docs/reference/classes/SmartContract/).
- [E6] [Android Keystore / StrongBox](https://developer.android.com/privacy-and-security/keystore?hl=de).
- [E7] [Android Key and ID Attestation](https://source.android.com/docs/security/features/keystore/attestation).
- [E8] [Apple CryptoKit SecureEnclave.P256](https://developer.apple.com/documentation/cryptokit/secureenclave/p256) und [Signing.PrivateKey](https://developer.apple.com/documentation/cryptokit/secureenclave/p256/signing/privatekey).
- [E9] WebAuthn-Protokollbindung: projektspezifische Umsetzung in [P2], §8; unabhängige Normkonformitätsprüfung im Labor noch offen.
- [E10] [Rúnar Contract Basics](https://runar.build/docs/writing-contracts/contract-basics/) und [API-Referenz](https://runar.build/docs/api-reference/contract-decorators-and-types/).
- [E11] [BSV Association – Evidence First](https://bsvassociation.org/news-and-insights/evidence-first/), Abschnitt zu Mainnet-Demonstrationen; [PQC-demos mit Run-Daten vom 7./8.12.2026](https://github.com/sirdeggen/PQC-demos). Angaben des Projektentwicklers/Verbands, keine unabhängige eigene Node-Messung.
- [E12] [Ledger Secure SDK – Legacy Nano S Branch](https://github.com/LedgerHQ/ledger-secure-sdk/tree/API_LEVEL_LNS); Referenz aus der vorangehenden Projektunterhaltung, keine erneute vollständige SDK-/Firmwareprüfung in diesem Bericht.
- [E13] [NIST FIPS 205 – SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final), [NIST SP 800-208 – Stateful Hash-Based Signatures](https://csrc.nist.gov/pubs/sp/800/208/final). Letzteres dient als Hintergrund zu zustandsbehafteten hashbasierten Verfahren; es ist keine Zertifizierung der Rúnar-WOTS+-Demo.

**Prüfgrenze:** Die angegebenen Größen und Testläufe stammen aus Projekt- bzw. öffentlichen Quellen. Es wurden keine vorhandenen Labortests erneut gestartet, kein Compiler-Artefakt unabhängig verifiziert und keine Hardware-Signaturen erzeugt. Alle in diesem Bericht neu vorgeschlagenen Formate und Regeln benötigen einen eigenen normativen Beschluss sowie positive und negative Tests. Der Bericht ist eine Entscheidungs- und Arbeitsgrundlage, kein Sicherheitszertifikat.