<template>
  <div class="background" aria-hidden="true">
    <div class="layer" />
    <div class="layer reverse" />
  </div>
</template>

<style scoped>
.background {
  position: fixed;
  inset: 0;
  z-index: -10;
  overflow: hidden;
  pointer-events: none;
  background: var(--color-bg);
}

.layer {
  position: absolute;
  inset: 0 -600px 0 0;
  background: var(--color-light-red);
  mask: url("/icons/background-strip.svg") 0 0 / 600px 200px repeat;
  will-change: transform;
}

.reverse {
  mask-position: 300px 100px;
}

@media (prefers-reduced-motion: no-preference) {
  .layer {
    animation: drift 50s linear infinite;
  }

  .reverse {
    animation-direction: reverse;
  }
}

@keyframes drift {
  to {
    transform: translateX(-600px);
  }
}
</style>
