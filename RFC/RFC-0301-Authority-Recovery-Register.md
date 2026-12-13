# RFC-0301: Authority & Recovery Register

- **Status:** DRAFT (v0.3: eID-Gate nicht in v1, ADR-0017; v0.2: Beschlüsse O-1, O-7, O-8 und Messung T-01/T-02; 7. Dezember 2026), **nicht normativ**, bis die Messungen aus §13 bestanden sind ([ADR-0013](../docs/decisions/0013-erst-rfcs-dann-implementierung.md), [ADR-0015](../docs/decisions/0015-rfc-0301-architektur.md))
- **Kategorie:** Standards Track (Erweiterung)
- **Datum:** 7. Dezember 2026
- **Voraussetzungen:** RFC-0100 (Manifest), RFC-0101 (Chunk), RFC-0102 (Content Addressing), RFC-0300 (History Book)
- **Beschlüsse:** [ADR-0015](../docs/decisions/0015-rfc-0301-architektur.md), [ADR-0016](../docs/decisions/0016-rfc-0301-o1-o7-o8.md), [ADR-0017](../docs/decisions/0017-eid-nicht-in-v1.md), [ADR-0018](../docs/decisions/0018-p256-eigene-fassung-mit-pruefpaket.md)
- **Bezug:** [ADR-0014](../docs/decisions/0014-personalausweis-besiegelt-identitaet.md) (Personalausweis), [Sicherheitsanalyse SESAM/HUSKY/BCAFS](../docs/vergleich/SESAM-HUSKY-BCAFS-Sicherheitsanalyse.md), HUSKY `lab/husky-p256` (`RecoveryPolicy.java`)
- **Herkunft:** Architekturvorgaben von Michael Z. (Zwilla), 7. Dezember 2026. Die Vorgaben sind in einem Prompt formuliert, den er weitergegeben hat. Alles hier ist ihm zuzuschreiben. Umsetzung: Claude Code.

---

## Kurz erklärt

Wer darf BCAFS-Releases und die Android-Signier-App freigeben? Das hält ein **Register** auf der BSV-Kette fest: ein einziger UTXO, der von Zustand zu Zustand weitergegeben wird.

- Ein **aktiver Signierer** (Handy, StrongBox) gibt frei.
- **Drei Wächter** (zwei Titan-Keys, ein Cold-Key) können ihn ersetzen, wenn er verloren geht.
- Geht **alles** verloren, übernimmt nach einer Frist eine **Notfall-Instanz**. In v1 ist das ein selbst verwahrter Schlüssel. Die Freigabe durch den Personalausweis folgt in einer späteren Stufe (ADR-0017).

Kein privater Schlüssel wird je wiederhergestellt. Ersetzt wird die **Autorität**, nicht der Schlüssel.

---

## 1. Abstract

RFC-0301 legt fest:
- Aufbau und Zustandsübergänge eines Autoritäts-Registers als zustandsbehaftetes UTXO-Singleton,
- das zugehörige Manifest `authority_root`,
- die Regeln für Zeitfristen über absolute Blockhöhen.

RFC-0300 bleibt unverändert: Es regelt Objekte, RFC-0301 die Autorität über Releases und Signier-Apps. Wie eine `recovery_authority` in RFC-0300 künftig auf ein Register verweisen kann, ist offen (§13, O-1).

## 2. Grundsätze

1. **Keine Rekonstruktion privater Schlüssel.** Kein Übergang verlangt, einen privaten Schlüssel abzuleiten, zu exportieren oder wiederherzustellen ([ADR-0015](../docs/decisions/0015-rfc-0301-architektur.md), Punkt 2).
2. **Nachweisen statt offenlegen.** On-Chain stehen nur öffentliche Schlüssel und Commitments.
3. **Gleiche Identität für immer.** Jeder Übergang, auch der Tausch eines Wächters, gibt **denselben** Singleton weiter. Die Register-ID ändert sich nie (§4).
4. **Zeit nur über absolute Höhen.** BSV kennt keine relativen Sperren (BIP-68, `OP_CHECKSEQUENCEVERIFY`). Fristen sind absolute Höhen `< 500 000 000`, durchgesetzt mit `nLockTime` und `nSequence < 0xFFFFFFFF` am Register-Eingang, wie RFC-0300 §10.1 ([RFC-0300.md:310](RFC-0300.md)). Header-Beweise im Script werden nicht verwendet (§9.3).
5. **Getrennte Kurven.**
   - Seiten des History Book bleiben secp256k1 (RFC-0300 §6.2).
   - Nur dieses Register nutzt zusätzlich P-256 für StrongBox und WebAuthn.

## 3. Rollen

