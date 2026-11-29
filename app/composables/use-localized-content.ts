type Kind = "pages" | "tasks";

/** Content in the current locale, falling back to Croatian when not translated. */
export function useLocalizedContent(kind: Kind, path: string) {
  const locale = useNuxtApp().$i18n.locale.value;
  // All locale collections share one schema; the cast just picks a member of the union.
  const query = (l: string) =>
    queryCollection(`${kind}_${l}` as `${Kind}_hr`)
      .path(path)
      .first();

  return useAsyncData(`${kind}-${locale}-${path}`, async () =>
    locale === "hr" ? query("hr") : ((await query(locale)) ?? query("hr")),
  );
}
