# Registrierung post-quantensicherer Schlüssel auf BSV – Skizze

**Stand: 1. Dezember 2026** · Status: Konzept, kein RFC · Anlass: Idee „A.T.M.O.S.“ (Schlüssel aus Wetterdaten als Dienst), siehe Abschnitt 9

---

## 1. Kurz gesagt

Wer auf post-quantensichere Schlüssel umsteigt, braucht einen öffentlichen Nachweis:

- **dieser** neue Schlüssel gehört zu **dieser** bestehenden Identität,
- er war **spätestens** ab Block X bekannt und wurde **frühestens** nach Block Y signiert,
- er wurde seither **nicht widerrufen**.

Dafür reicht eine BSV-Transaktion mit einem doppelt signierten Datensatz. Der private Schlüssel entsteht **lokal** und verlässt das Gerät nie. Es gibt keinen Dienst, der Schlüssel erzeugt.

**Der wichtigste Punkt:** Die Registrierung muss **vor** einem leistungsfähigen Quantencomputer geschehen. Danach lässt sich die ECDSA-Signatur der alten Identität fälschen; eine früher verankerte Registrierung bleibt aber gültig, weil der Block beweist, dass sie älter ist.

---

## 2. Ablauf

```text
1. Gerät erzeugt lokal ein ML-DSA-65-Schlüsselpaar (optional zusätzlich ML-KEM-768)
2. Gerät liest den aktuellen Blockheader → recent_block
3. Datensatz KEY_REGISTER bauen (JSON, RFC 8785)
4. Doppelt signieren: alte Identität (secp256k1) UND neuer Schlüssel (ML-DSA-65)
5. Transaktion: Datensatz in einem PushDrop-Output an die Identität (BRC-48)
6. Nach dem Mining: BEEF mit Merkle-Pfad (BRC-62, BRC-74) aufbewahren und weitergeben
```

---

## 3. Schlüsselerzeugung (lokal)

| Schlüssel | Verfahren | Größe öffentlich | Zweck |
|---|---|---|---|
| Signatur | **ML-DSA-65** (FIPS 204) | 1 952 Byte | Signieren, Registrierung |
| Verschlüsselung (optional) | **ML-KEM-768** (FIPS 203) | 1 184 Byte | Schlüssel austauschen, z. B. DEK-Übergabe in BCAFS |

1. Zufall aus dem CSPRNG des Betriebssystems oder dem Zufallsgenerator eines Secure Elements, wie in RFC-0101 §4. **Keine** öffentlich beobachtbaren Quellen (Wetter, Kurse, Blockhashes) als Ersatz.
2. ML-DSA-65 erzeugt das Schlüsselpaar aus einem 32-Byte-Seed. Gespeichert wird nur der Seed, gewrappt wie ein DEK (Secure Enclave, StrongBox, TPM, Passkey-PRF).
3. Wer zusätzlich Fremdzufall beimischen will, darf das nur **zusätzlich** zum CSPRNG tun (Hash beider Quellen), nie statt ihm.

---

## 4. Der Datensatz `KEY_REGISTER`

