# BCAFS in Leichter Sprache

Dieser Text erklärt BCAFS.
Der Text ist in Leichter Sprache.
Die Geschichten im Text sind Beispiele aus dem Alltag.
Die Personen in den Geschichten sind ausgedacht.

---

## Was ist BCAFS?

BCAFS ist eine Abkürzung.
Sie steht für: **B**lockchain **C**anonical **A**ddressed **F**ile **S**ystem.

Das ist Englisch.
Auf Deutsch heißt das ungefähr:
Ein Ablage·system für Dateien.
Die Block·chain schreibt mit, was mit den Dateien passiert.

Eine **Datei** ist zum Beispiel:

- ein Foto
- ein Brief
- ein Vertrag
- ein Lied

BCAFS ist ein Regel·werk.
Das Regel·werk sagt:
So legt man Dateien sicher ab.
So weiß man immer: Wem gehört eine Datei?
Und: Wer darf die Datei sehen?

---

## Der wichtigste Satz

> Die Block·chain sagt, was wahr ist.
>
> Der Speicher bewahrt die Daten auf.
>
> BCAFS macht die Regeln.

In den nächsten Abschnitten erklären wir diese 3 Teile.

---

## Was ist eine Block·chain?

Eine Block·chain ist ein besonderes Buch im Internet.
Viele Computer auf der Welt haben eine Kopie von diesem Buch.
In das Buch kann man nur **neue** Zeilen schreiben.
Alte Zeilen kann niemand mehr ändern.
Auch nicht heimlich.

BCAFS benutzt die Block·chain **Bitcoin SV**.
Das spricht man so: Bitt·koin Ess·Wau.

### Geschichte: Das Vereins·buch

Herr Becker ist Kassen·wart im Kleingarten·verein.
Er schreibt jede Einnahme in ein Buch.
Mit Kugel·schreiber.
Jede Seite hat eine Nummer.

Eines Tages sagt Frau Yilmaz:
„Ich habe meinen Beitrag bezahlt!“
Herr Becker schaut ins Buch.
Da steht es: 12. März, Frau Yilmaz, 30 Euro.
Alle können es sehen.
Der Streit ist sofort vorbei.

Die Block·chain ist wie dieses Vereins·buch.
Nur viel sicherer:
Tausende Computer passen gemeinsam darauf auf.

---

## Speicher und Wahrheit sind getrennt

Die Datei selbst liegt **nicht** auf der Block·chain.
Die Datei liegt in einem Speicher.
Zum Beispiel:

- auf Ihrer Fest·platte
- auf einem Speicher·stick
- auf einem Server im Internet

Auf der Block·chain steht nur:

- Diese Datei gibt es.
- Diese Person besitzt die Datei.
- Seit wann gibt es die Datei?
- Wer darf die Datei sehen?

### Geschichte: Das Auto und der Fahrzeug·brief

Frau Schulz hat ein Auto.
Das Auto steht in der Garage.
Der Fahrzeug·brief liegt im Ordner.

Die Garage ist der **Speicher**.
Der Fahrzeug·brief ist die **Wahrheit**:
Dort steht, wem das Auto gehört.

Frau Schulz kann das Auto in eine andere Garage stellen.
Dann gehört es ihr trotzdem.
Der Ort ist egal.
Wichtig ist der Fahrzeug·brief.

Bei BCAFS ist es genauso:
Die Datei kann überall liegen.
Die Block·chain ist der Fahrzeug·brief.

---

## Jede Datei hat einen Finger·abdruck

Ein Computer kann für jede Datei einen Finger·abdruck berechnen.
Der Finger·abdruck ist eine lange Reihe aus Zahlen und Buchstaben.
Fach·leute sagen dazu: **Hash**.
Das spricht man so: Häsch.

Das Besondere:

- Gleiche Datei → gleicher Finger·abdruck.
- Ein einziger Buchstabe anders → ganz anderer Finger·abdruck.

So sieht man sofort:
Hat jemand die Datei verändert?

### Geschichte: Das Kuchen·rezept

Oma Hilde hat ein berühmtes Kuchen·rezept.
Ihr Enkel Jonas schreibt das Rezept ab.
Dabei macht Jonas einen Fehler:
Statt 200 Gramm Zucker schreibt er 2000 Gramm.

Mit einem Finger·abdruck wäre das sofort aufgefallen.
Das Rezept von Oma hat einen anderen Finger·abdruck als die Abschrift.
Jonas hätte gewusst:
Meine Abschrift stimmt nicht.

