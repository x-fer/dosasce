<script setup lang="ts">
import { Download, FileCode } from "@lucide/vue";

withDefaults(defineProps<{ base: string; tester?: boolean }>(), {
  tester: true,
});
</script>

<template>
  <div class="files">
    <UiButton :to="`${base}/input.txt`" external download
      ><Download aria-hidden="true" /> Ulazni podaci</UiButton
    >
    <UiButton
      v-if="tester"
      :to="`${base}/tester.py`"
      external
      download
      variant="primary"
      ><FileCode aria-hidden="true" /> Program za provjeru</UiButton
    >
  </div>
</template>

<style scoped>
.files {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: var(--space-3);
  margin-block: var(--space-8);

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
}
</style>