```json
{
  "type": "KEY_REGISTER",
  "version": 1,
  "identity": "03ab8f…",
  "pq_alg": "ML-DSA-65",
  "pq_pub": "<1952 Byte, Base64>",
  "kem_alg": "ML-KEM-768",
  "kem_pub": "<1184 Byte, Base64>",
  "recent_block": "000000000000000003a1…",
  "recent_height": 978100,
  "prev": null,
  "attestation": null
}
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `identity` | ja | bestehender secp256k1-Identitätsschlüssel (33 Byte, Hex) |
| `pq_alg`, `pq_pub` | ja | neuer Signaturschlüssel |
| `kem_alg`, `kem_pub` | nein | neuer Verschlüsselungsschlüssel |
| `recent_block`, `recent_height` | ja | Hash und Höhe eines aktuellen Blocks → „frühestens danach signiert“ |
| `prev` | bei Wechsel | `txid:vout` der vorigen Registrierung derselben Identität |
| `attestation` | nein | Bescheinigung eines Secure Elements, dass der Schlüssel dort entstand und nicht exportierbar ist (Abschnitt 7) |

Kanonisch nach RFC 8785, dann `record_hash = SHA-256(kanonisch)`. Base64 für die großen Schlüssel ist eine Ausnahme von RFC-0100 §16 (nur Hashes sind Hex); offen, siehe Abschnitt 10.

---

## 5. Doppelte Signatur

```text
msg     = SHA-256("BCAFS key register v1" || record_hash)
sig_ec  = ECDSA-secp256k1(identity_priv, msg)     (DER, low-S)
sig_pq  = ML-DSA-65.Sign(pq_priv, msg)            (3 309 Byte)
```

- `sig_ec` beweist: Der Inhaber der **alten** Identität hat den neuen Schlüssel benannt.
- `sig_pq` beweist: Wer den Schlüssel benennt, besitzt auch den **neuen** privaten Schlüssel (Proof of Possession). Ohne sie könnte jemand einen fremden öffentlichen PQ-Schlüssel auf sich registrieren.
- Die Domänen-Zeichenkette verhindert, dass eine Signatur aus einem anderen Zusammenhang wiederverwendet wird.

---

## 6. Verankerung auf BSV

**Output:** PushDrop nach [BRC-48](https://github.com/bsv-blockchain/BRCs/blob/master/scripts/0048.md): Datenfelder `record`, `sig_ec`, `sig_pq`, danach eine Sperre an `identity`.

```text
<record> <sig_ec> <sig_pq> OP_DROP OP_2DROP <identity> OP_CHECKSIG
```

**Warum ausgebbar statt `OP_FALSE OP_RETURN`:** Solange der Output unverbraucht ist, gilt die Registrierung. Ausgeben heißt widerrufen. Das ist dasselbe Muster wie der `revocationOutpoint` in [BRC-169 §9](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0169.md). Grenze, dort ebenfalls benannt: SPV beweist die Aufnahme in einen Block, aber nicht, dass ein Output **unverbraucht** ist; dafür braucht es einen Index der Ausgaben.

**Größe und Gebühr:** etwa 1 952 (`pq_pub`) + 1 184 (`kem_pub`) + 3 309 (`sig_pq`) + ~400 Byte Rest ≈ 6,9 kB. Bei 100 sat/kB ([BSV AI Toolkit – Fees](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/facts/fees.md)) rund 700 sat, ohne KEM-Schlüssel rund 580 sat. Dazu 1 sat im Output. Keine Abhängigkeit von der Gebührenhöhe außer den Kosten.

**Zeitfenster:**

| Grenze | Beweis |
|---|---|
| frühestens | `recent_block` steht im signierten Datensatz → nach diesem Block signiert |
| spätestens | Block, in dem die Transaktion liegt (Merkle-Pfad, Blockheader) |

Prüfbar mit Blockheadern allein, ohne Vertrauen in einen Dienst (SPV, Dienst „Block headers“ / Chaintracks).

---

## 7. Was die Registrierung beweist – und was nicht

| Beweist | Beweist nicht |
|---|---|
| Der Inhaber der Identität hat diesen PQ-Schlüssel benannt. | Woraus und wie der private Schlüssel erzeugt wurde. |
| Der Benennende besitzt den privaten PQ-Schlüssel. | Dass niemand sonst eine Kopie hat. |
| Der Datensatz entstand im Fenster zwischen zwei Blöcken. | Wann der private Schlüssel **selbst** entstand (er kann älter sein). |
| Der Schlüssel ist nicht widerrufen (mit Ausgaben-Index). | – |

„Nicht exportierbar“ lässt sich nur mit einer **Gerätebescheinigung** belegen (Feld `attestation`, z. B. Android Key Attestation, Apple App Attest, TPM-Quote). Dann vertraut man dem Hersteller des Geräts. Ohne Bescheinigung gilt: Selbstverwahrung, Verantwortung beim Besitzer.

---

## 8. Wechsel und Widerruf

**Schlüsselwechsel** (neuer PQ-Schlüssel, z. B. nach Verlust oder Fristablauf):

1. Neuer Datensatz mit `prev` = Output der alten Registrierung.
2. Signiert vom **alten PQ-Schlüssel** und vom **neuen PQ-Schlüssel**; ECDSA zusätzlich, solange sie noch als sicher gilt.
3. Dieselbe Transaktion **gibt den alten Output aus**. Alt ungültig und neu gültig werden so in einem Schritt wirksam.

**Widerruf ohne Nachfolger:** alten Output ausgeben, ohne neuen Datensatz.

**Nach dem „Q-Day“:** ECDSA-Signaturen zählen für neue Registrierungen nicht mehr. Gültig bleiben Ketten, die vorher angelegt wurden und ab dann nur über PQ-Signaturen fortgeführt werden. Daraus folgt die Empfehlung: **jetzt registrieren**, solange ECDSA noch trägt.

**Prüfreihenfolge für einen Verifizierer:**

1. Merkle-Pfad und Blockheader prüfen (Transaktion ist im Block).
2. `record_hash` neu berechnen, `sig_pq` mit `pq_pub` prüfen.
3. `sig_ec` mit `identity` prüfen; liegt der Block nach dem festgelegten Stichtag für ECDSA, stattdessen die Kette über `prev` bis zu einer Registrierung vor dem Stichtag verfolgen.
4. `recent_block` liegt vor dem Block der Transaktion und ist in der Hauptkette.
5. Output unverbraucht (Index der Ausgaben, mit dessen Grenzen).

---

## 9. Abgrenzung zu „Schlüsselerzeugung als Dienst“

Die Idee A.T.M.O.S. (A. Mann, Beitrag auf X) will Schlüssel aus Messwerten von Wetterstationen erzeugen, die Eingaben und den Ablauf auf der Kette nachweisen und das als Dienst anbieten. Zwei Punkte sprechen dagegen:

1. **Nachweisbare Eingaben und ein geheimer Schlüssel schließen sich aus.** Kann ein Prüfer die Erzeugung nachvollziehen, kann er den Schlüssel nachrechnen. Ein bloßer Hash der Eingaben beweist dagegen nichts über ihre Herkunft. Wetterdaten sind zudem wenig zufällig, voneinander abhängig und am Sensor beeinflussbar.
2. **Ein Dienst, der Schlüssel erzeugt, kennt sie.** Post-quantensicher hilft nicht, wenn ein Dritter das Geheimnis gesehen hat.

Der wertvolle Kern der Idee – ein öffentlicher, nicht von einem Hersteller abhängiger Nachweis, **wann** ein Schlüssel benannt wurde – ist genau diese Registrierung, nur ohne Fremdquelle und ohne Dienst. Beglaubigte Wetterdaten für Landwirte bleiben davon unberührt ein sinnvoller Einsatz (Datenherkunft, keine Schlüssel).

---

## 10. Offene Punkte

1. **Format der großen Werte:** Base64 im JSON (Ausnahme zu RFC-0100 §16) oder als eigene PushDrop-Felder in Rohbytes und im Datensatz nur ihr Hash. Rohbytes sparen etwa ein Drittel.
2. **Stichtag für ECDSA:** wer ihn festlegt und wie (eigene Regel, Konsens, Empfehlung der BSV Association).
3. **Bibliotheken:** ML-DSA und ML-KEM z. B. aus liboqs (C) und `@noble/post-quantum` (JavaScript); zwei unabhängige Implementierungen für Testvektoren.
4. **Gerätebescheinigung:** welche Formate `attestation` zulässt.
5. **Bezug zu BCAFS:** Identität in RFC-0001, Ereignis im History Book, Schlüssel-Epochen (geplante RFC-0406), ML-KEM für die DEK-Übergabe nach RFC-0404.
6. **Eigene BRC:** Im BRCs-Repository gibt es (Stand 24. November 2026) noch keinen Standard für die Registrierung post-quantensicherer Schlüssel. Kandidat für eine Einreichung, sobald Testvektoren vorliegen.

---

## 11. Quellen

1. NIST, FIPS 203 „Module-Lattice-Based Key-Encapsulation Mechanism Standard“ (ML-KEM), und FIPS 204 „Module-Lattice-Based Digital Signature Standard“ (ML-DSA), August 2024.
2. „BRC-48: Pay to Push Drop“, BRCs-Repository der BSV Association ([scripts/0048.md](https://github.com/bsv-blockchain/BRCs/blob/master/scripts/0048.md)).
3. „BRC-169“, Abschnitte 4.2 und 9 (Widerruf über einen unverbrauchten Output, Grenzen von SPV), BRCs-Repository ([peer-to-peer/0169.md](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0169.md)).
4. BRC-62 (BEEF) und BRC-74 (BUMP, Merkle-Pfade), BRCs-Repository.
5. BSV Association, „[BSV AI Toolkit – Fees](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/facts/fees.md)“.
6. RFC-0101 §4 (Zufall für Schlüssel), RFC-0100 §16 (Kodierung), dieses Repository.
