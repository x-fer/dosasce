/** Appends the brand unless the title already contains it. */
export const brandTitle = (title?: string) =>
  !title
    ? "došašće++"
    : title.includes("došašće++")
      ? title
      : `${title} | došašće++`;

export function usePageSeo(meta: {
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
}) {
  const siteUrl = useRuntimeConfig().public.siteUrl;
  const title = brandTitle(meta.title);
  const description =
    meta.description ?? useNuxtApp().$i18n.t("seo.description");

  useSeoMeta({
    title: meta.title,
    description,
    ogTitle: title,
    ogDescription: description,
    ...(meta.image && {
      ogImage: siteUrl + meta.image,
      ogImageAlt: meta.imageAlt ?? meta.title,
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
    }),
  });
}