| Rolle | Hardware | Kurve, Verfahren | Prüfung im Script |
|---|---|---|---|
| `active_signer` | Pixel 10 Pro, StrongBox (Titan M2) **[unsicher: Chip-Bezeichnung]**, offline: Flugmodus, NFC, Bluetooth und WLAN aus; Biometrie oder PIN je Signatur | P-256, `SHA256withECDSA` über die Nachricht `M` (§7) | P-256-ECDSA im Script über `SHA-256(M)` |
| `guardian[0]`, `guardian[1]` | Google Titan Security Key (WebAuthn/CTAP2) | P-256 über `authenticatorData ‖ SHA-256(clientDataJSON)` | P-256-ECDSA im Script plus WebAuthn-Prüfung (§8) |
| `guardian[2]` | secp256k1-Cold-Key auf LUKS-verschlüsseltem USB-C-Stick | secp256k1, Transaktionssignatur | `OP_CHECKSIG` |
| `emergency` | Notfall-Instanz. v1: selbst verwahrter Schlüssel **[Vorschlag, ADR-0017]**; spätere Stufe: Attest eines eID-Dienstes (§10) | v1: secp256k1 | v1: `OP_CHECKSIG` |
| Gebührenzahler | Online-PC | secp256k1, eigener Eingang 1 | eigenes Script |

Zwei Credentials auf **einem** Token sind keine zwei Wächter (`HUSKY:FILE-SIGNING-AND-RECOVERY.md`, Abschnitt Recovery).

## 4. Register-ID und Singleton

- **Register-ID** = Outpoint des Genesis-Outputs, `"<txid>:<vout>"`. Clients folgen der Kette der Ausgaben ab Genesis, wie bei `chain_id` in RFC-0300 §5.4.
- Jeder Übergang gibt den Register-Output als **Eingang 0** aus. Er muss einen neuen Register-Output als **Ausgang 0** erzeugen: gleicher Script-Code, neuer Zustand, Wert ≥ 1 sat, erzwungen per OP_PUSH_TX.
- Weitere Eingänge (Gebühr) und Ausgänge (Wechselgeld, Release-Daten) sind frei.
- Es gibt keinen Übergang, der das Register beendet.

## 5. Zustand

### 5.1 Binärer Zustand (on-chain)

Big-endian. Feste Längen, damit das Script ohne Parser auskommt.

| Feld | Länge | Bedeutung |
|---|---|---|
| `version` | 1 | `0x01` |
| `epoch` | 8 | steigt bei jeder Änderung der Autorität (§6), nie sonst |
| `active_signer` | 65 | P-256, unkomprimiert `04 ‖ x ‖ y` **[Vorschlag; komprimiert spart Bytes, kostet Dekompression im Script]** |
| `guardian_0`, `guardian_1` | je 65 | P-256 der Titan-Keys |
| `guardian_0_cred`, `guardian_1_cred` | je 32 | SHA-256 der Credential-ID |
| `guardian_0_count`, `guardian_1_count` | je 4 | letzter `signCount` (0 = nicht geprüft) |
| `guardian_2` | 33 | secp256k1, komprimiert |
| `rp_id_hash` | 32 | `SHA-256(rpId)` |
| `origin_hash` | 32 | `SHA-256(origin)` aus `clientDataJSON` |
| `emergency_ref` | 33 | v1: secp256k1-Schlüssel der Notfall-Instanz; spätere Stufe: Schlüssel des eID-Dienstes (§10) |
| `eid_commitment` | 32 | v1: 32 × `0x00`, reserviert **[Vorschlag, ADR-0017]**; spätere Stufe: §10.2 |
| `r_guard` | 4 | absolute Höhe, ab der die Wächter-Recovery abschließen darf |
| `r_emergency` | 4 | absolute Höhe, ab der die Notfall-Recovery abschließen darf |
| `veto_used` | 1 | `0x00` oder `0x01`; Veto eines Wächters gegen die Notfall-Frist schon genutzt in dieser Epoche |
| `signer_veto_used` | 1 | `0x00` oder `0x01`; `CANCEL_RECOVERY` schon genutzt in dieser Epoche (§6, O-7) |
| `pending_signer` | 65 | vorgeschlagener neuer `active_signer` oder 65 × `0x00` |
| `release_version` | 8 | zuletzt freigegebene Release-Nummer |
| `release_manifest` | 32 | `manifest_hash` des letzten Releases (RFC-0100 §8) |
| `root_manifest` | 32 | `manifest_hash` des `authority_root` dieser Epoche (§5.2) |

`state_hash = SHA-256("BCAFS authority state v1" ‖ Zustand)`.

### 5.2 Manifest `authority_root` (off-chain, RFC-0100)

