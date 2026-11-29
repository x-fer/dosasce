<script setup lang="ts">
import { FileText, Trophy } from "@lucide/vue";

import type { Task } from "~/config/years";

defineProps<{ year: number; tasks: Task[]; dates?: boolean }>();

const { t } = useI18n();
</script>

<template>
  <ul role="list" class="tasks">
    <li v-for="task in tasks" :key="task.num" class="task">
      <span class="name"
        >{{ task.num }}. {{ taskTitle(year, task) }}
        <small v-if="dates" class="dates"
          >{{ formatDate(task.opensAt) }} –
          {{ formatDate(task.closesAt) }}</small
        ></span
      >
      <span v-if="isPublished(year, task.num)" class="links">
        <NuxtLinkLocale :to="taskPath(year, task.num)"
          ><FileText aria-hidden="true" /> {{ t("common.task") }}
          <span class="visually-hidden"
            >– {{ taskTitle(year, task) }}</span
          ></NuxtLinkLocale
        >
        <NuxtLinkLocale :to="leaderboardPath(year, task.num)"
          ><Trophy aria-hidden="true" /> {{ t("common.leaderboard") }}
          <span class="visually-hidden"
            >– {{ taskTitle(year, task) }}</span
          ></NuxtLinkLocale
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
