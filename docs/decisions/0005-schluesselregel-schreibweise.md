# ADR-0005: Schlüssel bleiben, wie sie geschrieben sind (Punkt C)

- **Status:** angenommen
- **Datum:** 3. Dezember 2026, 23:32 Uhr (Berlin)
- **Entschieden von:** Michael Z. (Zwilla)

## Kontext

Die Schlüsselregel verlangte vorläufig lowercase Hex. Offen war, ob Schreibweisen normalisiert werden.

## Entscheidung

Wortlaut: „C: Wenn groß geschrieben, dann bleibt es groß geschrieben, wenn klein geschrieben, bleibt es klein geschrieben und wenn gemischt, bleibt es gemischt. Keine Diskussion mehr, nicht verhandelbar.“

Regel: 66 Hex-Zeichen, Präfix `02` oder `03`, `x` auf secp256k1; Vergleich als Zeichenkette, nichts wird normalisiert.

## Konsequenzen

Derselbe Schlüssel in anderer Schreibweise ist für Eigentum und Berechtigung ein anderer Eintrag (Vektoren 122, 123). Eine Wallet schreibt einen Schlüssel deshalb immer gleich. `actor_sig` bleibt lowercase Hex.

## Quelle und Fundstellen

- Commit `271cdbb`
- RFC/RFC-0300.md:133
- RFC/Testvektoren-RFC-0300.md:109
