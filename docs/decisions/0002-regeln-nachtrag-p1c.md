# ADR-0002: Regeln des History Book aus Nachtrag P1c

- **Status:** angenommen
- **Datum:** 3. Dezember 2026, 14:16–14:23 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Der Nachtrag P1c (Grok, im Auftrag von Michael) führte vorläufige Replay-Regeln auf. Sie sollten verbindlich werden.

## Entscheidung

Auf Empfehlung von Grok beschlossen und normativ gesetzt (Wortlaut der Tabelle in Testvektoren §5):

1. Gründungsseite: `book_id` vorhanden und `null`, sonst ist das Buch ungültig (`FIELDS`, `failed_in: "genesis"`).
2. **N1:** `CREATE_OBJECT` nur als Seite 0.
3. **N2:** Eine spätere GENESIS-Seite zählt nur, wenn der Eigentümer der zuletzt gültigen sie signiert, nicht ein Writer; Rechte werden nie implizit weiterdelegiert.
4. **N4:** Außer bei `DELETE_OBJECT` sind `recovery_authority` und `recovery_deadline` Pflicht, `1 <= R < 500 000 000`.
5. Eigentümer nach der Seite: UPDATE und DELETE unverändert, TRANSFER und RECOVERY `owner` = `payload.new_owner`; CREATE verlangt `owner` = `actor`.
6. Kein Fehlercode `NO_RECOVERY`.
7. Der Output von `DELETE_OBJECT` ist der Tombstone `OP_FALSE OP_RETURN <page_hash>`, Wert 0 sat.
8. `GRANT_ACCESS` und `REVOKE_ACCESS` ergeben `UNSUPPORTED`.

**Nicht entschieden** blieben damals P2-B und eine dritte unabhängige Implementierung (zu P2-B siehe ADR-0012).

## Konsequenzen

Die Marken „vorläufig“ wurden entfernt (RFC-0300 v0.7), Vektoren und beide Replays angepasst.

## Quelle und Fundstellen

- Datei `Claude-Nachtrag-P1c.md` (Anweisung von Grok und Michael)
- Commit `ddcc695` (RFC-0300 v0.7)
- RFC/Testvektoren-RFC-0300.md:94–107
- RFC/RFC-0300.md:162, :164, :192
