<script setup lang="ts">
import { ChevronDown } from "@lucide/vue";

import { currentYear } from "~/config/years";

const { t } = useI18n();
</script>

<template>
  <section class="hero">
    <div class="content">
      <UiPicture
        src="/images/santa-logo-full.png"
        :alt="t('hero.imageAlt')"
        :width="350"
        loading="eager"
        fetchpriority="high"
        class="image"
      />

      <div class="text">
        <SectionsAnnouncementBanner
          v-if="currentYear.announcement"
          :title="currentYear.announcement.title"
          :description="currentYear.announcement.description"
        />
        <SectionsAnnouncementBanner
          v-else-if="currentYear.awards?.showInHero"
          :title="t('hero.awardsTitle')"
          :description="`${formatDateTime(currentYear.awards.date)} | ${currentYear.awards.location}`"
        />
        <h1 class="name">došašće++</h1>
        <p class="subtitle">{{ t("hero.subtitle") }}</p>
      </div>
    </div>

    <a href="#timeline" class="scroll" :aria-label="t('hero.scroll')">
      <ChevronDown :size="48" :stroke-width="3" aria-hidden="true" />
    </a>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: calc(100svh - var(--header-height));
  padding-bottom: 4rem;

  @media (min-width: 768px) {
    padding-bottom: 6rem;
  }
}

.content {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-8) var(--space-8) 2.5rem;

  @media (min-width: 1024px) {
    flex-direction: row;
    align-items: center;
    gap: 9rem;
    padding: var(--space-12) 2.5rem var(--space-12) var(--space-12);
  }
}

.image :deep(img) {
  width: 300px;
  height: 240px;
  border-radius: var(--radius-2xl);
  object-fit: cover;
  user-select: none;

  @media (min-width: 1024px) {
    width: 350px;
    height: 280px;
  }
}

.text {
  display: flex;
  flex-direction: column;
  color: var(--color-red);
}

.name {
  margin-top: -8px;
  font-size: var(--text-5xl);
  line-height: 1;

  @media (min-width: 1024px) {
    margin-top: -12px;
    font-size: var(--text-7xl);
  }
}

.subtitle {
  font-family: var(--font-display);
  font-size: var(--text-lg);

  @media (min-width: 1024px) {
    font-size: var(--text-xl);
  }
}

.scroll {
  position: absolute;
  bottom: var(--space-2);
  left: 50%;
  translate: -50% 0;
  color: var(--color-red);
  transition: color var(--duration);

  &:hover {
    color: var(--color-accent-hover);
  }

  @media (min-width: 768px) {
    bottom: 2.5rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .scroll {
    animation: bounce 1s infinite;
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(-25%);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }

  50% {
    transform: none;
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
}
</style>
