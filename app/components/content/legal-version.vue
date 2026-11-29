<script setup lang="ts">
import { LEGAL_EFFECTIVE, LEGAL_VERSION } from "~/config/legal";

const { t } = useI18n();
</script>

<template>
  <span>{{
    t("legal.version", {
      version: LEGAL_VERSION,
      date: formatLongDate(LEGAL_EFFECTIVE),
    })
  }}</span>
</template>
