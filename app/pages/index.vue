<script setup lang="ts">
import { currentYear } from "~/config/years";

const { t } = useI18n();

useSeoMeta({ description: t("seo.home") });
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
