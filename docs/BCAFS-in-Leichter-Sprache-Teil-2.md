# BCAFS in Leichter Sprache – Teil 2

Das ist Teil 2.
Hier geht es zu [Teil 1](BCAFS-in-Leichter-Sprache.md).
In Teil 1 stellen wir auch Alice, Bob und die anderen vor.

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

Bob verkauft sein Fahrrad an Alice.
Beide unterschreiben einen Kauf·vertrag.
Ab jetzt gehört das Fahrrad Alice.

Eine Woche später leiht Bob sich das Fahrrad aus.
Bob fährt damit.
Aber es gehört trotzdem Alice.

Dann kommt Mallory.
Mallory sagt: „Das Fahrrad steht bei mir. Also gehört es mir.“
Das stimmt nicht.
Im Kauf·vertrag steht Alice.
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

Alice fährt in den Urlaub.
Sie gibt der Nachbarin Carol einen Schlüssel.
Carol gießt die Blumen.

Nach dem Urlaub sagt Alice:
„Danke, ich brauche den Schlüssel zurück.“

Bei einem echten Schlüssel ist das schwierig.
Vielleicht hat jemand den Schlüssel heimlich nach·gemacht.

Bei BCAFS ist das einfacher:
Alice schreibt ins Geschichts·buch:
„Carol darf nicht mehr hinein.“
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

Bob ist Bäcker.
Samstag früh steht Dave im Laden.
Dave ruft: „Haben Sie noch Mohn·brötchen?“
Carol verkauft im Laden.
Carol ruft nach hinten:
„Bob, wir brauchen noch Mohn·brötchen!“

Eine Stunde später ist Dave weg.
Niemand braucht mehr Mohn·brötchen.
Also backt Bob auch keine mehr.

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

Bob nimmt die Milch aus dem Kühl·schrank.
Er schaut auf das Datum.
Die Milch ist seit 2 Wochen abgelaufen.
Bob trinkt die Milch nicht.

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

Alice kauft ein Kino·ticket.
Mit dem Ticket darf sie den Film einmal sehen.
Sie kauft den Film nicht.
Der Film gehört weiter Dave.
Dave hat den Film gemacht.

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

Peggy ist 19 Jahre alt.
Peggy kauft eine Flasche Wein.
Victor sitzt an der Kasse.
Victor will den Ausweis sehen.
Er will nur wissen: Ist Peggy schon 18?

Auf dem Ausweis steht aber noch viel mehr:
die Adresse, die Größe, die Augen·farbe.
Das geht Victor eigentlich nichts an.

BCAFS möchte es besser machen:
Peggy zeigt nur den Beweis „über 18“.
Victor prüft den Beweis.
Mehr erfährt Victor nicht.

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
