<script setup lang="ts">
import { currentYear } from "~/config/years";

const images = [
  "/images/mistletoe.png",
  "/images/snowman.png",
  "/images/trees.png",
  "/images/presents.png",
];
</script>

<template>
  <section id="timeline" class="timeline" aria-label="Vremenska crta">
    <SectionsTimelineCard
      v-for="(task, i) in currentYear.tasks"
      :key="task.num"
      :name="`Zadatak ${task.num}`"
      :image="images[i]"
      :left="i % 2 === 0"
    >
      <UiAnchor
        v-if="isPublished(currentYear.year, task.num)"
        :href="taskPath(currentYear.year, task.num)"
        class="open"
      >
        Otvori zadatak
      </UiAnchor>
      <template v-else>
        <p>od {{ formatDate(task.opensAt) }}</p>
        <p>do {{ formatDate(task.closesAt) }}</p>
      </template>
    </SectionsTimelineCard>

    <SectionsTimelineCard name="Dodjela" awards>
      <template v-if="currentYear.awards">
        <p>{{ formatDate(currentYear.awards.date) }}</p>
        <p class="location">{{ currentYear.awards.location }}</p>
      </template>
      <p v-else>uskoro</p>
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
