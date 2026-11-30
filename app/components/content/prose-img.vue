<script setup lang="ts">
defineProps<{ src: string; alt?: string }>();
</script>

<template>
  <!-- Prose column is as wide as the cover (see content-cover.vue). -->
  <UiPicture
    :src="src"
    :alt="alt ?? ''"
    sizes="(min-width: 66rem) 956px, (min-width: 48rem) calc(100vw - 100px), calc(100vw - 68px)"
  />
</template>
