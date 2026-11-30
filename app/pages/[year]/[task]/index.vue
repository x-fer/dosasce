<script setup lang="ts">
import { ExternalLink, Trophy } from "@lucide/vue";

import images from "~/config/images.json";
import { YEARS } from "~/config/years";

const route = useRoute();
const { t } = useI18n();
const year = Number(route.params.year);
const num = Number(route.params.task);
const task = YEARS.find((y) => y.year === year)?.tasks.find(
  (t) => t.num === num,
);

if (!task || !isPublished(year, num)) {
  throw createError({
    status: 404,
    statusText: t("task.notFound"),
    fatal: true,
  });
}

const { data: page } = await useLocalizedContent("tasks", taskPath(year, num));

if (!page.value) {
  throw createError({
    status: 404,
    statusText: t("task.notFound"),
    fatal: true,
  });
}

const COVERS: Record<string, { width: number; og?: string } | undefined> =
  images;
const ogImage = page.value.cover && COVERS[page.value.cover]?.og;
if (page.value.cover && !ogImage) {
  throw new Error(
    `${page.value.cover} has no link preview image. Name it cover.jpg and run \`pnpm images:fix\`.`,
  );
}

usePageSeo({
  title: page.value.title,
  description: page.value.description,
  image: ogImage || undefined,
  imageAlt: page.value.coverAlt,
});
</script>

<template>
  <AppPage v-if="page">
    <ContentCover v-if="page.cover" :src="page.cover" :alt="page.coverAlt" />
    <p class="eyebrow">{{ t("task.eyebrow", { year, num }) }}</p>
    <h1 class="title">{{ page.title }}</h1>
    <div v-if="task" class="meta">
      <p v-if="task.author">{{ t("task.author", { name: task.author }) }}</p>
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
        {{ t("task.joinCode") }}
        <code>{{ task.kontestisJoinCode }}</code>
      </p>
      <i18n-t keypath="task.joinText" tag="p">
        <template #link>
          <a href="https://kontestis.ac/contests" target="_blank" rel="noopener"
            >kontestis.ac</a
          >
        </template>
      </i18n-t>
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
        {{ t("task.submit") }} <ExternalLink aria-hidden="true" />
      </UiButton>
      <UiButton :to="leaderboardPath(year, num)" variant="outline" size="lg">
        <Trophy aria-hidden="true" /> {{ t("common.leaderboard") }}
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
