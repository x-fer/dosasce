<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";

const { align = "end" } = defineProps<{ align?: "start" | "center" | "end" }>();
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <slot name="trigger" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="ui-dropdown"
        :align="align"
        :side-offset="8"
        :collision-padding="8"
      >
        <slot />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<!-- Not scoped: Reka wraps the content in a positioning div, so the scoped attribute never reaches it. -->
<style>
.ui-dropdown {
  z-index: 50;
  display: grid;
  gap: 2px;
  min-width: 12rem;
  padding: var(--space-1);
  border: 1px solid var(--color-light-red);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 12px 32px -12px
    color-mix(in oklab, var(--color-red) 35%, transparent);
  transform-origin: var(--reka-dropdown-menu-content-transform-origin);

  &[data-state="open"] {
    animation: ui-dropdown-in var(--duration) ease-out;
  }
  &[data-state="closed"] {
    animation: ui-dropdown-out 150ms ease-in forwards;
  }
}

@keyframes ui-dropdown-in {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(-4px);
  }
}

@keyframes ui-dropdown-out {
  to {
    opacity: 0;
    transform: scale(0.96);
  }
}
</style>
