<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";

import {
  CATEGORIES,
  type Category,
  categoryKey,
  type RankFilter,
  toCategory,
} from "~/config/categories";
import { YEARS } from "~/config/years";

type ArchiveRow = {
  name: string;
  category?: string;
  score: number;
  time?: string;
};

type Row = Omit<ArchiveRow, "category" | "name"> & {
  name?: string | null;
  category?: Category;
};

type LiveRow = {
  name: string | null;
  category: string;
  score: number;
  updated_at: string;
};

const LIVE_POLL_MS = 60_000;

const route = useRoute();
const { t } = useI18n();
const year = Number(route.params.year);
const num = Number(route.params.task);
const config = YEARS.find((y) => y.year === year);
const task = config?.tasks.find((t) => t.num === num);
const CACHE_KEY = `leaderboard-${year}-${num}`;

if (!config || !task || !isPublished(year, num)) {
  throw createError({
    status: 404,
    statusText: t("leaderboard.notFound"),
    fatal: true,
  });
}

const archive = import.meta.glob<ArchiveRow[]>(
  "../../../data/archive/*/*.json",
  {
    import: "default",
  },
);
const load = archive[`../../../data/archive/${year}/${num}.json`];

const { data: archiveRows } = await useAsyncData(
  `leaderboard-${year}-${num}`,
  async (): Promise<Row[] | null> =>
    config.archived && load
      ? (await load()).map((r) => ({ ...r, category: toCategory(r.category) }))
      : null,
);

useSeoMeta({ robots: "noindex" });

const isLive = !config.archived;
const liveRows = ref<Row[] | null>(null);
const updatedAt = ref<string>();
const loading = ref(isLive);
const rows = computed(() => (isLive ? liveRows.value : archiveRows.value));

async function loadLive() {
  const supabase = await useNuxtApp().$supabase();
  const { data, error } = await supabase
    .from("leaderboard")
    .select("name,category,score,updated_at")
    .eq("year", year)
    .eq("task", num)
    .order("rank")
    .overrideTypes<LiveRow[], { merge: false }>();

  if (error) return;

  liveRows.value = data.map((r) => ({
    name: r.name,
    category: toCategory(r.category),
    score: Number(r.score),
  }));
  updatedAt.value = data[0]?.updated_at;
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ rows: liveRows.value, updatedAt: updatedAt.value }),
    );
  } catch {
    // Storage blocked: skip the cache.
  }
}

function loadCached() {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (!cached) return;
    const parsed = JSON.parse(cached) as {
      rows: Row[];
      updatedAt?: string;
    };
    if (!Array.isArray(parsed.rows)) return;
    liveRows.value = parsed.rows;
    updatedAt.value = parsed.updatedAt;
    loading.value = false;
  } catch {
    // Storage blocked: skip the cache.
  }
}

if (isLive) {
  let timer: ReturnType<typeof setInterval> | undefined;

  onMounted(() => {
    loadCached();
    void loadLive().finally(() => (loading.value = false));
    timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadLive();
    }, LIVE_POLL_MS);
  });
  onBeforeUnmount(() => clearInterval(timer));
}

const { category: myCategory } = useAuth();

const category = ref<RankFilter>("all");
const tabs = computed(() => {
  const present = new Set((rows.value ?? []).map((r) => r.category));

  return [
    { value: "all", label: t("leaderboard.all") },
    ...CATEGORIES.filter((c) => present.has(c)).map((c) => ({
      value: c,
      label: t(categoryKey(c)),
    })),
  ];
});
const visible = computed(() =>
  (rows.value ?? []).filter(
    (r) => category.value === "all" || r.category === category.value,
  ),
);
// Live: equal scores share a rank within the current tab (1, 1, 3). Archive: list order.
const ranks = computed(() =>
  visible.value.map((r, i) =>
    isLive ? visible.value.filter((o) => o.score > r.score).length + 1 : i + 1,
  ),
);
const hasTime = computed(() => visible.value.some((r) => r.time));
const scoreDigits = computed(() =>
  (rows.value ?? []).some((r) => !Number.isInteger(r.score)) ? 2 : 0,
);

function displayName(name?: string | null) {
  return !name?.trim() || name.includes("@") ? t("common.anonymous") : name;
}

