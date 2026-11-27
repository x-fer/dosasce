<template>
  <article class="page">
    <slot />
  </article>
</template>

<style scoped>
.page {
  width: min(64rem, 100% - 2 * var(--space-4));
  margin: var(--space-12) auto var(--space-16);
  padding: var(--space-6) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg);

  @media (width >= 48rem) {
    padding: var(--space-12) var(--space-8);
    border: 2px solid var(--color-light-red);
  }
}
</style>
