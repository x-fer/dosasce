<script setup lang="ts">
defineProps<{ n: string; title: string }>();
</script>

<template>
  <section class="rule">
    <span class="door" aria-hidden="true">{{ n }}</span>
    <div>
      <h3 class="rule-title">{{ title }}</h3>
      <div class="rule-body"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
.rule {
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
  padding: var(--space-4);
  border: 2px dashed var(--color-light-red);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.door {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: var(--radius-sm);
  background: var(--color-red);
  color: var(--color-white);
  font-size: var(--text-xl);
  font-weight: 700;
}

.rule-title {
  margin: 0;
  color: var(--color-red);
  font-size: var(--text-lg);
}

.rule-body {
  margin-top: var(--space-1);

  & :deep(p) {
    margin: 0;
  }
}
</style>
