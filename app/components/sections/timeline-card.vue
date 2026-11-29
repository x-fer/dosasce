<script setup lang="ts">
defineProps<{
  name: string;
  image?: string;
  left?: boolean;
  awards?: boolean;
}>();
</script>

<template>
  <div class="card" :class="{ left, awards }">
    <NuxtImg
      v-if="image"
      :src="image"
      alt=""
      width="256"
      height="160"
      fit="inside"
      format="webp"
      loading="lazy"
      class="image"
    />

    <div class="spine" aria-hidden="true">
      <span class="line" />
      <span class="connector" />
      <span class="node" />
    </div>

    <span v-if="awards" class="awards-line" aria-hidden="true" />

    <div class="box">
      <h3 class="name">{{ name }}</h3>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-12);
  width: 100%;

  @media (min-width: 768px) {
    width: 768px;
    gap: var(--space-16);

    &.left {
      flex-direction: row-reverse;
    }
  }
}

.image {
  display: none;
  width: 16rem;
  height: auto;
  margin-block: var(--space-12);

  @media (min-width: 768px) {
    display: block;
  }
}

.spine {
  position: relative;
  flex-shrink: 0;
  align-self: stretch;
  width: 6px;

  @media (min-width: 768px) {
    width: 8px;
  }
}

.line {
  position: absolute;
  inset: 0;
  background: var(--color-red);
}

.connector {
  position: absolute;
  top: 50%;
  right: 0;
  width: var(--space-12);
  height: 6px;
  background: var(--color-red);
  translate: 100% -50%;

  @media (min-width: 768px) {
    width: var(--space-16);
    height: 8px;
  }
}

@media (min-width: 768px) {
  .left .connector {
    right: auto;
    left: 0;
    translate: -100% -50%;
  }
}

.node {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: var(--radius-full);
  background: radial-gradient(
    circle,
    var(--color-white) 0 25%,
    var(--color-red) 26%
  );
  box-shadow: var(--shadow-lg);
  translate: -50% -50%;

  @media (min-width: 768px) {
    width: 2rem;
    height: 2rem;
  }
}

.awards .line {
  bottom: 50%;
}

.awards-line {
  display: none;
}

@media (min-width: 768px) {
  .awards .spine {
    display: none;
  }

  .awards-line {
    position: absolute;
    top: 0;
    left: 50%;
    display: block;
    width: 8px;
    height: 50%;
    background: var(--color-red);
    translate: -50% 0;
  }
}

.box {
  z-index: 1;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-width: 14rem;
  height: 10rem;
  margin-block: var(--space-8);
  padding: var(--space-2) var(--space-4);
  border: 6px solid var(--color-red);
  border-radius: var(--radius-xl);
  background: var(--color-white);
  text-align: center;
  font-size: var(--text-xl);

  @media (min-width: 768px) {
    min-width: 16rem;
    height: 12rem;
    margin-block: var(--space-12);
    padding: var(--space-4) var(--space-6);
    border-width: 8px;
    border-radius: var(--radius-2xl);
    font-size: var(--text-2xl);
  }
}

.name {
  margin-bottom: var(--space-2);
  font-size: var(--text-4xl);
  line-height: 1;

  @media (min-width: 768px) {
    font-size: var(--text-5xl);
  }
}
</style>
