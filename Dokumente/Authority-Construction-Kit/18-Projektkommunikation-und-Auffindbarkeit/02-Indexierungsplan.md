# Indexierungs- und Qualitätsplan

**Status:** teilweise umgesetzt (11.12.2026); öffentliche Auslieferung und Search Console noch nicht bestätigt.

| Schritt | Abnahme |
|---|---|
| 1. Repository-Metadaten prüfen | Bestehende Beschreibung/Topics erfassen; Änderung ohne Verlust bestehender relevanter Topics |
| 2. Veröffentlichungsort wählen | Bestehende Pages-Konfiguration prüfen; eigene Domain nur bei tatsächlicher Kontrolle |
| 3. Startseite erstellen | Klarer Titel, sichtbare Definition, Links, Status, keine erfundenen Funktionen |
| 4. Strukturierte Daten prüfen | JSON-LD syntaktisch und semantisch validiert |
| 5. Sitemap und technische Prüfung | Nur kanonische, erreichbare, indexierbare URLs; HTTP-Status und Indexierungsregeln prüfen |
| 6. Search Console | Eigentum verifizieren, Sitemap einreichen, URL-Prüfung durchführen |
| 7. Fachliche externe Verweise | Authentische Beiträge mit vollständiger Begriffsdefinition |
| 8. Wirkung evaluieren | Indexierungsstatus, Impressionen für BCAFS und ausgeschriebenen Namen, dokumentierte Beobachtungen |

Keine Garantie auf Crawling, Indexierung, Ranking oder automatische Suchkorrektur. Änderungen an Google-Suchergebnissen sind externe, nicht deterministisch steuerbare Ereignisse.

Quellen: [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview), [URL-Prüfung / erneutes Crawling](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl), [GitHub Pages erstellen](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

[Zurück](README.md).

## Umsetzungsstand

Startseiten und JSON-LD sind angelegt; JSON-Syntax und interne HTML-Links wurden geprüft. Sitemap mit vier vorgesehenen kanonischen URLs ist erstellt. Schema.org-Fachvalidierung, Live-HTTP-Prüfung, Indexierung und Wirkungskontrolle stehen nach der Pages-Aktivierung aus. Repository-Topics und Search Console wurden nicht geändert. Die URL `https://zwilla.github.io/BCAFS/sitemap.xml` ist erst nach erfolgreicher Veröffentlichung einzureichen.
