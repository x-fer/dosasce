<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <UiSeparator variant="christmas-tree" />
  <footer class="footer">
    <p>Running since 2023 • Made with &lt;3 by X.FER</p>
    <nav class="links">
      <NuxtLinkLocale to="/terms">{{ t("footer.terms") }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/privacy">{{ t("footer.privacy") }}</NuxtLinkLocale>
      <a href="/sitemap.xml">{{ t("footer.sitemap") }}</a>
    </nav>
  </footer>
</template>

<style scoped>
.footer {
  padding-block: var(--space-8);
  padding-inline: var(--space-4);
  background: var(--color-red);
  color: var(--color-white);
  font-family: var(--font-display);
  font-size: var(--text-lg);
  text-align: center;
}

.links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-4);
  margin-top: var(--space-2);
  font-size: var(--text-base);
}

.links a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
</style>
