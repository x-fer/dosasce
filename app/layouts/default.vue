<template>
  <div class="layout">
    <UiMovingIconBackground />
    <AppHeader />
    <main class="main">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.main {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding-top: var(--header-height);
  overflow-x: clip;
}
</style>
