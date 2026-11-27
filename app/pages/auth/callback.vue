<script setup lang="ts">
definePageMeta({ i18n: false });

usePageSeo({ title: "Prijava", description: "Prijava preko Kontestisa." });
useSeoMeta({ robots: "noindex" });

const { $supabase: supabase } = useNuxtApp();
const { refreshCategory } = useAuth();
const route = useRoute();
const { locales, defaultLocale } = useI18n();
const next = safeNext(route.query.next) ?? `/${defaultLocale}`;
const localePath = useLocalePath();
const nextLocale = locales.value.find(
  (l) => next === `/${l.code}` || next.startsWith(`/${l.code}/`),
)?.code;
const categoryPath = localePath("/category", nextLocale);
const error = ref<string>();

onMounted(async () => {
  try {
    if (route.query.error) {
      error.value =
        route.query.error === "access_denied"
          ? "Prijava je otkazana."
          : "Kontestis je odbio prijavu. Pokušaj ponovno.";

      return;
    }

    const { error: initError } = await supabase.auth.initialize();

    if (initError) throw initError;

    const { data, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!data.session) {
      error.value = "Sesija nije pronađena. Pokušaj ponovno.";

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
    error.value = "Nešto je pošlo po zlu. Pokušaj ponovno.";
  }
});
</script>

<template>
  <AppPage>
    <div v-if="error" class="state" role="alert">
      <h2>Prijava nije uspjela</h2>
      <p>{{ error }}</p>
      <UiButton
        :to="{ path: '/category', query: { next } }"
        :locale="nextLocale"
        variant="outline"
        >Pokušaj ponovno</UiButton
      >
    </div>
    <div v-else class="state">
      <UiSpinner label="Prijava u tijeku" class="spinner" />
      <p>Prijava u tijeku…</p>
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
