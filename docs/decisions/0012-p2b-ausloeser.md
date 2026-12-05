# ADR-0012: P2-B (Mehrfachsignatur im Script) ist freigegeben, sobald ein Auslöser gilt

- **Status:** angenommen
- **Datum:** 5. Dezember 2026, 13:42 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Seit dem 3. Dezember galt „P2-B nicht beginnen“ (ADR-0002). Mehrfachsignaturen in der Seite, geprüft beim Replay, verhindern die Ausführung ohne Quorum, aber nicht, dass ein Einzelschlüssel den Output verbraucht und das Buch blockiert.

## Entscheidung

Wortlaut: „P2b ist freigegeben. Wenn wir an den Punkt angelangt sind, wo wir sagen, hier geht es nicht mehr weiter.“ und „Es müssen ganz genau die Grenzen aufgezeigt werden, wo das eine endet und wo das andere beginnen muss“.

Auslöser: (1) Das Buch darf nicht blockiert werden können. (2) Die Übernahme braucht mehrere Unterschriften. (3) Der Seiten-Output trägt Wert, der nicht abfließen darf. (4) Es gibt Prüfer ohne Replay. (5) Eine Vorschrift verlangt technisch erzwungene Mehrfachfreigabe.

## Konsequenzen

Vor Beginn von P2-B ist die Struktur von `recovery_authority` zu entscheiden (ein Schlüssel oder Liste mit Schwelle) und ob auch der kooperative Zweig ein Quorum verlangt.

## Quelle und Fundstellen

- Commit `117512b`
- RFC/RFC-0300.md:446, :455
