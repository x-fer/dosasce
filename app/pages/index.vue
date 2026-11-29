<script setup lang="ts">
import { currentYear } from "~/config/years";

const { t } = useI18n();
const siteUrl = useRuntimeConfig().public.siteUrl;
const title = t("seo.homeTitle");
const description = t("seo.home");

useSeoMeta({
  title,
  titleTemplate: null,
  description,
  ogTitle: title,
  ogDescription: description,
});
useHead({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "došašće++",
        alternateName: "dosasce++",
        url: `${siteUrl}/`,
        publisher: {
          "@type": "Organization",
          name: "X.FER",
          url: "https://xfer.hr/",
        },
      }),
    },
  ],
});
</script>

<template>
  <div>
    <SectionsHero />
    <UiSeparator variant="circles" />
    <SectionsTimeline />
    <UiSeparator variant="christmas-tree" />
    <SectionsAbout />
    <UiSeparator variant="crosses" />
    <SectionsOrganizers />
    <UiSeparator variant="snowflake" />
    <template v-if="currentYear.sponsors.length">
      <SectionsSponsors />
      <UiSeparator variant="circles" />
    </template>
    <SectionsContact />
    <UiSeparator variant="candy-cane" />
    <SectionsFaq />
  </div>
</template>
