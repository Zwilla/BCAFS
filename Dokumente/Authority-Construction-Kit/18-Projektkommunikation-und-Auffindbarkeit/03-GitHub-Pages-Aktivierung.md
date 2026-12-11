# GitHub Pages – Aktivierung und Abnahme

**Stand:** 11.12.2026. Website-Quellen vorhanden, öffentliche Veröffentlichung noch nicht bestätigt. Der verfügbare Repository-Zugang erlaubt Dateiänderungen, aber keine direkte Änderung der Pages-Einstellungen.

## Einmalige Aktivierung

1. [Repository Settings → Pages](https://github.com/Zwilla/BCAFS/settings/pages) öffnen.
2. Unter Build and deployment → Source: Deploy from a branch.
3. Branch: main; Folder: /docs.
4. Save. Den angezeigten Deployment-Status prüfen; eine eventuell bestehende abweichende Pages-Konfiguration vorher prüfen.

Keine Custom Domain oder Workflow-Änderung erforderlich. Die leere Datei docs/.nojekyll bewirkt die statische Auslieferung ohne Jekyll-Konvertierung. Vorhandene Markdown-Dokumente bleiben unverändert und werden von der Website über das Quellrepository verlinkt.

## Ziel-URLs (nach erfolgreicher Veröffentlichung)

- https://zwilla.github.io/BCAFS/
- https://zwilla.github.io/BCAFS/protocol.html
- https://zwilla.github.io/BCAFS/vision.html
- https://zwilla.github.io/BCAFS/en/
- https://zwilla.github.io/BCAFS/sitemap.xml

## Prüfstatus

HTML-Quellen zurückgelesen; lokale relative Links und JSON-LD-Syntax geprüft. DefinedTerm, SoftwareSourceCode, WebSite und WebPage sind enthalten. Canonical-URLs und zweisprachige Startseiten-hreflang vorhanden. Keine Live-HTTP-, Browserdarstellungs- oder Rich-Results-Prüfung vor Veröffentlichung. Eine robots.txt auf Projektebene ersetzt keine hostweite robots.txt; deshalb keine solche Datei angelegt.

## Nach Aktivierung

Öffentliche URLs und HTTP 200 prüfen; Darstellung auf Mobilgerät und Desktop prüfen; JSON-LD mit https://validator.schema.org/ validieren. Google Search Console als URL-Präfix-Property für https://zwilla.github.io/BCAFS/ verifizieren (z. B. HTML-Verifizierungsdatei), Sitemap einreichen und URL-Prüfung nutzen. Keine Indexierungs- oder Rankinggarantie.

Offizielle Anleitung: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

[Zurück](README.md).