JCS nach RFC 8785, `manifest_hash` nach RFC-0100 §8, ObjectID `bcafs:manifest:<manifest_hash>` (RFC-0102). Die Vorgabe nannte `bcafs:file:<manifest_hash>`; nach RFC-0102 steht `bcafs:file:` aber für Datei-Inhalte, Manifeste sind `bcafs:manifest:`.

```json
{
  "type": "authority_root",
  "version": 1,
  "register_id": "<txid>:<vout>",
  "epoch": 4,
  "active_signer": { "curve": "P-256", "pubkey": "04…", "device": "pixel-strongbox", "attestation_ref": "bcafs:file:<hash> | null" },
  "guardians": [
    { "index": 0, "curve": "P-256", "pubkey": "04…", "kind": "webauthn", "credential_id_hash": "<hex 64>" },
    { "index": 1, "curve": "P-256", "pubkey": "04…", "kind": "webauthn", "credential_id_hash": "<hex 64>" },
    { "index": 2, "curve": "secp256k1", "pubkey": "02…", "kind": "cold" }
  ],
  "webauthn": { "rp_id": "<rpId>", "rp_id_hash": "<hex 64>", "origin": "<origin>", "origin_hash": "<hex 64>", "flags_required": 5 },
  "eid_anchor": { "variant": "none (v1) | B", "emergency_ref": "<pubkey>", "eid_commitment": "<hex 64>", "service": "<Name des eID-Dienstes | null>" },
  "windows": { "w_guard": 1008, "w_emergency": 4320 },
  "private_ref": "bcafs:file:<content_hash> | null"
}
```

- Zahlen sind ganze Zahlen unter 2^53, Hashes und Schlüssel lowercase Hex (RFC-0100 §16).
- `register_id` fehlt in Epoche 0: Die Genesis-Transaktion kennt ihre eigene txid nicht.
- **Statischer und laufender Teil:** Das Manifest beschreibt nur den **statischen Teil** einer Epoche: `epoch`, Schlüssel, Credential-Hashes, `rp_id_hash`, `origin_hash`, `emergency_ref`, `eid_commitment`, `w_guard`, `w_emergency`. Fristen, Vetos, `pending_signer`, Zähler und Release ändern sich innerhalb einer Epoche. Sie stehen nur im Zustand. (v0.1 verlangte Gleichheit des ganzen Zustands; das war falsch.)
- **Prüfung:** Ein Verifizierer baut aus den Feldern den statischen Teil nach §5.1. Er muss byte-gleich den entsprechenden Feldern des on-chain Zustands sein, und `root_manifest` muss `manifest_hash` dieses Manifests sein. Das Manifest enthält **nicht** seinen eigenen Hash, deshalb gibt es keinen Kreisbezug. Vorbild ist RFC-0300 §17 Punkt 6a: Script und Seitenfelder werden byte-genau verglichen.
- **`private_ref`:** optional ein mit AES-256-GCM verschlüsselter Chunk (RFC-0101), z. B. mit Attestierungszertifikaten und dem Salt des `eid_commitment`. Er liegt nicht in der Kette.
- **Typ:** `authority_root` ist in RFC-0100 §17 nicht reserviert. Ob der Typ dort ergänzt wird, ist offen (O-2).

## 6. Zustandsübergänge

`L` = `nLockTime` der Transaktion. Weil `nSequence < 0xFFFFFFFF`, gilt `L` ≤ Höhe beim Minen (RFC-0300 §10.1). `L` ist also eine **Untergrenze** der echten Höhe und darf nicht als „jetzt“ gelesen werden. „Proof“ heißt: Der neue Schlüssel signiert dieselbe Nachricht (Besitznachweis).

