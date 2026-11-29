<script setup lang="ts">
import { currentYear } from "~/config/years";
</script>

<template>
  <SectionsBlock id="sponsors" :title="$t('sponsors.title')">
    <div v-for="s in currentYear.sponsors" :key="s.name" class="entry">
      <h3>{{ s.name }}</h3>
      <p>{{ s.text }}</p>
    </div>

    <div class="logos">
      <UiAnchor
        v-for="s in currentYear.sponsors"
        :key="s.name"
        :href="s.url"
        :styled="false"
        class="logo-link"
      >
        <NuxtImg
          :src="s.logo"
          :alt="s.name"
          height="80"
          densities="x1 x2"
          format="webp"
          loading="lazy"
          class="logo"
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
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-8);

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
  height: 56px;
  object-fit: contain;

  @media (min-width: 768px) {
    height: 80px;
  }
}
</style>
