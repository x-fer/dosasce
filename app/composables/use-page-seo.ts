export function usePageSeo(meta: { title?: string; description?: string }) {
  const siteUrl = useRuntimeConfig().public.siteUrl;
  const url = siteUrl + useRoute().path;
  const title = meta.title ? `${meta.title} · došašće++` : "došašće++";
  const description =
    meta.description ?? useNuxtApp().$i18n.t("seo.description");

  useSeoMeta({
    title: meta.title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogType: "website",
    ogSiteName: "došašće++",
  });
}
