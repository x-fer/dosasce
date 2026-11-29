<script setup lang="ts">
import { ArrowUpRight } from "@lucide/vue";

const props = withDefaults(
  defineProps<{
    href: string;
    styled?: boolean;
  }>(),
  {
    styled: true,
  },
);

const { t } = useI18n();
const isExternal = computed(() => /^https?:\/\//.test(props.href));
</script>

<template>
  <NuxtLinkLocale
    :to="href"
    :external="isExternal"
    :target="isExternal ? '_blank' : undefined"
    :rel="isExternal ? 'noopener noreferrer' : undefined"
    :class="{ anchor: styled }"
  >
    <slot /><ArrowUpRight
      v-if="isExternal && styled"
      class="marker"
      aria-hidden="true"
    />
    <span v-if="isExternal" class="visually-hidden">{{
      t("common.newTab")
    }}</span>
  </NuxtLinkLocale>
</template>

<style scoped>
.anchor {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color var(--duration);

  &:hover {
    color: var(--color-accent-hover);
  }
}

.marker {
  display: inline-block;
  width: 0.85em;
  height: 0.85em;
  margin-inline-start: 0.1em;
  vertical-align: -0.05em;
  stroke-width: 2.5;
}
</style>
