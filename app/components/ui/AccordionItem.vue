<script setup lang="ts">
import { ChevronDown } from "@lucide/vue";
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "reka-ui";

defineProps<{ value: string; title: string }>();
</script>

<template>
  <AccordionItem :value="value" class="item">
    <AccordionHeader as="h3" class="header">
      <AccordionTrigger class="trigger">
        <span class="title">{{ title }}</span>
        <ChevronDown class="chevron" aria-hidden="true" />
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionContent class="content">
      <div class="body">
        <slot />
      </div>
    </AccordionContent>
  </AccordionItem>
</template>

<style scoped>
.item {
  border-bottom: 1px solid var(--color-border);

  &:last-child {
    border-bottom: 0;
  }
}

.header {
  font: inherit;
  font-synthesis: initial;
}

.trigger {
  display: flex;
  width: 100%;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: var(--space-4);
  border: 0;
  background: none;
  text-align: start;
  font-size: var(--text-lg);
  font-weight: 500;

  &:hover .title {
    color: var(--color-red);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

.title {
  flex: 1;
  transition: color var(--duration);
}

.chevron {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  color: var(--color-red);
  transition: transform var(--duration);

  [data-state="open"] > & {
    transform: rotate(180deg);
  }
}

.content {
  overflow: hidden;

  &[data-state="open"] {
    animation: open var(--duration) ease-out;
  }
  &[data-state="closed"] {
    animation: close var(--duration) ease-out;
  }
}

.body {
  padding-bottom: var(--space-4);
  color: var(--color-text-muted);
  line-height: 1.625;
}

@keyframes open {
  from {
    height: 0;
  }
  to {
    height: var(--reka-accordion-content-height);
  }
}

@keyframes close {
  from {
    height: var(--reka-accordion-content-height);
  }
  to {
    height: 0;
  }
}
</style>
