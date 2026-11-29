<script setup lang="ts">
import { DropdownMenuItem } from "reka-ui";

/** `localized`: `to` already carries a locale prefix (e.g. from useSwitchLocalePath). */
defineProps<{ to?: string; localized?: boolean }>();
defineEmits<{ select: [event: Event] }>();
</script>

<template>
  <DropdownMenuItem v-if="to" class="item" as-child>
    <NuxtLink v-if="localized" :to="to"><slot /></NuxtLink>
    <NuxtLinkLocale v-else :to="to"><slot /></NuxtLinkLocale>
  </DropdownMenuItem>
  <DropdownMenuItem v-else class="item" @select="$emit('select', $event)">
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
  text-decoration: none;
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
    color: var(--color-black);
  }

  &[aria-current="true"] {
    font-weight: 700;
  }

  &[data-disabled] {
    opacity: 0.5;
    pointer-events: none;
  }
}
</style>
