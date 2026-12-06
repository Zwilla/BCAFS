# Referenzdatensatz: Abo und Strom-Bezahlung (IDEA-036)

- **Status:** VORSCHLAG, **nicht normativ**. Ein RFC dazu gibt es nicht; erst die RFCs, dann die Implementierung ([ADR-0013](../decisions/0013-erst-rfcs-dann-implementierung.md)).
- **Zweck:** zeigen, wie die Datensätze aus [IDEA-036](../../Ideen-Werkstatt/BCAFS-Ideenkatalog-Teil-2.md) gebaut und geprüft werden, mit echten, nachrechenbaren Werten.
- **Dateien:** [`build_abo.mjs`](../../Testumgebungen/abo-referenz/build_abo.mjs) (Erzeugen und Prüfen), [`referenz_abo.json`](../../Testumgebungen/abo-referenz/referenz_abo.json) (Datensatz, 13 632 Byte, SHA-256 `864a43eff7dfbcf2c69647597ba43d678dffb46a0f69b8ae682fcac47b3521a2`).
- **Ergebnis:** 18/18 Fälle wie erwartet (3 gültige Abläufe, 15 manipulierte). Zwei Läufe ergeben byte-gleiche Dateien.
- **Einordnung:** Zahlungen sind nicht Teil des BCAFS-Kerns ([README](README.md)). Das Geld sichern auf der Kette die Transaktionen des Zahlungskanals; diese Datensätze sind die Anwendungsschicht darüber: Angebot, Zahlungsstand, Quittung, Kündigung.

---

## 1. Wie ein Datensatz gebaut wird

Dieselbe Bauweise wie eine Seite im History Book (RFC-0300 §6.2), nur mit eigener Domäne:

1. **Felder setzen.** snake_case, Hashes und Schlüssel als lowercase Hex, Beträge und Höhen als ganze Zahlen (unter 2^53).
2. **Kanonisch serialisieren.** JCS nach RFC 8785: Schlüssel sortiert, keine Leerzeichen. `hash` und `sig` gehören nicht dazu.
3. **Hash bilden.** `hash = SHA-256("BCAFS abo record v1" ‖ JCS(Datensatz ohne hash und sig))`. Die Domäne verhindert, dass ein Datensatz als Seite des History Book oder umgekehrt gelesen werden kann.
4. **Signieren.** `sig` = 65 Byte kompakt `r ‖ s ‖ recovery_id` über den 32-Byte-Hash, lowercase Hex, RFC-6979-Nonce, Low-S (`signPage` aus `page.mjs`).

**Durchgerechnet** an der ersten Zahlung aus Beispiel E1:

```text
JCS:  {"channel":"7a1d7520…65df62","paid_sat_total":50,"prev":null,"seq":1,"type":"pay","units_total":1,"version":1}
hash: ee1b7c5f27d5976218a9730a3b78e6e2f793f4cf71ab0767e96a7bba99b65708
sig:  d74962a4…c44d0501   (vom Kunden)
```

**Testschlüssel** (Wegwerfschlüssel, nur für diesen Datensatz): privat = `SHA-256("BCAFS IDEA-036 test key " + Name)`.

| Name | öffentlicher Schlüssel |
|---|---|
| KUNDE | `035921daf3f72fcf26b624a6b75b25d9a898db2220be91fd060f0b2d0a27ec9483` |
| ANBIETER | `0227235e2a25291e84abc9194224209ac4e3bc3cab025e7398ecd29f12a1f99bdb` |
| FREMD | `0247c9cf788e6d308f5f57ec844537ab50fcde24b0a0cb827cffbbaff5f77adf78` (nur für Gegenproben) |

---

## 2. Die Datensätze

| Typ | Wer signiert | Felder | Bedeutung |
|---|---|---|---|
| `offer` | Anbieter | `provider`, `unit` (`request`, `block`, `tick`), `price_sat`, `max_units`, `valid_until_height`, `terms_ref`, `nonce` | Preis steht **vor** dem Aufruf fest; `terms_ref` ist der Hash der Bedingungen |
| `open` | Kunde | `customer`, `provider`, `offer_hash`, `open_height`, `capacity_sat`, `refund_height`, `funding_outpoint`, `tick_root` | Kanal: bindet das Angebot über seinen Hash; `refund_height` ist `T`, ab dem der Kunde alles zurückholen kann |
| `pay` | Kunde | `channel`, `seq`, `units_total`, `paid_sat_total`, `prev` | Zahlungsstand, Summe seit Öffnung; `prev` verkettet die Stände; nur der letzte gilt |
| `receipt` | Anbieter | `channel`, `pay`, `request_hash`, `result_hash`, `status` (`ok`, `error`), `units_charged_total` | Quittung je Leistung; bindet die Zahlung, die Anfrage und das Ergebnis |
| `cancel` | kündigende Seite | `channel`, `by` (`customer`, `provider`), `by_key`, `declared_height`, `effective_height` | Kündigung; wirkt ab dem nächsten Block |
| `tick` | – (Hash-Kette) | `channel`, `k`, `preimage` | Bezahlung des k-ten Ticks durch Herausgabe eines Glieds der Hash-Kette |