| Übergang | Freigabe | Bedingungen | Wirkung |
|---|---|---|---|
| `PUBLISH_RELEASE` | `active_signer` | `release_version` steigt streng; `R`-Regel (§9.1) | neues Release; Fristen nach vorn, **außer** während einer laufenden Recovery **[Vorschlag, zu bestätigen]** |
| `HEARTBEAT` | `active_signer` | `R`-Regel; **nicht**, solange `pending_signer` gesetzt ist (Beschluss O-7) | **nur** `r_guard` und `r_emergency` nach vorn; kein Release, keine Rotation |
| `UPDATE_EID_ANCHOR` (**nicht in v1**, ADR-0017) | `active_signer` + 1 Wächter | ohne Wartezeit (ADR-0015, Punkt 2) | neuer `eid_commitment`, ggf. `emergency_ref`; `epoch + 1` |
| `ROTATE_GUARDIAN` (Beschluss O-8) | `active_signer` + 1 **unveränderter** Wächter + Proof des neuen Wächters | genau ein Wächter wechselt | `epoch + 1` |
| `ROTATE_SIGNER` (geplanter Gerätewechsel, Beschluss O-8) | `active_signer` + 1 Wächter + Proof des neuen Signierers | – | `epoch + 1` |
| `INITIATE_RECOVERY` | 2 verschiedene Wächter | `pending_signer` war leer | setzt `pending_signer` |
| `CANCEL_RECOVERY` (Veto des Signierers) | `active_signer` | `signer_veto_used = 0`; `R`-Regel | löscht `pending_signer`; Fristen nach vorn; `signer_veto_used = 1` |
| `FINALIZE_RECOVERY` | Proof des `pending_signer` | `L ≥ r_guard` | `active_signer = pending_signer`; `epoch + 1`; neue Fristen ab `L` |
| `OVERRIDE_RECOVERY` | alle 3 Wächter + Proof des neuen Signierers | jederzeit | `active_signer` neu; `epoch + 1` |
| `VETO_EMERGENCY` | 1 Wächter | `veto_used = 0` | `r_emergency = max(r_emergency, L + w_emergency)`; `veto_used = 1` |
| `EMERGENCY_RECOVERY` | Notfall-Instanz (§10) + Proof des neuen Signierers | `L ≥ r_emergency` | neuer vollständiger Satz: Signierer, Wächter, Anker; `epoch + 1` |

- **`veto_used` und `signer_veto_used`** werden bei jedem `epoch + 1` auf 0 gesetzt.
- **Laufende Recovery blockiert den Puls (Beschluss O-7):** Ist `pending_signer` gesetzt, kann der Signierer die Fristen nicht mehr mit `HEARTBEAT` verschieben. Er kann nur einmal je Epoche widersprechen (`CANCEL_RECOVERY`). Starten zwei Wächter danach erneut, läuft `r_guard` ab, und sie schließen ab.
  - Die Begrenzung auf **ein** Veto je Epoche ist Claudes Lesart von „solange kein Veto eingelegt wurde“ **[zu bestätigen]**.
  - Ohne diese Grenze könnte ein gestohlener Signierer jede Recovery sofort abbrechen.
- **Frist ab dem letzten Puls:** Die Wächter-Frist läuft ab dem letzten Puls, nicht ab `INITIATE_RECOVERY`. Eine Frist ab Initiierung ließe sich zurückdatieren, weil `L` nur Untergrenze ist (Befund aus IDEA-036). Folge: Ein legitimer Signierer muss spätestens alle `w_guard` Blöcke pulsen, sonst ist die Übernahme sofort möglich (§11, E-1).

## 7. Nachricht und Bindung an die Transaktion

Der Register-Eingang wird mit `SIGHASH_SINGLE | ANYONECANPAY | FORKID` signiert. `hashOutputs` im Preimage deckt dann nur Ausgang 0 ab, also den neuen Zustand. So lassen sich Gebühren-Eingang und Wechselgeld ändern, ohne dass Wächter neu signieren müssen.

```text
challenge = SHA-256( "BCAFS authority challenge v1" ‖ op (1 Byte) ‖ prevOutpoint (36)
                     ‖ hashOutputs (32) ‖ epoch (8) )
M         = challenge                    # Nachricht für active_signer und P-256-Proofs
```

- **`prevOutpoint` und `hashOutputs`** liest das Script aus dem OP_PUSH_TX-Preimage (BIP-143-Form mit FORKID).
- **`op`** nummeriert die Übergänge aus §6 in Tabellenreihenfolge ab `0x01`.
- **`active_signer` und P-256-Proofs:** Das Script prüft P-256-ECDSA mit `e = SHA-256(M)`, weil StrongBox `SHA256withECDSA` selbst hasht. DER-Signatur, `r, s ∈ [1, n−1]`. Low-S wird nicht verlangt **[Vorschlag: verlangen, um Formvielfalt zu vermeiden]**.
- **`guardian_2`:** Seine secp256k1-Transaktionssignatur deckt Outpoint und `hashOutputs` schon ab. Er signiert mit `OP_CHECKSIG` und demselben Sighash-Typ. `challenge` braucht er nicht gesondert.

## 8. WebAuthn-Prüfung (Wächter 0 und 1)

Eingaben im Unlocking-Script: `authenticatorData` (genau 37 Byte, keine Erweiterungen), `clientDataJSON` (Rohbytes), DER-Signatur.

