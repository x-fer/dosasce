<script setup lang="ts">
import {
  Archive,
  ChevronDown,
  CircleUser,
  Languages,
  LogIn,
  LogOut,
  Menu,
  Tag,
  X,
} from "@lucide/vue";
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from "reka-ui";

import { currentYear } from "~/config/years";

const isOpen = ref(false);
const isTasksOpen = ref(false);
const { isReady, user, displayName, category, signIn, signOut } = useAuth();
const route = useRoute();

const tasks = computed(() =>
  currentYear.tasks.filter((t) => isPublished(currentYear.year, t.num)),
);
const firstOpening = computed(
  () => currentYear.tasks[0] && formatDate(currentYear.tasks[0].opensAt),
);
const { t, locale, locales, defaultLocale } = useI18n();
const accountName = computed(() => displayName.value ?? t("header.account"));
const switchLocalePath = useSwitchLocalePath();
const error = useError();

// Error pages have no route for switchLocalePath (nuxt-modules/i18n#3166), so swap the URL's
// locale prefix. Static 404s are prerendered at `/<locale>/404.html`, so read the real URL.
const errorPath = ref("/");
const syncErrorPath = () => (errorPath.value = location.pathname);
onMounted(syncErrorPath);
watch(error, syncErrorPath, { flush: "post" });

function swapPrefix(path: string, code: string) {
  const [, first, ...rest] = path.split("/");
  const bare = locales.value.some((l) => l.code === first)
    ? `/${rest.join("/")}`
    : path;
  if (code === defaultLocale) return bare;
  return bare === "/" ? `/${code}` : `/${code}${bare}`;
}

const localeLinks = computed(() =>
  locales.value
    .map((l) => ({
      ...l,
      to: error.value
        ? swapPrefix(errorPath.value, l.code)
        : switchLocalePath(l.code),
    }))
    .filter((l) => l.to),
);
const nextLocale = computed(() => {
  const i = localeLinks.value.findIndex((l) => l.code === locale.value);
  return localeLinks.value[(i + 1) % localeLinks.value.length];
});

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false;
    isTasksOpen.value = false;
  },
);

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") isOpen.value = false;
}

function onDesktop(event: MediaQueryListEvent) {
  if (event.matches) isOpen.value = false;
}

let desktopQuery: MediaQueryList | undefined;

watch(isOpen, (value) => {
  document.documentElement.style.overflow = value ? "hidden" : "";
  desktopQuery ??= matchMedia("(width >= 48rem)");

  if (value) {
    document.addEventListener("keydown", onKeyDown);
    desktopQuery.addEventListener("change", onDesktop);
  } else {
    document.removeEventListener("keydown", onKeyDown);
    desktopQuery.removeEventListener("change", onDesktop);
  }
});

onBeforeUnmount(() => {
  isOpen.value = false;
  document.documentElement.style.overflow = "";
  document.removeEventListener("keydown", onKeyDown);
  desktopQuery?.removeEventListener("change", onDesktop);
});

async function onAuthAction(action: () => Promise<void>) {
  try {
    await action();
  } catch {
    toast.add({
      title: t("common.genericError"),
      description: t("common.tryAgain"),
      status: "error",
    });
  }
}
</script>

