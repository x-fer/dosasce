<script setup lang="ts">
import { Gift } from "@lucide/vue";

import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const isNotFound = computed(() => props.error.status === 404);
const localePath = useLocalePath();

useSeoMeta({
  title: isNotFound.value ? "Stranica ne postoji" : "Greška",
  robots: "noindex",
});
</script>

<template>
  <NuxtLayout>
    <AppPage>
      <div class="error">
        <template v-if="isNotFound">
          <Gift class="gift" aria-hidden="true" />
          <p class="code">404</p>
          <h1>Patuljci su zagubili ovu stranicu</h1>
          <p class="text">
            Pretražili su cijelu radionicu, ali je nema. Možda je završila pod
            borom.
          </p>
        </template>
        <template v-else>
          <p class="code">{{ error.status }}</p>
          <h1>Nešto je pošlo po zlu</h1>
          <p class="text">
            Djedovi pomoćnici već rade na popravku. Pokušaj ponovno kasnije.
          </p>
        </template>
        <UiButton :to="localePath('/')" external variant="ghost"
          >← Vrati se na početnu stranicu</UiButton
        >
      </div>
    </AppPage>
  </NuxtLayout>
</template>

<style scoped>
.error {
  display: grid;
  justify-items: center;
  gap: var(--space-6);
  padding-block: var(--space-12);
  text-align: center;

  h1 {
    font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
  }
}

.code {
  color: var(--color-red);
  font-family: var(--font-mono);
  font-size: var(--text-xl);
  font-weight: 600;
}

.text {
  color: var(--color-text-muted);
}

.gift {
  width: var(--space-16);
  height: var(--space-16);
  color: var(--color-red);

  @media (prefers-reduced-motion: no-preference) {
    animation: wiggle 2.4s ease-in-out infinite;
    transform-origin: 50% 90%;
  }
}

@keyframes wiggle {
  0%,
  60%,
  100% {
    transform: rotate(0);
  }
  70% {
    transform: rotate(-12deg);
  }
  80% {
    transform: rotate(10deg);
  }
  90% {
    transform: rotate(-6deg);
  }
}
</style>