1. `authenticatorData[0..31] = rp_id_hash`.
2. `authenticatorData[32] = 0x05` (UP + UV). Andere Bits machen die Prüfung ungültig, wie in `HUSKY:RecoveryPolicy.java:93–94`.
3. `signCount = authenticatorData[33..36]`. Ist der gespeicherte Zähler > 0, muss der neue größer sein. Der neue Wert geht in den Zustand **[Vorschlag; manche Keys zählen nicht, siehe T-06]**.
4. `clientDataJSON` muss **byte-genau** dieser Vorlage folgen, ohne weitere Felder (feste Offsets):
   `{"type":"webauthn.get","challenge":"<B64URL(challenge), 43 Zeichen>","origin":"<origin>","crossOrigin":false}`
   Geprüft werden `SHA-256(origin) = origin_hash` und die 43 Zeichen gegen Base64URL(`challenge`). Liefert ein Browser oder Client eine andere Feldfolge, schlägt die Prüfung fehl. Ob die Vorlage hält, prüft T-04.
5. P-256-ECDSA über `SHA-256(authenticatorData ‖ SHA-256(clientDataJSON))`.

Ein direkter CTAP2-Weg ohne `clientDataJSON` wäre kleiner (wie `RecoveryPolicy.java:90–96`). Er ist hier nicht gewählt, weil die Vorgabe die Challenge-Prüfung in `clientDataJSON` verlangt (O-3).

## 9. Fristen

### 9.1 `R`-Regel (Dead-Man's-Switch)

Bei `PUBLISH_RELEASE`, `HEARTBEAT` und `CANCEL_RECOVERY` setzt der Signierer neue Werte. Es gilt:

```text
r_guard_neu     > r_guard_alt        und  r_guard_neu     ≤ L + w_guard
r_emergency_neu > r_emergency_alt    und  r_emergency_neu ≤ L + w_emergency
r_guard_neu < r_emergency_neu
```

- **Obergrenze:** Weil `L` ≤ echte Höhe, kann niemand Fristen weiter als ein Fenster in die Zukunft schieben.
- **Untere Grenze:** Ein zu kleines `L` schadet nur dem Signierer selbst.
- **Werte:** `w_guard` und `w_emergency` stehen im Zustand. Vorschlag aus der Vorgabe: 1008 Blöcke für etwa 7 Tage und 4320 Blöcke für etwa 30 Tage. Sie ändern sich nur mit `epoch + 1` (O-4).

### 9.2 Abschluss

`FINALIZE_RECOVERY` verlangt `L ≥ r_guard`, `EMERGENCY_RECOVERY` verlangt `L ≥ r_emergency`, jeweils mit `nSequence < 0xFFFFFFFF` am Register-Eingang. Eine Transaktion mit `L = H` ist frühestens in Block `H + 1` gemined (RFC-0300 §10.1, Teranode-Quellen dort).

### 9.3 Verworfen: Header-Beweis im Script

Merkle-Pfad plus ein 80-Byte-Header mit PoW-Prüfung wird nicht verwendet. Gründe (ADR-0015, Punkt 3):
- Ein einzelner Header lässt sich mit der Arbeit eines Blocks fälschen, einschließlich zurückdatiertem Zeitstempel.
- Ein festes Mindestziel sperrt den Contract, wenn die Schwierigkeit fällt.
- `nBits` ist komprimiert und lässt sich nicht als Zahl vergleichen.

Sollte später doch ein Merkle-Beweis nötig werden: Transaktionen mit genau 64 Byte sind abzulehnen.

## 10. Personalausweis (eID-Gate)

> **Nicht Teil von v1** ([ADR-0017](../docs/decisions/0017-eid-nicht-in-v1.md)). Die spätere Stufe folgt Variante B. Dieser Abschnitt bleibt als Entwurf dafür stehen.

### 10.1 Rolle

Nach ADR-0014 und ADR-0015 **besiegelt** der Ausweis die Identität. Er erzeugt keinen Schlüssel: `P_eid` entfällt. Der Ausweis wird nicht als Signierer im Script modelliert. Zur Wahl stehen:

- **Variante A, Gate vor Hardware-Schlüssel:** `emergency_ref` ist ein Schlüssel in einem eigenen Secure Element, Titan oder HSM.
  - Diesen Schlüssel freizugeben setzt off-chain eine erfolgreiche eID-Prüfung voraus.
  - **Grenze:** Das Script sieht nur die Signatur dieses Schlüssels. Dass vorher eine eID-Prüfung stattfand, erzwingt die Verwahrung, nicht die Kette.
- **Variante B, Attest eines eID-Dienstes:** `emergency_ref` ist der Schlüssel eines eID-Dienstes mit Berechtigungszertifikat.
  - Er signiert `SHA-256("BCAFS eid attest v1" ‖ eid_commitment ‖ challenge)`, nachdem der Ausweis erfolgreich ausgelesen wurde.
  - **Grenze:** Vertrauen in diesen Dienst. Das Script kann das Attest prüfen, nicht aber die Ausweisprüfung selbst.
- **A und B kombiniert** ist möglich (O-5).

### 10.2 `eid_commitment`

