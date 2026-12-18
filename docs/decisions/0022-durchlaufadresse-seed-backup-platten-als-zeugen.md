# ADR-0022: Ephemere Durchlaufadresse, letztes Backup im Ledger-Seed, Festplatten als Zeugen

- **Status:** angenommen (freigegeben 14. Dezember 2026); technische Form offen, Lamport-Option in RFC-0302
- **Datum:** 14. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)
- **Verhältnis zu anderen Beschlüssen:**
  - vereinbar mit [ADR-0021](0021-zwei-ebenen-nur-ledger-als-root.md) (ROOT nur aus Ledgern);
  - vereinbar mit dem [Diskussionspapier](../architecture/bcafs-gruendung-und-identitaet-diskussionspapier.md), §1: TPM ohne ROOT-Befugnis;
  - vereinbar mit dem [ROOT Genesis Constructor](../../Dokumente/Authority-Construction-Kit/01-ROOT-Authority/ROOT-Genesis-Constructor/README.md): keine privaten ROOT-Schlüssel im Constructor.

## Kontext

- Michael schlug vor, dass der Schlüssel der Adresse, die die ROOT zuerst finanziert, als letztes Backup gilt.
- Danach nannte er eine Empfangsadresse aus dem Zufallsgenerator des TPM.
- Claude meldete den Widerspruch zu ADR-0021, zum Diskussionspapier und zum Construction Kit. Außerdem gilt: Ephemer und Backup schließen sich aus, und gängige TPMs können vermutlich kein secp256k1.
- Zur Wahl standen:
  - **A:** Durchlaufadresse plus Backup im Ledger-Seed;
  - **B:** Backup im TPM versiegelt.
- Michael fragte außerdem, ob eine Festplatte eine Signatur liefern kann. Laufwerke mit SPDM nach DMTF (DSP0286, NVMe Security Send/Receive) können eine Challenge mit einem Geräteschlüssel samt Herstellerzertifikat signieren.

## Entscheidung

Wortlaut: „Ephemere Durchlaufadresse, Backup im Ledger-Seed, das sowieso aber die festplatte wenn sie nicht mehr antwortet runter stell dir vor dann ist sie kaputt und eine festplatte die tatsächlich kaputt ist physikalisch lässt sich nun nicht mehr wiederherstellen außer man hätte ein Backup auf einer zweiten festplatte die sich auch ausweisen kann wer sie ist“.

Das heißt:

1. **Ephemere Durchlaufadresse.** Die Empfangsadresse auf dem Gründungsrechner empfängt die Gründungsmittel und finanziert die Genesis. Danach wird sie vernichtet. Sie ist kein Backup und hat keine Befugnis.
2. **Letztes Backup im Ledger-Seed.** Das letzte Backup ist der Schlüssel der Ledger-Seed-Adresse, die die Durchlaufadresse aufgeladen hat. Auf der Kette ist das einen Schritt zurück nachprüfbar.
3. **Festplatten bezeugen sich selbst.** Eine Datenplatte, die sich ausweisen kann (zum Beispiel per SPDM), ist ein Zeuge ohne Rechte. Antwortet sie nicht mehr, gilt sie als ausgefallen.
4. **Zweite Platte.** Weil sich eine physisch defekte Platte nicht wiederherstellen lässt, gibt es eine Sicherung auf einer zweiten Platte. Auch diese muss sich ausweisen können.
5. **Gleichzeitig schreiben.** Ergänzung, gleiche Sitzung: „Ich kann doch direkt auf zwei festplatten gleichzeitig Daten schieben wenn ich das möchte und zwar direkt gleich in unser eigenes bca-fs Dateisystem“. BCAFS schreibt also auf Wunsch selbst auf zwei Platten zugleich. Das ist eine Spiegelung im Dateisystem, kein nachträglicher Backup-Lauf.
6. **Die Blockchain als Platte.** Ergänzung: „wenn das Backup in der blockchain sich selbst befinden sollte dann ist es so dass auch die blockchain eine festplatte darstellen kann“. Die Blockchain kann also ein weiteres Speicherziel neben den Platten sein. Sie weist sich über die Kette der Blockköpfe und Merkle-Beweise aus.

## Konsequenzen

- **Gründungsrechner:** Er erzeugt die Durchlaufadresse. Zufall aus mehreren Quellen, also TPM und Betriebssystem, wird gemischt. Der Zeitpunkt der Vernichtung und ihr Nachweis sind noch zu regeln.
- **Regeln für das letzte Backup, als Vorschlag [zu bestätigen]:**
  - Die Durchlaufadresse wird von genau einem Eingang aus einer Ledger-Seed-Adresse aufgeladen.
  - Das Backup greift nur, wenn das ROOT-Quorum nicht handeln kann.
  - Es gilt eine lange Wartefrist, und jeder verbliebene Ledger kann ein Veto einlegen.
  - Die eID-Pflicht gilt nach ADR-0019.
  - Der öffentliche Schlüssel der Seed-Adresse liegt nach der Aufladung offen. Ob das langfristig ein Quantenrisiko ist, ist **[unsicher]**.
