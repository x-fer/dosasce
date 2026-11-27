<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import years, {
  categoryLabels,
  legacyCategoryLabels,
  type Category,
} from "~/config/years";

interface Row {
  name: string;
  category: string;
  score: number;
  time?: string;
}

const route = useRoute();
const year = Number(route.params.year);
const num = Number(route.params.task);
const config = years.find((y) => y.year === year);
const task = config?.tasks.find((t) => t.num === num);

if (!config || !task || !isPublished(year, num)) {
  throw createError({
    statusCode: 404,
    statusMessage: "Rang lista ne postoji",
    fatal: true,
  });
}

const { data: rows } = await useAsyncData(`rank-${year}-${num}`, () =>
  config.archived
    ? $fetch<Row[]>(`/archive/${year}/${num}.json`).catch(() => null)
    : Promise.resolve(null),
);

const { category: myCategory } = useAuth();

const category = ref("all");
const tabs = computed(() => [
  { value: "all", label: "Ukupno" },
  ...[
    ...new Set((rows.value ?? []).map((r) => r.category).filter(Boolean)),
  ].map((c) => ({
    value: c,
    label: categoryLabels[c as Category] ?? legacyCategoryLabels[c] ?? c,
  })),
]);
const visible = computed(() =>
  (rows.value ?? []).filter(
    (r) => category.value === "all" || r.category === category.value,
  ),
);
const hasTime = computed(() => visible.value.some((r) => r.time));

function displayName(name?: string) {
  return !name?.trim() || name.includes("@") ? "Anonimni" : name;
}

usePageSeo({
  title: `Rang lista · Zadatak ${num} (${year}.)`,
  description: `Rang lista za zadatak ${num}: ${task.title}.`,
});
</script>

<template>
  <AppPage>
    <NuxtLink :to="taskPath(year, num)" class="back"
      ><ArrowLeft aria-hidden="true" /> {{ task?.title }}</NuxtLink
    >
    <h1 class="title">Rang lista</h1>

    <ClientOnly>
      <p v-if="!config?.archived && myCategory === null" class="banner">
        Nisi odabrao/la kategoriju pa se ne prikazuješ na rang listi.
        <NuxtLink to="/category">Odaberi kategoriju</NuxtLink>
      </p>
    </ClientOnly>

    <template v-if="rows?.length">
      <UiTabs v-model="category" :tabs="tabs" />
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Ime i prezime</th>
              <th scope="col" class="num">Bodovi</th>
              <th v-if="hasTime" scope="col">Vrijeme</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, i) in visible" :key="i">
              <td class="num">{{ i + 1 }}.</td>
              <td>{{ displayName(r.name) }}</td>
              <td class="num score">
                {{ Number.isInteger(r.score) ? r.score : r.score.toFixed(2) }}
              </td>
              <td v-if="hasTime">{{ r.time }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <div v-else class="state">
      <template v-if="config?.archived">
        <h2>Rang lista nije dostupna</h2>
        <p>Rezultati za ovaj zadatak još nisu objavljeni u arhivi.</p>
      </template>
      <template v-else>
        <h2>Rang lista uskoro</h2>
        <p>Rang lista uživo s Kontestisa uskoro stiže na ovu stranicu.</p>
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

  th {
    background: var(--color-gray-100);
    color: var(--color-gray-700);
    font-weight: 600;
  }

  tbody tr:nth-child(even) {
    background: var(--color-gray-50);
  }

  td {
    border-top: 1px solid var(--color-border);
    color: var(--color-gray-900);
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
