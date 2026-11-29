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

const { t } = useI18n();

usePageSeo({
  title: t("categoryPage.title"),
  description: t("categoryPage.description"),
});
useSeoMeta({ robots: "noindex" });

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
const accepted = ref(false);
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
      title: t("categoryPage.signInFailed"),
      description: t("common.tryAgain"),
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
            title: t("categoryPage.saved"),
            description: t(categoryKey(selected.value)),
            status: "success",
          }
        : {
            title: t("categoryPage.alreadyChosen"),
            description: t("categoryPage.alreadyChosenText"),
            status: "warning",
          },
    );

    if (next.value) await navigateTo(next.value);
  } catch {
    toast.add({
      title: t("categoryPage.saveFailed"),
      description: t("categoryPage.saveFailedText"),
      status: "error",
    });
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <AppPage>
    <h1 class="title">{{ t("categoryPage.title") }}</h1>

    <ClientOnly>
      <div
        v-if="!isReady || (user && category === undefined && !hasLoadError)"
        class="state"
      >
        <UiSpinner :label="t('common.loading')" class="spinner" />
      </div>

      <div v-else-if="!user" class="state">
        <h2>{{ t("categoryPage.signInTitle") }}</h2>
        <p>{{ t("categoryPage.signInText") }}</p>
        <UiButton @click="login">{{ t("categoryPage.signIn") }}</UiButton>
      </div>

      <div v-else-if="hasLoadError" class="state" role="alert">
        <h2>{{ t("categoryPage.loadFailed") }}</h2>
        <p>{{ t("categoryPage.loadFailedText") }}</p>
        <UiButton variant="outline" @click="load">{{
          t("common.retry")
        }}</UiButton>
      </div>

      <div v-else class="content">
        <p class="name">{{ displayName ?? t("categoryPage.signedInUser") }}</p>

        <div v-if="category" class="locked">
          <Lock aria-hidden="true" />
          <div>
            <p class="locked-label">
              {{ $t(categoryKey(category)) }}
            </p>
            <i18n-t keypath="categoryPage.locked" tag="p">
              <template #email>
                <UiAnchor href="mailto:dosasce@xfer.hr"
                  >dosasce@xfer.hr</UiAnchor
                >
              </template>
            </i18n-t>
          </div>
        </div>

        <form v-else @submit.prevent="isConfirming = !!selected && accepted">
          <div class="warning">
            <TriangleAlert aria-hidden="true" />
            <i18n-t keypath="categoryPage.warning" tag="p">
              <template #year>{{ currentYear.year }}</template>
              <template #final>
                <strong>{{ t("categoryPage.warningFinal") }}</strong>
              </template>
            </i18n-t>
          </div>

          <fieldset class="options" :disabled="isSaving">
            <legend class="visually-hidden">
              {{ t("categoryPage.legend") }}
            </legend>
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
                <span class="option-description">{{
                  t(`categoryPage.descriptions.${c}`)
                }}</span>
              </span>
            </label>
          </fieldset>

          <label class="terms">
            <input
              v-model="accepted"
              type="checkbox"
              required
              :disabled="isSaving"
            />
            <i18n-t keypath="categoryPage.terms" tag="span">
              <template #terms>
                <NuxtLinkLocale to="/terms" target="_blank">{{
                  t("categoryPage.termsLink")
                }}</NuxtLinkLocale>
              </template>
              <template #privacy>
                <NuxtLinkLocale to="/privacy" target="_blank">{{
                  t("categoryPage.privacyLink")
                }}</NuxtLinkLocale>
              </template>
            </i18n-t>
          </label>

          <AlertDialogRoot v-model:open="isConfirming">
            <div class="actions">
              <AlertDialogTrigger as-child>
                <UiButton
                  :disabled="!selected || !accepted"
                  :loading="isSaving"
                  >{{ t("categoryPage.save") }}</UiButton
                >
              </AlertDialogTrigger>
            </div>
            <AlertDialogPortal>
              <AlertDialogOverlay class="category-dialog-overlay" />
              <AlertDialogContent class="category-dialog">
                <AlertDialogTitle class="category-dialog-title">{{
                  t("categoryPage.confirmTitle")
                }}</AlertDialogTitle>
                <AlertDialogDescription class="category-dialog-description">
                  <i18n-t keypath="categoryPage.confirmText">
                    <template #category>
                      <strong>{{
                        selected && t(categoryKey(selected))
                      }}</strong>
                    </template>
                  </i18n-t>
                </AlertDialogDescription>
                <div class="category-dialog-actions">
                  <AlertDialogCancel as-child>
                    <UiButton variant="ghost">{{
                      t("categoryPage.cancel")
                    }}</UiButton>
                  </AlertDialogCancel>
                  <AlertDialogAction as-child>
                    <UiButton variant="primary" @click="submit">{{
                      t("categoryPage.confirm")
                    }}</UiButton>
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialogPortal>
          </AlertDialogRoot>
        </form>
      </div>

      <template #fallback>
        <div class="state">
          <UiSpinner :label="t('common.loading')" class="spinner" />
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
  align-items: center;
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
    flex-shrink: 0;
    width: 1em;
    height: 1em;
    margin: calc((1lh - 1em) / 2) 0 0;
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

.terms {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  cursor: pointer;

  input {
    flex-shrink: 0;
    width: 1em;
    height: 1em;
    margin: calc((1lh - 1em) / 2) 0 0;
    accent-color: var(--color-red);
  }

  a {
    color: var(--color-red);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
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
