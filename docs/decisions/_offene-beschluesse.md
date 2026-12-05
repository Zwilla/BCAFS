# Offene Beschlüsse: Wortlaut unklar, Bestätigung nötig

Diese Punkte sehen aus wie Beschlüsse, aber Wortlaut, Urheber oder Reichweite sind nicht eindeutig. Sie werden erst nach Bestätigung durch Michael Z. (Zwilla) als ADR übernommen. Nichts davon ist erfunden; jede Zeile nennt ihre Quelle.

| # | Punkt | Quelle | Was unklar ist |
|---|---|---|---|
| 1 | Recovery-Frist `R` ist flexibel und nutzerdefiniert (persönliche Backups, Firmen-Archive, Vererbung) | Anweisung von Grok, 2. Dezember 2026, 23:42 Uhr (Berlin): „Wir haben soeben entschieden, dass die Recovery-Frist (R) im Lease-Template (RFC-0405) flexibel und nutzerdefiniert sein muss“ | Wortlaut stammt von Grok, nicht von Michael; gilt es auch für RFC-0300? |
| 2 | Kette pro Objekt (mit Buch-Genesis als Anker) statt Kette pro Buch | Empfehlung von Grok, 2. Dezember 2026, 23:45 Uhr (Berlin); RFC-0300 ist so gebaut | Ein ausdrücklicher Beschluss von Michael ist nicht belegt |
| 3 | Architekturentscheidungen (Versionierung, Hardlinks, 4-KiB-Chunks mit „XChaCha20-Poly1305 oder AES-GCM“, Trust Anchor, Export) | Entwicklungsstand/Projektstatus/Projektstatus_29-11-2026_001.md:39–48, „bereits getroffen“ | Wer sie wann getroffen hat, steht nicht dabei; „Poly1305“ widerspricht dem heutigen Stand AES-256-GCM (Befund F-11) |
| 4 | In Bitcoin SV gibt es kein Replace-by-Fee, auch nicht in Teranode | Michael, 4. Dezember 2026, 12:58 Uhr (Berlin): „TerraNode ist Bitcoin SV und in Bitcoin SV existiert kein Replace-by-Fee. Und das wird es auch niemals geben.“ | Feststellung oder Beschluss? Commit `648e16a` belegt „kein RBF“ mit `settings.conf:896`, das diese Aussage nicht trägt (Befund N-14) |