<template>
  <div
    v-if="isOpen"
    class="backdrop"
    aria-hidden="true"
    @click="isOpen = false"
  />
  <header class="header">
    <CollapsibleRoot v-model:open="isOpen">
      <div class="bar">
        <NuxtLinkLocale to="/" class="logo">došašće++</NuxtLinkLocale>

        <nav class="desktop-nav" :aria-label="t('header.mainNav')">
          <PopoverRoot v-if="tasks.length" v-model:open="isTasksOpen">
            <PopoverTrigger class="nav-link">
              {{ t("header.tasks", { year: currentYear.year }) }}
              <ChevronDown aria-hidden="true" />
            </PopoverTrigger>
            <PopoverPortal>
              <PopoverContent
                class="app-header-tasks"
                :side-offset="8"
                :collision-padding="8"
              >
                <TaskList :year="currentYear.year" :tasks="tasks" />
              </PopoverContent>
            </PopoverPortal>
          </PopoverRoot>
          <span v-else class="nav-note">
            {{ t("header.firstTask", { date: firstOpening }) }}
          </span>
          <NuxtLinkLocale to="/archive" class="nav-link">{{
            t("header.archive")
          }}</NuxtLinkLocale>
        </nav>

        <div class="end">
          <UiDropdownMenu v-if="localeLinks.length > 1">
            <template #trigger>
              <button type="button" class="language desktop-only">
                <Languages aria-hidden="true" />
                <span class="visually-hidden">{{ t("header.language") }}</span>
                {{ locale.toUpperCase() }}
                <ChevronDown aria-hidden="true" />
              </button>
            </template>
            <UiDropdownMenuItem
              v-for="l in localeLinks"
              :key="l.code"
              :to="l.to"
              localized
              :lang="l.language"
              :hreflang="l.language"
              :aria-current="l.code === locale ? 'true' : undefined"
              @click="setLocalePreference(l.code)"
            >
              {{ l.name }}
            </UiDropdownMenuItem>
          </UiDropdownMenu>

          <ClientOnly>
            <template v-if="isReady">
              <UiDropdownMenu v-if="user">
                <template #trigger>
                  <button type="button" class="account desktop-only">
                    <CircleUser aria-hidden="true" />
                    <span class="account-name">{{ accountName }}</span>
                    <span v-if="category === null" class="dot" />
                    <ChevronDown aria-hidden="true" />
                  </button>
                </template>
                <UiDropdownMenuItem to="/category">
                  <Tag aria-hidden="true" /> {{ t("header.category") }}
                  <span v-if="category === null" class="badge">{{
                    t("header.choose")
                  }}</span>
                </UiDropdownMenuItem>
                <UiDropdownMenuItem @select="onAuthAction(signOut)">
                  <LogOut aria-hidden="true" /> {{ t("header.signOut") }}
                </UiDropdownMenuItem>
              </UiDropdownMenu>
              <button
                v-else
                type="button"
                class="login desktop-only"
                @click="onAuthAction(() => signIn())"
              >
                <LogIn aria-hidden="true" /> {{ t("header.signIn") }}
              </button>
            </template>
          </ClientOnly>

          <NuxtLink
            v-if="localeLinks.length > 1 && nextLocale"
            :to="nextLocale.to"
            :hreflang="nextLocale.language"
            :aria-label="
              t('header.switchLanguage', {
                current: locale.toUpperCase(),
                next: nextLocale.name,
              })
            "
            class="language mobile-only"
            @click="setLocalePreference(nextLocale.code)"
          >
            <Languages aria-hidden="true" /> {{ locale.toUpperCase() }}
          </NuxtLink>

          <CollapsibleTrigger
            class="toggle"
            :aria-label="isOpen ? t('header.closeMenu') : t('header.openMenu')"
          >
            <X v-if="isOpen" aria-hidden="true" />
            <Menu v-else aria-hidden="true" />
            <span v-if="user && category === null" class="dot" />
          </CollapsibleTrigger>
        </div>
      </div>

      <CollapsibleContent class="sheet">
        <nav class="sheet-nav" :aria-label="t('header.nav')">
          <p class="sheet-title">
            {{ t("header.tasks", { year: currentYear.year }) }}
          </p>
          <TaskList
            v-if="tasks.length"
            class="sheet-tasks"
            :year="currentYear.year"
            :tasks="tasks"
          />
          <p v-else class="sheet-note">
            {{ t("header.firstTaskOpens", { date: firstOpening }) }}
          </p>

          <NuxtLinkLocale to="/archive" class="row">
            <Archive aria-hidden="true" /> {{ t("header.archive") }}
          </NuxtLinkLocale>

          <ClientOnly>
            <div v-if="isReady" class="sheet-account">
              <template v-if="user">
                <p class="sheet-title">{{ accountName }}</p>
                <NuxtLinkLocale to="/category" class="row">
                  <Tag aria-hidden="true" /> {{ t("header.category") }}
                  <span v-if="category === null" class="badge">{{
                    t("header.choose")
                  }}</span>
                </NuxtLinkLocale>
                <button
                  type="button"
                  class="row"
                  @click="onAuthAction(signOut)"
                >
                  <LogOut aria-hidden="true" /> {{ t("header.signOut") }}
                </button>
              </template>
              <UiButton
                v-else
                variant="primary"
                class="sheet-login"
                @click="onAuthAction(() => signIn())"
              >
                <LogIn aria-hidden="true" /> {{ t("header.signIn") }}
              </UiButton>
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

  :deep(:focus-visible) {
    outline-color: var(--color-white);
  }
}

.backdrop {
  position: fixed;
  inset: 0;
  z-index: 49;
  background: color-mix(in oklab, var(--color-black) 40%, transparent);
  animation: backdrop-in var(--duration) ease-out;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  min-height: var(--header-height);
  padding-inline: clamp(var(--space-4), 3vw, var(--space-8));
}

