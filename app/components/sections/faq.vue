<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <SectionsBlock id="faq" :title="t('faq.title')">
    <UiAccordion>
      <UiAccordionItem value="tko" :title="t('faq.tko.q')">
        {{ t("faq.tko.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="zagreb" :title="t('faq.zagreb.q')">
        {{ t("faq.zagreb.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="odabir" :title="t('faq.odabir.q')">
        <i18n-t keypath="faq.odabir.a">
          <template #link>
            <UiAnchor href="/category">{{ t("faq.odabir.link") }}</UiAnchor>
          </template>
        </i18n-t>
      </UiAccordionItem>

      <UiAccordionItem value="ljestvica" :title="t('faq.ljestvica.q')">
        <i18n-t keypath="faq.ljestvica.a">
          <template #link>
            <UiAnchor href="/category">{{ t("faq.ljestvica.link") }}</UiAnchor>
          </template>
        </i18n-t>
      </UiAccordionItem>

      <UiAccordionItem value="nagrade" :title="t('faq.nagrade.q')">
        <i18n-t keypath="faq.nagrade.a">
          <template #school>
            <strong>{{ t("faq.nagrade.school") }}</strong>
          </template>
          <template #undergrad>
            <strong>{{ t("faq.nagrade.undergrad") }}</strong>
          </template>
          <template #grad>
            <strong>{{ t("faq.nagrade.grad") }}</strong>
          </template>
          <template #open>
            <strong>{{ t("faq.nagrade.open") }}</strong>
          </template>
        </i18n-t>
      </UiAccordionItem>

      <UiAccordionItem value="provjera" :title="t('faq.provjera.q')">
        <i18n-t keypath="faq.provjera.a">
          <template #email>
            <UiAnchor href="mailto:dosasce@xfer.hr">dosasce@xfer.hr</UiAnchor>
          </template>
        </i18n-t>
      </UiAccordionItem>

      <UiAccordionItem value="zadaci" :title="t('faq.zadaci.q')">
        <i18n-t keypath="faq.zadaci.a">
          <template #link>
            <UiAnchor href="/archive">{{ t("faq.zadaci.link") }}</UiAnchor>
          </template>
        </i18n-t>
      </UiAccordionItem>

      <UiAccordionItem value="ml" :title="t('faq.ml.q')">
        {{ t("faq.ml.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="jezici" :title="t('faq.jezici.q')">
        {{ t("faq.jezici.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="ai" :title="t('faq.ai.q')">
        {{ t("faq.ai.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="pocetak" :title="t('faq.pocetak.q')">
        {{ t("faq.pocetak.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="bodovanje" :title="t('faq.bodovanje.q')">
        {{ t("faq.bodovanje.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="najbolje" :title="t('faq.najbolje.q')">
        {{ t("faq.najbolje.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="izjednaceni" :title="t('faq.izjednaceni.q')">
        {{ t("faq.izjednaceni.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="rang" :title="t('faq.rang.q')">
        {{ t("faq.rang.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="vrijeme" :title="t('faq.vrijeme.q')">
        {{ t("faq.vrijeme.a") }}
      </UiAccordionItem>

      <UiAccordionItem value="pomoc" :title="t('faq.pomoc.q')">
        <i18n-t keypath="faq.pomoc.a">
          <template #link>
            <UiAnchor href="/how-to-create-a-problem">{{
              t("faq.pomoc.link")
            }}</UiAnchor>
          </template>
          <template #email>
            <UiAnchor href="mailto:dosasce@xfer.hr">dosasce@xfer.hr</UiAnchor>
          </template>
          <template #github>
            <UiAnchor href="https://github.com/x-fer/dosasce"
              >github.com/x-fer/dosasce</UiAnchor
            >
          </template>
        </i18n-t>
      </UiAccordionItem>
    </UiAccordion>
  </SectionsBlock>
</template>
