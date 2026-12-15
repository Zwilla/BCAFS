# 18 – BCAFS (Blockchain Canonical Addressed File System): Projektkommunikation und Auffindbarkeit

**Status:** Arbeitskonzept, 11.12.2026. **Herkunft:** von Zwilla am 11.12.2026 eingebrachte SEO-Empfehlungen; Abgleich mit offiziellen Google- und GitHub-Dokumentationen durch ChatGPT.

BCAFS soll als eigenständiger Fachbegriff für ein offenes Protokoll zur Verwaltung digitaler Objekte, Historien, Besitznachweise, Discovery und autorisierten Zugriffs eindeutig auffindbar sein. Das Leitbild lautet „Mein digitaler Lebensraum innerhalb meiner Rechtsstaatlichkeit“. Leitbild und vorhandener Implementierungsstand sind getrennt zu kennzeichnen.

## Maßnahmen

- Auf zentralen Seiten konsistent „BCAFS (Blockchain Canonical Addressed File System)“ verwenden; englische und deutsche Definitionen sachlich verknüpfen.
- Repository-Beschreibung und relevante GitHub Topics prüfen; vorgeschlagen: bcafs, blockchain, filesystem, content-addressing, protocol, rfc. Topics dienen der thematischen Einordnung, nicht als garantiertes Google-Rankingsignal.
- Eine eigene, öffentlich indexierbare Projektstartseite mit eindeutiger Überschrift, sichtbarer Definition, Links zur Dokumentation und optional passenden Schema.org-Daten vorsehen.
- Nach Veröffentlichung die tatsächlich kontrollierte Website in Search Console verifizieren, Sitemap einreichen und URL-Prüfung nutzen. Keine fremden Domains beanspruchen.
- Authentische Fachbeiträge und Verweise in geeigneten Communities, Entwickler-Blogs und Spezifikationsdiskussionen aufbauen. Keine Linkkäufe, fingierten Empfehlungen oder künstlichen Mehrfachseiten.
- Unnötige Nennung ähnlich geschriebener fremder Marken vermeiden. Die konkrete Ursache einer automatischen Suchkorrektur ist nicht unabhängig belegt.

## Dokumente

- [Entwurf der öffentlichen Startseite](01-Startseite-und-Strukturierte-Daten.md)
- [Indexierung und Qualitätsprüfung](02-Indexierungsplan.md)

Google garantiert weder Indexierung noch besondere Suchdarstellung oder eine dauerhafte Trennung ähnlich geschriebener Begriffe. Strukturierte Daten sollen den sichtbaren Seiteninhalt korrekt beschreiben. Die statischen Seiten wurden am 11.12.2026 unter `main:/docs` angelegt. Die Aktivierung in den Repository-Einstellungen, Search Console, Domain und Repository-Topics sind noch offen.

## Quellen

- [Google: Crawling und Indexing FAQ](https://developers.google.com/search/help/crawling-index-faq)
- [Google: Structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [GitHub: Repository topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics)
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages)

[Gesamtdokument](../README.md).

## Umsetzung GitHub Pages – 11.12.2026

Vier statische Seiten (Deutsch: Übersicht, Protokoll, Vision; Englisch: Übersicht) mit einheitlichem Design, JSON-LD, Canonical-URLs, Sprachalternativen und Sitemap wurden auf `main` angelegt. [HTML-Quellen](../../../docs/index.html). Die vorgesehene URL ist https://zwilla.github.io/BCAFS/. Die Veröffentlichung konnte noch nicht bestätigt werden. [Aktivierung und Prüfung](03-GitHub-Pages-Aktivierung.md).
