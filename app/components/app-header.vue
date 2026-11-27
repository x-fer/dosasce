<script setup lang="ts">
import { Archive, CircleUser, Code, Menu, Trophy, X } from "@lucide/vue";
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from "reka-ui";

import { currentYear } from "~/config/years";

const isOpen = ref(false);
const { isReady, user, displayName, category, signIn, signOut } = useAuth();
const header = useTemplateRef<HTMLElement>("header");
const route = useRoute();

const tasks = computed(() =>
  currentYear.tasks.filter((t) => isPublished(currentYear.year, t.num)),
);
const firstOpening = computed(
  () => currentYear.tasks[0] && formatDate(currentYear.tasks[0].opensAt),
);

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false;
  },
);

function onPointerDown(event: PointerEvent) {
  if (!header.value?.contains(event.target as Node)) isOpen.value = false;
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") isOpen.value = false;
}

watch(isOpen, (value) => {
  if (value) {
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
  } else {
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("keydown", onKeyDown);
  }
});

onBeforeUnmount(() => {
  isOpen.value = false;
});

async function onAuthAction(action: () => Promise<void>) {
  try {
    await action();
  } catch {
    toast.add({
      title: "Došlo je do greške",
      description: "Pokušaj ponovno.",
      status: "error",
    });
  }
}
</script>

<template>
  <header ref="header" class="header">
    <CollapsibleRoot v-model:open="isOpen">
      <div class="bar">
        <NuxtLink to="/" class="logo">došašće++</NuxtLink>
        <CollapsibleTrigger
          class="toggle"
          :aria-label="isOpen ? 'Zatvori izbornik' : 'Otvori izbornik'"
        >
          <X v-if="isOpen" aria-hidden="true" />
          <Menu v-else aria-hidden="true" />
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent class="panel">
        <nav class="nav" aria-label="Glavni izbornik">
          <div class="group">
            <h2 class="group-title">
              <Code aria-hidden="true" /> Zadaci {{ currentYear.year }}.
            </h2>
            <ul v-if="tasks.length" role="list" class="links">
              <li v-for="t in tasks" :key="t.num">
                <NuxtLink :to="taskPath(currentYear.year, t.num)" class="link"
                  >{{ t.num }}. {{ t.title }}</NuxtLink
                >
              </li>
            </ul>
            <p v-else class="empty">
              Prvi zadatak otvara se {{ firstOpening }}
            </p>
          </div>

          <div v-if="tasks.length" class="group">
            <h2 class="group-title">
              <Trophy aria-hidden="true" /> Rang liste
            </h2>
            <ul role="list" class="links">
              <li v-for="t in tasks" :key="t.num">
                <NuxtLink :to="rankPath(currentYear.year, t.num)" class="link"
                  >Zadatak {{ t.num }}</NuxtLink
                >
              </li>
            </ul>
          </div>

          <div class="group">
            <h2 class="group-title"><Archive aria-hidden="true" /> Arhiva</h2>
            <ul role="list" class="links">
              <li>
                <NuxtLink to="/arhiva" class="link">Prethodne godine</NuxtLink>
              </li>
            </ul>
          </div>

          <ClientOnly>
            <div v-if="isReady" class="group">
              <h2 class="group-title">
                <CircleUser aria-hidden="true" />
                {{ user ? (displayName ?? "Moj račun") : "Račun" }}
              </h2>
              <ul role="list" class="links">
                <template v-if="user">
                  <li>
                    <NuxtLink to="/category" class="link">
                      Kategorija
                      <span v-if="category === null" class="badge"
                        >Odaberi</span
                      >
                    </NuxtLink>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="link"
                      @click="onAuthAction(signOut)"
                    >
                      Odjava
                    </button>
                  </li>
                </template>
                <li v-else>
                  <button
                    type="button"
                    class="link"
                    @click="onAuthAction(() => signIn())"
                  >
                    Prijava
                  </button>
                </li>
              </ul>
            </div>
          </ClientOnly>
        </nav>
        <UiSeparator variant="candy-cane" />
      </CollapsibleContent>
    </CollapsibleRoot>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  background: var(--color-red);
  color: var(--color-white);
  box-shadow: var(--shadow-lg);
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: var(--header-height);
  padding-inline: clamp(var(--space-4), 3vw, var(--space-8));
}

.logo {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: inherit;
  text-decoration: none;
}

.toggle {
  display: inline-flex;
  padding: var(--space-2);
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  color: inherit;
  transition: background-color var(--duration);

  &:hover {
    background: color-mix(in oklab, var(--color-white) 15%, transparent);
  }

  &:focus-visible {
    outline-color: var(--color-white);
  }

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
}

.panel {
  position: absolute;
  inset: 100% 0 auto;
  max-height: calc(100dvh - var(--header-height));
  overflow-y: auto;
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-2xl);

  &[data-state="open"] {
    animation: panel-in 250ms ease-out;
  }
  &[data-state="closed"] {
    animation: panel-out 150ms ease-in forwards;
  }
}

.nav {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space-6);
  max-width: 64rem;
  margin-inline: auto;
  padding: var(--space-6) clamp(var(--space-4), 3vw, var(--space-8));
}

.group-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
  color: var(--color-red);
  font-size: var(--text-lg);

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
}

.links {
  display: grid;
  gap: 2px;
}

.link {
  display: block;
  width: 100%;
  border: 0;
  background: none;
  font-family: inherit;
  text-align: start;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: var(--text-sm);
  text-decoration: none;
  transition:
    background-color var(--duration),
    color var(--duration);

  &:hover,
  &.router-link-exact-active {
    background: var(--color-light-red);
    color: var(--color-red);
  }
}

.badge {
  margin-inline-start: var(--space-2);
  padding: 0 var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-red);
  color: var(--color-white);
  font-size: var(--text-xs);
  font-weight: 600;
}

.empty {
  padding-inline: var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(-0.75rem);
  }
}

@keyframes panel-out {
  to {
    opacity: 0;
    transform: translateY(-0.75rem);
  }
}
</style>
