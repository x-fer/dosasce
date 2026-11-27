<script setup lang="ts">
import { currentYear } from "~/config/years";

const start = formatDate(currentYear.tasks[0]!.opensAt);
const end = formatDate(currentYear.tasks.at(-1)!.closesAt);
const awards = currentYear.awards
  ? `${formatDate(currentYear.awards.date)} na FER-u`
  : "na FER-u";
</script>

<template>
  <SectionsBlock id="about">
    <p class="intro">
      <b class="brand">došašće++</b>
      je online božićno natjecanje inspirirano omiljenim natjecanjem
      <UiAnchor href="https://adventofcode.com/">Advent of Code</UiAnchor>.
      Natjecanje se sastoji od nekoliko kola u kojima se u svakom otvara novi
      optimizacijski zadatak. Svaki zadatak
      <strong>otvoren je 20 dana.</strong> Možeš se prijaviti kao
      <strong>osnovnoškolac</strong>, <strong>srednjoškolac</strong>,
      <strong>student preddiplomskog studija</strong> ili
      <strong>student diplomskog studija</strong> te se natjecati u svojoj
      kategoriji. Dostupna je i <strong>open</strong> kategorija koja obuhvaća
      sve ostale koji ne pripadaju prethodnim kategorijama, a žele sudjelovati.
    </p>

    <p>
      Natjecanje službeno počinje <strong>{{ start }}</strong>, a završava
      <strong>{{ end }}</strong>, no priključiti se možeš u bilo kojem trenutku.
      Prijavljuješ se <strong>Kontestis</strong> računom, a rješenja predaješ na
      Kontestisu. Svečana dodjela nagrada i druženje održat će se
      <strong>{{ awards }}</strong>, gdje ćemo čuti kako su najbolji sudionici
      pristupili zadacima. Očekuje te mnogo nagrada, od keksa i čokolada do
      majica i drugih poklona. Nagrade se dodjeljuju pobjednicima svake
      kategorije te ukupnim pobjednicima natjecanja, a tu su i utješne nagrade
      za sve sudionike. Iskoristi priliku pokazati svoje vještine, upoznati
      druge entuzijastične programere i osvojiti nešto usput. Pridruži se i
      doprinesi blagdanskom programerskom duhu.
    </p>
  </SectionsBlock>
</template>

<style scoped>
.intro {
  margin-bottom: var(--space-4);
}

.brand {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 400;
  letter-spacing: 0.025em;

  @media (min-width: 768px) {
    font-size: var(--text-2xl);
  }
}
</style>
