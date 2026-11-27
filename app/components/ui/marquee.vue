<script setup lang="ts">
withDefaults(
  defineProps<{
    direction?: "left" | "right";
    duration?: string;
    gap?: string;
  }>(),
  {
    direction: "left",
    duration: "40s",
    gap: "var(--space-8)",
  },
);
</script>

<template>
  <div
    class="marquee"
    :data-direction="direction"
    :style="{ '--marquee-duration': duration, '--marquee-gap': gap }"
  >
    <div class="track">
      <div class="group">
        <slot />
      </div>
      <div class="group" aria-hidden="true" inert>
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  overflow: hidden;
}

.track {
  display: flex;
  width: max-content;
}

.group {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--marquee-gap);
  padding-inline-end: var(--marquee-gap);
}

@media (prefers-reduced-motion: no-preference) {
  .track {
    animation: scroll var(--marquee-duration) linear infinite;
  }

  [data-direction="right"] .track {
    animation-direction: reverse;
  }
}

@media (prefers-reduced-motion: reduce) {
  .track {
    width: auto;
  }

  .group {
    flex-wrap: wrap;
    justify-content: center;
    width: 100%;
  }

  .group[aria-hidden] {
    display: none;
  }
}

@keyframes scroll {
  to {
    transform: translateX(-50%);
  }
}
</style>
