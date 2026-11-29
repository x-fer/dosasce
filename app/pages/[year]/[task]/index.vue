<script setup lang="ts">
import { ExternalLink, Trophy } from "@lucide/vue";

import { YEARS } from "~/config/years";

const route = useRoute();
const year = Number(route.params.year);
const num = Number(route.params.task);
const task = YEARS.find((y) => y.year === year)?.tasks.find(
  (t) => t.num === num,
);

if (!task || !isPublished(year, num)) {
  throw createError({
    status: 404,
    statusText: "Zadatak ne postoji",
    fatal: true,
  });
}

const { data: page } = await useAsyncData(`task-${year}-${num}`, () =>
  queryCollection("tasks").path(taskPath(year, num)).first(),
);

if (!page.value) {
  throw createError({
    status: 404,
    statusText: "Zadatak ne postoji",
    fatal: true,
  });
}

usePageSeo({ title: page.value.title, description: page.value.description });
</script>

<template>
  <AppPage v-if="page">
    <ContentCover v-if="page.cover" :src="page.cover" :alt="page.coverAlt" />
    <p class="eyebrow">{{ year }}. · Zadatak {{ num }}</p>
    <h1 class="title">{{ page.title }}</h1>
    <div v-if="task" class="meta">
      <p v-if="task.author">Autor: {{ task.author }}</p>
      <p>
        {{ formatDateTime(task.opensAt) }} – {{ formatDateTime(task.closesAt) }}
      </p>
    </div>
    <ContentRenderer :value="page" class="prose" />
    <TaskFiles
      :base="`/problem-assets/${year}/${num}`"
      :tester="task?.tester !== false"
    />
    <div v-if="task?.kontestisJoinCode" class="join">
      <p>
        Kod za pridruživanje na Kontestisu:
        <code>{{ task.kontestisJoinCode }}</code>
      </p>
      <p>
        Prije predaje se pridruži natjecanju na
        <a href="https://kontestis.ac/contests" target="_blank" rel="noopener"
          >kontestis.ac</a
        >
        (Contests → Join contest). Predaje bez pridruživanja se ne računaju.
      </p>
    </div>
    <div class="actions">
      <UiButton
        v-if="task?.kontestisContestId"
        :to="`https://kontestis.ac/contest/${task.kontestisContestId}`"
        external
        target="_blank"
        rel="noopener"
        size="lg"
      >
        Predaj na Kontestisu <ExternalLink aria-hidden="true" />
      </UiButton>
      <UiButton :to="rankPath(year, num)" variant="outline" size="lg">
        <Trophy aria-hidden="true" /> Ljestvica
      </UiButton>
    </div>
  </AppPage>
</template>

<style scoped>
.eyebrow {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.title {
  margin-block: var(--space-2) var(--space-3);
  color: var(--color-red);
  font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
  line-height: 1.1;
}

.meta {
  margin-bottom: var(--space-8);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.join {
  display: grid;
  gap: var(--space-2);
  margin-block: var(--space-6) var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-light-yellow);
  font-size: var(--text-sm);

  code {
    font-family: var(--font-mono);
    font-weight: 600;
    user-select: all;
  }

  a {
    color: var(--color-red);
    font-weight: 600;
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
}
</style>
