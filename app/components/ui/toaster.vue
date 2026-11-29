<script setup lang="ts">
import {
  CircleCheck,
  Info,
  LoaderCircle,
  OctagonX,
  TriangleAlert,
  X,
} from "@lucide/vue";
import {
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  useToastManager,
} from "reka-ui";

const { toasts } = useToastManager();

const icons = {
  success: CircleCheck,
  error: OctagonX,
  warning: TriangleAlert,
  info: Info,
  loading: LoaderCircle,
};

function iconFor(status?: string) {
  return status && status in icons
    ? icons[status as keyof typeof icons]
    : undefined;
}
</script>

<template>
  <ToastRoot v-for="t in toasts" :key="t.id" :toast="t" class="ui-toast">
    <component
      :is="iconFor(t.status)"
      v-if="iconFor(t.status)"
      class="ui-toast-icon"
      aria-hidden="true"
    />
    <div class="ui-toast-text">
      <ToastTitle class="ui-toast-title" />
      <ToastDescription v-if="t.description" class="ui-toast-description" />
    </div>
    <ToastClose class="ui-toast-close" :aria-label="$t('common.close')">
      <X aria-hidden="true" />
    </ToastClose>
  </ToastRoot>
  <ToastViewport
    class="ui-toast-viewport"
    :label="$t('common.notifications', { hotkey: '{hotkey}' })"
  />
</template>

<!-- Not scoped: Reka renders toasts inside its own viewport, so the scoped attribute never reaches them. -->
<style>
.ui-toast-viewport {
  position: fixed;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: column-reverse;
  gap: var(--space-2);
  width: min(24rem, 100vw);
  padding: var(--space-4);
  list-style: none;
  outline: none;
}

.ui-toast {
  --toast-bg: var(--color-white);
  --toast-icon: var(--color-black);
  --toast-border: var(--color-light-red);

  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 2px solid var(--toast-border);
  border-radius: var(--radius-lg);
  background: var(--toast-bg);
  color: var(--color-black);
  font-size: var(--text-sm);
  box-shadow: var(--shadow-lg);

  &[data-status="success"] {
    --toast-bg: var(--color-light-green);
    --toast-icon: var(--color-green);
    --toast-border: var(--color-green);
  }
  &[data-status="error"] {
    --toast-bg: var(--color-light-red);
    --toast-icon: var(--color-red);
    --toast-border: var(--color-red);
  }
  &[data-status="warning"] {
    --toast-bg: var(--color-light-yellow);
    --toast-icon: #92400e;
    --toast-border: var(--color-yellow);
  }
  &[data-status="info"] {
    --toast-bg: var(--color-gray-100);
    --toast-icon: var(--color-gray-900);
    --toast-border: var(--color-gray-300);
  }

  &[data-state="open"] {
    animation: ui-toast-in var(--duration) ease-out;
  }
  &[data-state="closed"] {
    animation: ui-toast-out var(--duration) ease-in forwards;
  }
  &[data-swipe="move"] {
    transform: translateX(var(--reka-toast-swipe-move-x));
  }
  &[data-swipe="cancel"] {
    transform: translateX(0);
    transition: transform var(--duration);
  }
  &[data-swipe="end"] {
    animation: ui-toast-swipe var(--duration) ease-out forwards;
  }

  &[data-status="loading"] .ui-toast-icon {
    animation: ui-toast-spin 1s linear infinite;
  }
}

.ui-toast-icon {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  color: var(--toast-icon);
}

.ui-toast-text {
  flex: 1;
}

.ui-toast-title {
  font-family: var(--font-display);
  font-size: var(--text-base);
}

.ui-toast-description {
  margin-top: var(--space-1);
}

.ui-toast-close {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  min-height: 2rem;
  margin: -0.5rem -0.5rem -0.5rem 0;
  padding: 0;
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  color: inherit;
  opacity: 0.7;

  &:hover {
    opacity: 1;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}

@keyframes ui-toast-in {
  from {
    transform: translateX(calc(100% + var(--space-4)));
  }
}

@keyframes ui-toast-out {
  to {
    opacity: 0;
  }
}

@keyframes ui-toast-swipe {
  from {
    transform: translateX(var(--reka-toast-swipe-end-x));
  }
  to {
    transform: translateX(calc(100% + var(--space-4)));
  }
}

@keyframes ui-toast-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
