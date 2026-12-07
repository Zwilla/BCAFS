# ADR-0015: Architektur des Authority & Recovery Register (RFC-0301)

- **Status:** angenommen
- **Datum:** 7. Dezember 2026 (Berlin)
- **Entschieden von:** Michael Z. (Zwilla), als „verbindliche Architekturentscheidungen für den neuen RFC-Entwurf“ freigegeben

## Kontext

Michael gab einen Auftrag weiter: ein Register für die Signier-Autorität mit sCrypt-Contract. Die Prüfung fand Widersprüche zu RFC-0300, ADR-0013 und ADR-0014 (A1–A6) und Grenzfälle (B1–B22): Header-Beweis fälschbar, festes Mindestziel sperrt den Contract, abgeleiteter eID-Schlüssel, Sighash, WebAuthn-Flags, Android.

## Entscheidung

Zusammengefasst nach dem Wortlaut der Freigabe:

1. **Eigene RFC statt Umbau:** „Lege eine eigenständige RFC als Entwurf an (z. B. `RFC-0301: Authority & Recovery Register`), statt `RFC-0300` umzuschreiben.“ Die Reihenfolge ist: RFC-Entwurf, dann Größenmessung einer P-256-Prüfung samt WebAuthn unter `Testumgebungen/`, erst danach der produktive Contract.
2. **Kein abgeleiteter Schlüssel:** „`P_eid` entfällt.“
   - Die eID ist „off-chain Freigabe-Faktor (eID-Gate)“ vor einem hardwaregebundenen Backup-Schlüssel, oder ein Attest eines eID-Dienstes über das RestrictedID-Commitment und eine Challenge.
   - Ausweiswechsel per `UPDATE_EID_ANCHOR`: Freigabe durch `activeSigner` + mindestens 1 Guardian, ohne Wartezeit.
   - Fallen Ausweiswechsel und Totalverlust zusammen, gilt die absolute Notfall-Höhe `R`.
3. **Kein einzelner PoW-Header.** Stattdessen ein Dead-Man's-Switch mit rollierender absoluter Höhe `R`, die der `activeSigner` bei Release oder Heartbeat nach vorn schiebt (`R_neu > R_alt`). Die Notfall-Instanz übernimmt ab `nLockTime >= R` mit `nSequence < 0xFFFFFFFF`.
4. **Korrekturen aus B werden übernommen:**
   - History Book bleibt secp256k1; P-256 nur im Register, als `SHA256(message)`.
   - WebAuthn mit `UP + UV` (`0x05`), `rpIdHash`, optionaler `signCount` und festen Offsets.
   - Sighash `SIGHASH_SINGLE | ANYONECANPAY | FORKID`; 64-Byte-Transaktionen werden abgelehnt.
   - Register für Standard-APKs als Audit- und Vertrauensregister, durchgesetzt nur im eigenen Lader (`setReadOnly()` ab Android 14). `apksig` mit StrongBox ist ein Labortest.

## Konsequenzen

- [RFC-0301](../../RFC/RFC-0301-Authority-Recovery-Register.md) ist als DRAFT v0.1 angelegt. RFC-0300 ist unverändert.
- Die Fristen für die Wächter-Recovery folgen derselben `R`-Mechanik (zweite Höhe `r_guard`). Eine vom Initiator gesetzte Zielhöhe wäre zurückdatierbar.
- Offen sind die Punkte O-1 bis O-8 in RFC-0301 §14, darunter der Verweis aus RFC-0300 auf das Register und der Fall „Signierer gestohlen“.

## Quelle und Fundstellen

- Nachricht von Michael Z. (Zwilla) in dieser Sitzung, 7. Dezember 2026
- [RFC/RFC-0301-Authority-Recovery-Register.md](../../RFC/RFC-0301-Authority-Recovery-Register.md)