```text
eid_commitment = SHA-256( "BCAFS eid commitment v1" ‖ RestrictedID ‖ salt )      salt: 32 Byte, zufällig
```

Der **Salt wird nicht veröffentlicht.** Er liegt beim Nutzer, z. B. im verschlüsselten `private_ref`. Ein öffentlicher Salt würde Person und Register für den Diensteanbieter verknüpfbar machen (Sicherheitsanalyse, Risiko S-12). Die RestrictedID ist kein Geheimnis: Der Diensteanbieter erhält sie bei jeder Prüfung **[unsicher, BSI TR-03110 zu prüfen]**.

### 10.3 Ausweiswechsel (ADR-0014)

- **Neuer Ausweis:** neue RestrictedID, vermutlich **[unsicher]**. Der Nutzer führt `UPDATE_EID_ANCHOR` mit `active_signer` + 1 Wächter aus, ohne Wartezeit. Dabei darf auch `emergency_ref` wechseln, also auf einen anderen Schlüssel umziehen.
- **Ausweiswechsel und Totalverlust zugleich:** Nach `r_emergency` greift die Notfall-Instanz mit dem **alten** Anker.
  - In Variante A geht das, solange der alte Notfall-Schlüssel erhalten ist.
  - In Variante B nur, wenn der Dienst einen alten Anker noch attestieren kann (O-6).

## 11. Grenzfälle

- **E-1 Signierer pulst nicht:** Ein legitimer, aber untätiger Signierer verliert nach `w_guard` den Schutz. Zwei Wächter können ihn dann ohne weitere Wartezeit ersetzen.
- **E-2 Ein Wächter gestohlen:** Er kann eine Notfall-Recovery einmal je Epoche um `w_emergency` verzögern (`VETO_EMERGENCY`). Allein kann er nichts übernehmen.
- **E-3 Signierer gestohlen und funktionsfähig:** Biometrie oder PIN wurden überwunden.
  - Zwei Wächter starten `INITIATE_RECOVERY`. Der Dieb kann nicht mehr pulsen und nur einmal widersprechen. Der zweite Versuch läuft durch.
  - Mit 3 von 3 geht es sofort (`OVERRIDE_RECOVERY`).
  - **Bewusst akzeptierte Grenze (Beschluss O-7):** Sind zugleich der Signierer gestohlen und ein Wächter verloren, also 2 von 4 Instanzen kompromittiert oder weg, gilt das Modell nicht mehr. Mit der Veto-Lesart oben bleiben die zwei übrigen Wächter dennoch handlungsfähig.
- **E-4 Zwei Wächter gestohlen:** Sie können `INITIATE_RECOVERY` starten. Abschließen können sie erst nach `r_guard`, und jeder Puls des Signierers bricht das ab.
- **E-5 Totalverlust:** Nach `r_emergency` die Notfall-Instanz. In v1 ist das der selbst verwahrte Schlüssel `emergency_ref`, später das eID-Attest (§10, ADR-0017).
- **E-6 Fristen und Höhe:** `L` kann nicht über die Spitze hinaus gesetzt werden, sonst wird die Transaktion nicht gemined. Ein Übergang mit `nLockTime` in der Zukunft bleibt liegen.
- **E-7 Release-Daten:** `release_manifest` verankert nur den Hash. Das Manifest selbst muss abrufbar bleiben (RFC-0300 §13a gilt sinngemäß).

## 12. Android

1. **Standard-APKs:** Der Paketmanager fragt kein Register ab. Einen verlorenen APK-Schlüssel ersetzt nur Androids eigene Schlüsselrotation, APK-Signatur v3 und v3.1 mit Lineage, und die verlangt den alten Schlüssel. Für Standard-APKs ist das Register daher **Audit- und Vertrauensregister**: Es belegt, welcher Schlüssel welches Release freigegeben hat.
2. **Eigener Update-Lader:** Er kann vor dem Laden gegen das Register prüfen (`release_manifest`, `release_version`). Durchgesetzt wird nur dort. Nachgeladener Code muss unter Android 14+ schreibgeschützt sein (`setReadOnly()`).
3. **Getrennte Schlüssel:** APK-Signierschlüssel und Freigabe-Schlüssel des Registers sind verschieden (`HUSKY:FILE-SIGNING-AND-RECOVERY.md`, Abschnitt APK-Updates).
4. **`apksig` mit StrongBox auf dem Gerät** ist ein **zu verifizierender Labortest** (T-10).

## 13. Testpunkte für `Testumgebungen/` (vor dem Contract)

