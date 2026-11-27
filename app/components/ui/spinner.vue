<script setup lang="ts">
import { LoaderCircle } from "@lucide/vue";

defineProps<{ label?: string }>();
</script>

<template>
  <span class="spinner" :role="label ? 'status' : undefined">
    <LoaderCircle class="icon" aria-hidden="true" />
    <span v-if="label" class="visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped>
.spinner {
  display: inline-flex;
  width: 1.25em;
  height: 1.25em;
}

.icon {
  width: 100%;
  height: 100%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
