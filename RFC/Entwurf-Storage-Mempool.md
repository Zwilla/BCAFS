# Entwurf: Storage-Mempool – ein Markt für bezahlte Aufbewahrung

- **Status:** Entwurf (v0.1), **RFC-Nummer offen**
- **Kategorie:** optionale Erweiterung (nicht Kern)
- **Datum:** 3. Dezember 2026
- **Idee:** „Miguel“ (laut Aufgabenstellung, 2025/2026): bezahlter Dienst „nicht prunen“, mehrere Kopien, ein Mempool, in dem Transaktionen einen Speicher-Anbieter suchen
- **Bezug:** RFC-0105 (Lieferweg UHRP), RFC-0300 §13a (Verfügbarkeit verbrauchter Seiten)

---

## Kurz erklärt

Wer etwas auf BSV verankert, hat einen Beweis, aber keine Garantie, dass später noch jemand die Bytes ausliefert. Knoten dürfen alte Daten verwerfen, UHRP-Anzeigen laufen ab.

Dieser Entwurf beschreibt einen offenen Markt: Eine Transaktion (oder eine Datei) wird zusätzlich zu den Minern an einen **Storage-Mempool** geschickt. Dort bieten Anbieter an, sie für eine Laufzeit, in einer Zahl von Kopien, in bestimmten Regionen aufzubewahren. Bezahlt wird laufend, und nur solange der Anbieter nachweist, dass er die Daten noch hat.

---

## 1. Problem

| Ebene | leistet | leistet nicht |
|---|---|---|
| Kette (Mining) | Existenz und Unversehrtheit, Reihenfolge | spätere Auslieferung (Pruning, RFC-0300 §13a) |
| UHRP-Host (BRC-26) | Auslieferung nach Hash, solange die Anzeige lebt | Nachweis, dass der Host die Datei wirklich noch hat |
| eigene Kopie | Sicherheit für den Eigentümer | Verfügbarkeit für andere, Schutz bei Verlust aller eigenen Geräte |

Es fehlt ein **überprüfbarer, bezahlter Aufbewahrungsvertrag**.

---

## 2. Doppelter Versand

1. Der Client sendet eine Transaktion wie üblich an die Miner **und** zusätzlich an den Storage-Mempool (ein Overlay-Thema; Name offen).
2. Der Storage-Mempool ist kein Ersatz für den Mempool der Miner. Er sammelt **Aufbewahrungs-Anfragen** zu Transaktionen oder Dateien.
3. Miner dürfen Transaktionen auch von dort aufnehmen; es sind gewöhnliche, gültige Transaktionen.
4. Für Dateien (Chiffrat, Archiv-Paket) wird statt der Transaktion der Hash und die Länge gemeldet; die Bytes liegen beim Client oder bei einem UHRP-Host (RFC-0105).

---

## 3. Angebote

Ein Anbieter antwortet mit einem signierten Angebot:

| Feld | Bedeutung |
|---|---|
| `object_hash` | Transaktion (txid) oder Datei (`cipher_hash`, Archiv-Hash) |
| `length` | Größe in Byte |
| `price` | Preis pro Zeitraum |
| `term` | Laufzeit |
| `copies` | zugesagte Zahl unabhängiger Kopien |
| `regions` | zugesagte Regionen (z. B. ein Knoten je Kontinent) |
| `provider_key` | öffentlicher Schlüssel des Anbieters |

**Grenze:** Zahl der Kopien und Regionen lassen sich von außen nicht beweisen. Sie sind Zusagen. Prüfbar ist nur, dass der Anbieter auf Anfrage die richtigen Bytes liefert (§6).

---

## 4. Der Aufbewahrungsvertrag ist eine eigene Transaktion

