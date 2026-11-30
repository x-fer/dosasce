<script setup lang="ts">
import { ToastProvider } from "reka-ui";

const { t, locale } = useI18n();
const siteUrl = useRuntimeConfig().public.siteUrl;

useHead({ titleTemplate: brandTitle });
useSeoMeta({
  ogSiteName: "došašće++",
  ogType: "website",
  ogImage: () => `${siteUrl}/og/${locale.value}.jpg`,
  ogImageAlt: () => t("seo.ogImageAlt"),
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: "image/jpeg",
});
</script>

<template>
  <ToastProvider :toast-manager="toast">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <UiToaster />
  </ToastProvider>
</template>
