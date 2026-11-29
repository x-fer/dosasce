<script setup lang="ts">
import { YEARS } from "~/config/years";

const archived = YEARS.filter((y) => y.archived);

const { t } = useI18n();

usePageSeo({
  title: t("archive.title"),
  description: t("archive.description"),
});
</script>

<template>
  <AppPage>
    <h1 class="title">{{ t("archive.title") }}</h1>
    <section v-for="y in archived" :key="y.year" class="year">
      <h2>{{ t("archive.year", { year: y.year }) }}</h2>
      <TaskList :year="y.year" :tasks="y.tasks" dates />
    </section>
    <p v-if="!archived.length" class="empty">{{ t("archive.empty") }}</p>
  </AppPage>
</template>

<style scoped>
.title {
  margin-bottom: var(--space-8);
  color: var(--color-red);
  font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
}

.year {
  & + & {
    margin-top: var(--space-8);
  }

  h2 {
    margin-bottom: var(--space-3);
    font-size: var(--text-2xl);
  }
}

.empty {
  color: var(--color-text-muted);
}
</style>
