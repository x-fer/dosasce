<script setup lang="ts">
import { currentYear } from "~/config/years";

const { t } = useI18n();
const start = formatDate(currentYear.tasks[0]!.opensAt);
const end = formatDate(currentYear.tasks.at(-1)!.closesAt);
const openTime = formatTime(currentYear.tasks[0]!.opensAt);
const closeTime = formatTime(currentYear.tasks.at(-1)!.closesAt);
const awards = currentYear.awards
  ? t("about.awardsOn", { date: formatDate(currentYear.awards.date) })
  : t("about.awardsAtFer");
</script>

<template>
  <SectionsBlock id="about" :title="t('about.title')">
    <i18n-t keypath="about.intro" tag="p">
      <template #brand><b class="brand">došašće++</b></template>
      <template #aoc>
        <UiAnchor href="https://adventofcode.com/">Advent of Code</UiAnchor>
      </template>
    </i18n-t>

    <i18n-t keypath="about.schedule" tag="p">
      <template #start>
        <strong>{{ start }}</strong>
      </template>
      <template #end>
        <strong>{{ end }}</strong>
      </template>
      <template #openTime>
        <strong>{{ openTime }}</strong>
      </template>
      <template #closeTime>
        <strong>{{ closeTime }}</strong>
      </template>
    </i18n-t>

    <i18n-t keypath="about.categories" tag="p">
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

    <i18n-t keypath="about.signin" tag="p">
      <template #kontestis>
        <UiAnchor href="https://kontestis.ac/">Kontestis</UiAnchor>
      </template>
    </i18n-t>

    <i18n-t keypath="about.prizes" tag="p">
      <template #awards>
        <strong>{{ awards }}</strong>
      </template>
    </i18n-t>
  </SectionsBlock>
</template>

<style scoped>
p:not(:last-child) {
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