.logo {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: inherit;
  text-decoration: none;
}

.end {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-inline-start: auto;
}

/* Red-bar controls share one look: white text, translucent white on hover. */
.nav-link,
.account,
.language,
.login,
.toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  color: inherit;
  font-family: inherit;
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background-color var(--duration);

  &:hover,
  &[data-state="open"] {
    background: color-mix(in oklab, var(--color-white) 18%, transparent);
  }
  &:focus-visible {
    outline-color: var(--color-white);
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}

.desktop-nav {
  display: none;
  align-items: center;
  gap: var(--space-1);
}

.nav-note {
  padding-inline: var(--space-3);
  font-size: var(--text-sm);
  opacity: 0.85;
}

.login.login {
  gap: var(--space-2);
  background: var(--color-green);

  &:hover {
    background: color-mix(in oklab, var(--color-green) 85%, var(--color-white));
  }
}

.account {
  gap: var(--space-2);
  max-width: 16rem;
}

.account-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dot {
  flex-shrink: 0;
  width: 0.625rem;
  height: 0.625rem;
  border-radius: var(--radius-full);
  background: var(--color-light-yellow);
  animation: dot-pulse 1.5s ease-out infinite;
}

.desktop-only {
  display: none;
}

.toggle {
  position: relative;

  .dot {
    position: absolute;
    top: var(--space-1);
    right: var(--space-1);
  }
}

.toggle svg {
  width: 1.5rem;
  height: 1.5rem;
}

@media (width >= 48rem) {
  .bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
  }

  .logo {
    justify-self: start;
  }

  .desktop-nav {
    display: flex;
  }

  .desktop-only {
    display: inline-flex;
  }

  .mobile-only,
  .toggle,
  .sheet,
  .backdrop {
    display: none;
  }
}

.sheet {
  position: absolute;
  inset: 100% 0 auto;
  max-height: calc(100dvh - var(--header-height));
  overflow-y: auto;
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-2xl);

  :deep(:focus-visible) {
    outline-color: var(--color-focus);
  }

  &[data-state="open"] {
    animation: sheet-in 200ms ease-out;
  }
  &[data-state="closed"] {
    animation: sheet-out 150ms ease-in forwards;
  }
}

.sheet-nav {
  display: grid;
  gap: 2px;
  padding: var(--space-4);
}

.sheet-title {
  margin-top: var(--space-2);
  padding: var(--space-2) var(--space-3) var(--space-1);
  color: var(--color-red);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.sheet-note {
  padding: var(--space-2) var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.sheet-tasks {
  padding-inline: var(--space-3);
}

.row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  color: var(--color-text);
  font-family: inherit;
  font-size: var(--text-base);
  text-align: start;
  text-decoration: none;
  cursor: pointer;

  &:hover,
  &.router-link-exact-active {
    background: var(--color-light-red);
    color: var(--color-black);
  }

  &[aria-current="true"] {
    font-weight: 700;
  }

  svg {
    flex-shrink: 0;
    width: 1.125rem;
    height: 1.125rem;
    color: var(--color-red);
  }
}

.sheet-account {
  display: grid;
  gap: 2px;
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.sheet-login {
  width: 100%;
}

.badge {
  margin-inline-start: auto;
  padding: 0 var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-light-red);
  color: var(--color-black);
  font-size: var(--text-xs);
  font-weight: 600;
}

@keyframes dot-pulse {
  from {
    box-shadow: 0 0 0 0
      color-mix(in oklab, var(--color-light-yellow) 90%, transparent);
  }

  to {
    box-shadow: 0 0 0 0.5rem transparent;
  }
}

@keyframes backdrop-in {
  from {
    opacity: 0;
  }
}

@keyframes sheet-in {
  from {
    opacity: 0;
    transform: translateY(-0.5rem);
  }
}

@keyframes sheet-out {
  to {
    opacity: 0;
    transform: translateY(-0.5rem);
  }
}
</style>

<!-- Not scoped: Reka wraps portalled content in a positioning div the scoped attribute never reaches. -->
<style>
.app-header-tasks {
  z-index: 50;
  width: min(34rem, calc(100vw - 2rem));
  padding: var(--space-2) var(--space-4) var(--space-3);
  border: 1px solid var(--color-light-red);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 12px 32px -12px
    color-mix(in oklab, var(--color-red) 35%, transparent);

  li:last-child {
    border-bottom: 0;
  }

  &[data-state="open"] {
    animation: ui-dropdown-in var(--duration) ease-out;
  }
}
</style>
