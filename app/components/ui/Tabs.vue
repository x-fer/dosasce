<script setup lang="ts">
import { TabsList, TabsRoot, TabsTrigger } from "reka-ui";

defineProps<{ tabs: { value: string; label: string }[] }>();

const model = defineModel<string>();
</script>

<template>
  <TabsRoot v-model="model" class="tabs">
    <TabsList class="list">
      <TabsTrigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        class="trigger"
      >
        {{ tab.label }}
      </TabsTrigger>
    </TabsList>
    <slot />
  </TabsRoot>
</template>

<style scoped>
.list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.trigger {
  padding: var(--space-2) var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-gray-100);
  color: var(--color-gray-700);
  font-size: var(--text-xs);
  font-weight: 600;

  &:hover {
    background: var(--color-gray-200);
  }

  &[data-state="active"] {
    background: var(--color-red);
    color: var(--color-white);
  }
}
</style>
