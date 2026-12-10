# 03 – Kryptografie, Hardware und Recovery

**Status:** Zusammenfassung bestehender Entscheidungen, ACK-spezifische Fragen offen.

Hardwaregebundene private Schlüssel on-chip erzeugen, nicht als Klartext exportieren. Ledger als ROOT-Kandidat, Pixel/StrongBox als aktiver HUSKY-Signierer, zwei getrennte Titan-Keys als WebAuthn-Wächter, Cold-Key als dritter Wächter gemäß RFC-0301-Entwurf. Cold-Key separat behandeln; der Entwurf beschreibt LUKS-Speicherung, nicht zwingend on-chip. Geräteunterstützung, Attestierung und konkrete Signaturpfade sind zu prüfen.

## RFC-0301 (v0.3, DRAFT)
- UTXO-Singleton für Release-/Signierautorität; History Book weiterhin secp256k1, P-256 zusätzlich im Register.
- 2-von-3-Wächter, 3-von-3-Override; Rotation aktiver Signierer + mindestens ein Wächter + Besitznachweis des neuen Keys.
- Heartbeat verschiebt nur Fristen, blockierbar bei laufender Recovery nach Entwurf; absolute Blockhöhen statt einzelner PoW-Header.
- eID-Gate nicht in v1, später Variante B. Notfall-Key in v1 ist im Entwurf teilweise noch als Vorschlag gekennzeichnet.
- Kein Wiederherstellen verlorener privater Schlüssel; Autorität wird ersetzt. HUSKY-Publikation zweistufig gemäß ADR-0016.

## Vertiefung
Hardware-Matrix, Signierpfade und Domain Separation, PoP/Attestierung, vertrauenswürdige Anzeige, Replay-Schutz, Schlüsselrotation, Quorum und Verlustszenarien, PQ-Algorithmusagilität. Keine produktive Implementierung vor den vorgesehenen RFC-/Messtests.

[Gesamtdokument](../README.md) · [RFC-0301](../../../RFC/RFC-0301-Authority-Recovery-Register.md) · [ADR-0015](../../../docs/decisions/0015-rfc-0301-architektur.md) · [ADR-0016](../../../docs/decisions/0016-rfc-0301-o1-o7-o8.md)
