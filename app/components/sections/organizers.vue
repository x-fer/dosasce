<template>
  <SectionsBlock id="organizers" title="ORGANIZATORI">
    <div class="entry">
      <h3>X.FER</h3>
      <p>
        X.FER je studentska udruga na Fakultetu elektrotehnike i računarstva
        nastala s ciljem provođenja vještine Natjecateljsko programiranje.
        Polaznici vještine se upoznaju s primjenom algoritama u rješavanju
        složenih problema te uče optimizirati svoja programska rješenja. Osim
        vještine, kroz godinu organiziramo i programerska natjecanja na kojima
        studenti imaju priliku pokazati usvojena znanja, a najveće od njih je
        AlgoTrade hackathon. Članovi kluba su bivši natjecatelji i olimpijci, a
        udruga trenutno broji 20-ak aktivnih te preko 50 počasnih članova. Naša
        misija je omogućiti polaznicima vještine strukturirano obrazovanje iz
        algoritama te ih pripremiti za razgovore za posao karakteristične za
        ovaj dio IT sektora. Cilj X.FER-a je okupiti najbolje studente te im
        omogućiti proširivanje znanja i napredak u ovom području. Želimo
        stvoriti otvorenu zajednicu u kojoj će članovi izmjenjivati
        natjecateljska i poslovna iskustva te učiti jedni od drugih.
      </p>
    </div>

    <div class="logos">
      <UiAnchor href="https://xfer.hr/" :styled="false" class="logo-link">
        <NuxtImg
          src="/logos/xfer.png"
          alt="X.FER"
          width="80"
          height="80"
          densities="x1 x2"
          format="webp"
          loading="lazy"
          class="logo xfer"
        />
      </UiAnchor>
      <UiAnchor
        href="https://www.fer.unizg.hr/"
        :styled="false"
        class="logo-link"
      >
        <NuxtImg
          src="/logos/fer.png"
          alt="FER"
          width="192"
          height="120"
          densities="x1 x2"
          format="webp"
          loading="lazy"
          class="logo fer"
        />
      </UiAnchor>
    </div>
  </SectionsBlock>
</template>

<style scoped>
.entry {
  margin-bottom: var(--space-8);
}

h3 {
  margin-bottom: var(--space-3);
  font-size: var(--text-xl);

  @media (min-width: 768px) {
    font-size: var(--text-2xl);
  }
}

.logos {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-8);

  @media (min-width: 640px) {
    gap: var(--space-12);
  }

  @media (min-width: 768px) {
    gap: var(--space-16);
  }
}

.logo-link {
  transition: scale var(--duration);

  &:hover {
    scale: 1.05;
  }
}

.logo {
  width: auto;
  object-fit: contain;
}

.xfer {
  height: 48px;

  @media (min-width: 768px) {
    height: 80px;
  }
}

.fer {
  height: 80px;

  @media (min-width: 768px) {
    height: 120px;
  }
}
</style>