1. Der Vertrag ist eine **eigene Transaktion**. Sie verweist auf die aufzubewahrenden Daten (Hash als Datenfeld) und wird erst mit der **Mit-Signatur des Anbieters** gültig, z. B. ein Ausgang, den Kunde und Anbieter gemeinsam (2-von-2) freigeben.
2. Damit ist der Fall „Daten gemined, aber niemand zuständig“ sichtbar: Es gibt dann keinen Vertrag. Der Client löscht seine eigene Kopie erst, wenn ein Vertrag bestätigt ist, und auch dann nicht (RFC-0300 §13a, Regel 1).
3. Die Bezahlung läuft über diesen Vertrag in Raten (§6), nicht als Vorauszahlung für die ganze Laufzeit.

---

## 5. Hilfe bei der Gebühr

| Fall | Möglichkeit | Grenze |
|---|---|---|
| gewöhnliche Datei-Transaktion | Kunde signiert mit `SIGHASH_ALL \| ANYONECANPAY`; der Anbieter darf **Eingänge** ergänzen und so die Gebühr zahlen | alle Outputs sind signiert: der Anbieter kann **keinen eigenen Output** ergänzen, sein zusätzlicher Eingang geht vollständig in die Gebühr |
| Anbieter will einen eigenen Output | `SIGHASH_SINGLE \| ANYONECANPAY` | die Signatur schützt dann nur **einen** Output des Kunden; für Transaktionen mit mehreren Outputs ungeeignet |
| History-Book-Seite | der kooperative Zweig erlaubt **zusätzliche Eingänge** (RFC-0300 §13, „Auffüllen der Reserve“); die Seite kann normal finanziert werden | im Pin-Fall muss der Eigentümer den Seiten-Output allein ausgeben (Reserve, RFC-0300 §13); Fremdfinanzierung ist dann nicht möglich |
| Kind zahlt für Eltern (CPFP) über einen zusätzlichen Anker-Output | denkbar | ob BSV-Knoten (SV Node, Teranode) Gebühren von Kind und Eltern zusammen bewerten, ist **ungeprüft** (§8) |

---

## 6. Speicherbeweis und Bezahlung

Ohne Beweis ist der Vertrag reines Vertrauen. BCAFS bringt einen einfachen Beweis schon mit:

1. **Für Dateien:** Der Kunde kennt aus dem Manifest alle `chunk_hash`-Werte (RFC-0101 §8). In unregelmäßigen Abständen fordert er einen **zufällig gewählten Chunk** `i` an (Offset `i · 4112` im Chiffrat, RFC-0105 §2). Der Anbieter liefert den Blob; der Kunde prüft ihn gegen `chunk_hash[i]`. Der Kunde muss dafür nur die Hash-Liste aufbewahren, nicht die Datei.
2. **Für Archiv-Pakete:** ebenso, sobald das Paket in feste Segmente mit eigenen Hashes geteilt ist (offen).
3. **Bezahlung:** Jede bestandene Prüfung gibt die nächste Rate frei (z. B. über einen Zahlungskanal zwischen Kunde und Anbieter). Fällt eine Prüfung durch oder bleibt die Antwort aus, wird nicht weiter gezahlt, und der Kunde sucht einen Ersatz-Anbieter.
4. **Grenze:** Ein Anbieter könnte einen angeforderten Chunk im Moment der Prüfung bei einem anderen Host holen. Das beweist dann Zugriff, nicht eigenen Besitz. Kurze Antwortfristen erschweren das, schließen es aber nicht aus.

---

## 7. Sicherheit

| Angriff | Abwehr |
|---|---|
| Anbieter kassiert und löscht | Bezahlung nur nach bestandener Prüfung (§6) |
| Anbieter behauptet mehr Kopien oder Regionen | nicht beweisbar; Kunde verteilt selbst auf mehrere Anbieter |
| Anbieter liest mit | er sieht nur Chiffrat und Größe |
| Storage-Mempool verrät, wer was aufbewahren lässt | Anfragen nennen Hashes; bei privaten Dateien sind diese einmalig (Bedrohungsmodell §5), bei verkauften öffentlich |
| Anbieter fügt bei `ALL \| ANYONECANPAY` einen Output hinzu | unmöglich, alle Outputs sind signiert (§5) |

