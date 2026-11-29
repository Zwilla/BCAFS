# BCAFS Kernel-Modul (`bcafs.ko`)

- **Status:** KONZEPT (v0.1) – es existiert noch kein Code
- **Kategorie:** Referenzimplementierung / Linux
- **Datum:** 29. November 2026
- **Voraussetzungen:** RFC-0100 (Manifest), RFC-0101 (Chunk), RFC-0102 (Content Addressing), RFC-0103 (Directory Manifest)

---

## Kurz erklärt

Alice hat ihre Dateien in BCAFS.
Sie möchte die Dateien unter Linux ganz normal benutzen.
Mit `ls`, mit dem Datei·manager, mit jedem Programm.

Dafür lädt Alice ein Kernel·modul.
Das Kernel·modul ist ein Zusatz·teil für Linux.
Danach sieht Linux BCAFS wie einen ganz normalen Ordner.

```bash
sudo insmod bcafs.ko
sudo mount -t bcafs -o root=bcafs:dir:<hash> none /mnt/alice
ls /mnt/alice
```

Mallory kann die Dateien auf der Fest·platte verändern.
Das Kernel·modul merkt es sofort am Finger·abdruck (Hash).
Dann liefert es die Datei nicht aus.

---

## 1. Ziel

`bcafs.ko` stellt BCAFS-Objekte als Linux-Dateisystem bereit (`mount -t bcafs`).

Jedes Programm kann BCAFS-Dateien lesen, ohne BCAFS zu kennen. Integrität und Entschlüsselung passieren transparent im Kernel.

---

## 2. Grundentscheidung: Was gehört in den Kernel?

Nicht alles von BCAFS gehört in den Kernel. Die Trennung folgt dem BCAFS-Grundsatz „Die Blockchain definiert die Wahrheit, der Speicher hält die Daten“:

| Aufgabe | Ort | Begründung |
|---|---|---|
| Chunks lesen, Hash prüfen, entschlüsseln | **Kernel** (`bcafs.ko`) | Heißer Pfad, Page Cache, transparent für alle Programme |
| Manifest und Directory Manifest parsen | **Kernel** | Wird für jedes `lookup`/`readdir` gebraucht |
| Merkle-/Hash-Prüfung gegen Manifest | **Kernel** | Integrität vor Auslieferung an Userspace |
| Signaturprüfung (secp256k1) | **Userspace** (`bcafsd`) | secp256k1 ist nicht im Linux-Kernel enthalten |
| History Book / Bitcoin SV abfragen | **Userspace** | Netzwerk, SPV, Blockheader – gehört nicht in den Kernel |
| DEK entpacken (Secure Element, TPM, Passkey, SESAM) | **Userspace** | Hardware- und Nutzerinteraktion |
| Interest Book, Zahlungen (RFC-0402/0403) | **Userspace** | Netzwerk, Policy |
| Neue Versionen schreiben | **Userspace** (Phase 1) | Erfordert Signatur und History-Book-Eintrag |

Der Kernel entscheidet also **nie**, was wahr ist. Er prüft nur, ob die Bytes zu einem Manifest passen, das der Daemon als gültig gemeldet hat.

---

## 3. Architektur

```text
 Programme (ls, cat, Dateimanager …)
            │  open / read / readdir
            ▼
 ┌──────────────────────────┐
 │ VFS                      │
 │  └─ bcafs.ko             │  Chunks lesen → Hash prüfen → entschlüsseln
 │      ├─ Manifest-Cache   │
 │      └─ Page Cache       │
 └───────────┬──────────────┘
             │ /dev/bcafs (Anfragen / Antworten)
             │ Kernel-Keyring (DEKs)
             ▼
 ┌──────────────────────────┐
 │ bcafsd (Userspace)       │  Signaturen, History Book, DEK-Unwrap
 └───────────┬──────────────┘
             ▼
     Bitcoin SV · Chunk-Speicher · Secure Element
```

### 3.1 Kommunikation Kernel ↔ Daemon

Ein Character Device `/dev/bcafs` (Muster wie `/dev/fuse`). Der Kernel stellt Anfragen, `bcafsd` antwortet:

