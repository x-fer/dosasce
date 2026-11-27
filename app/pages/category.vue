<script setup lang="ts">
import { Lock, TriangleAlert } from "@lucide/vue";
import { categoryLabels, currentYear, type Category } from "~/config/years";

usePageSeo({
  title: "Kategorija",
  description: "Odabir natjecateljske kategorije.",
});
useSeoMeta({ robots: "noindex" });

const descriptions: Record<Category, string> = {
  osnovna: "Učenici osnovnih škola",
  srednja: "Učenici srednjih škola",
  preddiplomski: "Studenti preddiplomskog (prijediplomskog) studija",
  diplomski: "Studenti diplomskog ili integriranog studija",
  open: "Svi ostali: zaposleni i svi koji trenutno nisu u školi ili ne studiraju",
};

const {
  ready,
  user,
  displayName,
  category,
  refreshCategory,
  signIn,
  setCategory,
} = useAuth();
const route = useRoute();
const next = computed(() => safeNext(route.query.next));

const selected = ref<Category>();
const confirming = ref(false);
const saving = ref(false);
const loadError = ref(false);

async function load() {
  loadError.value = false;
  try {
    await refreshCategory();
  } catch {
    loadError.value = true;
  }
}

watch(
  user,
  (u) => {
    if (u) load();
  },
  { immediate: true },
);

async function login() {
  try {
    await signIn(next.value ?? "/");
  } catch {
    toast.add({
      title: "Prijava nije uspjela",
      description: "Pokušaj ponovno.",
      status: "error",
    });
  }
}

async function submit() {
  if (!selected.value) return;
  saving.value = true;
  try {
    const created = await setCategory(selected.value);
    toast.add(
      created
        ? {
            title: "Kategorija spremljena",
            description: categoryLabels[selected.value],
            status: "success",
          }
        : {
            title: "Kategorija je već odabrana",
            description: "Za ovu godinu kategorija je već spremljena.",
            status: "warning",
          },
    );
    if (next.value) await navigateTo(next.value);
  } catch {
    toast.add({
      title: "Spremanje nije uspjelo",
      description: "Došlo je do greške. Pokušaj ponovno.",
      status: "error",
    });
  } finally {
    saving.value = false;
    confirming.value = false;
  }
}
</script>

<template>
  <AppPage>
    <h1 class="title">Kategorija</h1>

    <ClientOnly>
      <div
        v-if="!ready || (user && category === undefined && !loadError)"
        class="state"
      >
        <UiSpinner label="Učitavanje" class="spinner" />
      </div>

      <div v-else-if="!user" class="state">
        <h2>Prijavi se</h2>
        <p>Za odabir kategorije prijavi se preko Kontestisa.</p>
        <UiButton @click="login">Prijava</UiButton>
      </div>

      <div v-else-if="loadError" class="state" role="alert">
        <h2>Kategorija se nije učitala</h2>
        <p>Došlo je do greške. Pokušaj ponovno.</p>
        <UiButton variant="outline" @click="load">Pokušaj ponovno</UiButton>
      </div>

      <div v-else class="content">
        <p class="name">{{ displayName ?? "Prijavljeni korisnik" }}</p>

        <div v-if="category" class="locked">
          <Lock aria-hidden="true" />
          <div>
            <p class="locked-label">
              {{ categoryLabels[category] ?? category }}
            </p>
            <p>
              Kategorija je konačna za ovu godinu. Za promjenu se javi na
              <UiAnchor href="mailto:dosasce@xfer.hr">dosasce@xfer.hr</UiAnchor
              >.
            </p>
          </div>
        </div>

        <form
          v-else
          @submit.prevent="confirming ? submit() : (confirming = true)"
        >
          <div class="warning">
            <TriangleAlert aria-hidden="true" />
            <p>
              Kategorija se bira jednom za {{ currentYear.year }}. godinu i
              <strong>nakon odabira se ne može promijeniti</strong>. Na dodjeli
              nagrada očekujemo dokaz da pripadaš odabranoj kategoriji.
            </p>
          </div>

          <fieldset class="options" :disabled="confirming || saving">
            <legend class="visually-hidden">Natjecateljska kategorija</legend>
            <label v-for="c in currentYear.categories" :key="c" class="option">
              <input
                v-model="selected"
                type="radio"
                name="category"
                :value="c"
                required
              />
              <span>
                <span class="option-label">{{ categoryLabels[c] }}</span>
                <span class="option-description">{{ descriptions[c] }}</span>
              </span>
            </label>
          </fieldset>

          <p v-if="confirming && selected" class="confirm" role="alert">
            Potvrdi odabir kategorije
            <strong>{{ categoryLabels[selected] }}</strong>. Ovo se ne može
            poništiti.
          </p>
          <div class="actions">
            <UiButton
              v-if="confirming"
              variant="ghost"
              :disabled="saving"
              @click="confirming = false"
              >Odustani</UiButton
            >
            <UiButton
              type="submit"
              :variant="confirming ? 'primary' : 'default'"
              :disabled="!selected"
              :loading="saving"
            >
              {{ confirming ? "Potvrdi" : "Spremi kategoriju" }}
            </UiButton>
          </div>
        </form>
      </div>

      <template #fallback>
        <div class="state">
          <UiSpinner label="Učitavanje" class="spinner" />
        </div>
      </template>
    </ClientOnly>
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
  justify-items: center;
  gap: var(--space-3);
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

.spinner {
  width: 2rem;
  height: 2rem;
  color: var(--color-red);
}

.content {
  display: grid;
  gap: var(--space-6);
}

.name {
  font-size: var(--text-lg);
  font-weight: 600;
}

.locked,
.warning {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);

  > svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
  }
}

.locked {
  border: 2px solid var(--color-green);
  background: var(--color-light-green);

  > svg {
    color: var(--color-green);
  }
}

.locked-label {
  color: var(--color-green);
  font-family: var(--font-display);
  font-size: var(--text-xl);
}

.warning {
  margin-bottom: var(--space-6);
  background: var(--color-light-yellow);
  font-size: var(--text-sm);

  > svg {
    color: var(--color-yellow);
  }
}

.options {
  display: grid;
  gap: var(--space-3);
  border: 0;
}

.option {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 2px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition:
    border-color var(--duration),
    background-color var(--duration);

  &:hover {
    border-color: color-mix(in oklab, var(--color-red) 50%, transparent);
  }

  &:has(:checked) {
    border-color: var(--color-red);
    background: var(--color-light-red);
  }

  &:has(:focus-visible) {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  input {
    margin-top: 0.2em;
    accent-color: var(--color-red);
  }
}

.options:disabled .option {
  cursor: not-allowed;
}

.option-label {
  display: block;
  font-weight: 600;
}

.option-description {
  display: block;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.confirm {
  margin-top: var(--space-4);
  font-size: var(--text-sm);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
  margin-top: var(--space-4);
}
</style>