---

## 8. Offene Punkte (vor jeder Festlegung zu prüfen)

1. **Transaktionen mit zu niedriger Gebühr:** Bleiben sie in einem BSV-Mempool liegen, oder werden sie abgewiesen (Mindestgebühren für Weiterleitung und Mining)? Auf SV Node und Teranode testen, nicht annehmen. **Teilantwort Teranode** (Teranode-Fork `Zwilla/teranode`, Commit `7040dabc`, gelesen am 3. Dezember 2026 ([RFC-0300 §18, Quelle 13](RFC-0300.md#18-quellen))): Teranode hat keinen klassischen Mempool; gültige Transaktionen gehen in die Block-Assembly (unmined). Eine Transaktion unter der Mindestgebühr wird im Richtlinienmodus abgewiesen [unsicher: die Gebührenprüfung liegt im C++-BDK, `services/validator/TxValidator.go:225–232`; kein Test im Repo belegt die Ablehnung]. Nur im Konsensmodus (Blockvalidierung) sind Transaktionen ohne Gebühr gültig (`services/validator/TxValidator.go:241–297`, `TxValidator_test.go:305–320`). Folge: Die Annahme, Einträge ohne Gebühr ließen sich in einem Knoten-Mempool halten, trägt auf Teranode nicht und wird hier **nicht** getroffen; Messung P3-A abwarten. SV Node: weiter offen.
2. **CPFP:** Bewerten SV Node und Teranode die Gebühr von Kind und Eltern gemeinsam? Testen. **Teilantwort Teranode** (Teranode-Fork `Zwilla/teranode`, Commit `7040dabc`, gelesen am 3. Dezember 2026 ([RFC-0300 §18, Quelle 13](RFC-0300.md#18-quellen))): Teranode prüft die Gebühr je Transaktion, ein Paket- oder Vorfahren-Gebührenmodell wurde nicht gefunden [unsicher, BDK]. Ein Kind, dessen Elternteil Teranode nicht kennt, wird verworfen, nicht als Waise gehalten (`services/validator/Validator_missing_parent_rejected_test.go:19–30`; Wiederholung nur über die Kafka-Zustellung). Also: Eltern zuerst senden und die Annahme abwarten. SV Node: weiter offen.
3. **Name und Format** des Overlay-Themas für Anfragen und Angebote.
4. **Vertragsform:** 2-von-2-Ausgang, Zahlungskanal oder Ratenzahlung über BRC-121 (HTTP 402); Vor- und Nachteile.
5. **Segmentierung von Archiv-Paketen** für den Speicherbeweis.
6. **RFC-Nummer** vergeben, sobald der Entwurf reif ist.

---

## 9. Quellen

1. BSV Association, SV Node FAQ „Blocks“, Pruning ([docs.bsvblockchain.org](https://docs.bsvblockchain.org/network-topology/nodes/sv-node/frequently-asked-questions/blocks)).
2. Teranode, „Pruner“ ([bsv-blockchain.github.io/teranode](https://bsv-blockchain.github.io/teranode/topics/services/pruner/)).
3. „BRC-26: Universal Hash Resolution Protocol“ ([hub.bsvblockchain.org/brc/overlays/0026](https://hub.bsvblockchain.org/brc/overlays/0026)).
4. BSV Association, Protokoll-Spezifikation „[Signature hashing](https://protocol.bsvblockchain.org/specification/signature-hashing)“: Bedeutung von `SIGHASH_ALL`, `SIGHASH_SINGLE`, `SIGHASH_ANYONECANPAY`.
5. Dieses Repo: RFC-0101 §8, RFC-0105, RFC-0300 §13, §13a, [Bedrohungsmodell](../docs/security/Bedrohungsmodell-passiver-Mithoerer.md).
