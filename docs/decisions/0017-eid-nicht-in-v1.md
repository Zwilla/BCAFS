# ADR-0017: Das eID-Gate ist nicht Teil von RFC-0301 v1; später nach Variante B

- **Status:** angenommen
- **Datum:** 7. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

- RFC-0301 v0.2 sieht für die Notfall-Instanz ein eID-Gate vor, in Variante A oder B (§10, O-5, O-6).
- Die Prüfung von `MyIceColdWallet.com` (Stand `275f2ef`) zeigt, dass dort kein verwertbarer eID-Anschluss existiert. Grok hat geprüft, Claude hat die Befunde gegengeprüft:
  - Mockdaten gelten als Erfolg (`web/src/services/identity/EIDService.ts:666–699`).
  - `verify_signature` gibt ohne Prüfung `Ok(true)` zurück (`rust-core/src/identity/eid.rs:708–728`).
  - `developerMode` ist fest eingeschaltet (`dioxus-app/src/components/eid/websocket_service.rs:240`).
  - Ein eID-Server mit Berechtigungszertifikat fehlt.
- Für Dritte prüfbar wird ein Siegel nur über einen eID-Dienst mit Berechtigungszertifikat (Variante B). Variante A sichert nur lokal.
- Das Register selbst funktioniert ohne eID: `active_signer`, Wächter, Cold-Key.

## Entscheidung

Claude schlug vor: „eID-Gate aus v1 herausnehmen und als spätere Ausbaustufe nach Variante B in RFC-0301 und ADR-0014 eintragen“. Michael Z. antwortete: „Ja, eID aus v1 raus, dann O-9 angehen“.

## Konsequenzen

- RFC-0301 v1 enthält kein eID-Gate. `UPDATE_EID_ANCHOR` entfällt in v1.
- Die spätere Ausbaustufe folgt Variante B, dem Attest eines eID-Dienstes. Damit ist O-5 für diese Stufe beantwortet. O-6 und die Fragen aus ADR-0014 (RestrictedID bei neuem Ausweis, Zertifikat, Kosten) wandern in diese Stufe.
- ADR-0014 gilt im Grundsatz weiter: Der Ausweis besiegelt die Identität, und bei einem neuen Ausweis ist ein Umzug möglich. Nur der Zeitpunkt verschiebt sich.
- **Notfall-Instanz in v1 [Vorschlag, zu bestätigen]:** `emergency_ref` bleibt ein secp256k1-Schlüssel, den der Nutzer selbst verwahrt. Freigegeben wird er nach `r_emergency`, ohne eID. `eid_commitment` bleibt als 32 × `0x00` reserviert, damit sich das Zustandsformat in der späteren Stufe nicht ändert.
- Weniger Prüfpfade verkleinern den Contract. Das hilft bei O-9.
- Aus `MyIceColdWallet.com` wird kein eID-Code übernommen.

## Quelle und Fundstellen

- Nachrichten von Michael Z. (Zwilla) in dieser Sitzung, 7. Dezember 2026
- [RFC-0301](../../RFC/RFC-0301-Authority-Recovery-Register.md) §10, §14
- [ADR-0014](0014-personalausweis-besiegelt-identitaet.md)

## Nachtrag (14. Dezember 2026)

Für Gründung und Recovery der ROOT aufgehoben durch [ADR-0019](0019-eid-pflicht-gruendung-recovery.md): Die eID ist dort Pflicht, mit Ersatzweg.