| Nr. | Messung oder Prüfung | Bestanden, wenn |
|---|---|---|
| T-01 | Größe des Scripts und der Transaktion für **eine** P-256-ECDSA-Prüfung in sCrypt | Größe gemessen; Transaktion vom Interpreter `@bsv/sdk` angenommen |
| T-02 | dasselbe mit WebAuthn-Prüfung (§8) | wie T-01 |
| T-03 | größter Übergang (`OVERRIDE_RECOVERY`: 2 × WebAuthn + 1 × P-256-Proof + `OP_CHECKSIG`) | unter Betreiberrichtlinie; Teranode `maxtxsizepolicy` ([RFC-0300.md:353](RFC-0300.md)), SV-Node-Richtlinie gemessen statt angenommen |
| T-04 | `clientDataJSON` echter Titan-Keys und Browser gegen die Vorlage aus §8 | Feldfolge stabil, sonst §8 ändern |
| T-05 | Base64URL von 32 Byte im Script | 43 Zeichen korrekt, Kosten gemessen |
| T-06 | `signCount` echter Titan-Keys | steigt oder bleibt 0; Regel §8.3 anpassen |
| T-07 | StrongBox `SHA256withECDSA` gegen die Prüfung über `SHA-256(M)` | Signatur vom Pixel im Interpreter gültig |
| T-08 | `SIGHASH_SINGLE \| ANYONECANPAY \| FORKID`: Gebühren-Eingang und Wechselgeld ändern, ohne neu zu signieren | Wächter-Signaturen bleiben gültig, geänderter Ausgang 0 ungültig |
| T-09 | `nLockTime ≥ r_guard` mit `nSequence < 0xFFFFFFFF` | vor der Frist abgelehnt, ab `H + 1` angenommen (Interpreter; Knoten erst mit P3-A) |
| T-10 | `apksig` auf dem Pixel mit StrongBox-Schlüssel | signierte APK mit `apksigner verify` gültig |
| T-11 | `R`-Regel §9.1 mit Gegenproben | Frist zurück, über das Fenster hinaus, `r_guard ≥ r_emergency` abgelehnt |
| T-12 | Manifest-Prüfung §5.2 | Feld geändert führt zu Ablehnung; `root_manifest` falsch führt zu Ablehnung |

Erst wenn T-01 bis T-03 bestanden sind, wird der produktive Contract gebaut (ADR-0015, Punkt 1).

## 13a. Ergebnis T-01 und T-02 (7. Dezember 2026)

Messung in [`Testumgebungen/p256-messung/`](../Testumgebungen/p256-messung/README.md): `scrypt-ts` 1.4.5, `SECP256R1.verifySig` aus `scrypt-ts-lib` 0.1.28, sCrypt-Compiler 1.20.0. Gegenprüfung im Interpreter von `@bsv/sdk` 4.2.1. 11/11 Prüfungen wie erwartet.

| | Locking-Script | Unlocking-Script |
|---|---|---|
| T-01: eine P-256-Prüfung | 2 248 910 Byte | 109–111 Byte |
| T-02: WebAuthn-Vorlage + P-256 | 2 250 658 Byte | 138–139 Byte |
| zwei P-256-Prüfungen | 4 480 264 Byte | – |

**Bewertung:**

1. **T-01 und T-02 sind im Interpreter bestanden:** Die Prüfung ist machbar und korrekt. Aber jede P-256-Prüfung kostet rund **2,24 MB Script**; WebAuthn selbst nur rund 1,7 KB. Die Laufzeit liegt bei 7–9 s je Prüfung im JavaScript-Interpreter, Knoten nicht gemessen.
2. **Folge für das Singleton:**
   - Bei OP_PUSH_TX trägt jeder Übergang den alten Code im Preimage (`scriptCode`) und den neuen Code im Ausgang 0, also etwa die doppelte Script-Größe.
   - Werden die Prüfungen je Übergang einzeln ausgerollt, wie in §6 mit mehr als 20 Prüfstellen, wären das rund 45 MB Code und rund 90 MB je Transaktion. Das ist nahe an Teranodes `maxtxsizepolicy = 100000000` ([RFC-0300.md:353](RFC-0300.md)) und **nicht** tragbar.
