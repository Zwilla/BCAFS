# BCAFS-Entwicklungsrechner unter Linux

- **Status:** Anleitung (v0.1)
- **Datum:** 1. Dezember 2026
- **Ziel:** einen Linux-Rechner für die Arbeit an BCAFS einrichten: Chunk-Pipeline in C, FUSE und Kernel-Modul, Tests mit `@bsv/sdk`, Testnet, Browser-Erweiterung (Chrome)
- **Annahme:** Ubuntu LTS (aktuelle Version). Für andere Distributionen gelten die Schritte sinngemäß.

---

## 1. Referenz-System

| Teil | Ausstattung |
|---|---|
| CPU | AMD Ryzen 9 9950X (16 Kerne / 32 Threads) |
| RAM | 32 GB DDR5-6000 (2 × 16 GB) |
| Grafik | NVIDIA GeForce RTX 5080, 16 GB |
| Speicher | 2 × Samsung 9100 PRO 2 TB (NVMe, PCIe 5.0) |
| Mainboard | ASRock X870 Creator Taichi |

Weniger reicht auch: Für BCAFS genügen 8 Kerne, 16 GB RAM und eine SSD. Die Grafikkarte wird nur für lokale KI gebraucht.

---

## 2. Vor der Installation (BIOS)

1. **BIOS aktualisieren** auf die neueste Version von der Herstellerseite.
2. **EXPO einschalten** (Speicherprofil für DDR5-6000). Mit zwei Modulen ist das auf AM5 der Normalfall.
3. **Speichertest** vor allem anderen, z. B. MemTest86 (ein vollständiger Durchlauf). Fehlerhafter Speicher führt zu falschen Hashes, und die fallen bei BCAFS sofort auf.
4. **M.2-Steckplätze prüfen:** Im Handbuch steht in der Tabelle zur Lane-Aufteilung, welche Steckplätze PCIe 5.0 haben und welche sich Lanes mit dem Grafikkarten-Slot oder USB4 teilen. Beide SSDs in Steckplätze, die nichts mit der Grafikkarte teilen. Kühlkörper des Mainboards benutzen.
5. **Secure Boot eingeschaltet lassen.** Eigene Kernel-Module werden signiert (Abschnitt 6).

---

## 3. Aufteilung der SSDs

| SSD | Partition | Einhängepunkt | Dateisystem | Inhalt |
|---|---|---|---|---|
| SSD 1 | 1 GB | `/boot/efi` | FAT32 | EFI |
| SSD 1 | Rest | `/` | ext4, in LUKS2 | System, Werkzeuge, Repos unter `~/src` |
| SSD 2 | ganz | `/data` | ext4 oder XFS, in LUKS2 | Chunk-Speicher, Testnet-Daten, Blockheader, KI-Modelle, Build-Ausgaben |

- **Vollverschlüsselung (LUKS2)** für beide SSDs. Auf diesem Rechner liegen Schlüssel, Testdaten und Wallet-Dateien.
- **Die zweite SSD ist keine Sicherung.** Sicherungen gehören auf ein externes Laufwerk oder einen anderen Rechner.
- **Hinweis zu Chunks:** SSDs arbeiten in 4-KiB-Blöcken. Ein verschlüsselter BCAFS-Chunk ist 4 136 Byte groß (24 Byte Nonce + 4 096 + 16 Byte Tag, RFC-0101) und belegt einzeln gespeichert zwei Blöcke. Für Tests mit vielen Chunks lieber Container-Dateien verwenden (siehe Projektstatus).

Ordner auf SSD 2 anlegen:

```bash
sudo mkdir -p /data/{bcafs-chunks,testnet,headers,models,build}
sudo chown -R "$USER": /data
```

---

## 4. Grafiktreiber

Die RTX 5080 (Blackwell) braucht einen aktuellen NVIDIA-Treiber mit den offenen Kernel-Modulen.

```bash
sudo ubuntu-drivers list          # verfügbare Treiber anzeigen
sudo ubuntu-drivers install       # empfohlenen Treiber installieren
sudo reboot
nvidia-smi                        # Grafikkarte und Treiberversion prüfen
```

Bei eingeschaltetem Secure Boot fragt die Installation nach einem Passwort für den MOK-Schlüssel. Beim nächsten Neustart erscheint der blaue „MOK Manager“: „Enroll MOK“ wählen und dasselbe Passwort eingeben.

---

## 5. Werkzeuge

```bash
sudo apt update
sudo apt install -y \
  build-essential clang git ripgrep jq curl \
  pkg-config cmake meson ninja-build \
  linux-headers-$(uname -r) dkms mokutil \
  fuse3 libfuse3-dev \
  libssl-dev libsodium-dev libsecp256k1-dev \
  python3 \
  qemu-system-x86 virtme-ng
```

| Paket | Wofür |
|---|---|
| `libsodium-dev` | XChaCha20-Poly1305 für die Chunk-Pipeline in C (`crypto_aead_xchacha20poly1305_ietf_*`) |
| `libsecp256k1-dev` | Schlüssel und Signaturen (secp256k1, wie BSV) |
| `libssl-dev` | SHA-256, HKDF |
| `libfuse3-dev` | `bcafs-fuse` |
| `linux-headers`, `dkms`, `mokutil` | Kernel-Modul `bcafs.ko` bauen und signieren |
| `virtme-ng`, `qemu-system-x86` | Kernel-Modul in einer VM testen statt auf dem eigenen System |

