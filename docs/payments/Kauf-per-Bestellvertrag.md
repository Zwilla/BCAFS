# Kauf per Bestell-Vertrag (optionale Erweiterung)

- **Status:** KONZEPT (v0.1)
- **Einordnung:** **Nicht Teil des BCAFS-Kerns.** BCAFS ist ein Dateisystem. Dieses Dokument beschreibt einen möglichen Weg, wie ein Anbieter eine Freigabe gegen Zahlung ausstellt. BCAFS selbst sieht dafür nur den Verweis `settlement_ref` vor (RFC-0405, Abschnitt 6).
- **Herkunft:** ausgelagert aus dem Konzept der Browser-Erweiterung (`Browser-Erweiterung/Readme.md`, früher Abschnitt 5)
- **Bezug:** RFC-0402 (optionale Erweiterung), HUSKY Offline Signer (`husky.txreq@1`, `husky.txres@1`)

---

## Rollen

| Rolle | Schlüssel |
|---|---|
| Käufer (Bob) | Besitz-Schlüssel auf dem Handy (offline), Sitzungs-Schlüssel S (privat auf dem Handy, öffentlich im Browser) |
| Anbieter (pdfarena.de) | Anbieter-Schlüssel |
| Browser-Erweiterung | keine privaten Schlüssel; baut Transaktionen, zeigt QR-Codes |

---

## 1. Bestellung

```text
V → pdfarena.de:
  "Ich möchte Handbuch.pdf.
   Freigabe-Satoshi an: <Besitz-Schlüssel des Handys für diesen Kauf>
   Lieferung an:        S"
```

## 2. Transaktion des Smart Contracts (Verkäufer)

Der Verkäufer legt einen Vertrag **nur für diese Bestellung** an:

```text
pdfarena würfelt eine Nonce k (nur für diese Bestellung)

Vertrag enthält:
  C = Verschlüsselung_k( ECIES_S( DEK ) )        ← Lieferung
  H = SHA-256(k)
  Preis: 5.000 sat
  Freigabe-Satoshi
  Bedingungen:
    – pdfarena erhält das Geld nur, wenn sie k offenlegt (SHA-256(k) = H)
    – der Freigabe-Satoshi geht an den Besitz-Schlüssel aus der Bestellung
    – kommt k nicht innerhalb von 24 h: Geld zurück an Bob
  von pdfarena signiert
```

Weil der Vertrag an Bobs Bestellung gebunden ist, kann niemand anderes ihn erfüllen.

## 3. Meine Transaktion an den Smart Contract (Handy per QR)

```text
Erweiterung                                   Handy
───────────                                   ─────
baut Zahlung an den Vertrag
→ QR: husky.txreq   ─────────── scannen ───►  liest txHex SELBST (summary nur Anzeige)
                                              zeigt:
                                                zahlst:  5.000 sat an pdfarena.de
                                                erhältst: Freigabe "Handbuch.pdf"
                                                Gebühr:  ca. 25 sat
                                              Face ID → signiert nur Bobs Eingänge
Kamera liest QR ◄──────────── vorhalten ────  QR: husky.txres
→ sendet an die Kette (ARC)
```

- Für den Bau der Zahlung kennt die Erweiterung Bobs Guthaben über einen **Beobachter-xpub**, den das Handy beim Koppeln einmal per QR übergibt. Damit kann sie sehen, aber nie ausgeben.
- Das Offline-Handy muss die Beträge der Eingänge nicht blind glauben: Bei BSV ist der Betrag jedes Eingangs Teil der Signatur (`SIGHASH_FORKID`). Falsche Beträge machen die Signatur ungültig.
- `husky.txreq@1` kennt in `summary.outputs` nur Adresse und Betrag. Für Käufe braucht es ein Zusatzfeld (z. B. `bcafs` mit dem signierten Angebot) oder `husky.txreq@2`.

## 4. Einlösen = Liefern

```text
pdfarena löst das Geld ein → muss k offenlegen → k steht auf der Kette
Erweiterung liest k → entschlüsselt C → erhält ECIES_S(DEK)
→ kann es selbst NICHT öffnen (kein S_privat im Browser)
→ Öffnen wie in Browser-Erweiterung/Readme-Teil-2.md, Abschnitt 7.1
```

- **Kein Geld ohne Lieferung, keine Lieferung ohne Geld.**
- k ist danach öffentlich, nützt aber nur dem Besitzer von S_privat – also Bobs Handy.
- Ein k aus einer anderen Bestellung ist wertlos.

## 5. Was C enthält

| C enthält | Größe des Vertrags | Datei kommt über |
|---|---|---|
| nur den DEK | klein (einige hundert Byte) | Lieferwege der Browser-Erweiterung, Abschnitt 6 |
| DEK + ganzen verschlüsselten Container | so groß wie die Datei | **den Vertrag selbst** (gut für kleine Dateien) |

## 6. Grenze

Bob kann vor der Zahlung nicht prüfen, ob C wirklich den richtigen DEK enthält. Nach dem Einlösen kann es **jeder** nachrechnen; da pdfarena C signiert hat, ist ein Betrug **auf der Kette bewiesen**. Vollständig vertrauenslos ginge es nur mit einem Zero-Knowledge-Beweis (im Projektstatus für später vorgesehen).

---

## Offene Punkte

1. **`husky.txreq@2`** mit Feld für das signierte Angebot und den erhaltenen Freigabe-Satoshi (`husky.txreq@1` kennt in `summary.outputs` nur Adresse und Betrag).
2. **Vertragsscript** in sCrypt (Vorlagen: `boilerplate/contracts/escrow.scrypt`, `advancedTokenSale.scrypt`).
3. **QR-Größe:** Eine Kauftransaktion passt in einen QR (knapp 3 KB). Mit BEEF-Beweisen werden animierte QR-Codes nötig.
4. **Zuordnung zu RFC-0402:** klären, ob dieses Dokument Teil von RFC-0402 wird oder eigenständig bleibt.
