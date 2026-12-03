# BCAFS – Projektstatus
**Stand: 3. Dezember 2026** · Vorgänger: [Projektstatus_01-12-2026_002.md](Projektstatus_01-12-2026_002.md)

---

## 1. Grundsatz (unverändert)

> **BCAFS ist ein Dateisystem und keine Bank.**

Neu dazu: **Gemined heißt verankert, nicht dauerhaft abrufbar.** Die Kette beweist, dass es Daten gab. Ob sie später noch jemand ausliefert, regeln eigene Kopie, bezahlte Hosts und Verlängerung ([RFC-0300 §13a](../../RFC/RFC-0300.md), [RFC-0105](../../RFC/RFC-0105.md), [docs/storage/README.md](../../docs/storage/README.md)).

---

## 2. Seit dem 1. Dezember erledigt

| Bereich | Ergebnis | Commit |
|---|---|---|
| History-Book-Seite (RFC-0300 v0.4) | Recovery-Zweig mit Ein-Eingang-Prüfung (Pin-Schutz, Befund M-01 von Grok); Seiten-Output 620 B, 18/18 Testfälle | `f7e9c00` |
| Absinkende Recovery-Frist (M-02) | als Grenze dokumentiert, Warnung im Replay (§10.1), offener Punkt 2a | `f7e9c00`, `0c6f23c` |
| Prüfliste zu `38142fc` | veraltete Texte („vier Pfade“, recovery im Lease) bereinigt, Gate nach BRC-215 (F-02), snake_case in Testvektoren, Builder-Prüfungen, Strukturprüfungen und Dateirechte in `bcafs-pack` | `ffaac16` |
| PQ-Schlüssel-Registrierung | Risiko strukturierter Gitter (Anthropic, Nature), Algorithmus-Agilität, SLH-DSA, Größen mit Base64 | `3db8187` |
| Verfügbarkeit verbrauchter Seiten | RFC-0300 §13a: eigene BEEF-Kopie Pflicht, mindestens zwei Archiv-Hosts empfohlen, Verhalten bei Ausfall aller Hosts | `0c6f23c` |
| Lieferweg UHRP | **RFC-0105 v0.1**: `cipher_hash` als Locator, das Chiffrat ist der Container, mindestens zwei unabhängige Hosts, Verlängerungsregel | `0c6f23c` |
| Storage-Mempool | Entwurf [RFC/Entwurf-Storage-Mempool.md](../../RFC/Entwurf-Storage-Mempool.md) (Nummer offen; Idee: Miguel): doppelter Versand, Angebote, Vertrag als eigene Transaktion mit Mit-Signatur, Gebührenhilfe, Speicherbeweis über `chunk_hash` | dieser Commit |

---

## 3. Prüfstand

| Prüfung | Ergebnis |
|---|---|
| Lease-Template (RFC-0405) | 18/18, 1159 B |
| History-Book-Seite (RFC-0300) | 18/18, 620 B |
| `reference/bcafs-pack` Selbsttest | alle grün, inkl. 3 neuer Struktur-Negativtests |
| AES- und Merkle-Gegenproben | grün |
| `tools/testvektoren.py` | Ausgabe unverändert |

---

## 4. Ausdrücklich nicht geprüft

