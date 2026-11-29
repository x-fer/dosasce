<script setup lang="ts">
import { Lock, TriangleAlert } from "@lucide/vue";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "reka-ui";

import { type Category, categoryKey } from "~/config/categories";
import { currentYear } from "~/config/years";

usePageSeo({
  title: "Kategorija",
  description: "Odabir natjecateljske kategorije.",
});
useSeoMeta({ robots: "noindex" });

const { t } = useI18n();

const descriptions: Record<Category, string> = {
  skola: "Učenici osnovnih i srednjih škola",
  preddiplomski: "Studenti preddiplomskog (prijediplomskog) studija",
  diplomski: "Studenti diplomskog ili integriranog studija",
  otvorena:
    "Svi ostali: zaposleni i svi koji trenutno nisu u školi ili ne studiraju",
};

const {
  isReady,
  user,
  displayName,
  category,
  refreshCategory,
  signIn,
  setCategory,
} = useAuth();
const route = useRoute();
const localePath = useLocalePath();
const next = computed(() => safeNext(route.query.next));

const selected = ref<Category>();
const isConfirming = ref(false);
const isSaving = ref(false);
const hasLoadError = ref(false);

async function load() {
  hasLoadError.value = false;

  try {
    await refreshCategory();
  } catch {
    hasLoadError.value = true;
  }
}

watch(
  () => user.value?.id,
  (id) => {
    if (id) void load();
  },
  { immediate: true },
);

async function login() {
  try {
    await signIn(next.value ?? localePath("/"));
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

  isSaving.value = true;

  try {
    const isCreated = await setCategory(selected.value);

    toast.add(
      isCreated
        ? {
            title: "Kategorija spremljena",
            description: t(categoryKey(selected.value)),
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
    isSaving.value = false;
  }
}
</script>

<template>
  <AppPage>
    <h1 class="title">Kategorija</h1>

    <ClientOnly>
      <div
        v-if="!isReady || (user && category === undefined && !hasLoadError)"
        class="state"
      >
        <UiSpinner label="Učitavanje" class="spinner" />
      </div>

      <div v-else-if="!user" class="state">
        <h2>Prijavi se</h2>
        <p>Za odabir kategorije prijavi se preko Kontestisa.</p>
        <UiButton @click="login">Prijava</UiButton>
      </div>

      <div v-else-if="hasLoadError" class="state" role="alert">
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
              {{ $t(categoryKey(category)) }}
            </p>
            <p>
              Kategorija je konačna za ovu godinu. Za promjenu se javi na
              <UiAnchor href="mailto:dosasce@xfer.hr">dosasce@xfer.hr</UiAnchor
              >.
            </p>
          </div>
        </div>

        <form v-else @submit.prevent="isConfirming = !!selected">
          <div class="warning">
            <TriangleAlert aria-hidden="true" />
            <p>
              Kategorija se bira jednom za {{ currentYear.year }}. godinu i
              <strong>nakon odabira se ne može promijeniti</strong>. Na dodjeli
              nagrada očekujemo dokaz da pripadaš odabranoj kategoriji.
            </p>
          </div>

          <fieldset class="options" :disabled="isSaving">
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
                <span class="option-label">{{ $t(categoryKey(c)) }}</span>
                <span class="option-description">{{ descriptions[c] }}</span>
              </span>
            </label>
          </fieldset>

          <AlertDialogRoot v-model:open="isConfirming">
            <div class="actions">
              <AlertDialogTrigger as-child>
                <UiButton :disabled="!selected" :loading="isSaving"
                  >Spremi kategoriju</UiButton
                >
              </AlertDialogTrigger>
            </div>
            <AlertDialogPortal>
              <AlertDialogOverlay class="category-dialog-overlay" />
              <AlertDialogContent class="category-dialog">
                <AlertDialogTitle class="category-dialog-title"
                  >Potvrdi kategoriju</AlertDialogTitle
                >
                <AlertDialogDescription class="category-dialog-description">
                  Odabrana kategorija:
                  <strong>{{ selected && $t(categoryKey(selected)) }}</strong>.
                  Ovo se ne može poništiti.
                </AlertDialogDescription>
                <div class="category-dialog-actions">
                  <AlertDialogCancel as-child>
                    <UiButton variant="ghost">Odustani</UiButton>
                  </AlertDialogCancel>
                  <AlertDialogAction as-child>
                    <UiButton variant="primary" @click="submit"
                      >Potvrdi</UiButton
                    >
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialogPortal>
          </AlertDialogRoot>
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

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
  margin-top: var(--space-4);
}
</style>

<!-- Not scoped: the dialog is portalled to body. -->
<style>
.category-dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: color-mix(in oklab, var(--color-black) 50%, transparent);

  &[data-state="open"] {
    animation: category-dialog-fade var(--duration) ease-out;
  }
}

.category-dialog {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 100;
  display: grid;
  gap: var(--space-3);
  width: min(28rem, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  overflow-y: auto;
  padding: var(--space-6);
  border: 1px solid var(--color-light-red);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 12px 32px -12px
    color-mix(in oklab, var(--color-red) 35%, transparent);
  translate: -50% -50%;

  &[data-state="open"] {
    animation: ui-dropdown-in var(--duration) ease-out;
  }
}

.category-dialog-title {
  color: var(--color-red);
  font-size: var(--text-2xl);
}

.category-dialog-description {
  font-size: var(--text-sm);
}

.category-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
  margin-top: var(--space-3);
}

@keyframes category-dialog-fade {
  from {
    opacity: 0;
  }
}
</style>