### Die Adresse einer Datei

Bei BCAFS ist der Finger·abdruck auch die **Adresse** der Datei.
Man sucht eine Datei also nicht nach dem Ort.
Man sucht nach dem Inhalt.

Das sieht so aus:

```text
bcafs:file:2d2da19605a34e037dbe82173f98a992a530a5fdd53dad882f570d4ba204ef30
```

Das ist die Adresse einer Datei mit dem Inhalt „Hallo Welt“.

---

## Dateien werden in kleine Stücke geteilt

BCAFS teilt jede Datei in kleine Stücke.
Jedes Stück ist gleich groß: 4 Kilo·byte.
Fach·leute sagen zu einem Stück: **Chunk**.
Das spricht man so: Tschank.

Jedes Stück wird **verschlüsselt**.
Verschlüsselt heißt:
Nur mit dem richtigen Schlüssel kann man es lesen.
Ohne Schlüssel sieht man nur Buchstaben·salat.

### Geschichte: Der Umzug

Familie Nowak zieht um.
Die Möbel passen nicht in einem Stück in den Umzugs·wagen.
Also baut Herr Nowak den Schrank auseinander.
Jedes Teil bekommt einen Aufkleber mit einer Nummer.
Dazu schreibt Herr Nowak eine Liste:
„Teil 1 bis Teil 12 sind der Kleider·schrank.“

In der neuen Wohnung baut er alles wieder zusammen.
Mit der Liste fehlt kein Teil.

Bei BCAFS heißt diese Liste: **Manifest**.
Im Manifest steht:

- Welche Stücke gehören zur Datei?
- In welcher Reihen·folge?
- Welchen Finger·abdruck hat jedes Stück?

---

## „Kopieren ist tot“

Heute kopieren wir Dateien ständig.
Dann gibt es dasselbe Foto 10-mal auf dem Computer.
Das kostet Platz.
Und keiner weiß mehr: Welches Foto ist das richtige?

BCAFS macht es anders.
Jede Datei gibt es nur **ein Mal**.
Braucht man die Datei an mehreren Stellen?
Dann zeigt man nur auf die Datei.
Mit ihrer Adresse.
Man kopiert sie nicht.

### Geschichte: Das Hochzeits·foto

Lena hat geheiratet.
Das schönste Foto schickt sie an die ganze Familie.
Jetzt hat jeder eine Kopie.
Onkel Paul schneidet das Foto zu.
Tante Maria macht es schwarz-weiß.
Nach einem Jahr gibt es 15 verschiedene Fotos.
Keiner weiß mehr: Wie sah das echte Foto aus?

Mit BCAFS gibt es das Original nur einmal.
Alle schauen auf dasselbe Foto.
Ändert Onkel Paul etwas, entsteht eine **neue Version**.
Das Original bleibt unverändert.

---

## Nichts wird überschrieben

Bei BCAFS wird eine Datei nie überschrieben.
Jede Änderung ist eine neue Version.

```text
vertrag_v1.txt
vertrag_v2.txt
vertrag_v3.txt
```

Jede neue Version weiß:
Wer war meine Vorgänger·version?
So entsteht eine Kette.
Man kann immer zurück·schauen.

### Geschichte: Der Miet·vertrag

Herr Klein mietet eine Wohnung.
Später sagt der Vermieter:
„Im Vertrag stand eine Miete von 900 Euro!“
Herr Klein sagt:
„Nein, es waren 800 Euro.“

Mit BCAFS ist das leicht zu klären:
Version 1 vom Vertrag ist noch da.
Mit Datum.
Mit Finger·abdruck.
Niemand kann Version 1 nachträglich ändern.

---

## Das History Book – das Geschichts·buch

**History Book** ist Englisch.
Das spricht man so: Hiss·to·ri Buck.
Auf Deutsch heißt das: Geschichts·buch.

Im Geschichts·buch steht alles,
was mit einer Datei passiert ist.
Das Geschichts·buch steht auf der Block·chain.

Es gibt 6 Arten von Einträgen:

| Eintrag | Bedeutung |
|---|---|
| CREATE_OBJECT | Eine Datei wurde **angelegt**. |
| UPDATE_OBJECT | Es gibt eine **neue Version**. |
| TRANSFER_OBJECT | Die Datei hat einen **neuen Besitzer**. |
| GRANT_ACCESS | Jemand **darf** die Datei jetzt sehen. |
| REVOKE_ACCESS | Jemand darf die Datei **nicht mehr** sehen. |
| DELETE_OBJECT | Die Datei wurde **gelöscht**. |