**Hash-Kette für Ticks** (PayWord, Rivest und Shamir 1996): `w_n` = Startwert, `w_(i−1) = SHA-256(w_i)`, Wurzel `w_0` steht signiert in `open.tick_root`. Tick `k` legt `w_k` offen; geprüft wird `SHA-256^k(w_k) = w_0`. Pro Tick kostet das einen Hash, keine Signatur.

---

## 3. Die drei Beispiele

**E1 – Einheit „Anfrage“ (Agent), 50 sat je Anfrage, Fehlantwort kostenlos**

| Schritt | Datensatz | Stand |
|---|---|---|
| 1 | `pay` seq 1 | 50 sat vorausbezahlt |
| 2 | `receipt` ok | 1 Einheit berechnet |
| 3 | `pay` seq 2 | 100 sat (eine Einheit Vorschuss) |
| 4 | `receipt` **error**, `result_hash` = `null` | weiter 1 Einheit berechnet: Die Fehlantwort kostet nichts |
| 5 | `pay` seq 3 | 100 sat: Der Vorschuss aus Schritt 3 wird weiterverwendet |
| 6 | `receipt` ok | 2 Einheiten, 100 sat für 2 Antworten |

**E2 – Einheit „Block“ (Abo), 2 sat je Block**

Zahlungen je Block im Voraus: Höhe 900000 bis 900003, also 2, 4, 6, 8 sat. Der Kunde kündigt in Block 900003 (`declared_height`). Der angefangene Block ist bezahlt; die Kündigung wirkt ab 900004 (`effective_height`). Ergebnis: 8 sat für 4 Blöcke.

**E3 – Einheit „Tick“ (Agenten-Strom), 1 sat je Tick, Kette mit 10 Gliedern**

Der Agent gibt die Glieder `w_1` bis `w_7` heraus und hört dann auf. Der Anbieter legt beim Schließen `w_7` vor; das beweist 7 bezahlte Ticks.

---

## 4. Prüfregeln und Fehlercodes

| Regel | Fehlercode | Gegenprobe |
|---|---|---|
| Hash stimmt und Signatur stammt vom richtigen Schlüssel | `OFFER`, `OPEN`, `SIG_OR_CHANNEL:<typ>` | N01 Betrag geändert, N02 fremder Schlüssel, N03 Quittung vom Kunden |
| Kanal bindet Angebot und Anbieter | `OPEN_BINDING` | – |
| Kanal öffnet nicht nach Ablauf des Angebots | `OFFER_EXPIRED` | N07 |
| Kapazität höchstens `max_units × price_sat` | `CAPACITY` | N08 |
| `seq` lückenlos ab 1, `prev` zeigt auf den letzten Stand | `PAY_SEQ`, `PAY_PREV` | N10 |
| Summe sinkt nie, übersteigt die Kapazität nicht | `PAY_DECREASE`, `PAY_CAPACITY` | – |
| Höchstens **eine** Einheit Vorschuss | `PAY_TOO_MUCH` | N04 |
| Quittung gehört zur letzten Zahlung | `RECEIPT_BINDING` | N06 |
| Nur `ok` erhöht die berechneten Einheiten | `RECEIPT_UNITS` | N05 Fehlantwort abgerechnet |
| Kündigen darf nur Kunde oder Anbieter dieses Kanals | `CANCEL_PARTY` | N14 Fremder, N15 falsche Rolle |
| Kündigung wirkt ab dem nächsten Block | `CANCEL_EFFECTIVE` | N09 sofort wirksam |
| Ticks aufsteigend, nicht über `max_units`, Urbild passt | `TICK_ORDER`, `TICK_PREIMAGE` | N11, N12, N13 |

Gegenproben für `OPEN_BINDING`, `PAY_PREV`, `PAY_DECREASE` und `PAY_CAPACITY` fehlen noch.

---

## 5. Nachrechnen

```bash
cd Testumgebungen
node abo-referenz/build_abo.mjs           # prüft, schreibt nichts
node abo-referenz/build_abo.mjs --write   # schreibt referenz_abo.json neu
sha256sum abo-referenz/referenz_abo.json  # muss 864a43ef…3521a2 ergeben
```

---

## 6. Grenzen

1. **Keine echten Transaktionen.** `funding_outpoint` ist ein Platzhalter (`aa…aa:0`). Der 2-von-2-Output, die Rückerstattung ab `T` und die Kanal-Transaktionen je Zahlung fehlen; erst sie sichern das Geld.
2. **Anteilig nach Höhe nicht allein auf der Kette:** Das Script sieht nur `nLockTime`, eine Untergrenze (IDEA-036, Grenze). Deshalb tragen `pay`-Datensätze keine Höhe; ob eine Zahlung nach `effective_height` liegt, prüft dieser Datensatz nicht.
3. **Schließen einer Hash-Kette im Script** ist offen: BSV-Script hat keine Schleifen.
4. **Datenschutz:** `request_hash` und `result_hash` verraten nichts über den Inhalt, aber die Anzahl und den Takt der Aufrufe.
5. Felder, Namen und Domäne sind ein Vorschlag. Sie werden erst mit einem RFC festgelegt.
