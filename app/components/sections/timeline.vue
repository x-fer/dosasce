<script setup lang="ts">
import { currentYear } from "~/config/years";

const { t } = useI18n();

const images = [
  "/images/mistletoe.png",
  "/images/snowman.png",
  "/images/trees.png",
  "/images/presents.png",
];
</script>

<template>
  <section id="timeline" class="timeline" aria-labelledby="timeline-title">
    <h2 id="timeline-title" class="visually-hidden">
      {{ t("timeline.label") }}
    </h2>
    <SectionsTimelineCard
      v-for="(task, i) in currentYear.tasks"
      :key="task.num"
      :name="t('task.placeholder', { num: task.num })"
      :image="images[i]"
      :left="i % 2 === 0"
    >
      <UiAnchor
        v-if="isPublished(currentYear.year, task.num)"
        :href="taskPath(currentYear.year, task.num)"
        class="open"
      >
        {{ t("timeline.open") }}
      </UiAnchor>
      <template v-else>
        <p>{{ t("timeline.from", { date: formatDate(task.opensAt) }) }}</p>
        <p>{{ t("timeline.to", { date: formatDate(task.closesAt) }) }}</p>
      </template>
    </SectionsTimelineCard>

    <SectionsTimelineCard :name="t('timeline.awards')" awards>
      <template v-if="currentYear.awards">
        <p>{{ formatDateTime(currentYear.awards.date) }}</p>
        <p class="location">{{ currentYear.awards.location }}</p>
      </template>
      <p v-else>{{ t("timeline.soon") }}</p>
    </SectionsTimelineCard>
  </section>
</template>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  background: var(--color-bg);
}

.open {
  font-weight: 600;
}

.location {
  font-size: var(--text-base);
  line-height: 1.25;

  @media (min-width: 768px) {
    font-size: var(--text-lg);
  }
}
</style>