Das Geschichts·buch beantwortet die Frage:

> Was gibt es?

### Geschichte: Das Grund·buch

Familie Weber kauft ein Haus.
Der Notar schreibt den Kauf ins Grund·buch.
Im Grund·buch steht auch:
Wer hat das Haus vorher besessen?
Und davor?
Bis zurück zum Bau des Hauses.

Das Geschichts·buch von BCAFS ist wie ein Grund·buch.
Aber für Dateien.
Und ohne Gang zum Amt.

---

## Wem gehört eine Datei?

Bei BCAFS gehört eine Datei der Person,
die im Geschichts·buch als Besitzer steht.

Wer die Datei auf dem Computer hat,
ist **nicht** automatisch der Besitzer.

Besitz entsteht aus 3 Dingen:

1. einer **Unterschrift**
2. dem **Geschichts·buch**
3. dem **aktuellen Stand**

Die Unterschrift ist eine digitale Unterschrift.
Man macht sie mit einem geheimen Schlüssel.
Nur der Besitzer hat diesen Schlüssel.

### Geschichte: Das Fahrrad vom Flohmarkt

Tim verkauft sein Fahrrad an Sara.
Beide unterschreiben einen Kauf·vertrag.
Ab jetzt gehört das Fahrrad Sara.

Eine Woche später leiht Tim sich das Fahrrad aus.
Tim fährt damit.
Aber es gehört trotzdem Sara.
Denn der Kauf·vertrag sagt das.

Bei BCAFS ist es genauso:
Wer die Datei gerade hat, ist egal.
Wichtig ist das Geschichts·buch.

---

## Wer darf eine Datei sehen?

Der Besitzer bestimmt:
Wer darf die Datei sehen?
Der Besitzer kann die Erlaubnis geben.
Und der Besitzer kann die Erlaubnis wieder weg·nehmen.
Beides steht im Geschichts·buch.

### Geschichte: Der Schlüssel für die Nachbarin

Herr Öztürk fährt in den Urlaub.
Er gibt der Nachbarin Frau Lang einen Schlüssel.
Frau Lang gießt die Blumen.

Nach dem Urlaub sagt Herr Öztürk:
„Danke, ich brauche den Schlüssel zurück.“

Bei einem echten Schlüssel ist das schwierig.
Vielleicht hat Frau Lang den Schlüssel nach·machen lassen.

Bei BCAFS ist das einfacher:
Herr Öztürk schreibt ins Geschichts·buch:
„Frau Lang darf nicht mehr hinein.“
Ab jetzt passt der Schlüssel nicht mehr.

---

## Das Interest Book – das Wunsch·buch

**Interest Book** ist Englisch.
Das spricht man so: Int·rest Buck.
Auf Deutsch heißt das ungefähr: Wunsch·buch.

Im Wunsch·buch steht:
Wer braucht **gerade** welche Datei?

Das Wunsch·buch ist anders als das Geschichts·buch:

- Das Geschichts·buch vergisst nie.
- Das Wunsch·buch vergisst schnell.

Ein Wunsch gilt nur kurze Zeit.
Danach muss man den Wunsch erneuern.
Sonst verschwindet der Wunsch von allein.

Das Wunsch·buch beantwortet die Frage:

> Was wird gerade gebraucht?

### Geschichte: Die Brötchen beim Bäcker

Samstag früh beim Bäcker.
Ein Kunde ruft: „Haben Sie noch Mohn·brötchen?“
Die Verkäuferin ruft nach hinten:
„Wir brauchen noch Mohn·brötchen!“

Eine Stunde später ist der Kunde weg.
Niemand braucht mehr Mohn·brötchen.
Also backt der Bäcker auch keine mehr.

So arbeitet das Wunsch·buch:
Ein Wunsch ist nur wichtig, solange ihn jemand hat.

---

## Ist die Information noch frisch?

Bei BCAFS hat jede Information ein Haltbarkeits·datum.
Eine Information kann sein:

| Zustand | Bedeutung |
|---|---|
| frisch | Die Information ist aktuell. |
| alt | Die Information ist vielleicht nicht mehr aktuell. |
| wartend | Eine Änderung ist unterwegs. |
| abgelaufen | Die Information gilt nicht mehr. |

So benutzt niemand aus Versehen alte Informationen.

### Geschichte: Die Milch im Kühl·schrank

