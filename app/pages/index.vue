<script setup lang="ts">
import { currentYear } from "~/config/years";

useSeoMeta({
  description:
    "došašće++ je online božićno optimizacijsko natjecanje inspirirano natjecanjem Advent of Code.",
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
