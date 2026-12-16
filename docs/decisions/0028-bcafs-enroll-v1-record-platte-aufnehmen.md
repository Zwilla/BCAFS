# ADR-0028: Record-Typ `BCAFS-ENROLL-v1` — eine Platte als Zeugen ins Register aufnehmen

- **Status:** Entwurf (Vorschlag von Claude, Freigabe durch Michael steht aus)
- **Datum:** 16. Dezember 2026 (Berlin)
- **Entschieden von:** — (Entwurf)
- **Verhältnis zu anderen Beschlüssen:**
  - setzt [ADR-0022](0022-durchlaufadresse-seed-backup-platten-als-zeugen.md) um (ROOT trägt jede Platte mit ihrem Geräteschlüssel als Zeugen ein);
  - erbt die Schlüssel-Ökonomie aus [ADR-0026](0026-wegwerfregel-registeraenderung-verbraucht-schluessel.md): eine Aufnahme ist eine Register-Änderung, verbraucht einen ROOT-Schlüssel und verlangt Rotation;
  - erbt das Quorum aus [ADR-0025](0025-voreinstellung-alles-zwei-von-drei.md) (Voreinstellung 2 von 3) und [ADR-0023](0023-root-zwei-von-drei-gestufte-gruendung.md);
  - hält die Rollentrennung aus [ADR-0027](0027-identitaetsanker-geldquelle-backup-getrennt.md) ein (Identität ≠ Geldquelle ≠ Backup; kein xpub und keine Person im Record);
  - steht unter der Recovery-Pflicht aus [ADR-0004](0004-recovery-pflicht-genesis.md) („No authority before recovery");
  - übernimmt Format und Domänentrennung als Muster aus dem Husky-Root-Delegation-Record und [RFC-0301 §10.2](../../RFC/RFC-0301-Authority-Recovery-Register.md).
- **Herkunft:** ausgearbeitet in der Ideen-Werkstatt, [Die Schreibmaschine §8.4/§8.5](../../Ideen-Werkstatt/Die-Schreibmaschine-Code-als-adressierte-Bloecke.md).

## Kontext

ADR-0022 legt fest, *dass* die ROOT jede Datenplatte und jede Sicherungsplatte mit ihrem Geräteschlüssel als Zeugen ins Register einträgt — das ist die „Aufnahme ins Portfolio". Es fehlt der **Record-Typ**, der diese Aufnahme trägt: welche Felder er hat, welche Domäne ihn signiert, was er bewusst *nicht* enthält.

Ein generischer Record taugt nicht. Der Husky-Root signiert nur **angezeigte** Records mit **eigener Domänentrennung**; seine heutige `purpose`-Liste kennt nur `APK_SIGN` und `RELEASE_MANIFEST`, und „Sign BCAFS Record" ist dort ausdrücklich *disabled/not implemented*. Ein Platten-Enrollment ist also ein **neuer**, eigener Record-Typ.

## Entscheidung (Entwurf)

Ein eigener Record-Typ **`BCAFS-ENROLL-v1`** mit eigener Domänentrennung.

- **Domäne:** `DOMAIN = "BCAFS-ENROLL-v1\0"`, `scope = bcafs.enroll.disk`.
- **Signaturgrundlage:** signiert wird nie ein nackter Hash, sondern `SHA-256( DOMAIN ‖ root_pub33 ‖ record_body )`, deterministisch (RFC 6979), mit Selbstverifikation vor dem Senden — wie beim Husky-Root.
- **Autorität:** eine Aufnahme ist eine **Register-Änderung** → Quorum **2 von 3** ROOT-Ledgern (ADR-0025/0023), **verbraucht einen ROOT-Schlüssel** und verlangt danach **Pflicht-Rotation** (ADR-0026). Eine Aufnahme ohne Rotation ist ungültig.

### Felder

| Gruppe | Feld | Inhalt / Herkunft |
|---|---|---|
| **Kopf** | `record_type`, `version` | `bcafs-enroll`, `v1` |
| | `domain` | `BCAFS-ENROLL-v1\0` |
| **Autorität** | `root_quorum` | `m-of-n`, Vorgabe 2/3 (ADR-0025/0023) |
| | `root_pubs[]` | die mitzeichnenden ROOT-Ledger-Pubkeys (je 33 B) |
| | `consumes_root_key` | `true` — Register-Änderung (ADR-0026) |
| | `rotation_ref` | Zeiger auf den **neuen** Schlüssel (K5: A0 → A1) nach Rotation |
| **Subject = Platte** | `subject_devkey` | Geräteschlüssel-Pubkey der Platte (SPDM, DMTF DSP0286; ADR-0022) |
| | `subject_attestation` | SHA-256 der SPDM-Zertifikatskette (Hersteller → Geräteschlüssel) |
| | `store_root` | Manifest-Root-Hash des formatierten Stores |
| | `blocksize`, `address_fn` | aus dem Superblock |
| | `salt_commit` | **Hash** des Store-`salt`, nicht der Salt selbst |
| **Plattform-Zeuge (TPM)** | `platform_attestation` | SHA-256 des PCR-Quote (`TPM2_Quote`, AK-signiert) |
| | `ek_cert_chain_hash` | SHA-256 der EK-Zertifikatskette (Geräte-Echtheit) |
| | `pcr_set` | welche PCRs gemessen wurden (Measured Boot) |
| **Frische / Bindung** | `nonce` | gegen Replay |
| | `epoch` | Gültigkeits-Epoche |
| | `timestamp` | Zeitpunkt (Berlin) |
| **Identität (getrennt)** | `identity_ref` | Zeiger auf das **eID-Commitment** in der ROOT-Genesis (ADR-0027/0019) — **nicht** die Person, **nicht** ein xpub; Salt bleibt privat |
| **Recovery** | `recovery_authority`, `recovery_deadline` | Pflicht außer bei DELETE (ADR-0004) |
| **Signatur** | `sigs[]` | je mitzeichnendem ROOT: `root_pub33 ‖ DER`; Quorum erfüllt bei ≥ m gültigen |

### Was bewusst NICHT im Record steht (ADR-0027/0019/0022)

- die **Person** selbst — nur das gesalzene eID-Commitment, referenziert;
- der **Salt** des Commitments (privat verwahrt, ADR-0019);
- der **Daten-Schlüssel (DEK)** — bleibt im Secure Element (ADR-0022);
- die **Durchlaufadresse** und die **Seed-Adresse** (Geldquelle/letztes Backup, ADR-0027) — sie gehören nicht in den Platten-Enrollment.

## Konsequenzen

- **Zwei Hardware-Zeugen, eine Autorität.** TPM (Plattform-Zustand) und SPDM-Geräteschlüssel (Laufwerk) sind **Zeugen ohne ROOT-Befugnis** (ADR-0021). Die Autorität ist allein das ROOT-Quorum.
- **Der `--xpub` des Stores ist getrennt.** Er bindet höchstens einen operativen Schlüssel/die Adressierung, nie die Person (ADR-0027).
- **Kosten je Aufnahme.** Jede aufgenommene Platte verbraucht einen ROOT-Schlüssel und erzwingt eine Rotation (ADR-0026). Das begrenzt die Häufigkeit und macht die Aufnahme zu einer bewussten Handlung, nicht zu einem Nebeneffekt des Speicherns.
- **Abhängigkeiten, die vor der ersten produktiven Nutzung erfüllt sein müssen:**
  - Die Husky-Domäne „Sign BCAFS Record" ist **noch nicht implementiert**; `BCAFS-ENROLL-v1` braucht genau diese eigene Domäne.
  - **„No authority before recovery" (ADR-0004):** SSKR-Backup/Recovery der ROOT muss verifiziert sein, sonst bedeutet ein verlorener Ledger den unwiederbringlichen Verlust der Autorität. SSKR ist aktuell *not implemented*.
- **Grenzen der Zeugen.** Ein PCR-Quote belegt Messwerte, nicht die Abwesenheit jeder Schadsoftware; SPDM bezeugt das Laufwerk, nicht die Datenintegrität (die belegen die BCAFS-Hashes).
- **Offen:** Der genaue Inhalt des `identity_ref`/Commitments ist Gegenstand von L-6 (siehe ADR-0027) und wird hier nicht festgelegt. Serialisierung (CBOR/Protobuf), Feldgrößen und das Register-Eintragsformat sind in einer RFC zu spezifizieren.

## Quelle

Entwurf von Claude Code, ausgearbeitet aus der Ideen-Werkstatt „Die Schreibmaschine" §8.4/§8.5, 16. Dezember 2026. Freigabe durch Michael Z. (Zwilla) steht aus.
