<script setup lang="ts">
import { ToastProvider } from "reka-ui";

useHead({ titleTemplate: (t) => (t ? `${t} · došašće++` : "došašće++") });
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