| Anfrage | Bedeutung |
|---|---|
| `RESOLVE_ROOT` | Aktuelle, gültige Root-Directory-ObjectID für den Mount liefern |
| `VERIFY_MANIFEST` | Ist dieses Manifest signiert, im History Book verankert und frisch? |
| `FETCH_CHUNK` | Chunk mit diesem `chunk_hash` ist lokal nicht vorhanden – bitte besorgen |
| `NEED_KEY` | DEK für dieses Objekt fehlt im Keyring |

### 3.2 Schlüssel

DEKs gelangen nur über den Kernel-Keyring in das Modul (Schlüsseltyp `logon`, nicht aus dem Userspace auslesbar). Dieses Muster nutzt auch `fscrypt`.

```bash
# bcafsd legt den entpackten DEK ab (Beispiel)
keyctl add logon bcafs:<content_hash> <dek_bytes> @u
```

Bei `REVOKE_ACCESS` oder `TRANSFER_OBJECT` entfernt `bcafsd` den Schlüssel (`keyctl unlink`/`revoke`) und das Modul verwirft gecachte Klartextseiten. Das entspricht `bcafs_object_invalidate_local()` aus `CodeBlocks/aa_bcafs_object.h`.

---

## 4. Abbildung BCAFS → Linux VFS

| BCAFS | Linux | Hinweis |
|---|---|---|
| Directory Manifest (RFC-0103) | Verzeichnis-Inode | `readdir` liest die sortierten Einträge |
| File Manifest (RFC-0100) | Datei-Inode | Größe = `size` aus dem Manifest |
| ObjectID / `content_hash` | Inode-Nummer | z. B. die ersten 64 Bit des Hashes; bei Kollision Fallback-Tabelle |
| Hardlink-Eintrag (RFC-0103 §13) | Hardlink | Gleicher Hash → gleicher Inode, `nlink` > 1 |
| Chunk (4 KiB Klartext) | eine Page (bei `PAGE_SIZE` = 4096) | 1 Chunk = 1 Page, `read_folio` entschlüsselt genau einen Chunk |
| Version `_vN` | eigene Datei | Alte Versionen bleiben sichtbar, werden nie überschrieben |
| `created` / `modified` | `ctime` / `mtime` | RFC3339 → Unix-Zeit |
| Owner (secp256k1-Pubkey) | `uid`/`gid` per Mount-Option | Linux-Rechte sind nur Darstellung, maßgeblich ist das History Book |

Gespeicherte Chunks sind 24 + 4096 + 16 = 4136 Byte groß (Nonce + Ciphertext + Tag, RFC-0101). Sie passen also **nicht** in eine Page. Das Modul liest sie in einen eigenen Puffer und entschlüsselt in die Ziel-Page.

---

## 5. Lesepfad (`read_folio`)

```text
1. chunk_index = Seitenindex
2. chunk_hash  = Manifest.chunks[chunk_index]
3. Chunk-Datei aus dem Chunk-Speicher lesen (fehlt? → FETCH_CHUNK an bcafsd)
4. SHA-256(nonce || ciphertext || tag) == chunk_hash ?   sonst: -EIO
5. ChunkKey = HKDF(DEK, "BCAFS-CHUNK", uint32_be(chunk_index))
6. AAD      = gemäß RFC-0101 §7
7. XChaCha20-Poly1305 entschlüsseln                     sonst: -EBADMSG
8. Klartext in die Page, Rest der letzten Page mit Nullen füllen
```

Alle Bausteine aus Schritt 4–7 bringt der Kernel mit:

| Baustein | Kernel |
|---|---|
| SHA-256 | Crypto API / `lib/crypto` |
| HKDF-SHA256 | vorhanden (u. a. von `fscrypt` genutzt) |
| XChaCha20-Poly1305 | `xchacha20poly1305_decrypt()` in `lib/crypto` (auch von WireGuard genutzt) |

---

## 6. Laden und Benutzen

### 6.1 Modul laden

```bash
sudo insmod ./bcafs.ko          # direkt aus dem Build-Verzeichnis
# oder nach Installation:
sudo modprobe bcafs

lsmod | grep bcafs              # geladen?
cat /proc/filesystems | grep bcafs
dmesg | tail                    # Meldungen des Moduls
```

Geplante Modulparameter:

| Parameter | Standard | Bedeutung |
|---|---|---|
| `chunk_dir` | – | Pfad zum lokalen Chunk-Speicher |
| `daemon_timeout_ms` | `5000` | Wartezeit auf Antworten von `bcafsd` |
| `strict_freshness` | `1` | Bei `stale`/`expired` (Freshness) den Zugriff verweigern |

