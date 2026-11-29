<template>
  <SectionsBlock id="organizers" :title="$t('organizers.title')">
    <div class="entry">
      <h3>X.FER</h3>
      <p>{{ $t("organizers.xfer") }}</p>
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