Paul nimmt die Milch aus dem Kühl·schrank.
Er schaut auf das Datum.
Die Milch ist seit 2 Wochen abgelaufen.
Paul trinkt die Milch nicht.

BCAFS schaut auch immer auf das Datum.
Ist eine Erlaubnis abgelaufen?
Dann gilt sie nicht mehr.

---

## Bezahlen für eine Datei

Man kann BCAFS mit Bezahlen verbinden.
Dann gilt:

```text
Ich möchte etwas
↓
Ich bezahle
↓
Ich bekomme die Erlaubnis
↓
Ich darf die Datei sehen
```

Es gibt verschiedene Arten:

- Die Datei ist **kostenlos**.
- Man bezahlt für **einmal** Ansehen.
- Man bezahlt für eine **bestimmte Zeit**.
- Man **kauft** die Datei und wird Besitzer.

Mit Bitcoin SV kann man auch sehr kleine Beträge bezahlen.
Zum Beispiel weniger als einen Cent.

### Geschichte: Das Kino·ticket

Frau Hoffmann kauft ein Kino·ticket.
Mit dem Ticket darf sie den Film einmal sehen.
Sie kauft den Film nicht.
Der Film gehört weiter dem Film·studio.

Bei BCAFS geht das genauso.
Nur ohne Papier·ticket.
Das Ticket ist ein Eintrag mit Unterschrift.

---

## Wer bin ich?

BCAFS muss wissen: Wer sind Sie?
BCAFS schreibt aber nicht vor, **wie** Sie das zeigen.

Mögliche Wege:

- ein **Passkey** – das ist ein Schlüssel im Handy
- der **Personal·ausweis** mit Online-Funktion
- ein **Wallet-Schlüssel** – das ist ein Schlüssel für digitales Geld
- ein **Zertifikat** von der Firma

Dazu gibt es das Projekt **SESAM**.
SESAM verbindet 3 Dinge:

1. eine Liste mit geheimen Wörtern
2. Ihren Körper – zum Beispiel den Finger·abdruck
3. ein Sicherheits·gerät – zum Beispiel einen Schlüssel für den USB-Anschluss

Nur alle 3 zusammen öffnen die Tür.
Wie bei einem Bank·tresor mit 3 Schlössern.

---

## Daten·schutz: Zeigen statt verraten

BCAFS hat eine einfache Regel:

> Nachweisen statt offenlegen.

Das heißt:
Man beweist etwas.
Aber man verrät dabei nicht alles.

Auf der Block·chain stehen nur:

- Finger·abdrücke von Dateien
- Unterschriften
- Besitz·nachweise

**Nicht** auf der Block·chain stehen:

- Namen und Adressen
- der Inhalt von Dokumenten
- geheime Informationen

### Geschichte: Der Ausweis an der Kasse

Max ist 19 Jahre alt.
Max kauft eine Flasche Wein.
Die Kassiererin will den Ausweis sehen.
Sie will nur wissen: Ist Max schon 18?

Auf dem Ausweis steht aber noch viel mehr:
die Adresse, die Größe, die Augen·farbe.
Das geht die Kassiererin eigentlich nichts an.

BCAFS möchte es besser machen:
Max zeigt nur den Beweis „über 18“.
Mehr nicht.

---

## Alles auf einen Blick

| Frage | Wer antwortet? |
|---|---|
| Was gibt es? | das Geschichts·buch (History Book) |
| Was wird gerade gebraucht? | das Wunsch·buch (Interest Book) |
| Was ist wahr? | die Block·chain |
| Wo liegen die Daten? | der Speicher |
| Wie funktioniert alles zusammen? | die Regeln von BCAFS |

---

## Wie weit ist BCAFS?

BCAFS ist noch in der Entwicklung.
Der Stand heißt: **Alpha 0.1**.
Das bedeutet: Es ist ein früher Entwurf.

Fertig sind:

- die Idee
- viele Regeln
- erste Rechen·beispiele zum Prüfen

Noch nicht fertig ist:
ein Programm, das man benutzen kann.

Die Regeln heißen bei BCAFS **RFC**.
Das ist eine Abkürzung.
Sie steht für: **R**equest **f**or **C**omments.
Auf Deutsch: Bitte um Meinungen.
Jeder darf die Regeln lesen und Vorschläge machen.

Die Regeln finden Sie im Ordner [RFC](../RFC/readme.md).
Die ausführliche Beschreibung finden Sie in der [README](../README.md).
