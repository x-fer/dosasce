<script setup lang="ts">
usePageSeo({ title: 'Kategorija', description: 'Odabir natjecateljske kategorije.' })
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <AppPage>
    <h1 class="title">Kategorija</h1>
    <div class="state">
      <h2>Odabir kategorije uskoro</h2>
      <p>Prijava preko Kontestisa i odabir kategorije uskoro stižu na ovu stranicu.</p>
    </div>
  </AppPage>
</template>

<style scoped>
.title {
  margin-bottom: var(--space-6);
  color: var(--color-red);
  font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
}

.state {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-12) var(--space-4);
  border: 2px dashed var(--color-light-red);
  border-radius: var(--radius-lg);
  text-align: center;

  h2 {
    color: var(--color-red);
    font-size: var(--text-2xl);
  }

  p {
    color: var(--color-text-muted);
  }
}
</style>
