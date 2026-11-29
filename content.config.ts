import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const schema = z.object({
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
});

// One collection per locale (content/<locale>/...), paths without the locale: `/2025/1`.
const tasks = (locale: string) =>
  defineCollection({
    type: "page",
    source: {
      include: `${locale}/*/*.md`,
      exclude: [`${locale}/pages/**`],
      prefix: "/",
    },
    schema,
  });

const pages = (locale: string) =>
  defineCollection({
    type: "page",
    source: { include: `${locale}/pages/*.md`, prefix: "/" },
    schema,
  });

export default defineContentConfig({
  collections: {
    tasks_hr: tasks("hr"),
    tasks_en: tasks("en"),
    tasks_de: tasks("de"),
    pages_hr: pages("hr"),
    pages_en: pages("en"),
    pages_de: pages("de"),
  },
});
