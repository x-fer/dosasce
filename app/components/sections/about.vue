<script setup lang="ts">
import { currentYear } from "~/config/years";

const { t } = useI18n();
const start = formatDate(currentYear.tasks[0]!.opensAt);
const end = formatDate(currentYear.tasks.at(-1)!.closesAt);
const awards = currentYear.awards
  ? t("about.awardsOn", { date: formatDate(currentYear.awards.date) })
  : t("about.awardsAtFer");
</script>

<template>
  <SectionsBlock id="about">
    <i18n-t keypath="about.intro" tag="p" class="intro">
      <template #brand><b class="brand">došašće++</b></template>
      <template #aoc>
        <UiAnchor href="https://adventofcode.com/">Advent of Code</UiAnchor>
      </template>
      <template #days>
        <strong>{{ t("about.days") }}</strong>
      </template>
      <template #school>
        <strong>{{ t("about.school") }}</strong>
      </template>
      <template #undergrad>
        <strong>{{ t("about.undergrad") }}</strong>
      </template>
      <template #grad>
        <strong>{{ t("about.grad") }}</strong>
      </template>
      <template #open>
        <strong>{{ t("about.open") }}</strong>
      </template>
    </i18n-t>

    <i18n-t keypath="about.details" tag="p">
      <template #start>
        <strong>{{ start }}</strong>
      </template>
      <template #end>
        <strong>{{ end }}</strong>
      </template>
      <template #kontestis><strong>Kontestis</strong></template>
      <template #awards>
        <strong>{{ awards }}</strong>
      </template>
    </i18n-t>
  </SectionsBlock>
</template>

<style scoped>
.intro {
  margin-bottom: var(--space-4);
}

.brand {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 400;
  letter-spacing: 0.025em;

  @media (min-width: 768px) {
    font-size: var(--text-2xl);
  }
}
</style>
