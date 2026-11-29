<script setup lang="ts">
definePageMeta({ i18n: false });

const { $supabase, $i18n } = useNuxtApp();
const { refreshCategory } = useAuth();
const route = useRoute();
const { locales, t: translate } = useI18n();
const next = safeNext(route.query.next) ?? "/";
const localePath = useLocalePath();
const nextLocale = locales.value.find(
  (l) => next === `/${l.code}` || next.startsWith(`/${l.code}/`),
)?.code;
const categoryPath = localePath("/category", nextLocale);
const error = ref<string>();
// This page has no locale prefix; speak the language of the page the user came from.
const messagesLocale = ref($i18n.locale.value);
const t = (key: string) => translate(key, {}, { locale: messagesLocale.value });

usePageSeo({ title: t("auth.title"), description: t("auth.description") });
useSeoMeta({ robots: "noindex" });

onMounted(async () => {
  try {
    if (nextLocale) {
      await $i18n.loadLocaleMessages(nextLocale);
      messagesLocale.value = nextLocale;
    }

    if (route.query.error) {
      error.value =
        route.query.error === "access_denied"
          ? t("auth.cancelled")
          : t("auth.rejected");

      return;
    }

    const supabase = await $supabase();
    const { error: initError } = await supabase.auth.initialize();

    if (initError) throw initError;

    const { data, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!data.session) {
      error.value = t("auth.noSession");

      return;
    }

    const category = await refreshCategory();

    await navigateTo(
      category ? next : { path: categoryPath, query: { next } },
      {
        replace: true,
      },
    );
  } catch (e) {
    console.error(e);
    error.value = t("auth.generic");
  }
});
</script>

<template>
  <AppPage>
    <div v-if="error" class="state" role="alert">
      <h2>{{ t("auth.failed") }}</h2>
      <p>{{ error }}</p>
      <UiButton
        :to="{ path: '/category', query: { next } }"
        :locale="nextLocale"
        variant="outline"
        >{{ t("common.retry") }}</UiButton
      >
    </div>
    <div v-else class="state">
      <UiSpinner :label="t('auth.inProgress')" class="spinner" />
      <p>{{ t("auth.inProgressText") }}</p>
    </div>
  </AppPage>
</template>

<style scoped>
.state {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  padding: var(--space-12) var(--space-4);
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
</style>
