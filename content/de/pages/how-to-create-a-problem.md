---
title: "So erstellst du eine Aufgabe für došašće++"
description: "Acht Regeln, ein paar Tipps und ein Rezept für deine eigene weihnachtliche Optimierungsaufgabe."
---

Eine gute došašće++-Aufgabe ist leicht zu erklären, und die ersten Punkte sind schnell geholt. Die perfekte Lösung kennt niemand, auch der Autor nicht.

Jede Aufgabe muss die acht Regeln einhalten. Die Tipps darunter sind freiwillig. Unsere besten Aufgaben haben fast alle befolgt.

## So sieht eine Aufgabe aus

Alle bekommen dieselbe Eingabedatei und schicken bis zum Ende des Wettbewerbs eine Antwort als Text. Eine öffentliche Formel macht aus der Antwort Punkte, von 1 bis 100.000. Geprüft wird nur die Antwort, also ist jede Sprache und jedes Werkzeug erlaubt. Auch Stift und Papier.

## Acht Regeln

::advent-rule{n="1" title="Eine Weihnachtsgeschichte"}
Weihnachtsmann, Wichtel, Advent in Zagreb, Lichterketten, Sarma, Fritule. Die Geschichte soll helfen, sich die Regeln zu merken.
::

::advent-rule{n="2" title="Niemand kennt die beste Antwort"}
Es gibt zu viele mögliche Antworten, um alle auszuprobieren, und fertige Solver dürfen die perfekte nicht finden. Wenn du deine Aufgabe an einem Abend komplett löst, schaffen das auch alle anderen.
::

::advent-rule{n="3" title="Jede saubere Antwort zählt"}
Eine Antwort im richtigen Format bringt immer Punkte. Statt harter Grenzen gibt es Strafen, die die Punkte senken.
::

::advent-rule{n="4" title="Ein genaues Format"}
Ein- und Ausgabe sind bis zum letzten Leerzeichen beschrieben. Die Aufgabe sagt, wie viele Zeilen es gibt, was in jeder steht und in welchem Bereich die Zahlen liegen. Anfänger lesen und schreiben sie in ein paar Zeilen Code.
::

::advent-rule{n="5" title="Öffentliche Formel und Tester"}
Die Punkteformel steht in der Aufgabe. Dazu gibt es einen Tester, mit dem jeder bei sich sieht, was die eigene Antwort wert ist, bevor er sie abgibt.
::

::advent-rule{n="6" title="Erste Punkte in 10 Minuten"}
Schon die einfachste Antwort, etwa alles Nullen oder Zahlen der Reihe nach, bringt echte Punkte.
::

::advent-rule{n="7" title="Mathe aus der Grundschule"}
Addieren, Multiplizieren, größte und kleinste Zahl. Dezimalzahlen sind in Ordnung, wenn die Aufgabe sagt, wie gerundet wird.
::

::advent-rule{n="8" title="Es geht immer besser"}
Deine beste Antwort ist weit von 100.000 Punkten entfernt, und jede etwas bessere Antwort bringt etwas mehr Punkte. So bleibt die Rangliste bis zum letzten Tag in Bewegung.
::

## Tipps

- Zwei Ziele, die sich streiten. Am besten funktioniert eine Summe plus der schlimmste Fall, z. B. das Glück aller Wichtel zusammen und das Glück des unglücklichsten Paars. Die Summe ist leicht zu verbessern. Gleichzeitig das unglücklichste Paar zu retten ist viel schwerer.
- Kleine Änderung, schnelle Bewertung. Wenn ein Tausch zweier Wichtel nur ihre Nachbarn betrifft, kann ein Programm Millionen Änderungen pro Sekunde ausprobieren.
- Eine Antwort in einer Zeile. Eine Buchstabenfolge oder eine Zahlenliste. Weniger Verschachtelung heißt weniger Fehler.
- Eine kleine Eingabedatei. Bis etwa 300 KB.
- Kurze Geschichte, kleines Beispiel. Höchstens 150 Wörter Geschichte und ein winziges, vollständig durchgerechnetes Beispiel.
- Frische Augen. Gib die Aufgabe jemandem, der sie nicht kennt. Wenn er allein aus dem Text eine gültige Antwort baut, ist der Text gut.
- Versuch, sie zu knacken. Greif die Aufgabe einen Abend lang mit fertigen Werkzeugen wie CP-SAT, Gurobi und LKH an. Kommen sie nah ans Perfekte, ändere die Aufgabe.

