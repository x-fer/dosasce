<template>
  <SectionsBlock id="contact" :title="$t('contact.title')">
    <p class="lead">{{ $t("contact.lead") }}</p>
    <p>
      {{ $t("contact.email") }}
      <UiAnchor href="mailto:dosasce@xfer.hr">dosasce@xfer.hr</UiAnchor>
      <br />
      Instagram:
      <UiAnchor href="https://www.instagram.com/xfer_hr/">@xfer_hr</UiAnchor>
      <br />
      LinkedIn:
      <UiAnchor href="https://www.linkedin.com/company/xferhr">X.FER</UiAnchor>
    </p>
  </SectionsBlock>
</template>

<style scoped>
.lead {
  margin-bottom: var(--space-4);
}
</style>
