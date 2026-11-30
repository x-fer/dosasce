// Root `/` is Croatian. If the user picked another language in the switcher
// (saved in localStorage), send them there. No browser language detection.
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server || to.path !== "/") return;

  const nuxtApp = useNuxtApp();
  const { locales, defaultLocale } = nuxtApp.$i18n;
  const preferred = getLocalePreference();

  if (
    preferred &&
    preferred !== defaultLocale &&
    locales.value.some((l) => l.code === preferred)
  ) {
    const target = `/${preferred}`;

    // Redirecting mid-hydration renders /en over the prerendered Croatian HTML (hydration mismatch).
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce("app:suspense:resolve", async () => {
        await navigateTo(target, { replace: true });
      });
      return;
    }

    return navigateTo(target, { replace: true });
  }
});
