<script setup lang="ts">
import type { RouteLocationNamedI18n } from "vue-router";

const props = withDefaults(
  defineProps<{
    variant?: "default" | "primary" | "secondary" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
    loading?: boolean;
    disabled?: boolean;
    to?: RouteLocationNamedI18n;
    type?: "button" | "submit" | "reset";
  }>(),
  {
    variant: "default",
    size: "md",
    to: undefined,
    type: "button",
  },
);

const isDisabled = computed(() => props.disabled || props.loading);
</script>

<template>
  <NuxtLinkLocale
    v-if="to"
    :to="to"
    class="button"
    :data-variant="variant"
    :data-size="size"
  >
    <slot />
  </NuxtLinkLocale>
  <button
    v-else
    :type="type"
    class="button"
    :data-variant="variant"
    :data-size="size"
    :disabled="isDisabled"
    :aria-busy="loading || undefined"
  >
    <span class="content" :class="{ hidden: loading }"><slot /></span>
    <UiSpinner v-if="loading" class="spinner" />
  </button>
</template>

<style scoped>
.button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 2px solid transparent;
  font-family: var(--font-sans);
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color var(--duration),
    color var(--duration),
    border-color var(--duration);

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

[data-size="sm"] {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-sm);
  border-radius: var(--radius-sm);
}
[data-size="md"] {
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-base);
  border-radius: var(--radius-md);
}
[data-size="lg"] {
  padding: var(--space-3) var(--space-6);
  font-size: var(--text-lg);
  border-radius: var(--radius-md);
}

[data-variant="default"] {
  background: var(--color-red);
  color: var(--color-white);
  &:hover:not(:disabled) {
    background: color-mix(in oklab, var(--color-red) 90%, transparent);
  }
}

[data-variant="primary"] {
  background: var(--color-green);
  color: var(--color-white);
  &:hover:not(:disabled) {
    background: color-mix(in oklab, var(--color-green) 90%, transparent);
  }
}

[data-variant="secondary"] {
  background: var(--color-light-red);
  color: var(--color-black);
  &:hover:not(:disabled) {
    background: color-mix(in oklab, var(--color-light-red) 80%, transparent);
  }
}

[data-variant="outline"] {
  background: transparent;
  border-color: var(--color-red);
  color: var(--color-red);
  &:hover:not(:disabled) {
    background: var(--color-red);
    color: var(--color-white);
  }
}

[data-variant="ghost"] {
  background: transparent;
  color: var(--color-red);
  &:hover:not(:disabled) {
    background: var(--color-light-red);
  }
}

.content {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.hidden {
  visibility: hidden;
}

.spinner {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 1.25em;
  height: 1.25em;
}
</style>
