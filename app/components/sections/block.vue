<script setup lang="ts">
defineProps<{ id: string; title?: string }>();
</script>

<template>
  <section
    :id="id"
    class="block"
    :aria-labelledby="title ? `${id}-title` : undefined"
  >
    <div class="inner">
      <h2 v-if="title" :id="`${id}-title`" class="title">{{ title }}</h2>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.block {
  display: flex;
  justify-content: center;
  width: 100%;
  padding-block: var(--space-8);
  background: var(--color-bg);
}

.inner {
  width: 100%;
  padding-inline: var(--space-8);

  @media (min-width: 768px) {
    width: 75%;
    padding-inline: 0;
  }
}

.title {
  margin-bottom: var(--space-6);
  font-size: var(--text-3xl);
  line-height: 1.25;
  letter-spacing: 0.025em;
  color: var(--color-text);

  @media (min-width: 768px) {
    font-size: var(--text-4xl);
  }
}

.inner :deep(p) {
  font-size: var(--text-base);
  line-height: 1.75rem;
  letter-spacing: 0.025em;

  @media (min-width: 768px) {
    font-size: var(--text-lg);
    line-height: 2rem;
  }
}
</style>
