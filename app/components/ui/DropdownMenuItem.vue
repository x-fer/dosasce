<script setup lang="ts">
import { DropdownMenuItem } from "reka-ui";

defineEmits<{ select: [event: Event] }>();
</script>

<template>
  <DropdownMenuItem class="item" @select="$emit('select', $event)">
    <slot />
  </DropdownMenuItem>
</template>

<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
  cursor: pointer;
  outline: none;
  user-select: none;
  transition:
    background-color var(--duration),
    color var(--duration);

  & :slotted(svg) {
    flex-shrink: 0;
    width: 1rem;
    height: 1rem;
    color: var(--color-red);
  }

  &[data-highlighted] {
    background: var(--color-light-red);
    color: var(--color-red);
  }

  &[data-disabled] {
    opacity: 0.5;
    pointer-events: none;
  }
}
</style>
