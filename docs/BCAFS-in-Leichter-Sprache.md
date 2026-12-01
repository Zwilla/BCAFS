# BCAFS in Leichter Sprache

Dieser Text erklärt BCAFS.
Der Text ist in Leichter Sprache.
Die Geschichten im Text sind Beispiele aus dem Alltag.
Die Personen in den Geschichten sind ausgedacht.

Der Text hat 2 Teile.
Das ist Teil 1.
Hier geht es zu [Teil 2](BCAFS-in-Leichter-Sprache-Teil-2.md).

---

## Wer sind Alice und Bob?

In der Computer·sicherheit gibt es eine alte Tradition.
Man erklärt Dinge immer mit denselben Personen.
Die Personen heißen Alice und Bob.
Das spricht man so: Ä·lis und Bobb.
Jede Person hat eine feste Rolle.
So weiß man sofort, wer gut ist und wer etwas Böses vorhat.

| Name | Rolle |
|---|---|
| **Alice** | Sie möchte etwas sicher erledigen. |
| **Bob** | Er ist Alices Partner. |
| **Carol** und **Dave** | Sie sind weitere Freunde. Sie helfen mit. |
| **Eve** | Sie lauscht heimlich. Sie möchte Geheimnisse mit·hören. |
| **Mallory** | Er ist ein Betrüger. Er verändert Dinge heimlich. |
| **Trent** | Ihm vertrauen alle. Zum Beispiel ein Notar. |
| **Peggy** | Sie möchte etwas beweisen. |
| **Victor** | Er prüft den Beweis. |

Diese Personen treffen Sie in den Geschichten.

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

Bob ist Kassen·wart im Kleingarten·verein.
Er schreibt jede Einnahme in ein Buch.
Mit Kugel·schreiber.
Jede Seite hat eine Nummer.

Eines Tages sagt Alice:
„Ich habe meinen Beitrag bezahlt!“
Bob schaut ins Buch.
Da steht es: 12. März, Alice, 30 Euro.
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

Alice hat ein Auto.
Das Auto steht in der Garage.
Der Fahrzeug·brief liegt im Ordner.

Die Garage ist der **Speicher**.
Der Fahrzeug·brief ist die **Wahrheit**:
Dort steht, wem das Auto gehört.

Alice kann das Auto in eine andere Garage stellen.
Zum Beispiel in die Garage von Bob.
Dann gehört das Auto trotzdem Alice.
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

Alice hat ein berühmtes Kuchen·rezept.
Sie schickt das Rezept an Bob.
Unterwegs ändert Mallory heimlich das Rezept:
Statt 200 Gramm Zucker steht jetzt 2000 Gramm da.

Alice hat Bob aber auch den Finger·abdruck vom Rezept geschickt.
Bob berechnet den Finger·abdruck vom Rezept selbst.
Die beiden Finger·abdrücke sind verschieden.
Bob weiß sofort:
Jemand hat das Rezept verändert.
Bob backt den Kuchen nicht.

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

### Geschichte: Eve lauscht

Alice schickt Bob ein Stück von ihrem Tage·buch.
Eve ist neugierig.
Eve fängt das Stück unterwegs ab.
Aber Eve sieht nur Buchstaben·salat.
Nur Bob hat den passenden Schlüssel.
Eve hat Pech gehabt.

### Geschichte: Der Umzug

Dave zieht um.
Die Möbel passen nicht in einem Stück in den Umzugs·wagen.
Also baut Dave den Schrank auseinander.
Jedes Teil bekommt einen Aufkleber mit einer Nummer.
Dazu schreibt Dave eine Liste:
„Teil 1 bis Teil 12 sind der Kleider·schrank.“

Carol hilft beim Tragen.
In der neuen Wohnung bauen Dave und Carol alles wieder zusammen.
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

Alice und Bob haben geheiratet.
Das schönste Foto schicken sie an alle Freunde.
Jetzt hat jeder eine Kopie.
Carol schneidet das Foto zu.
Dave macht es schwarz-weiß.
Nach einem Jahr gibt es 15 verschiedene Fotos.
Keiner weiß mehr: Wie sah das echte Foto aus?

Mit BCAFS gibt es das Original nur einmal.
Alle schauen auf dasselbe Foto.
Ändert Carol etwas, entsteht eine **neue Version**.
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

Bob mietet eine Wohnung von Mallory.
Später sagt Mallory:
„Im Vertrag stand eine Miete von 900 Euro!“
Bob sagt:
„Nein, es waren 800 Euro.“

Mit BCAFS ist das leicht zu klären:
Version 1 vom Vertrag ist noch da.
Mit Datum.
Mit Finger·abdruck.
Auch Mallory kann Version 1 nicht nachträglich ändern.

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

Alice und Bob kaufen ein Haus von Dave.
Trent ist Notar.
Trent schreibt den Kauf ins Grund·buch.
Im Grund·buch steht auch:
Wer hat das Haus vorher besessen?
Und davor?
Bis zurück zum Bau des Hauses.

Das Geschichts·buch von BCAFS ist wie ein Grund·buch.
Aber für Dateien.
Und ohne Gang zum Amt.
Bei BCAFS müssen Alice und Bob nicht einer einzelnen Person vertrauen.
Viele Computer passen gemeinsam auf das Geschichts·buch auf.


---

**Weiter lesen:** [Teil 2 – Besitz, Freigaben, Wunsch·buch, Bezahlen, Daten·schutz](BCAFS-in-Leichter-Sprache-Teil-2.md)
