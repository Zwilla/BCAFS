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
| Signatur, Alternative | **SLH-DSA-SHA2-128s** (FIPS 205, hashbasiert) | 32 Byte | langlebige Identitäten; nicht auf Gitter-Annahmen gestützt (§7.1) |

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
  "revoke_hash": "9f2c…",
  "attestation": null
}
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `identity` | ja | bestehender secp256k1-Identitätsschlüssel (33 Byte, Hex) |
| `pq_alg`, `pq_pub` | ja | neuer Signaturschlüssel; erlaubte Werte für `pq_alg`: `ML-DSA-65`, `SLH-DSA-SHA2-128s`, `SLH-DSA-SHA2-128f`, `SLH-DSA-SHA2-192s`, `SLH-DSA-SHA2-256s` (§7.1). Weitere Werte kommen über eine neue `version` hinzu, nie durch Umdeuten eines bestehenden Werts |
| `pq2_alg`, `pq2_pub` | nein | zweiter Signaturschlüssel für eine **hybride** Registrierung (z. B. ML-DSA-65 + SLH-DSA); dann signieren beide (§5) |
| `kem_alg`, `kem_pub` | nein | neuer Verschlüsselungsschlüssel |
| `recent_block`, `recent_height` | ja | Hash und Höhe eines aktuellen Blocks → „frühestens danach signiert“ |
| `prev` | bei Wechsel | `txid:vout` der vorigen Registrierung derselben Identität |
| `revoke_hash` | ja (ab dieser Fassung) | `SHA-256(r)` des Widerrufsgeheimnisses `r` (§8.2); steht so auch im Output-Script und ist damit von der PQ-Signatur mit erfasst |
| `attestation` | nein | Bescheinigung eines Secure Elements, dass der Schlüssel dort entstand und nicht exportierbar ist (Abschnitt 7) |

Kanonisch nach RFC 8785, dann `record_hash = SHA-256(kanonisch)`. Base64 für die großen Schlüssel ist eine Ausnahme von RFC-0100 §16 (nur Hashes sind Hex); offen, siehe Abschnitt 10.

---

## 5. Doppelte Signatur

```text
msg     = SHA-256("BCAFS key register v1" || record_hash)
sig_ec  = ECDSA-secp256k1(identity_priv, msg)     (DER, low-S)
sig_pq  = Sign_{pq_alg}(pq_priv, msg)             (ML-DSA-65: 3 309 Byte; SLH-DSA-SHA2-128s: 7 856 Byte)
sig_pq2 = Sign_{pq2_alg}(pq2_priv, msg)           (nur bei hybrider Registrierung)
```

- `sig_ec` beweist: Der Inhaber der **alten** Identität hat den neuen Schlüssel benannt.
- `sig_pq` beweist: Wer den Schlüssel benennt, besitzt auch den **neuen** privaten Schlüssel (Proof of Possession). Ohne sie könnte jemand einen fremden öffentlichen PQ-Schlüssel auf sich registrieren.
- Die Domänen-Zeichenkette verhindert, dass eine Signatur aus einem anderen Zusammenhang wiederverwendet wird.
- **Hybrid:** Ist `pq2_alg` gesetzt, müssen **beide** PQ-Signaturen gültig sein. Die Registrierung bleibt dann sicher, solange **eines** der beiden Verfahren hält (§7.1).

---

## 6. Verankerung auf BSV

