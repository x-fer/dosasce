import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const schema = z.object({
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
});

export default defineContentConfig({
  collections: {
    tasks: defineCollection({
      type: "page",
      source: { include: "*/*.md", exclude: ["pages/**"] },
      schema,
    }),
    pages: defineCollection({
      type: "page",
      source: { include: "pages/*.md", prefix: "/" },
      schema,
    }),
  },
});
