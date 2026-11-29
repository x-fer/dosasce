<script setup lang="ts">
defineProps<{ title: string; description: string }>();
</script>

<template>
  <div class="banner">
    <span class="dot" aria-hidden="true" />
    <div class="text">
      <p class="title">{{ title }}</p>
      <p class="description">{{ description }}</p>
    </div>
  </div>
</template>

<style scoped>
.banner {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-red);
  border-radius: var(--radius-full);
  background: var(--color-white);

  @media (min-width: 768px) {
    margin-bottom: var(--space-6);
    padding: 0.625rem var(--space-4);
  }
}

.dot {
  width: 0.5rem;
  height: 0.5rem;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-green);
}

@media (prefers-reduced-motion: no-preference) {
  .dot {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
}

.text {
  display: grid;
  gap: 0.125rem;
}

.title,
.description {
  font-size: var(--text-xs);
  line-height: 1.25;

  @media (min-width: 768px) {
    font-size: var(--text-sm);
  }
}

.title {
  font-family: var(--font-display);
  color: var(--color-red);
}

.description {
  color: var(--color-text-muted);
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}
</style>
