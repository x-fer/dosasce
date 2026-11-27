// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { YEARS } from "./app/config/years.ts";

const siteUrl = "https://dosasce.xfer.hr";

const publishedTasks = YEARS.flatMap((y) =>
  y.tasks
    .filter((t) =>
      existsSync(new URL(`./content/${y.year}/${t.num}.md`, import.meta.url)),
    )
    .map((t) => `${y.year}/${t.num}`),
);

const REQUIRED_BUILD_ENV = [
  "NUXT_PUBLIC_SUPABASE_URL",
  "NUXT_PUBLIC_SUPABASE_KEY",
] as const;

const sitemapPaths = [
  "",
  "/arhiva",
  "/example-problem",
  "/how-to-create-a-problem",
  ...publishedTasks.flatMap((p) => [`/${p}`, `/${p}/rank`]),
];

export default defineNuxtConfig({
  compatibilityDate: "2026-11-27",
  future: { compatibilityVersion: 5 },
  devtools: { enabled: true },
  modules: ["@nuxt/content", "@nuxt/eslint", "@nuxt/fonts", "@nuxt/image"],
  css: ["~/assets/css/main.css"],
  runtimeConfig: {
    public: {
      siteUrl,
      publishedTasks,
      supabaseUrl: "",
      supabaseKey: "",
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: "hr" },
      link: process.env.NUXT_PUBLIC_SUPABASE_URL
        ? [
            {
              rel: "preconnect",
              href: new URL(process.env.NUXT_PUBLIC_SUPABASE_URL).origin,
              crossorigin: "",
            },
          ]
        : [],
    },
  },
  fonts: {
    defaults: {
      subsets: ["latin", "latin-ext"],
    },
    families: [
      {
        name: "Monomaniac One HR",
        src: "/fonts/monomaniac-one.woff2",
        weight: 400,
        preload: true,
      },
      {
        name: "Albert Sans",
        provider: "google",
        weights: ["400 700"],
        styles: ["normal", "italic"],
      },
      { name: "Fira Code", provider: "google", weights: [400] },
    ],
  },
  experimental: {
    prerenderErrorPages: true,
  },
  prerender: {
    routes: [
      "/arhiva",
      "/category",
      "/auth/callback",
      ...publishedTasks.flatMap((p) => [`/${p}`, `/${p}/rank`]),
    ],
  },
  nitro: {
    prerender: { failOnError: true },
    ignore: ["**/.DS_Store"],
  },
  hooks: {
    ready(nuxt) {
      if (nuxt.options.dev || nuxt.options._prepare) return;

      const missing = REQUIRED_BUILD_ENV.filter((name) => !process.env[name]);

      if (missing.length > 0) {
        throw new Error(
          `Missing ${missing.join(", ")}. These are baked in at build time: set them in .env locally, or as build variables in Cloudflare Workers Builds (Settings → Builds → Variables).`,
        );
      }
    },
    "nitro:build:public-assets"(nitro) {
      const urls = sitemapPaths
        .map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`)
        .join("\n");

      writeFileSync(
        join(nitro.options.output.publicDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      );
    },
  },
  typescript: {
    nodeTsConfig: { include: ["../content.config.ts"] },
  },
  content: {
    experimental: { sqliteConnector: "native" },
  },
  eslint: {
    config: {
      typescript: { strict: false, tsconfigPath: "./tsconfig.json" },
    },
  },
  image: {
    format: ["avif", "webp"],
    quality: 80,
  },
});
