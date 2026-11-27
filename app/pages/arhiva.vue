<script setup lang="ts">
import { FileText, Trophy } from "@lucide/vue";

import { YEARS } from "~/config/years";

const archived = YEARS.filter((y) => y.archived);

usePageSeo({
  title: "Arhiva",
  description: "Zadaci i rang liste prethodnih godina došašća++.",
});
</script>

<template>
  <AppPage>
    <h1 class="title">Arhiva</h1>
    <section v-for="y in archived" :key="y.year" class="year">
      <h2>{{ y.year }}.</h2>
      <ul role="list" class="tasks">
        <li v-for="t in y.tasks" :key="t.num" class="task">
          <span class="name">{{ t.num }}. {{ t.title }}</span>
          <span v-if="isPublished(y.year, t.num)" class="links">
            <NuxtLink :to="taskPath(y.year, t.num)"
              ><FileText aria-hidden="true" /> Zadatak</NuxtLink
            >
            <NuxtLink :to="rankPath(y.year, t.num)"
              ><Trophy aria-hidden="true" /> Rang lista</NuxtLink
            >
          </span>
        </li>
      </ul>
    </section>
    <p v-if="!archived.length" class="empty">Arhiva je još prazna.</p>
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

.tasks {
  display: grid;
}

.task {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  padding-block: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.name {
  font-weight: 500;
}

.links {
  display: flex;
  gap: var(--space-4);

  a {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    color: var(--color-red);
    font-size: var(--text-sm);
    font-weight: 600;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}

.empty {
  color: var(--color-text-muted);
}
</style>
