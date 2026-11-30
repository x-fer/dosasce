---
title: "Kako napraviti zadatak za došašće++"
description: "Osam pravila, nekoliko savjeta i recept za vlastiti božićni optimizacijski zadatak."
---

Djedu Božićnjaku svake godine nešto zapne. Jednom su saonice pretrpane, drugi put su lampice zapetljane. Od tih nevolja nastaju zadaci za došašće++, a ako znaš još koju, pomozi nam da postane zadatak.

Dobar zadatak lako je objasniti i lako je na njemu dobiti prve bodove. Savršeno rješenje ne zna nitko, pa ni autor.

Svaki zadatak mora poštovati osam pravila. Savjeti ispod njih su neobavezni. Naši najbolji zadaci držali su se gotovo svih.

## Kako izgleda zadatak

Svi natjecatelji dobiju istu ulaznu datoteku i do kraja natjecanja šalju odgovor kao tekst. Javna formula pretvara odgovor u bodove, od 1 do 100000. Gleda se samo odgovor, pa je dopušten bilo koji jezik i alat. Može i olovka i papir.

## Osam pravila

::advent-rule{n="1" title="Božićna priča"}
Djed Božićnjak, vilenjaci, Advent u Zagrebu, lampice, sarme, fritule. Priča je tu da se pravila lakše zapamte.
::

::advent-rule{n="2" title="Nitko ne zna najbolje rješenje"}
Mogućih odgovora ima previše da bi ih itko sve isprobao, a gotovi programi ne smiju brzo doći do rezultata koji se više ne popravlja. Ako svoj zadatak riješiš do kraja u jednoj večeri, riješit će ga i drugi.
::

::advent-rule{n="3" title="Svaki uredan odgovor vrijedi"}
Odgovor u dobrom formatu uvijek donosi bodove. Umjesto zabrana koristi kazne koje smanjuju bodove.
::

::advent-rule{n="4" title="Jednostavan i jasan format"}
Ulaz i odgovor su običan tekst s jednostavno odvojenim vrijednostima. Zadatak kaže koliko ima redaka i stupaca, što je što i u kojem su rasponu brojevi, bez nepotrebnih posebnih pravila. Početnik ih učita i zapiše u nekoliko redaka koda.
::

::advent-rule{n="5" title="Javna formula i tester"}
Formula za bodove piše u tekstu zadatka. Uz zadatak ide tester koji svatko pokrene kod sebe i zna koliko vrijedi njegov odgovor prije predaje.
::

::advent-rule{n="6" title="Prvi bodovi za minutu"}
Najjednostavniji odgovor, npr. sve nule ili brojevi redom, već donosi prave bodove.
::

::advent-rule{n="7" title="Matematika iz osnovne škole"}
Zbrajanje, množenje, najveći i najmanji broj. Decimalni brojevi su u redu ako tekst kaže kako se zaokružuju.
::

::advent-rule{n="8" title="Uvijek ima mjesta za bolje"}
Tvoj najbolji odgovor daleko je od 100000 bodova, a svaki malo bolji odgovor donosi malo više bodova. Tako se rang-lista miče do zadnjeg dana.
::

## Savjeti

- Ciljevi koji vuku na suprotne strane. Mogu biti dva ili više. Kad popraviš jedan, neki drugi obično ispašta. To mogu biti ukupni zbroj i najgori slučaj ili kvaliteta i cijena. Teško je sve držati dobrima u isto vrijeme.
- Mala ulazna datoteka. Najviše nekoliko MB, a manja je još bolja.
- Kratka priča, mali primjer. Priča do 150 riječi i mali primjer izračunat do kraja.
- Svježe oči. Daj tekst nekome tko zadatak nije vidio. Ako samo iz teksta napravi ispravan odgovor, tekst je dobar.
- Pokušaj ga srušiti. Provedi večer napadajući zadatak gotovim alatima kao što su CP-SAT, Gurobi i LKH. Ako brzo dođu do rezultata koji se više ne popravlja, zadatak je praktički riješen i treba ga promijeniti.

## Iz arhive

Ovo je dobro radilo:

- [Prioritetne liste želja (2024)](/2024/1). Najčešće slovo na svakom mjestu odmah daje dobre bodove, a najgore poslužena lista ostala je izazov do kraja.
- [Velika Božićna Patuljasta Fotografija (2025)](/2025/1). Svaki raspored vrijedi i zamjena dvaju patuljaka je brza, a najnesretniji par nije se dao lako spasiti.

Ovo bismo danas napravili drukčije:

- [Djedove saonice (2025)](/2025/2). S jednim ciljem pretraga je brzo došla blizu najboljeg rezultata, pa su poredak odlučile decimale. Drugi cilj bi više razdvojio natjecatelje.
- [Vilenjaci (2023)](/2023/3). Najbolja strategija bila je blizu formule, pa je vrh rang-liste bio vrlo tijesan.
- [Dostava poklona Djeda Mraza (2025)](/2025/3). Jednostavniji oblik odgovora i kazna umjesto 0 bodova za pretrpane saonice olakšali bi natjecateljima.
- [Advent u Zagrebu (2024)](/2024/2). S javnom formulom i testerom više bi natjecatelja došlo do kraja.

## Gdje tražiti ideje

Uzmi bilo koji težak problem iz bilo kojeg područja. Može biti iz kemije, biologije, fizike, prometa, glazbe ili bilo čega drugog. Onda se poigraj i obuci ga u božićno ruho. Neobični spojevi često ispadnu najbolji zadaci.

## Recept

Sastojci:

- tekst zadatka (.md) s pričom, ulazom, izlazom, bodovanjem i malim primjerom
- `input.txt` i generator koji ga napravi (fiksni seed)
- `tester.py` koji učita ulaz i odgovor, provjeri sve i ispiše bodove za manje od sekunde
- naslovna slika
- bilješke o tome što si probao (najjednostavnije, greedy, najbolje) i koliko je bodova dalo

Postupak:

1. Opiši ideju u jednom odlomku. Napiši priču, kako izgleda odgovor i što se boduje.
2. Napravi prototip: generator, tester i tri rješenja (najjednostavnije, greedy, simulated annealing).
3. Pokušaj ga srušiti i podesi bodovanje dok nije pošteno.
4. Napiši tekst i daj ga svježim očima.
5. Pošalji sve na [dosasce@xfer.hr](mailto:dosasce@xfer.hr).

Jedva čekamo tvoju ideju. Vilenjaci su već skuhali čaj i čekaju tvoj mail. 🎄
