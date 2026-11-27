<script setup lang="ts">
defineProps<{ src: string; alt?: string }>();
</script>

<template>
  <NuxtPicture
    :src="src"
    :alt="alt ?? ''"
    width="1024"
    height="300"
    sizes="100vw md:1024px"
    loading="eager"
    fetchpriority="high"
    class="cover"
    :img-attrs="{ class: 'cover-img' }"
  />
</template>

<style scoped>
.cover {
  display: block;
  margin-bottom: var(--space-8);
  overflow: hidden;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
}

.cover :deep(.cover-img) {
  width: 100%;
  height: 18rem;
  object-fit: cover;
}
</style>