**Output:** PushDrop nach [BRC-48](https://github.com/bsv-blockchain/BRCs/blob/master/scripts/0048.md): Datenfelder `record`, `sig_ec`, `sig_pq`, danach eine Sperre an `identity`.

```text
<record> <sig_ec> <sig_pq> OP_DROP OP_2DROP <identity> OP_CHECKSIG
```

Bei hybrider Registrierung kommt `sig_pq2` als viertes Feld hinzu: `<record> <sig_ec> <sig_pq> <sig_pq2> OP_2DROP OP_2DROP <identity> OP_CHECKSIG`.

**Mit Widerrufssperre (empfohlen, §8.2):** `<record> <sig_ec> <sig_pq> OP_DROP OP_2DROP OP_SHA256 <revoke_hash> OP_EQUALVERIFY <identity> OP_CHECKSIG`. Ausgeben verlangt dann die ECDSA-Signatur **und** das Widerrufsgeheimnis `r`. Hybride Form mit vier Feldern: `<record> <sig_ec> <sig_pq> <sig_pq2> OP_2DROP OP_2DROP OP_SHA256 <revoke_hash> OP_EQUALVERIFY <identity> OP_CHECKSIG`. Im Interpreter geprüft: [Testumgebungen/pq-revoke](../../Testumgebungen/pq-revoke/build_revoke.mjs), 13/13; 35 Byte mehr als ohne Sperre.

**Warum ausgebbar statt `OP_FALSE OP_RETURN`:** Solange der Output unverbraucht ist, gilt die Registrierung. Ausgeben heißt widerrufen. Das ist dasselbe Muster wie der `revocationOutpoint` in [BRC-169 §9](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0169.md). Grenze, dort ebenfalls benannt: SPV beweist die Aufnahme in einen Block, aber nicht, dass ein Output **unverbraucht** ist; dafür braucht es einen Index der Ausgaben.

**Größe und Gebühr** (Schätzung; `sig_pq` als Rohbytes im PushDrop-Feld, Rest ~400 Byte; Base64 vergrößert um den Faktor 4/3, aufgerundet auf ein Vielfaches von 4):

| Variante | Größe | beim Beispielwert 1 sat/kB |
|---|---|---|
| ML-DSA-65 + ML-KEM-768, Schlüssel als Base64 im JSON | ≈ 7,97 kB | ≈ 8 sat |
| ML-DSA-65 ohne KEM, Base64 | ≈ 6,39 kB | ≈ 6,4 sat |
| ML-DSA-65 + ML-KEM-768, Schlüssel als Rohbytes (offener Punkt 1) | ≈ 6,92 kB | ≈ 6,9 sat |
| SLH-DSA-SHA2-128s allein (Signatur 7 856 Byte) | ≈ 8,37 kB | ≈ 8,4 sat |
| hybrid ML-DSA-65 + SLH-DSA-SHA2-128s | ≈ 14,3 kB | ≈ 14,3 sat |

Gebührensatz: 1 sat/kB als **Beispielwert** (Betreiberparameter, kein Netzwerkwert; Beschluss Michael Z. (Zwilla), 3. Dezember 2026; Teranode liefert 1 sat/kB aus, [RFC-0300 §13](../../RFC/RFC-0300.md#13-verankerung-auf-der-kette)); gezahlt wird in ganzen Satoshi. Die frühere Rechnung mit 100 sat/kB ([BSV AI Toolkit – Fees](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/facts/fees.md)) ergab das Hundertfache. Dazu 1 sat im Output. *(Frühere Fassung: „≈ 6,9 kB“ ohne Base64-Aufschlag; korrigiert nach Prüfhinweis.)*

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

### 7.1 Langfrist-Risiko strukturierter Gitter (Stand Dezember 2026)

Am 30. November 2026 hat Anthropic die Arbeit „Galactic quasi-polynomial quantum algorithms for integral and module lattices“ veröffentlicht (Quelle 7). Sie gibt quasi-polynomielle **Quanten**-Algorithmen für Modul-Gitter kleinen Rangs über Zweierpotenz-Kreisteilungsringen an, also für die Klasse, auf der ML-KEM und ML-DSA beruhen.

- **Keine praktische Auswirkung heute.** Die Arbeit selbst sagt: „The algorithms are galactic … not practical for the parameter sets of ML-KEM and ML-DSA“; die Standards legen `n = 256` fest, der Vorteil zeigt sich nur asymptotisch (Quelle 7, Abstract und Abschnitt zu den Parameterfamilien).
- **Geringeres Langfrist-Vertrauen.** Anthropic schreibt in einer Stellungnahme: „These results do, however, lower our long-term confidence in structured lattices“ (zitiert in Nature, Quelle 8).
- **ML-KEM und ML-DSA sind nicht gebrochen.** Diese Skizze behauptet das nicht.

Folgen für die Registrierung:

1. **Algorithmus-Agilität:** `pq_alg` nennt das Verfahren ausdrücklich (§4). Ein späterer Wechsel läuft über den bestehenden Weg: neue Registrierung mit `prev`, alter Output wird ausgegeben (§8).
2. **Zweite Familie zulassen:** SLH-DSA (FIPS 205) ist hashbasiert und stützt sich nicht auf Gitter-Annahmen. Es eignet sich für langlebige Identitäten oder als zweite Signatur einer hybriden Registrierung (`pq2_alg`). Kosten: deutlich größere Signaturen.

SLH-DSA-Größen nach FIPS 205, Tabelle 2 (öffentlicher Schlüssel `2n`, privater Schlüssel `4n` Byte):

| Parametersatz | öffentlich | privat | Signatur |
|---|---|---|---|
| SLH-DSA-SHA2-128s | 32 | 64 | 7 856 |
| SLH-DSA-SHA2-128f | 32 | 64 | 17 088 |
| SLH-DSA-SHA2-192s | 48 | 96 | 16 224 |
| SLH-DSA-SHA2-256s | 64 | 128 | 29 792 |

Die SHAKE-Varianten haben dieselben Größen. „s“ steht für kleine Signaturen bei langsamerem Signieren, „f“ für schnelleres Signieren bei größeren Signaturen.

---

## 8. Wechsel und Widerruf

**Schlüsselwechsel** (neuer PQ-Schlüssel, z. B. nach Verlust oder Fristablauf):

1. Neuer Datensatz mit `prev` = Output der alten Registrierung.
2. Signiert vom **alten PQ-Schlüssel** und vom **neuen PQ-Schlüssel**; ECDSA zusätzlich, solange sie noch als sicher gilt.
3. Dieselbe Transaktion **gibt den alten Output aus**. Alt ungültig und neu gültig werden so in einem Schritt wirksam.

**Widerruf ohne Nachfolger:** alten Output ausgeben, ohne neuen Datensatz, oder einen Datensatz `KEY_REVOKE` veröffentlichen (§8.1).

**Nach dem „Q-Day“:** ECDSA-Signaturen zählen für neue Registrierungen nicht mehr. Gültig bleiben Ketten, die vorher angelegt wurden und ab dann nur über PQ-Signaturen fortgeführt werden. Daraus folgt die Empfehlung: **jetzt registrieren**, solange ECDSA noch trägt.

**Prüfreihenfolge für einen Verifizierer:**

1. Merkle-Pfad und Blockheader prüfen (Transaktion ist im Block).
2. `record_hash` neu berechnen, `sig_pq` mit `pq_pub` prüfen.
3. `sig_ec` mit `identity` prüfen; liegt der Block nach dem festgelegten Stichtag für ECDSA, stattdessen die Kette über `prev` bis zu einer Registrierung vor dem Stichtag verfolgen.
4. `recent_block` liegt vor dem Block der Transaktion und ist in der Hauptkette.
5. Trägt der Datensatz `revoke_hash`: Das Output-Script ist byte-gleich mit der Vorlage aus §6 (mit Widerrufssperre), und `revoke_hash` im Script ist gleich `revoke_hash` im Datensatz. Sonst gilt die Registrierung als ohne Sperre (Variante A).
6. Output unverbraucht (Index der Ausgaben, mit dessen Grenzen). Ist er verbraucht, entscheidet §8.1, ob das ein Widerruf ist.
7. Kein PQ-signierter Nachfolger und kein `KEY_REVOKE` mit `prev` = diesem Output in einer geminten Transaktion (§8.1, Index mit denselben Grenzen).

### 8.1 Widerrufsregel für Verifizierer

**Befund** (Ideenkatalog IDEA-010, Miguel und ChatGPT, 3. Dezember 2026): Der Output in §6 ist nur mit `<identity> OP_CHECKSIG` gesperrt, also mit secp256k1. Wer diesen Schlüssel nach dem „Q-Day“ bricht, kann den Output ausgeben und damit die PQ-Registrierung **widerrufen**, ohne den PQ-Schlüssel zu kennen. Einen eigenen Nachfolger kann er nicht einsetzen, denn dafür braucht er die Signatur des alten PQ-Schlüssels (§8, Schlüsselwechsel, Punkt 2). Er kann die Identität also lahmlegen, nicht übernehmen. Im Interpreter nachgestellt: Testfall „A: Q-Day attacker …“ in [build_revoke.mjs](../../Testumgebungen/pq-revoke/build_revoke.mjs).

**Regel:** Ein verbrauchter Registrierungs-Output zählt nur dann als Widerruf, wenn einer der folgenden Belege vorliegt. Die beiden PQ-signierten Belege dürfen in der ausgebenden oder in einer **eigenen** geminten Transaktion stehen (§8.2 Punkt 3 und Punkt 5); `r` steht naturgemäß in der ausgebenden:

| Beleg | Wirkung |
|---|---|
| neue Registrierung mit `prev` = dieser Output, signiert vom **alten** PQ-Schlüssel (§8) | Wechsel: alt ungültig, neu gültig |
| Datensatz `KEY_REVOKE` mit `prev` = dieser Output, signiert vom **alten** PQ-Schlüssel | Widerruf ohne Nachfolger |
| das Widerrufsgeheimnis `r` (§8.2), passend zu `revoke_hash` | Widerruf; nur wer `r` kennt, kann so ausgeben |

Fehlt jeder Beleg, gilt die Registrierung als **angefochten**: nicht widerrufen, aber auch nicht mehr ohne Weiteres gültig. Ein Client zeigt das an und verlangt für kritische Vorgänge eine frische PQ-Signatur der Identität. Vor dem ECDSA-Stichtag (§10, Punkt 2) darf ein Client eine Ausgabe ohne Beleg wie bisher als Widerruf werten.

**Grenze:** Die Regel ist eine Prüfregel für Clients, kein Konsens (Einordnung in [RFC-0300 §16a](../../RFC/RFC-0300.md#16a-was-das-script-erzwingt-und-was-nur-der-replay-dec-003)). Das Script selbst kann ML-DSA nicht praktikabel prüfen. Für Registrierungen **ohne** Widerrufssperre bleibt der Angreifer deshalb in der Lage, den Status auf „angefochten“ zu drücken.

### 8.2 Widerrufssperre im Script (empfohlen)

Die Sperre aus §6 bindet das Ausgeben zusätzlich an ein Geheimnis `r`, dessen Hash `revoke_hash` im Script und im Datensatz steht. Eine Hash-Vorabbildung zu finden ist auch mit Quantenrechnern praktisch nicht möglich (Grover halbiert nur die Sicherheitsstufe, bei SHA-256 bleiben etwa 128 Bit).

1. **Erzeugung:** `r` sind 32 Byte aus dem CSPRNG (§3), gesichert wie der PQ-Schlüssel. Vorschlag für eine Ableitung ohne zusätzliche Sicherung: `r = SHA-256("BCAFS pq revoke v1" ‖ pq_seed ‖ uint32_be(n))`, `n` = laufende Nummer der Registrierung. Offen (§10, Punkt 7).
2. **Jede Registrierung hat ihr eigenes `r`.** Ein `r` wird beim Widerruf öffentlich und ist danach verbraucht.
3. **Wettlauf (Grenze, im Test nachgestellt):** `r` ist **nicht** an die Transaktion gebunden. Sobald die Widerrufs-Transaktion im Netz ist, kennt jeder `r`. Wer zusätzlich den ECDSA-Schlüssel hat, kann eine **andere** gültige Ausgabe mit eigenen Outputs bauen (Testfall „B race: ECDSA key + revealed r, other outputs“, gültig). Der Output ist dann trotzdem verbraucht, der Widerruf geschieht also so oder so. Der Angreifer kann aber die neue Registrierung aus derselben Transaktion verdrängen. Deshalb gilt: **Eine neue Registrierung mit gültiger Signatur des alten PQ-Schlüssels ist auch in einer eigenen Transaktion gültig.** Nachgewiesen von Grok (3. Dezember 2026); Abhilfe siehe §8.3, Vorabfestlegung.
4. **Prüfung im Interpreter** (`@bsv/sdk` `Spend`, [build_revoke.mjs](../../Testumgebungen/pq-revoke/build_revoke.mjs)): Eigentümer mit `r` gibt aus; Angreifer mit ECDSA-Schlüssel, aber ohne `r`, scheitert; `r` ohne ECDSA-Schlüssel scheitert; leeres `r` scheitert; Wettlauf wie in Punkt 3; dieselben drei Kernfälle für die hybride Form. 13/13. Lock A (ohne Sperre) 58 Byte, Lock B (mit Sperre) 93 Byte, Lock B hybrid 101 Byte, jeweils mit kurzen Platzhaltern für die Datenfelder.
5. **`r` verloren:** Dann ist der Output nie mehr ausgebbar. Widerruf und Wechsel laufen trotzdem: ein `KEY_REVOKE` bzw. eine neue Registrierung mit `prev` = diesem Output, signiert vom alten PQ-Schlüssel, in einer eigenen Transaktion (Regel §8.1). Der Output bleibt als toter UTXO stehen; ein Verifizierer darf „unverbraucht“ deshalb nie allein als „gültig“ werten (§8, Prüfreihenfolge Schritt 7). Sind `r` **und** der alte PQ-Schlüssel verloren, ist kein Widerruf mehr möglich; dann hilft nur ein Ablaufdatum (§8.3) oder Recovery nach RFC-0300.

### 8.3 Weitere Möglichkeiten (nicht gewählt)

**Weiterentwicklung: Vorabfestlegung des nächsten Schlüssels („pre-rotation“ wie KERI).** KERI legt bei jeder Rotation den Hash des **nächsten** Schlüsselsatzes fest; die nächste Rotation „must be signed by the keys which were previously in the commitment and are now revealed in the event“, unter anderem um „potential risks from broken public key cryptography schemes or quantum computing attacks“ zu mindern (KERI KID0005, Quelle 10). Das Internet-Draft beschreibt diese Schlüssel als „one-time use set of unexposed but pre-committed rotation keypairs“ (draft-ssmith-keri-00, Abschnitt 1.3, Quelle 11). Übertragen auf BCAFS:

- **Im Datensatz (Client-Regel):** `next_pq_hash` = SHA-256 des nächsten öffentlichen PQ-Schlüssels. Ein Nachfolger ist nur gültig, wenn sein `pq_pub` zu `next_pq_hash` passt und er mit diesem Schlüssel signiert ist. Ein gestohlenes `r` oder ein gebrochener aktueller Schlüssel reicht dann nicht für einen eigenen Nachfolger. Nicht im Script durchsetzbar (ML-DSA im Script nicht praktikabel).
- **Im Script:** Statt `r` der Hash eines **Lamport- oder WOTS-Schlüssels**, der die Ausgabe über OP_PUSH_TX selbst signiert. Dann ist der Widerruf an die konkrete Transaktion gebunden, und der Wettlauf aus §8.2 Punkt 3 entfällt; `r` ist kein kopierbares Inhaber-Geheimnis mehr. Größe und Kosten ungeprüft, nicht im Interpreter getestet.

| Möglichkeit | Vorteil | Nachteil |
|---|---|---|
| Hash-basierte Einmalsignatur (Lamport, WOTS) im Script, über OP_PUSH_TX an die Transaktion gebunden | Widerruf ist kryptografisch an die konkrete Transaktion gebunden, kein Wettlauf wie in §8.2 Punkt 3 | großes Script, Größe ungeprüft; nicht im Interpreter getestet |
| Kein UTXO-Widerruf, nur signierte Widerrufs-Datensätze (`OP_FALSE OP_RETURN`) und ein Index | unabhängig von secp256k1 | „nicht widerrufen“ ist ohne vollständigen Index nicht beweisbar |
| Ablaufdatum der Registrierung mit Pflicht zur Erneuerung | begrenzt den Schaden jeder Lücke | laufende Kosten, Erneuerung nach dem Q-Day nur noch mit PQ-Signatur |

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
7. **Widerrufsgeheimnis:** Ableitung von `r` aus dem PQ-Seed (§8.2) oder eigene Sicherung; Format von `KEY_REVOKE`; ob ältere Registrierungen ohne `revoke_hash` mit einer neuen Registrierung nachgerüstet werden sollen; ob `next_pq_hash` (§8.3) Pflichtfeld wird.

---

## 11. Quellen

1. NIST, FIPS 203 „Module-Lattice-Based Key-Encapsulation Mechanism Standard“ (ML-KEM), und FIPS 204 „Module-Lattice-Based Digital Signature Standard“ (ML-DSA), August 2024.
2. „BRC-48: Pay to Push Drop“, BRCs-Repository der BSV Association ([scripts/0048.md](https://github.com/bsv-blockchain/BRCs/blob/master/scripts/0048.md)).
3. „BRC-169“, Abschnitte 4.2 und 9 (Widerruf über einen unverbrauchten Output, Grenzen von SPV), BRCs-Repository ([peer-to-peer/0169.md](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0169.md)).
4. BRC-62 (BEEF) und BRC-74 (BUMP, Merkle-Pfade), BRCs-Repository.
5. BSV Association, „[BSV AI Toolkit – Fees](https://github.com/bsv-blockchain/bsv-ai-toolkit/blob/main/content/facts/fees.md)“.
6. RFC-0101 §4 (Zufall für Schlüssel), RFC-0100 §16 (Kodierung), dieses Repository.
7. Anthropic, „Galactic quasi-polynomial quantum algorithms for integral and module lattices“, November 2026 ([PDF](https://raw.githubusercontent.com/anthropics/formal-math/main/lattices/papers/01-quasi-polynomial-quantum-algorithms.pdf)).
8. D. Castelvecchi, „Anthropic releases quantum code-breaking algorithm — but the Internet is safe for now“, *Nature*, 1. Dezember 2026 ([d41586-026-03913-3](https://www.nature.com/articles/d41586-026-03913-3)).
9. NIST, FIPS 205 „Stateless Hash-Based Digital Signature Standard“ (SLH-DSA), August 2024, Tabelle 2 ([PDF](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf)).
10. Decentralized Identity Foundation, KERI KID0005 „Next Key Configuration Commitment“ ([identity.foundation/keri/kids/kid0005.html](https://identity.foundation/keri/kids/kid0005.html)), gelesen am 3. Dezember 2026.
11. S. Smith, „Key Event Receipt Infrastructure (KERI)“, draft-ssmith-keri-00, 27. Juli 2023, Abschnitt 1.3 ([datatracker.ietf.org](https://datatracker.ietf.org/doc/html/draft-ssmith-keri-00)), gelesen am 3. Dezember 2026.
