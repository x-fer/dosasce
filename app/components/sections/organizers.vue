<template>
  <SectionsBlock id="organizers" :title="$t('organizers.title')">
    <i18n-t keypath="organizers.xfer" tag="p">
      <template #name><b class="brand">X.FER</b></template>
      <template #site>
        <UiAnchor href="https://xfer.hr/">xfer.hr</UiAnchor>
      </template>
    </i18n-t>
  </SectionsBlock>
</template>

<style scoped>
.brand {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 400;
  letter-spacing: 0.025em;

  @media (min-width: 768px) {
    font-size: var(--text-2xl);
  }
}
</style>
