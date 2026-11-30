<script setup lang="ts">
import images from "~/config/images.json";

type ImageEntry = {
  width: number;
  height: number;
  widths: number[];
  variant: string;
};

/** With `sizes` the srcset uses width descriptors; without it `width` or `height` is the CSS size and the srcset uses densities. */
const props = defineProps<{
  src: string;
  alt: string;
  sizes?: string;
  width?: number;
  height?: number;
  loading?: "eager" | "lazy";
  fetchpriority?: "high" | "low";
}>();

const IMAGES: Record<string, ImageEntry | undefined> = images;
const image = computed(() => {
  const entry = IMAGES[props.src];
  if (!entry) {
    throw new Error(
      `${props.src} has no image variants. Put the source in images/ and run \`pnpm images:fix\`.`,
    );
  }
  return entry;
});

const url = (w: number, format: string) =>
  image.value.variant.replace("{w}", String(w)).replace("{format}", format);

const imgWidth = computed(() =>
  props.sizes
    ? image.value.width
    : (props.width ??
      (props.height
        ? Math.round((props.height * image.value.width) / image.value.height)
        : image.value.width)),
);
const imgHeight = computed(() =>
  Math.round((imgWidth.value * image.value.height) / image.value.width),
);

const srcset = (format: string) =>
  image.value.widths
    .map((w) =>
      props.sizes
        ? `${url(w, format)} ${w}w`
        : `${url(w, format)} ${Number((w / imgWidth.value).toFixed(2))}x`,
    )
    .join(", ");

const fallback = computed(() =>
  url(
    image.value.widths[
      props.sizes ? Math.floor((image.value.widths.length - 1) / 2) : 0
    ]!,
    "webp",
  ),
);
</script>

<template>
  <picture>
    <source type="image/avif" :srcset="srcset('avif')" :sizes="sizes" />
    <source type="image/webp" :srcset="srcset('webp')" :sizes="sizes" />
    <img
      :src="fallback"
      :alt="alt"
      :width="imgWidth"
      :height="imgHeight"
      :loading="loading ?? 'lazy'"
      :decoding="loading === 'eager' ? undefined : 'async'"
      :fetchpriority="fetchpriority"
    />
  </picture>
</template>