```bash
sudo insmod bcafs.ko chunk_dir=/var/lib/bcafs/chunks strict_freshness=1
```

### 6.2 Einhängen

```bash
sudo bcafsd &                                       # Daemon zuerst starten
sudo mount -t bcafs -o root=bcafs:dir:<hash>,ro none /mnt/bcafs
```

`root=` darf auch weggelassen werden. Dann fragt das Modul per `RESOLVE_ROOT` die aktuelle Version beim Daemon an.

### 6.3 Aushängen und entladen

```bash
sudo umount /mnt/bcafs
sudo rmmod bcafs
```

`rmmod` gelingt nur, wenn kein BCAFS-Dateisystem mehr eingehängt ist.

---

## 7. Sicherheit

- **Secure Boot / Lockdown:** Bei aktivem Kernel-Lockdown lädt `insmod` nur signierte Module. `bcafs.ko` muss mit einem im System hinterlegten Schlüssel signiert sein (MOK oder Distributions-Schlüssel).
- **Klartext im Page Cache:** Entschlüsselte Seiten liegen im RAM. Bei Rechteentzug muss das Modul sie verwerfen (`invalidate_inode_pages2`). Gegen einen Angreifer mit Root-Rechten auf dem laufenden System schützt das nicht.
- **Kein Vertrauen in den Speicher:** Jeder Chunk wird vor der Auslieferung gegen den `chunk_hash` geprüft. Manipulierte Chunks führen zu `-EIO`, nie zu falschen Daten.
- **Kein Vertrauen in den Daemon für Integrität:** Auch Chunks, die `bcafsd` liefert, prüft der Kernel selbst.
- **Angriffsfläche:** Der JSON-Parser für Manifeste läuft im Kernel. Er muss streng begrenzt sein (maximale Größe, maximale Tiefe, nur JCS-kanonische Eingaben) und gefuzzt werden.

---

## 8. Lizenz

Module, die GPL-only-Symbole des Kernels nutzen, müssen GPL-kompatibel lizenziert sein. BCAFS steht unter MIT. Für das Modul ist daher eine Doppellizenz vorgesehen:

```c
MODULE_LICENSE("Dual MIT/GPL");
```

---

## 9. Alternative: FUSE

Ein FUSE-Dateisystem (`bcafs-fuse`) läuft vollständig im Userspace und ist schneller zu entwickeln und zu debuggen. Es braucht kein `insmod`, keine Modulsignatur und stürzt bei Fehlern nicht den Kernel ab.

**Empfehlung:** Erst `bcafs-fuse` als Referenz bauen und mit den Testvektoren absichern. Danach den heißen Lesepfad (Abschnitt 5) in `bcafs.ko` übernehmen. `bcafsd` und das Protokoll aus Abschnitt 3.1 bleiben dabei gleich.

---

## 10. Phasen

| Phase | Inhalt |
|---|---|
| 1 | Read-only, ein Root pro Mount, Chunks nur lokal, Schlüssel über Keyring |
| 2 | `FETCH_CHUNK` über Peers (Locator), Freshness-Prüfung per Daemon |
| 3 | Schreiben: Änderungen erzeugen eine neue Version `_vN`, `bcafsd` signiert und verankert sie |

---

## 11. Offene Punkte

1. **Merkle-Baum ab 2 Chunks** ist in RFC-0101 noch nicht festgelegt (siehe [Testvektoren-0100-0102.md](../../RFC/Testvektoren-0100-0102.md), „Offene Punkte“). Bis dahin prüft das Modul nur die einzelnen `chunk_hash`-Werte.
2. **HKDF-Parameter:** Welche Werte genau als Salt und Info in `HKDF(DEK, "BCAFS-CHUNK", …)` eingehen, muss RFC-0101 eindeutig festlegen.
3. **Große Dateien** (> 1024 Chunks, Chunk-Manifest nach RFC-0101 §11): Laden auf Abruf statt vollständig.
4. **Inode-Nummern:** Kollisionsbehandlung beim Kürzen des Hashes auf 64 Bit.
5. **Andere Seitengrößen:** Systeme mit 16-KiB- oder 64-KiB-Pages (z. B. manche ARM64-Systeme) brauchen mehrere Chunks pro Page.
6. 