1. ~~Teranode: Standardwert 288 Blöcke für `globalBlockHeightRetention` steht nicht auf der Pruner-Seite.~~ **Beantwortet am 3. Dezember 2026** aus dem Teranode-Quellcode (Fork `Zwilla/teranode`, Commit `7040dabc`): `global_blockHeightRetention = 288` (`settings.conf:916`; `settings/settings.go:31–33`, 144 × 2); Standardwert, kein Konsens. Eingetragen in [RFC-0300 §13a](../../RFC/RFC-0300.md#13a-verfügbarkeit-verbrauchter-seiten), Quelle 13.
2. Indelible.One-Beitrag vom 16. August 2026: nur der erste Satz ist belegt zitiert.
3. Ob BSV-Knoten Transaktionen mit zu niedriger Gebühr halten oder abweisen, und ob sie CPFP bewerten (Storage-Mempool §8). Teilantwort für Teranode aus dem Quellcode eingetragen (3. Dezember 2026), teils [unsicher]; am Knoten gemessen ist nichts, SV Node offen.
4. HTTP-Range-Anfragen bei UHRP-Hosts (RFC-0105, offener Punkt 1).

---

## 5. Offene Punkte

### Entscheidungen (Maintainer)

1. Standard-Dauer einer Sitzung (Vorschlag 8 h) und auf fremden Computern (Vorschlag 1 h).
2. Alltagshandy und Mainnet (HUSKY-Regel „heißes Gerät = nur Testnet“).
3. Nummer der festen BCAFS-Ableitungsstufe `B'`.
4. RFC-Nummer für den Storage-Mempool.

### Technik

5. ~~Testvektoren und Referenz-Replay für RFC-0300~~ erledigt (P1-A): [RFC/Testvektoren-RFC-0300.md](../../RFC/Testvektoren-RFC-0300.md), JavaScript 120/120 + 3 Seitenvektoren, Python 123/123 identisch (keine unabhängige Fassung), Mutationsprobe 64 von 68 (4 äquivalent), Operator-Stufe 152 von 157 (5 äquivalent), Archivpaket Schritt 4 mit Tombstone (21/21). Regeln N1, N2, N4 von Michael am 3. Dezember 2026 beschlossen (Nachtrag P1c).
6. Multisig für `RA` (RFC-0405 §4.5).
7. Testnet-Lauf für Lease und History-Book-Seite (Mindestwert der Reserve, G-29). **Messplan P3-A, erweitert um Teranode (3. Dezember 2026):** (a) lokale Knoten: `compose/MULTINODE.md` (regtest) und teranode-quickstart; Teratestnet-Konfiguration `deploy/docker/teratestnet` (Mindestgebühr dort 0 [unsicher]); (b) Transaktion mit Gebühr 0 und mit 1 sat/kB einreichen, Antwort festhalten; (c) Kette unbestätigter Seiten der Tiefe n = 2, 10, 25, 100, Eltern zuerst; (d) `nLockTime = H` bei Spitze `H − 1` und `H` einreichen; (e) `OP_FALSE OP_RETURN`-Output (0 sat) und PushDrop-Output; (f) EF gegen normale Rohtransaktion. Ergebnisse mit Teranode-Version/Commit festhalten. Bis dahin bleiben die Teranode-Punkte zu Gebühr, Mempool, Datenträger und Kettentiefe [unsicher] (RFC-0300 §13, Storage-Mempool §8).
8. `archive_ref` festlegen (RFC-0300, offener Punkt 6a).
9. `filesystem_id` aus der ersten Root-Version ableiten (RFC-0100, offener Punkt).
10. Locator-Testvektor (`ce00`) für TV-0101-001 (RFC-0105, offener Punkt 4).
11. Lokale Ablage der Chunks (Container-Format auf der Platte); für die Auslieferung geklärt.
12. SESAM-Anbindung.
13. Format für Freigaben: 1Sat-Inschrift oder PushDrop.
14. WebAuthn-PRF in Browser-Erweiterungen.

### Extern (warten)

15. [bsv-blockchain/BRCs#392](https://github.com/bsv-blockchain/BRCs/pull/392) (Opcode-Tabelle BRC-106).
16. [prof-faustus/cardtable#1](https://github.com/prof-faustus/cardtable/issues/1) (relative Locktime).
17. [Issue #5](https://github.com/Zwilla/BCAFS/issues/5) (BCA-Nutzungsrechte).
18. Brendan Lee: schriftliche Lizenz für die Makros.

### Pflege

19. Alte Branches auf GitHub löschen: `fix/konsistenz-und-testvektoren`, `ccr-56c8c62e-525ai4`.

---

## 6. Nächster Schritt (Empfehlung)

Testvektoren und Referenz-Replay für RFC-0300 sind erledigt (P1). Weiter nach Groks Arbeitsdokument: P2 (Vergleich TUF/in-toto/Sigstore, Multisig-`RA`), P3 (Testnet-Lauf).
