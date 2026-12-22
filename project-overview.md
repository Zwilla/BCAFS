#project-overview

# BCAFS — Projektübersicht

## Worum es geht

BCAFS (Blockchain Canonical Addressed File System) ist ein offenes Protokoll für digitale Objekte, Eigentumsnachweise, Historien-Tracking, Entdeckung und autorisierte Zugangskontrolle. Grundprinzip:

> **„Die Blockchain definiert die Wahrheit. Der Speicher hält die Daten. BCAFS definiert die Regeln."**

BCAFS behandelt digitale Objekte als Sequenzen von Zustandsänderungen statt als statische Dateien. Das Protokoll ist auf der BSV-Blockchain (Bitcoin SV) basierend konzipiert und nutzt Teranode als hochperformante Knoten-Infrastruktur.

## Architektur

BCAFS ist ein dokumentationsorientiertes Protokollprojekt (108 Markdown-Dateien) mit Testumgebungen und konzeptionellen Modulen:

### Kernkonzepte

- **History Book** — Das Geschichtsbuch: vollständige Änderungshistorie eines Objekts
- **Interest Book** — Das Wunschbuch: aktuelle, benötigte Daten
- **Authority Construction Kit** — Autoritätskonstruktion (Wer darf was ändern?)
- **Merkle-Verifikation** — Integritätssicherung über Merkle-Bäume

### RFCs (`RFC/`)

15+ RFCs definieren das Protokoll:
- **RFC-0100** — Manifest (Objektbeschreibung)
- **RFC-0101** — Chunks (Datenblöcke)
- **RFC-0102** — Content Addressing
- **RFC-0103** — Directory Manifest
- **RFC-0405** — Lease Templates
- **RFC-0301** — Authority Recovery Register
- **RFC-0302** — Hash-based Backup Lock
- **RFC-0303** — Storage Mempool
- Weitere: Hash-Chain, Signing, Discovery, Access Control

### Testumgebungen (`Testumgebungen/`)

JavaScript/Node.js-Tools für Protokoll-Tests:
- history-replay, merkle-verification, AES counter-proof
- P256 measurement, PQ-revoke, BRC-106 opcodes
- pushtx-interpreter, history-page, lease-template, schreibmaschine

### Kernel-Modul (`Kernel-Module/`)

Konzept für ein Linux-Kernel-Modul (`bcafs.ko`), das BCAFS als reguläres Dateisystem mountet. Status: Konzept v0.1, noch kein Code.

### Browser-Erweiterung (`Browser-Erweiterung/`)

Konzept für eine Browser-Erweiterung zur BCAFS-Interaktion.

### Referenz-Implementierung (`reference/bcafs-pack/`)

Node.js-Referenz-Tool (cli.mjs, pack.mjs, selftest.mjs).

## Schlüsseltechnologie

- **Protokolldesign:** BSV-Blockchain-basiert
- **Sprachen:** Node.js (Test-Tools), C (Code-Blöcke mit `aa_bcafs_object.h`)
- **Speicher:** IndexedDB, OPFS, NAS, Object Storage
- **Status:** Primär Spezifikations-/Protokollprojekt

## Wichtige Dateien

- `README.md` — Hauptübersicht (Deutsch)
- `docs/Vision.md` — Projektvision
- `docs/BCAFS-in-Leichter-Sprache.md` — Verständliche Erklärung
- `RFC/` — Alle RFC-Spezifikationen
- `Kernel-Module/Readme.md` — Kernel-Modul-Konzept
- `CodeBlocks/aa_bcafs_object.h` — C-Header für BCAFS-Objekte

## Zusammenhängende Projekte

- **teranode** — BSV-Knoten für hohe Durchsatzraten
- **Bip39Recovery** — Wallet-Recovery für BSV-Zugang