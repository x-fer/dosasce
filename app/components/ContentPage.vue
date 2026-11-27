<script setup lang="ts">
const props = defineProps<{ path: string; files?: string }>();

const { data: page } = await useAsyncData(`page-${props.path}`, () =>
  queryCollection("pages").path(props.path).first(),
);

if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Stranica ne postoji",
    fatal: true,
  });
}

usePageSeo({ title: page.value.title, description: page.value.description });
</script>

<template>
  <AppPage v-if="page">
    <ContentCover v-if="page.cover" :src="page.cover" :alt="page.coverAlt" />
    <h1 class="title">{{ page.title }}</h1>
    <ContentRenderer :value="page" class="prose" />
    <TaskFiles v-if="files" :base="files" />
  </AppPage>
</template>

<style scoped>
.title {
  margin-bottom: var(--space-8);
  color: var(--color-red);
  font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
  line-height: 1.1;
}
</style>
