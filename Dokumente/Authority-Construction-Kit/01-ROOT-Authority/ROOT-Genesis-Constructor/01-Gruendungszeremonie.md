# Gründungszeremonie – Ablaufentwurf

**Status:** Vorschlag zur Umsetzung der besprochenen Anforderungen; kein verabschiedetes Byteformat.

## 0. Vorprüfung
Constructor offline startbar. Nutzer wählt Blockchain/Netzwerk, Anzahl der Gründungsschlüssel (mindestens zwei), Rollen und Recovery-Policy. Geräte einzeln anschließen; Fähigkeiten und Nachweisqualität prüfen. Kein Zugriff auf Ledger-Wallet-Seed, keine automatische Software-Key-Ausweichlösung.

## 1. Identitätsanker
Bereits vorliegende Identitätstransaktion als Referenz importieren oder separat vorbereiten. Identitätsgebundene Adresse, Challenge-Bindung und belegter eID-Vorgang müssen überprüfbar sein. Ein Testprofil verwendet ausschließlich synthetische Daten und ist ausdrücklich keine amtlich bestätigte Identität.

## 2. Schlüsselaufnahme
Ledger A und B erzeugen unabhängige app-spezifische Schlüsselpaar-Kandidaten. StrongBox wird bereits bei Gründung aufgenommen. Weitere Macs, iPhone, Android-Geräte und Titan können nach Fähigkeiten und expliziter Rolle eingebunden werden. Jedes Gerät gibt seinen öffentlichen Schlüssel und einen an die Zeremonie gebundenen Proof of Possession zurück. Gleicher Public Key auf mehreren Geräten zählt nur einmal. Hardware-Unabhängigkeit erfordert zusätzliche Prüfung.

## 3. Gemeinsames Genesis-Dokument
Alle Public Keys, Algorithmen, Rollen, Gründungsquorum, Identitätsreferenz, Rechtsraum, Version, Netzwerk, Recovery-Regeln und geschützte Nachweisreferenzen werden in einen eindeutigen Signaturkontext gebunden. Exakter kanonischer Encoder und Hashformat sind offene RFC-Punkte. Persönliche Daten nicht im öffentlichen Repository. Öffentliche Blockchain-Verankerung verschlüsselter Identitätsdaten bleibt ein Datenschutz-Prüfpunkt.

## 4. Gegenzeichnung
Mindestens zwei unabhängige Gründungsschlüssel müssen denselben Inhalt signieren. Alle in der konkreten Zeremonie als Gründer vorgesehenen Schlüssel bestätigen ihre Teilnahme; genaue Regel bei mehr als zwei Gründern ist zu bestätigen. Proof of Possession ist nicht mit der Gründungssignatur gleichzusetzen. Jede Änderung des Inhalts macht alte Gründungssignaturen unbrauchbar.

## 5. Finanzierung und Verankerung
Die identitätsgebundene Adresse finanziert den Gründungsvorgang über die vorgesehene Mikrotransaktion. Exakter Transaktionsgraph (Mutter-/Vateradresse, Ausgänge, Rückfallrecht) ist noch zu spezifizieren. Separater Signierer genehmigt die Transaktion; Constructor erhält nur öffentliche Nachweise. In erster Stufe kein Mainnet-Broadcast. Ein Genesis-Datensatz ist erst nach Prüfung und bestätigter Verankerung als gegründet zu behandeln.

## 6. Übergang in Betrieb
Jeder registrierte ROOT-Schlüssel kann anschließend unabhängig seine vollen Dateisystembefugnisse ausüben; Geräte- und HUSKY-Rollen sind davon getrennt. Ergänzung und Widerruf von ROOT-Schlüsseln, Quorumänderungen und Wegwerfschlüssel-Löschung haben eigene Regeln und Tests. Keine Löschung eines Gründungsschlüssels, solange die erforderliche unabhängige Nachfolge und Daten-Recovery nicht nachweislich eingerichtet sind.

Ausgabeziel: portable öffentliche Genesis-Evidenz, lokale geschützte Identitätsnachweise, Signaturprüfbericht und künftig die bestätigte Blockchain-Referenz. Keine Seed-Phrase oder privaten Schlüssel im Export.

[Übersicht](README.md)
