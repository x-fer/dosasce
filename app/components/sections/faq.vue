<template>
  <SectionsBlock id="faq" title="ČESTO POSTAVLJANA PITANJA">
    <UiAccordion>
      <UiAccordionItem value="kako" title="Kako natjecanje funkcionira?">
        Svakih šest dana otvara se jedan novi zadatak, a svaki zadatak možete
        rješavati 20 dana od njegova otvaranja. Rješenja predajete na
        Kontestisu.
      </UiAccordionItem>

      <UiAccordionItem
        value="vrijeme"
        title="U kojoj su vremenskoj zoni navedena vremena?"
      >
        Sva vremena na stranici navedena su po zagrebačkom, odnosno bečkom
        vremenu (CET, UTC+1).
      </UiAccordionItem>

      <UiAccordionItem value="tko" title="Tko se može natjecati?">
        Svatko, bez obzira na dob i iskustvo. Natjecanje je pojedinačno, timovi
        nisu dozvoljeni.
      </UiAccordionItem>

      <UiAccordionItem
        value="zagreb"
        title="Nisam iz Zagreba, mogu li svejedno sudjelovati?"
      >
        Naravno! Natjecanje se u potpunosti održava online. Dodjela je uživo u
        Zagrebu, ali ako osvojiš neku od nagrada, a ne možeš doći, oko
        preuzimanja ćemo se dogovoriti naknadno.
      </UiAccordionItem>

      <UiAccordionItem value="prijava" title="Kako se prijaviti?">
        Prijaviti se možete Kontestis računom (putem Googlea ili AAI@EduHr) u
        bilo kojem trenutku tijekom trajanja natjecanja. Rješenja predajete na
        Kontestisu, gumbom „Predaj na Kontestisu” na stranici zadatka.
      </UiAccordionItem>

      <UiAccordionItem value="pocetak" title="Kako početi?">
        Predajte bilo koje ispravno rješenje, a zatim ga postupno poboljšavajte.
        Proučite strukturu ulaza, isprobajte različite ideje i usporedite ih.
        Najveći skokovi obično dolaze iz nove ideje, a ne iz duljeg izvršavanja
        programa.
      </UiAccordionItem>

      <UiAccordionItem value="kategorije" title="Koje kategorije postoje?">
        Postoje kategorije <strong>škola</strong> (osnovna i srednja),
        <strong>preddiplomski</strong>, <strong>diplomski</strong> i
        <strong>otvorena</strong>. Otvorena kategorija obuhvaća sve koji
        trenutno nisu u školi ili ne studiraju.
      </UiAccordionItem>

      <UiAccordionItem value="odabir" title="Kako mogu odabrati kategoriju?">
        Nakon prijave kategoriju odabireš na stranici
        <UiAnchor href="/category">Kategorija</UiAnchor>. Kategorija se bira
        jednom godišnje i nakon odabira se više ne može promijeniti. Sudionici
        bez odabrane kategorije ne prikazuju se na ljestvicama.
      </UiAccordionItem>

      <UiAccordionItem
        value="provjera"
        title="Kako osiguravamo da se sudionici natječu u svojoj kategoriji?"
      >
        Nemamo sustav za provjeru identiteta ili statusa učenika i studenata.
        Tijekom dodjele nagrada očekujemo dokaz da sudionik pripada kategoriji u
        kojoj je sudjelovao. Ako se natječete u kategoriji koja vam ne pripada,
        nagradu nećete moći preuzeti.
      </UiAccordionItem>

      <UiAccordionItem value="zadaci" title="Kakve zadatke mogu očekivati?">
        Svi zadaci su NP-teški optimizacijski problemi u božićnom ruhu. Svi
        dobivaju isti ulaz i predaju rješenje kao tekst. Svako ispravno rješenje
        se prihvaća, a bolja rješenja donose više bodova. Mogućih rješenja ima
        previše da bi se sva isprobala. Najbolje rješenje ne zna nitko, pa ni
        mi. Cilj je osmisliti algoritam koji pronalazi što bolje rješenje.
        Zadatke iz prošlih godina možete pogledati u našoj
        <UiAnchor href="/archive">arhivi</UiAnchor>.
      </UiAccordionItem>

      <UiAccordionItem value="ml" title="Trebam li znati strojno učenje?">
        Ne. Pišete pametne algoritme pretraživanja, ne trenirate modele. Za
        početak su dovoljne osnove programiranja i znatiželja.
      </UiAccordionItem>

      <UiAccordionItem
        value="jezici"
        title="Koji se programski jezici ili tehnologije mogu koristiti na natjecanju?"
      >
        Možete koristiti bilo koji programski jezik ili alternativnu metodu
        rješavanja, ovisno o zadatku. Zadaci provjeravaju samo output rješenja
        pa možete koristiti bilo koji alat koji vas dovede do ispravnog
        rezultata.
      </UiAccordionItem>

      <UiAccordionItem value="ai" title="Smijem li koristiti AI alate?">
        Da, možete koristiti bilo koji AI alat.
      </UiAccordionItem>

      <UiAccordionItem value="bodovanje" title="Kako se boduje rješenje?">
        Svaki zadatak ima javno objavljenu formulu i checker koji možete
        pokrenuti lokalno. Ispravno rješenje donosi od 1 do 100 000 bodova.
        Neispravno rješenje (krivi format ili prekršeno pravilo) donosi 0
        bodova.
      </UiAccordionItem>

      <UiAccordionItem
        value="najbolje"
        title="Računa li se zadnje ili najbolje predano rješenje?"
      >
        Računa se najbolje rješenje za svaki zadatak, pa vam lošiji novi pokušaj
        nikad ne može naštetiti.
      </UiAccordionItem>

      <UiAccordionItem
        value="izjednaceni"
        title="Što ako dvoje natjecatelja ima isti broj bodova?"
      >
        Bolje je plasiran onaj tko je taj rezultat predao ranije.
      </UiAccordionItem>

      <UiAccordionItem value="rang" title="Što se prikazuje na ljestvici?">
        Ime i prezime te broj bodova. Ništa drugo ne objavljujemo.
      </UiAccordionItem>

      <UiAccordionItem value="nagrade" title="Tko može osvojiti nagradu?">
        Nagrade mogu osvojiti sudionici unutar kategorija
        <strong>škola</strong>, <strong>preddiplomski</strong> i
        <strong>diplomski</strong>. Sudionici u
        <strong>otvorenoj</strong> kategoriji mogu sudjelovati, ali ne mogu
        osvojiti nagradu.
      </UiAccordionItem>

      <UiAccordionItem
        value="pomoc"
        title="Imam ideju za zadatak / Htio bih pomoći u organizaciji natjecanja"
      >
        Uvijek volimo entuzijazam. Ako imaš ideju za zadatak, molim te pogledaj
        upute
        <UiAnchor href="/how-to-create-a-problem">ovdje</UiAnchor>. Ako želiš
        pomoći u organizaciji natjecanja, slobodno nam se obrati na e-mail
        <UiAnchor href="mailto:dosasce@xfer.hr">dosasce@xfer.hr</UiAnchor>.
        Izvorni kod za došašće++ također možeš pronaći na GitHubu:
        <UiAnchor href="https://github.com/x-fer/dosasce"
          >github.com/x-fer/dosasce</UiAnchor
        >.
      </UiAccordionItem>
    </UiAccordion>
  </SectionsBlock>
</template>
