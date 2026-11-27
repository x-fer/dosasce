<script setup lang="ts">
import { FileText, Trophy } from "@lucide/vue";

import type { Task } from "~/config/years";

defineProps<{ year: number; tasks: Task[]; dates?: boolean }>();
</script>

<template>
  <ul role="list" class="tasks">
    <li v-for="t in tasks" :key="t.num" class="task">
      <span class="name"
        >{{ t.num }}. {{ t.title }}
        <small v-if="dates" class="dates"
          >{{ formatDate(t.opensAt) }} – {{ formatDate(t.closesAt) }}</small
        ></span
      >
      <span v-if="isPublished(year, t.num)" class="links">
        <NuxtLinkLocale :to="taskPath(year, t.num)"
          ><FileText aria-hidden="true" /> Zadatak
          <span class="visually-hidden">– {{ t.title }}</span></NuxtLinkLocale
        >
        <NuxtLinkLocale :to="rankPath(year, t.num)"
          ><Trophy aria-hidden="true" /> Ljestvica
          <span class="visually-hidden">– {{ t.title }}</span></NuxtLinkLocale
        >
      </span>
    </li>
  </ul>
</template>

<style scoped>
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

.dates {
  display: block;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: 400;
}

.links {
  display: flex;
  gap: var(--space-4);

  a {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 2.75rem;
    margin-block: calc(-1 * var(--space-3));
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
</style>