usePageSeo({
  title: t("leaderboard.seoTitle", { num, year }),
  description: t("leaderboard.seoDescription", {
    num,
    title: taskTitle(year, task),
  }),
});
</script>

<template>
  <AppPage>
    <NuxtLinkLocale :to="taskPath(year, num)" class="back"
      ><ArrowLeft aria-hidden="true" />
      {{ task && taskTitle(year, task) }}</NuxtLinkLocale
    >
    <h1 class="title">{{ t("leaderboard.title") }}</h1>

    <ClientOnly>
      <p v-if="!config?.archived && myCategory === null" class="banner">
        {{ t("leaderboard.noCategory") }}
        <NuxtLinkLocale to="/category">{{
          t("leaderboard.chooseCategory")
        }}</NuxtLinkLocale>
      </p>
    </ClientOnly>

    <template v-if="rows?.length">
      <p v-if="isLive && updatedAt" class="updated">
        {{ t("leaderboard.updated") }}
        <time :datetime="updatedAt">{{ formatDateTime(updatedAt) }}</time>
      </p>
      <UiTabs v-model="category" :tabs="tabs">
        <div class="table-wrap">
          <table class="table">
            <caption class="visually-hidden">
              {{
                t("leaderboard.caption", { num, year })
              }}
            </caption>
            <thead>
              <tr>
                <th scope="col" class="num">#</th>
                <th scope="col">{{ t("leaderboard.name") }}</th>
                <th scope="col" class="num">{{ t("leaderboard.score") }}</th>
                <th v-if="hasTime" scope="col" class="time">
                  {{ t("leaderboard.time") }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in visible" :key="i">
                <th scope="row" class="num">{{ ranks[i] }}.</th>
                <td class="name">
                  {{ displayName(r.name) }}
                  <time v-if="r.time" :datetime="r.time" class="time-inline">{{
                    formatDateTime(r.time)
                  }}</time>
                </td>
                <td class="num score">{{ r.score.toFixed(scoreDigits) }}</td>
                <td v-if="hasTime" class="time">
                  <time v-if="r.time" :datetime="r.time">{{
                    formatDateTime(r.time)
                  }}</time>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </UiTabs>
    </template>

    <div v-else class="state">
      <UiSpinner v-if="loading" :label="t('common.loading')" class="loader" />
      <template v-else-if="config?.archived">
        <h2>{{ t("leaderboard.unavailableTitle") }}</h2>
        <p>{{ t("leaderboard.unavailableText") }}</p>
      </template>
      <template v-else>
        <h2>{{ t("leaderboard.emptyTitle") }}</h2>
        <p>{{ t("leaderboard.emptyText") }}</p>
      </template>
    </div>
  </AppPage>
</template>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-red);
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}

.title {
  margin-block: var(--space-2) var(--space-6);
  color: var(--color-red);
  font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
}

.banner {
  margin-bottom: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-light-yellow);
  font-size: var(--text-sm);

  a {
    color: var(--color-red);
    font-weight: 600;
  }
}

.updated {
  margin-bottom: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.table-wrap {
  margin-top: var(--space-4);
  overflow-x: auto;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
}

.table {
  width: 100%;
  font-size: var(--text-sm);

  th,
  td {
    padding: var(--space-2) var(--space-4);
    text-align: start;
    white-space: nowrap;
  }

  thead th {
    background: var(--color-gray-100);
    color: var(--color-gray-700);
    font-weight: 600;
  }

  tbody tr:nth-child(even) {
    background: var(--color-gray-50);
  }

  tbody th,
  td {
    border-top: 1px solid var(--color-border);
    color: var(--color-gray-900);
    font-weight: 400;
  }

  .time-inline {
    display: none;
  }

  @media (max-width: 30rem) {
    th,
    td {
      padding: var(--space-2);
    }

    .name {
      white-space: normal;
      overflow-wrap: anywhere;
    }

    .time {
      display: none;
    }

    .time-inline {
      display: block;
      color: var(--color-text-muted);
      font-size: var(--text-xs);
    }
  }

  .num {
    text-align: end;
    font-variant-numeric: tabular-nums;
  }

  .score {
    font-family: var(--font-mono);
  }
}

.loader {
  justify-self: center;
  width: 2rem;
  height: 2rem;
  color: var(--color-red);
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