3. **Nötige Umgestaltung vor T-03 [Vorschlag]:**
   - eine einzige öffentliche Methode mit höchstens 3 P-256-Prüfstellen, rund 6,7 MB;
   - `OP_CODESEPARATOR`, damit das Preimage nicht den ganzen Code trägt;
   - eine kleinere Arithmetik (projektive Koordinaten), noch nicht gemessen.
   - Zerlegung (`node parts.js`): Eine Prüfung besteht aus rund 768 ausgerollten Punktoperationen zu je rund 2 KB. Davon entfallen 1 825 Byte auf die modulare Inverse. `u1·G` kostet 1 171 788 Byte, `u2·Q` 1 072 523 Byte. Ansätze ohne Inverse je Schritt zielen also auf rund 85 % des Codes.
   - **Ansatz 1 gemessen** (`node o9.js`): Jacobi-Koordinaten, gemeinsame Schleife für `u1·G + u2·Q` (Shamir-Trick), Schlussvergleich `r · Z² ≡ X (mod p)` ohne Inverse. Ergebnis: **158 167 Byte** statt 2 248 910 Byte (Faktor rund 14), 0,6 s statt 7–9 s im @bsv/sdk-Interpreter, 11/11 Prüfungen auf Script-Ebene.
   - Folge: 3 Prüfstellen ≈ 0,47 MB Code, mit OP_PUSH_TX rund 1 MB je Übergang. Gebühr bei 1 sat/kB rund 1 000 sat, bei 500 sat/kB rund 0,005 BSV.
   - Offen vor T-03: Ausnahmefälle der gemischten Addition und `Q = ±G` sind in der Messvariante nicht behandelt **[unsicher]**.
4. **SV Node:** Die Standardgrenze `maxscriptsizepolicy` des SV Node ist hier nicht geprüft (die lokale Quelle ist von 2018, vor Genesis) **[unsicher]**. Vor Verankerung messen (P3-A).
5. **Gebühr:** Beim Beispielwert 1 sat/kB (ADR-0001) kosten 13,5 MB rund 13 500 sat je Übergang. Beim Code-Standard von Teranode, 500 sat/kB, wären es rund 0,07 BSV (`settings/settings.go:126` laut RFC-0300 §13).

## 14. Offene Punkte

- **O-1 (Beschluss, zweistufig):** Heute muss `recovery_authority` ein secp256k1-Schlüssel sein ([RFC-0300.md:133](RFC-0300.md)).
  - **Stufe 1:** HUSKY v1.0.0 wird nach geltendem RFC-0100, RFC-0102 und RFC-0300 mit dem secp256k1-Cold-Key als Eigentümer veröffentlicht (`version_number: 1`, `previous_version: null`).
  - **Stufe 2:** Nach T-01 und der Finalisierung von RFC-0301 folgt ein eigener ADR, der RFC-0300 um den Verweis auf das Register erweitert. Danach zieht HUSKY per `UPDATE_OBJECT` um (`version_number: 2`).
- **O-2:** Typ `authority_root` in RFC-0100 §17 aufnehmen?
- **O-3:** WebAuthn mit `clientDataJSON` (wie vorgegeben) oder direkter CTAP2-Weg (kleiner)?
- **O-4:** Werte `w_guard` und `w_emergency`; dürfen sie nur mit `epoch + 1` geändert werden?
- **O-5 (Beschluss, ADR-0017):** v1 ohne eID. Die spätere Stufe folgt Variante B.
- **O-6:** Wie lange bleibt ein alter eID-Anker nutzbar? Verschoben in die spätere Stufe (ADR-0017).
- **O-7 (Beschluss):** 2-von-3 und Override 3-von-3 bleiben. Signierer gestohlen und zugleich ein Wächter verloren ist die akzeptierte Grenze. `HEARTBEAT` verschiebt nur Fristen; eine laufende `INITIATE_RECOVERY` blockiert `HEARTBEAT`, solange kein Veto eingelegt wurde.
  - Zu bestätigen: ein Veto je Epoche (§6).
  - Zu bestätigen: ob `PUBLISH_RELEASE` während einer Recovery die Fristen schiebt.
- **O-8 (Beschluss):** `ROTATE_GUARDIAN` und `ROTATE_SIGNER` brauchen `active_signer` + mindestens 1 Wächter + Besitznachweis des neuen Schlüssels.
- **O-9:** Umgestaltung nach §13a (eine Methode, höchstens 3 Prüfstellen, `OP_CODESEPARATOR`, kleinere Arithmetik) vor T-03.
  - **Arithmetik (Beschluss, [ADR-0018](../docs/decisions/0018-p256-eigene-fassung-mit-pruefpaket.md)):** eigene Fassung mit Jacobi-Koordinaten (Ansatz 1), nur mit dem Pflicht-Prüfpaket aus ADR-0018, bevor ein Register-Contract die Kette berührt.

## 15. Quellen

- RFC-0100, RFC-0101, RFC-0102, RFC-0300 (dieses Repository)
- HUSKY `lab/husky-p256`, Commit `27f2454`: `RecoveryPolicy.java`, `FILE-SIGNING-AND-RECOVERY.md`, `SECURITY-ADDENDUM.md`
- W3C Web Authentication Level 3; FIDO CTAP 2.1; BIP-143 (Sighash-Preimage, mit FORKID in BSV); Android APK Signature Scheme v3/v3.1; BSI TR-03110 (Restricted Identification) **[nur als Hintergrund, Einzelaussagen markiert]**
