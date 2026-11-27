<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "reka-ui";

defineProps<{ tabs: { value: string; label: string }[] }>();

defineSlots<{ default(props: { value: string }): unknown }>();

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
    <TabsContent
      v-for="tab in tabs"
      :key="tab.value"
      :value="tab.value"
      class="panel"
    >
      <slot :value="tab.value" />
    </TabsContent>
  </TabsRoot>
</template>

<style scoped>
.list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.trigger {
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-4);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-gray-100);
  color: var(--color-gray-700);
  font-size: var(--text-sm);
  font-weight: 600;

  &:hover {
    background: var(--color-gray-200);
  }

  &[data-state="active"] {
    background: var(--color-red);
    color: var(--color-white);
  }

  &[data-state="active"]:focus-visible {
    outline-color: var(--color-gray-900);
    box-shadow: inset 0 0 0 2px var(--color-white);
  }
}
</style>
