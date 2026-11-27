<script setup lang="ts">
usePageSeo({ title: "Prijava", description: "Prijava preko Kontestisa." });
useSeoMeta({ robots: "noindex" });

const { $supabase: supabase } = useNuxtApp();
const { refreshCategory } = useAuth();
const route = useRoute();
const next = safeNext(route.query.next) ?? "/";
const error = ref<string>();

onMounted(async () => {
  try {
    const queryError = route.query.error_description ?? route.query.error;

    if (queryError) throw new Error(String(queryError));

    const { error: initError } = await supabase.auth.initialize();

    if (initError) throw initError;

    const { data, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!data.session) throw new Error("Sesija nije pronađena.");

    const category = await refreshCategory();

    await navigateTo(category ? next : { path: "/category", query: { next } }, {
      replace: true,
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  }
});
</script>

<template>
  <AppPage>
    <div v-if="error" class="state" role="alert">
      <h2>Prijava nije uspjela</h2>
      <p>{{ error }}</p>
      <UiButton :to="{ path: '/category', query: { next } }" variant="outline"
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
