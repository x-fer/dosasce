<script setup lang="ts">
defineProps<{ src: string; alt?: string }>();
</script>

<template>
  <!-- Box width from app-page.vue: min(64rem, 100% - 2 * var(--space-4)), 2px border, 1rem padding (2rem from 48rem). -->
  <UiPicture
    :src="src"
    :alt="alt ?? ''"
    sizes="(min-width: 66rem) 956px, (min-width: 48rem) calc(100vw - 100px), calc(100vw - 68px)"
    loading="eager"
    fetchpriority="high"
    class="cover"
  />
</template>

<style scoped>
.cover {
  display: block;
  margin-bottom: var(--space-8);
  overflow: hidden;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
}

.cover :deep(img) {
  width: 100%;
  aspect-ratio: 21 / 9;
  object-fit: cover;

  @media (min-width: 48rem) {
    aspect-ratio: auto;
    height: 18rem;
  }
}
</style>
