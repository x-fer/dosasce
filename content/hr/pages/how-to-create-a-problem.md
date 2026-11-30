---
title: "Kako napraviti zadatak za došašće++"
description: "Osam pravila, nekoliko savjeta i recept za vlastiti božićni optimizacijski zadatak."
---

Dobar zadatak za došašće++ lako je objasniti i lako je na njemu dobiti prve bodove. Savršeno rješenje ne zna nitko, pa ni autor.

Svaki zadatak mora poštovati osam pravila. Savjeti ispod njih su neobavezni. Naši najbolji zadaci držali su se gotovo svih.

## Kako izgleda zadatak

Svi natjecatelji dobiju istu ulaznu datoteku i do kraja natjecanja šalju odgovor kao tekst. Javna formula pretvara odgovor u bodove, od 1 do 100 000. Gleda se samo odgovor, pa je dopušten bilo koji jezik i alat. Može i olovka i papir.

## Osam pravila

::advent-rule{n="1" title="Božićna priča"}
Djed Božićnjak, vilenjaci, Advent u Zagrebu, lampice, sarme, fritule. Priča je tu da se pravila lakše zapamte.
::

::advent-rule{n="2" title="Nitko ne zna najbolje rješenje"}
Mogućih odgovora ima previše da bi ih itko sve isprobao, a gotovi programi ne smiju doći do savršenog. Ako svoj zadatak riješiš do kraja u jednoj večeri, riješit će ga i drugi.
::

::advent-rule{n="3" title="Svaki uredan odgovor vrijedi"}
Odgovor u dobrom formatu uvijek donosi bodove. Umjesto zabrana koristi kazne koje smanjuju bodove.
::

::advent-rule{n="4" title="Točan format"}
Ulaz i izlaz opisani su do zadnjeg razmaka. Piše koliko ima redaka, što je u kojem retku i u kojem su rasponu brojevi. Početnik ih učita i zapiše u nekoliko redaka koda.
::

::advent-rule{n="5" title="Javna formula i tester"}
Formula za bodove piše u tekstu zadatka. Uz zadatak ide tester koji svatko pokrene kod sebe i zna koliko vrijedi njegov odgovor prije predaje.
::

::advent-rule{n="6" title="Prvi bodovi za 10 minuta"}
Najjednostavniji odgovor, npr. sve nule ili brojevi redom, već donosi prave bodove.
::

::advent-rule{n="7" title="Matematika iz osnovne škole"}
Zbrajanje, množenje, najveći i najmanji broj. Decimalni brojevi su u redu ako tekst kaže kako se zaokružuju.
::

::advent-rule{n="8" title="Uvijek ima mjesta za bolje"}
Tvoj najbolji odgovor daleko je od 100 000 bodova, a svaki malo bolji odgovor donosi malo više bodova. Tako se rang-lista miče do zadnjeg dana.
::

## Savjeti

- Dva cilja koja se svađaju. Najbolje radi zbroj plus najgori slučaj, npr. ukupna sreća svih vilenjaka i sreća najnesretnijeg para. Zbroj je lako popraviti. Spasiti najnesretnijeg u isto vrijeme puno je teže.
- Mala promjena, brzo bodovanje. Ako zamjena dvaju vilenjaka mijenja samo njihove susjede, program može isprobati milijune promjena u sekundi.
- Odgovor u jednom retku. Niz slova ili popis brojeva. Što manje ugniježđenja, to manje grešaka.
- Mala ulazna datoteka. Do otprilike 300 KB.
- Kratka priča, mali primjer. Priča do 150 riječi i mali primjer izračunat do kraja.
- Svježe oči. Daj tekst nekome tko zadatak nije vidio. Ako samo iz teksta napravi ispravan odgovor, tekst je dobar.
- Pokušaj ga srušiti. Provedi večer napadajući zadatak gotovim alatima kao što su CP-SAT, Gurobi i LKH. Ako se približe savršenom, promijeni zadatak.

## Iz arhive

Ovi su zadaci uspjeli:

- [Prioritetne liste želja (2024)](/2024/1). Najčešće slovo na svakom mjestu odmah daje dobre bodove. Najgore poslužena lista ostala je teška do kraja.
- [Velika Božićna Patuljasta Fotografija (2025)](/2025/1). Svaki raspored vrijedi i zamjena dvaju patuljaka je brza. Najnesretniji par nije se dao lako spasiti.

Ovi nisu:

- [Djedove saonice (2025)](/2025/2). Jedan cilj, a jednostavna pretraga za par sekundi dođe gotovo do savršenog. Poredak su odlučile decimale.
- [Vilenjaci (2023)](/2023/3). Najbolja strategija bila je gotovo formula, pa su prva tri mjesta bila skoro izjednačena.
- [Dostava poklona Djeda Mraza (2025)](/2025/3). Odgovor je bio ugniježđen, drugi cilj se dobivao besplatno, a pretrpane saonice davale su 0.
- [Advent u Zagrebu (2024)](/2024/2). Nije bilo javne formule ni testera. Do kraja je stiglo samo 11 natjecatelja.

## Gdje tražiti ideje

Puno božićnih gužvi u sebi ima težak problem.

- Kućice na Adventu. Tko stoji pored koga, ako se neki susjedi vole, a neki ne podnose.
- Djedova ruta kroz kvartove. Obična ruta, samo što skretanje lijevo traje dulje.
- Jedna pećnica, sto narudžbi. Svaka promjena temperature traje, a kolači moraju stići na vrijeme.
- Zeleni val. Kako uskladiti semafore da sanjke što manje čekaju.
- Radio veze sanjki. Puno sanjki dijeli nekoliko kanala, a susjedi se ometaju.
- Mozaik od medenjaka. Složi portret Djeda od tisuća kolačića različite boje.

Kaggle svake godine održava Santa natjecanje sa sličnim zadacima.

## Recept

Sastojci:

- tekst zadatka na hrvatskom (.md) s pričom, ulazom, izlazom, bodovanjem i malim primjerom
- `input.txt` i generator koji ga napravi (fiksni seed)
- `tester.py` koji učita ulaz i odgovor, provjeri sve i ispiše bodove za manje od sekunde
- naslovna slika
- bilješke o tome što si probao (najjednostavnije, pohlepno, najbolje) i koliko je bodova dalo

Postupak:

1. Opiši ideju u jednom odlomku. Napiši priču, kako izgleda odgovor i što se boduje.
2. Napravi prototip: generator, tester i tri rješenja (najjednostavnije, pohlepno, simulirano kaljenje).
3. Pokušaj ga srušiti i podesi bodovanje dok nije pošteno.
4. Napiši tekst i daj ga svježim očima.
5. Pošalji sve na [dosasce@xfer.hr](mailto:dosasce@xfer.hr).
