<script setup lang="ts">
import { AccordionRoot } from "reka-ui";
</script>

<template>
  <AccordionRoot type="multiple" :unmount-on-hide="false" class="accordion">
    <slot />
  </AccordionRoot>
</template>

<style scoped>
.accordion {
  width: 100%;
}
</style>
