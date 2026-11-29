// Root `/` is Croatian. If the user picked another language in the switcher
// (saved in localStorage), send them there. No browser language detection.
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server || to.path !== "/") return;

  const { locales, defaultLocale } = useNuxtApp().$i18n;
  const preferred = getLocalePreference();

  if (
    preferred &&
    preferred !== defaultLocale &&
    locales.value.some((l) => l.code === preferred)
  ) {
    return navigateTo(`/${preferred}`, { replace: true });
  }
});