**Node.js 22 und pnpm** (für `@bsv/sdk`, Tests mit `Spend`, Browser-Erweiterung, BSV AI Toolkit):

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x -o /tmp/nodesource_setup.sh
less /tmp/nodesource_setup.sh     # Script vor dem Ausführen lesen
sudo bash /tmp/nodesource_setup.sh
sudo apt install -y nodejs
sudo corepack enable              # stellt pnpm bereit
node --version
```

---

## 6. Kernel-Modul: bauen, signieren, sicher testen

**Niemals ein neues Kernel-Modul direkt auf dem Arbeitsrechner laden.** Ein Fehler im Modul kann das ganze System abstürzen lassen oder Daten beschädigen. Getestet wird in einer virtuellen Maschine mit `virtme-ng`, die den aktuellen Kernel ohne Installation startet:

```bash
cd ~/src/bcafs-kmod
make -C /lib/modules/$(uname -r)/build M=$PWD modules
vng --run -- bash -c 'insmod ./bcafs.ko && dmesg | tail; rmmod bcafs'
```

**Signieren für den eigenen Rechner** (erst wenn das Modul in der VM stabil läuft). Ubuntu legt für DKMS einen MOK-Schlüssel an, der dafür wiederverwendet werden kann:

```bash
sudo /usr/src/linux-headers-$(uname -r)/scripts/sign-file sha256 \
  /var/lib/shim-signed/mok/MOK.priv /var/lib/shim-signed/mok/MOK.der bcafs.ko
modinfo bcafs.ko | grep -i signer
```

Ohne Signatur verweigert `insmod` das Modul bei eingeschaltetem Secure Boot. Siehe auch [Kernel-Module/Readme.md](../Kernel-Module/Readme.md), Abschnitte 7 und 9 (FUSE zuerst).

---

## 7. Repos und erste Prüfung

```bash
mkdir -p ~/src && cd ~/src
git clone https://github.com/Zwilla/BCAFS.git
cd BCAFS
python3 tools/testvektoren.py > /tmp/tv.md
diff /tmp/tv.md RFC/Testvektoren-0100-0102.md && echo "Testvektoren identisch"
```

Stimmen die berechneten Testvektoren überein, rechnen SHA-256 und JSON-Kanonisierung auf diesem Rechner korrekt.

---

## 8. BSV: Testnet zuerst

Für die Entwicklung reicht **Testnet**. Ein voller Mainnet-Knoten passt nicht auf 4 TB; für Mainnet nutzt man die Dienste des BSV-Stacks ([BSV Docs: How the stack fits together](https://bsvblockchain.com/docs/concepts/architecture/#what-the-services-do)).

| Baustein | Wie |
|---|---|
| Testnet-Coins | Faucet [bsvfaucet.com](https://bsvfaucet.com) (laut BSV AI Toolkit bis 10 Mio. sat pro Anfrage, eine Anfrage je 24 h) |
| Transaktionen senden | öffentlicher BSV Broadcaster für Testnet (Adresse im [BSV AI Toolkit](https://github.com/bsv-blockchain/bsv-ai-toolkit), Abschnitt „Environment“) |
| Blockheader (Herzschlag, SPV) | lokal mit `Bitcoin_SV_block-headers-client`, Daten unter `/data/headers` |
| Verträge testen | `Spend` aus `@bsv/sdk`, ohne Blockchain ([BSV Docs: Check a spend in code](https://bsvblockchain.com/docs/concepts/script/#check-a-spend-in-code)) |
| Test-Wallets | `@bsv/wallet-toolbox` ohne Oberfläche (Guardrail G-33 im BSV AI Toolkit) |

Vor jeder Oberfläche: jede Transaktionsart einmal in voller Größe auf dem Testnet durchspielen (Guardrails G-29 und G-33).

**Optional: BSV AI Toolkit für Claude Code** (nur Testnet):

```bash
claude mcp add bsv-mcp -e BSV_NETWORK=testnet -- npx -y @bsv/mcp
```

Laut README ist `@bsv/mcp` 2.0.0 noch nicht veröffentlicht; bis dahin installiert dieser Befehl die Version 1.x. Mainnet-Broadcasts sind dort doppelt gesperrt (`BSV_NETWORK=mainnet` **und** `BSV_MCP_ALLOW_MAINNET_BROADCAST=1`).

---

## 9. Optional: lokale KI

Mit 16 GB Grafikspeicher laufen mittelgroße Sprachmodelle lokal, z. B. mit Ollama. Modelle unter `/data/models` ablegen:

```bash
curl -fsSL https://ollama.com/install.sh -o /tmp/ollama_install.sh
less /tmp/ollama_install.sh       # Script vor dem Ausführen lesen
sh /tmp/ollama_install.sh
sudo systemctl edit ollama        # Environment="OLLAMA_MODELS=/data/models" eintragen
```

---

## 10. Browser-Erweiterung

- **Chrome:** Entwicklung und Test auf diesem Rechner (`chrome://extensions` → „Entpackte Erweiterung laden“).
- **Safari:** braucht einen Mac mit Xcode; auf Linux nicht möglich ([Browser-Erweiterung/Readme-Teil-2.md](../Browser-Erweiterung/Readme-Teil-2.md), Abschnitt 12.4).

---

## 11. Checkliste

- [ ] BIOS aktuell, EXPO an, Speichertest ohne Fehler
- [ ] SSD-Steckplätze ohne Lane-Teilung mit der Grafikkarte
- [ ] Beide SSDs mit LUKS2, `/data` eingehängt
- [ ] `nvidia-smi` zeigt die RTX 5080
- [ ] Werkzeuge und Node.js 22 installiert
- [ ] `virtme-ng` startet eine VM
- [ ] Testvektoren identisch (Abschnitt 7)
- [ ] Testnet-Coins vom Faucet, erste Transaktion über den Testnet-Broadcaster
- [ ] Externe Sicherung eingerichtet
