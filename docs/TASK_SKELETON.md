~~~mdx
import CoverImage from "@/components/ui/cover-image";
import InputChecker from "@/components/widgets/input-checker";

<CoverImage src="/problem-assets/{year}/{n}/cover.png" alt="{opis slike}" />

# {Naslov zadatka}

{Priča, ≤ 150 riječi. Tko, što i zašto, u božićnom ruhu.}

{Zadatak u jednoj rečenici: što tvoj odgovor bira i što treba biti što bolje.}

## Ulazni podaci

- {Veličine: broj redaka, broj vrijednosti po retku.}
- {Raspon i tip vrijednosti, razdjelnici (npr. zarez, bez razmaka).}
- {Značenje: što predstavlja vrijednost na poziciji (i, j). Indeksiranje od 1.}
- {Posebnosti: dijagonala, nesimetričnost, …}

## Izlazni podaci

{Točan format: broj redaka, broj vrijednosti po retku, raspon, razdjelnik, završni novi redak da ili ne.}

{Pravila valjanosti, potpuni popis (npr. svaki broj 1–N točno jednom).}

Primjer izlaza:
{kratak isječak}

## Bodovanje

Nevaljan odgovor = 0 bodova. Valjan odgovor = 1 do 100 000 bodova.

### {Prvi cilj, npr. Ukupna sreća} ({w₁}% bodova)

{Definicija. Decimalni međurezultati zaokružuju se na 4 decimale u svakom koraku.}<br />
Teoretski maksimum: {…}, teoretski minimum: {…}<br />
Bodovi = {formula}

### {Drugi cilj, npr. Minimalna sreća} ({w₂}% bodova)

{Definicija.}<br />
Teoretski maksimum: {…}, teoretski minimum: {…}<br />
Bodovi = {formula}

Ukupni bodovi = 1 + 99 999 × ({w₁}·q₁ + {w₂}·q₂)

## Primjer

{Mali primjer, npr. 3×3 ili 4 liste.}

### Ulaz

```txt
{…}
```

### Izlaz

```txt
{…}
```

{Izračun korak po korak: svaki cilj i konačni bodovi. Dodaj drugi valjani odgovor koji drugačije balansira ciljeve i jedan nevaljani odgovor uz objašnjenje.}

<InputChecker
  inputFileUrl="/problem-assets/{year}/{n}/input.txt"
  checkerFileUrl="/problem-assets/{year}/{n}/tester.py"
/>
~~~

Copy into `src/app/(problems)/{year}/{n}/problem/page.mdx`. Full reference: `src/app/(problems)/2025/1/problem/page.mdx`.