- **Platten im Register:** Die ROOT trägt jede Datenplatte und jede Sicherungsplatte mit ihrem Geräteschlüssel als Zeugen ein. Fällt eine Platte aus, ersetzt die ROOT sie (ADR-0021). Die Sicherung enthält nur verschlüsselte Daten. Dateischlüssel liegen nicht auf der Platte.
- **Spiegelung ist keine Versionssicherung.** Ein Löschbefehl, ein Programmfehler oder Erpressersoftware trifft beide Platten im selben Augenblick. Schutz davor bietet nur die signierte, fortlaufende Historie von BCAFS, wenn alte Fassungen darin erhalten bleiben. Zwei Platten im selben Gehäuse fallen außerdem bei Brand, Diebstahl oder Überspannung gemeinsam aus.
- **Blockchain als Speicherziel, Grenzen [unsicher]:**
  - Nur verschlüsselte Inhalte, Schlüssel nie auf der Kette.
  - Was dort steht, ist dauerhaft öffentlich. Wird die Verschlüsselung später gebrochen, liegt der Inhalt offen.
  - Personenbezogene Daten lassen sich dort nicht löschen (DSGVO Art. 17).
  - Nicht jeder Knoten hält alte Daten vor. Für die Wiederherstellung braucht es einen eigenen Knoten, einen Archivdienst oder eine eigene Kopie der Transaktionen.
  - Kosten: bei ausgelieferten 1 sat/kB (RFC-0300 §13) etwa 0,01 BSV je Gigabyte, ohne Aufschläge.
  - Ob und welche Inhalte auf die Kette gehen, entscheidet das Diskussionspapier §4 („Speicherung“) getrennt.
- **Grenzen von SPDM [unsicher]:**
  - SPDM ist vor allem bei Server-SSDs verbreitet.
  - Die Kurven sind üblicherweise P-256 oder P-384.
  - Signiert werden nur SPDM-Nachrichten, keine beliebigen Daten.
  - Die Signatur bezeugt das Laufwerk, nicht die Unversehrtheit der Daten. Die belegen die BCAFS-Hashes.
  - Ob die Signatur den Zufallswert des Rechners abdeckt, ist in DSP0274 und DSP0286 nachzulesen.
- **Offen:**
  - was gilt, wenn eine Platte kein SPDM kann;
  - wie viele Sicherungsplatten es gibt;
  - ob die Sicherung an einem anderen Ort liegen muss.

## Quellen

- Nachrichten von Michael Z. (Zwilla) in dieser Sitzung, 14. Dezember 2026
- [DMTF DSP0286](https://www.dmtf.org/sites/default/files/standards/documents/DSP0286_1.0.0.pdf)
- [QEMU: SPDM über NVMe](https://qemu.googlesource.com/qemu/+/1e54185745ba896af2beb5259b61ba6473e9881e/docs/specs/spdm.rst)

## Nachtrag: hashbasiertes Schloss als Option (14. Dezember 2026)

Wortlaut: „Ja, mit Lamport-Option committen und pushen, und adr 0022 freigegeben, zuvor den rfc“.

- Das letzte Backup kann zusätzlich zu ECDSA ein Lamport-Einmalschloss tragen. Damit bleibt es geschützt, auch wenn ECDSA auf secp256k1 einmal gebrochen wird. Der öffentliche Schlüssel der Seed-Adresse liegt ja offen.
- Die Spezifikation steht als Entwurf in [RFC-0302](../../RFC/RFC-0302-Hashbasiertes-Backup-Schloss.md). Ob der Lamport-Schlüssel aus dem Seed oder aus einer zweiten Wortliste kommt, ist dort offen (O-1).
- Anlass war ein Beitrag von Craig Wright: Zusätzliche, auch hashbasierte Sicherheit lässt sich per Script umsetzen, ohne das Protokoll zu ändern.

## Nachtrag: Durchlaufadresse als Script-Output (18. Dezember 2026)

Wie das Locking-Script der Durchlaufadresse aussieht (2 von 3 ROOT-Ledgern, Bindung des Enrollment-Records, optionaler Fristzweig), steht als eigener Entwurf in [ADR-0030](0030-durchlaufadresse-script-output.md). Dieser Beschluss bleibt im Wortlaut unverändert.
