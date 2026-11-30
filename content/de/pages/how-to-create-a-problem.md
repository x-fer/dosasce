---
title: "So erstellst du eine Aufgabe für došašće++"
description: "Acht Regeln, ein paar Tipps und ein Rezept für deine eigene weihnachtliche Optimierungsaufgabe."
---

Beim Weihnachtsmann geht jedes Jahr etwas schief. Mal sind die Schlitten überladen, mal sind die Lichterketten verheddert. Aus diesen Pannen werden die Aufgaben für došašće++, und wenn du noch eine kennst, hilf uns, eine Aufgabe daraus zu machen.

Eine gute Aufgabe ist leicht zu erklären, und die ersten Punkte sind schnell geholt. Die perfekte Lösung kennt niemand, auch der Autor nicht.

Jede Aufgabe muss die acht Regeln einhalten. Die Tipps darunter sind freiwillig. Unsere besten Aufgaben haben fast alle befolgt.

## So sieht eine Aufgabe aus

Alle bekommen dieselbe Eingabedatei und schicken bis zum Ende des Wettbewerbs eine Antwort als Text. Eine öffentliche Formel macht aus der Antwort Punkte, von 1 bis 100000. Geprüft wird nur die Antwort, also ist jede Sprache und jedes Werkzeug erlaubt. Auch Stift und Papier.

## Acht Regeln

::advent-rule{n="1" title="Eine Weihnachtsgeschichte"}
Weihnachtsmann, Wichtel, Advent in Zagreb, Lichterketten, Sarma, Fritule. Die Geschichte soll helfen, sich die Regeln zu merken.
::

::advent-rule{n="2" title="Niemand kennt die beste Antwort"}
Es gibt zu viele mögliche Antworten, um alle auszuprobieren, und fertige Solver dürfen nicht schnell ein Ergebnis erreichen, das sich nicht mehr verbessert. Wenn du deine Aufgabe an einem Abend komplett löst, schaffen das auch alle anderen.
::

::advent-rule{n="3" title="Jede saubere Antwort zählt"}
Eine Antwort im richtigen Format bringt immer Punkte. Statt harter Grenzen gibt es Strafen, die die Punkte senken.
::

::advent-rule{n="4" title="Ein einfaches, klares Format"}
Eingabe und Antwort sind einfacher Text mit klar getrennten Werten. Die Aufgabe sagt, wie viele Zeilen und Spalten es gibt, was was ist und in welchem Bereich die Zahlen liegen, ohne unnötige Sonderregeln. Anfänger lesen und schreiben sie in ein paar Zeilen Code.
::

::advent-rule{n="5" title="Öffentliche Formel und Tester"}
Die Punkteformel steht in der Aufgabe. Dazu gibt es einen Tester, mit dem jeder bei sich sieht, was die eigene Antwort wert ist, bevor er sie abgibt.
::

::advent-rule{n="6" title="Erste Punkte in einer Minute"}
Schon die einfachste Antwort, etwa alles Nullen oder Zahlen der Reihe nach, bringt echte Punkte.
::

::advent-rule{n="7" title="Mathe aus der Grundschule"}
Addieren, Multiplizieren, größte und kleinste Zahl. Dezimalzahlen sind in Ordnung, wenn die Aufgabe sagt, wie gerundet wird.
::

::advent-rule{n="8" title="Es geht immer besser"}
Deine beste Antwort ist weit von 100000 Punkten entfernt, und jede etwas bessere Antwort bringt etwas mehr Punkte. So bleibt die Rangliste bis zum letzten Tag in Bewegung.
::

## Tipps

- Ziele, die in entgegengesetzte Richtungen ziehen. Es können zwei oder mehr sein. Verbessert man eines, leidet meist ein anderes. Das können eine Summe und der schlimmste Fall sein oder Qualität und Kosten. Alle gleichzeitig gut zu halten ist schwer.
- Eine kleine Eingabedatei. Höchstens ein paar MB, kleiner ist noch besser.
- Kurze Geschichte, kleines Beispiel. Höchstens 150 Wörter Geschichte und ein winziges, vollständig durchgerechnetes Beispiel.
- Frische Augen. Gib die Aufgabe jemandem, der sie nicht kennt. Wenn er allein aus dem Text eine gültige Antwort baut, ist der Text gut.
- Versuch, sie zu knacken. Greif die Aufgabe einen Abend lang mit fertigen Werkzeugen wie CP-SAT, Gurobi und LKH an. Erreichen sie schnell ein Ergebnis, das sich nicht mehr verbessert, ist die Aufgabe praktisch gelöst und muss geändert werden.

## Aus dem Archiv

Was gut funktioniert hat:

- [Priorisierte Wunschlisten (2024)](/de/2024/1). Der häufigste Buchstabe an jeder Stelle bringt sofort gute Punkte, und die am schlechtesten bediente Liste blieb bis zum Ende eine Herausforderung.
- [Das große Weihnachtswichtel-Foto (2025)](/de/2025/1). Jede Aufstellung ist gültig und ein Tausch geht schnell, aber das unglücklichste Paar war schwer zu retten.

Was wir heute anders machen würden:

- [Die Schlitten des Weihnachtsmanns (2025)](/de/2025/2). Mit einem Ziel kam die Suche schnell nah ans beste Ergebnis, also entschieden die Nachkommastellen die Rangliste. Ein zweites Ziel hätte die Teilnehmenden stärker getrennt.
- [Wichtel (2023)](/de/2023/3). Die beste Strategie war nah an einer Formel, deshalb war die Spitze der Rangliste sehr eng.
- [Die Geschenkzustellung des Weihnachtsmanns (2025)](/de/2025/3). Ein einfacheres Antwortformat und eine Strafe statt 0 Punkten für einen überladenen Schlitten hätten es den Teilnehmenden leichter gemacht.
- [Advent in Zagreb (2024)](/de/2024/2). Mit öffentlicher Formel und Tester wären mehr Teilnehmende bis zum Ende gekommen.

## Wo du Ideen findest

Nimm ein beliebiges schweres Problem aus einem beliebigen Gebiet. Es kann aus Chemie, Biologie, Physik, Verkehr, Musik oder sonst woher kommen. Dann spiel damit und verpack es weihnachtlich. Ungewöhnliche Kombinationen ergeben oft die besten Aufgaben.

## Rezept

Zutaten:

- die Aufgabe (.md) mit Geschichte, Eingabe, Ausgabe, Bewertung und kleinem Beispiel
- `input.txt` und der Generator, der sie erzeugt (fester Seed)
- `tester.py`, das Eingabe und Antwort liest, alles prüft und die Punkte in unter einer Sekunde ausgibt
- ein Titelbild
- Notizen dazu, was du probiert hast (einfachste Lösung, Greedy, beste Lösung) und wie viele Punkte es gab

Zubereitung:

1. Beschreib die Idee in einem Absatz. Schreib die Geschichte auf, wie eine Antwort aussieht und was bewertet wird.
2. Bau einen Prototyp: Generator, Tester und drei Lösungen (einfachste Lösung, Greedy, Simulated Annealing).
3. Versuch, sie zu knacken, und stimm die Bewertung ab, bis sie fair ist.
4. Schreib die Aufgabe und zeig sie frischen Augen.
5. Schick alles an [dosasce@xfer.hr](mailto:dosasce@xfer.hr).

Wir freuen uns auf deine Idee. Die Wichtel haben schon Tee gekocht und warten auf deine Mail. 🎄