## Aus dem Archiv

Diese haben funktioniert:

- [Priorisierte Wunschlisten (2024)](/de/2024/1). Der häufigste Buchstabe an jeder Stelle bringt sofort gute Punkte. Die am schlechtesten bediente Liste blieb bis zum Ende schwer.
- [Das große Weihnachtswichtel-Foto (2025)](/de/2025/1). Jede Aufstellung ist gültig, und ein Tausch ist schnell. Das unglücklichste Paar war schwer zu retten.

Diese nicht:

- [Die Schlitten des Weihnachtsmanns (2025)](/de/2025/2). Ein Ziel, und eine einfache Suche kam in Sekunden fast ans Perfekte. Die Nachkommastellen entschieden die Rangliste.
- [Wichtel (2023)](/de/2023/3). Die beste Strategie war fast eine Formel, die ersten drei lagen nahezu gleichauf.
- [Die Geschenkzustellung des Weihnachtsmanns (2025)](/de/2025/3). Die Antwort war verschachtelt, das zweite Ziel gab es gratis, und ein überladener Schlitten brachte 0.
- [Advent in Zagreb (2024)](/de/2024/2). Es gab keine öffentliche Formel und keinen Tester. Nur 11 Teilnehmende kamen ins Ziel.

## Wo du Ideen findest

In vielen Situationen rund um Weihnachten steckt ein schweres Problem.

- Buden am Adventsmarkt. Wer steht neben wem, wenn sich manche Nachbarn mögen und manche nicht ausstehen können.
- Die Route des Weihnachtsmanns. Eine normale Route, nur dauert Linksabbiegen länger.
- Ein Ofen, hundert Bestellungen. Jeder Temperaturwechsel kostet Zeit, und die Kuchen müssen pünktlich fertig sein.
- Grüne Welle. Ampeln so takten, dass die Schlitten möglichst wenig warten.
- Schlittenfunk. Viele Schlitten teilen sich wenige Kanäle, und Nachbarn stören sich.
- Lebkuchenmosaik. Ein Porträt des Weihnachtsmanns aus Tausenden Lebkuchen in verschiedenen Farbtönen.

Kaggle veranstaltet jedes Jahr einen Santa-Wettbewerb mit ähnlichen Aufgaben.

## Rezept

Zutaten:

- die Aufgabe auf Kroatisch (.md) mit Geschichte, Eingabe, Ausgabe, Bewertung und kleinem Beispiel
- `input.txt` und der Generator, der sie erzeugt (fester Seed)
- `tester.py`, das Eingabe und Antwort liest, alles prüft und die Punkte in unter einer Sekunde ausgibt
- ein Titelbild
- Notizen dazu, was du probiert hast (einfachste, gierige, beste Lösung) und wie viele Punkte es gab

Zubereitung:

1. Beschreib die Idee in einem Absatz. Schreib die Geschichte auf, wie eine Antwort aussieht und was bewertet wird.
2. Bau einen Prototyp: Generator, Tester und drei Lösungen (einfachste, gierige, Simulated Annealing).
3. Versuch, sie zu knacken, und stimm die Bewertung ab, bis sie fair ist.
4. Schreib die Aufgabe und zeig sie frischen Augen.
5. Schick alles an [dosasce@xfer.hr](mailto:dosasce@xfer.hr).
