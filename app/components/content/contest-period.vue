<script setup lang="ts">
import { currentYear } from "~/config/years";

const { t } = useI18n();
const opens = currentYear.tasks.map((task) => task.opensAt).sort()[0]!;
const closes = currentYear.tasks
  .map((task) => task.closesAt)
  .sort()
  .at(-1)!;
</script>

<template>
  <span>{{
    t("legal.period", {
      start: formatLongDate(opens),
      startTime: formatTime(opens),
      end: formatLongDate(closes),
      endTime: formatTime(closes),
    })
  }}</span>
</template>
