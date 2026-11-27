<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";

import { CATEGORY_LABELS, categoryLabel, YEARS } from "~/config/years";

type Row = {
  name: string;
  category: string;
  score: number;
  time?: string;
};

const route = useRoute();
const year = Number(route.params.year);
const num = Number(route.params.task);
const config = YEARS.find((y) => y.year === year);
const task = config?.tasks.find((t) => t.num === num);

if (!config || !task || !isPublished(year, num)) {
  throw createError({
    status: 404,
    statusText: "Ljestvica ne postoji",
    fatal: true,
  });
}

const archive = import.meta.glob<Row[]>("../../../data/archive/*/*.json", {
  import: "default",
});
const load = archive[`../../../data/archive/${year}/${num}.json`];

const { data: rows } = await useAsyncData(`rank-${year}-${num}`, async () =>
  config.archived && load ? await load() : null,
);

const { category: myCategory } = useAuth();

const CATEGORY_ORDER: string[] = Object.keys(CATEGORY_LABELS);

function categoryRank(c: string) {
  const i = CATEGORY_ORDER.indexOf(c);

  return i === -1 ? CATEGORY_ORDER.length : i;
}

const category = ref("all");
const tabs = computed(() => [
  { value: "all", label: "Ukupno" },
  ...[...new Set((rows.value ?? []).map((r) => r.category).filter(Boolean))]
    .sort((a, b) => categoryRank(a) - categoryRank(b))
    .map((c) => ({
      value: c,
      label: categoryLabel(c),
    })),
]);
const visible = computed(() =>
  (rows.value ?? []).filter(
    (r) => category.value === "all" || r.category === category.value,
  ),
);
const hasTime = computed(() => visible.value.some((r) => r.time));
const scoreDigits = computed(() =>
  (rows.value ?? []).some((r) => !Number.isInteger(r.score)) ? 2 : 0,
);

function displayName(name?: string) {
  return !name?.trim() || name.includes("@") ? "Anonimni" : name;
}

usePageSeo({
  title: `Ljestvica · Zadatak ${num} (${year}.)`,
  description: `Ljestvica za zadatak ${num}: ${task.title}.`,
});
</script>

<template>
  <AppPage>
    <NuxtLinkLocale :to="taskPath(year, num)" class="back"
      ><ArrowLeft aria-hidden="true" /> {{ task?.title }}</NuxtLinkLocale
    >
    <h1 class="title">Ljestvica</h1>

    <ClientOnly>
      <p v-if="!config?.archived && myCategory === null" class="banner">
        Kategorija nije odabrana pa se ne prikazuješ na ljestvici.
        <NuxtLinkLocale to="/category">Odaberi kategoriju</NuxtLinkLocale>
      </p>
    </ClientOnly>

    <template v-if="rows?.length">
      <UiTabs v-model="category" :tabs="tabs">
        <div class="table-wrap">
          <table class="table">
            <caption class="visually-hidden">
              Ljestvica za zadatak
              {{
                num
              }}
              ({{
                year
              }}.)
            </caption>
            <thead>
              <tr>
                <th scope="col" class="num">#</th>
                <th scope="col">Ime i prezime</th>
                <th scope="col" class="num">Bodovi</th>
                <th v-if="hasTime" scope="col" class="time">Vrijeme</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in visible" :key="i">
                <th scope="row" class="num">{{ i + 1 }}.</th>
                <td class="name">
                  {{ displayName(r.name) }}
                  <span v-if="r.time" class="time-inline">{{ r.time }}</span>
                </td>
                <td class="num score">{{ r.score.toFixed(scoreDigits) }}</td>
                <td v-if="hasTime" class="time">{{ r.time }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </UiTabs>
    </template>

    <div v-else class="state">
      <template v-if="config?.archived">
        <h2>Ljestvica nije dostupna</h2>
        <p>Rezultati za ovaj zadatak još nisu objavljeni u arhivi.</p>
      </template>
      <template v-else>
        <h2>Ljestvica uskoro</h2>
        <p>Ljestvica uživo s Kontestisa uskoro stiže na ovu stranicu.</p>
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
