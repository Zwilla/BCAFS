# Bedrohungsmodell: passiver Mithörer

**Stand: 2. Dezember 2026** · Teil des [Sicherheitsmodells](README.md)

---

## 1. Angreifer

Jemand, der den Datenverkehr **passiv mitliest**: auf der Leitung zwischen Router und ISP, beim ISP selbst, im selben WLAN oder mit einem Gerät, das sich dazwischenschaltet (z. B. ein Werkzeug wie [router-freedom](https://github.com/xetera/router-freedom), das die PPPoE-Aushandlung mithört).

Der Angreifer **liest nur mit**. Er verändert nichts (das wäre ein aktiver Angreifer, eigenes Modell) und kennt keine privaten Schlüssel der Beteiligten.

---

## 2. Kurzantwort

> **Den Inhalt sieht er nicht. Wen du wann kontaktierst und wie groß die Dateien sind, schon.**

BCAFS schützt **Vertraulichkeit des Inhalts**, nicht **Verkehrsmetadaten**. Das ist eine bewusste Grenze, keine Lücke im Verschlüsselungsmodell.

---

## 3. Was der Mithörer liest

| Sieht er | Grund |
|---|---|
| **DNS-Anfragen** | Welche Hosts aufgelöst werden: Overlay-Dienste, UHRP-Speicheranbieter. Klartext, sofern nicht DoH/DoT genutzt wird. |
| **TLS-SNI** | Der Servername im `ClientHello` ist Klartext. Die Ziel-Domains sind sichtbar. |
| **IP-Adressen, Zeitpunkt, Datenmenge** | Mit wem, wann, wie viel. |
| **Dateigröße** | Jeder volle Chunk ist 4112 Byte, der letzte kleiner (RFC-0101 §8). Aus der übertragenen Gesamtmenge ergibt sich `cipher_length = size + 16 · chunk_count`, also die Dateigröße fast byte-genau. |
| **Alles auf der BSV-Kette** | History Book, Leases (RFC-0405), PushDrop-Registrierungen. Das ist ohnehin öffentlich; das Abfangen bringt hier nichts Zusätzliches. |

---

## 4. Was verborgen bleibt

| Bleibt geheim | Grund |
|---|---|
| **Dateiinhalt** | AES-256-GCM (RFC-0101 §7). Der Mithörer sieht nur Chiffrat. |
| **`chunk_hash`** | Hash über das **Chiffrat**, nicht über den Klartext (RFC-0101 §8, „Privacy-First“). Er verrät nichts über den Inhalt. |
| **DEK** | Verlässt das Gerät nur gewrappt (Secure Element, Passkey-PRF), nie im Klartext (RFC-0101 §4). |
| **Manifest** | Vor dem Verankern mit ECIES verschlüsselt (RFC-0100 §10). |
| **Sitzungsschlüssel der Browser-Erweiterung** | Pro Seite ein frischer Public Key; abgefangene Daten sind für andere Seiten nutzlos (Browser-Erweiterung, Abschnitt 4). |

---

## 5. Die eigentliche Schwachstelle: öffentliche Dateien

Bei einer **privaten** Datei hat jeder Nutzer einen zufälligen DEK und ein zufälliges Salt (RFC-0101 §4, §7). Dasselbe Klartext-Dokument ergibt also bei jedem ein anderes Chiffrat mit anderem `chunk_hash`. Der Mithörer kann ein abgefangenes Chiffrat **keinem bekannten Dokument zuordnen**.

Bei einer **öffentlich verkauften** Datei (BRC-369-Fall, siehe [Vergleich BRC-369](../vergleich/BRC-369-und-BCAFS.md)) ist das Chiffrat dagegen fest und sein Hash allen bekannt. Holt ein Nutzer sie, sieht der Mithörer: „ruft das Chiffrat mit Hash X ab“. **Lesen** kann er es ohne Schlüssel nicht, aber er erfährt, **welchen Titel** der Nutzer bezieht.

Das ist kein BCAFS-Fehler, sondern eine Eigenschaft jeder content-adressierten Ablage: Ein öffentlicher Inhalt hat einen öffentlichen Namen.

---

## 6. Gegenmaßnahmen

| Schützt vor | Maßnahme |
|---|---|
| Host-Liste (DNS) | DNS über HTTPS/TLS (DoH/DoT) |
| „Welches Chiffrat?“ bei öffentlichen Dateien | Abruf über einen Mix oder Tor; mehrere Quellen pro Hash (RFC-0101 §9, BRC-369 §3.1 erlauben das) |
| Dateigröße über Chunk-Zählung | Padding auf eine Blockgröße, wenn die Größe geheim bleiben soll |
| Verkettung mehrerer Abrufe zu einer Sitzung | frische Netzwerkverbindung pro Objekt |

TLS-SNI lässt sich nur serverseitig mit Encrypted Client Hello (ECH) verbergen; das liegt außerhalb von BCAFS.

---

## 7. Abgrenzung

Dieses Modell behandelt den **passiven** Mithörer. Nicht behandelt:

- **Aktiver Angreifer** (verändert Pakete, spielt Man-in-the-Middle): Integrität sichern `chunk_hash`, `cipher_hash`, `merkle_root` und die Signatur des Manifests. Ein verändertes Chiffrat fällt bei der Prüfung in fester Reihenfolge auf (RFC-0101 §15).
- **Angreifer mit Schlüssel** (ein Empfänger gibt den Klartext weiter): kann keine Verschlüsselung verhindern (RFC-0405 §8, BRC-369 §9).
- **Angreifer auf dem Endgerät** (liest Speicher, Klartext im RAM): Sache der höheren Schicht und der Hardware (siehe [README](README.md), „Nicht Bestandteil“).
