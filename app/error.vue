<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const notFound = computed(() => props.error.statusCode === 404);

useSeoMeta({
  title: notFound.value ? "Stranica ne postoji" : "Greška",
  robots: "noindex",
});
</script>

<template>
  <NuxtLayout>
    <AppPage>
      <div class="error">
        <p class="code">{{ error.statusCode }}</p>
        <h1>
          {{
            notFound
              ? "Patuljci nisu izgradili ovu stranicu"
              : "Nešto je pošlo po zlu"
          }}
        </h1>
        <p class="text">
          {{
            notFound
              ? "Ova stranica ne postoji, vjerojatno ju Djedovi pomoćnici nisu izgradili."
              : "Djedovi pomoćnici već rade na popravku. Pokušaj ponovno kasnije."
          }}
        </p>
        <UiButton to="/" external variant="ghost"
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
  gap: var(--space-4);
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
</style>
