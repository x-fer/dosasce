// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { CATEGORIES } from "./app/config/categories.ts";
import { YEARS } from "./app/config/years.ts";

const siteUrl = "https://dosasce.xfer.hr";

const publishedTasks = YEARS.flatMap((y) =>
  y.tasks
    .filter((t) =>
      existsSync(
        new URL(`./content/hr/${y.year}/${t.num}.md`, import.meta.url),
      ),
    )
    .map((t) => `${y.year}/${t.num}`),
);

const sqlCategoryChecks = [
  ...readFileSync(
    new URL("./supabase/10-profiles.sql", import.meta.url),
    "utf8",
  ).matchAll(/CHECK \(category IN \(([^)]*)\)\)/g),
].map((m) => [...m[1]!.matchAll(/'([^']*)'/g)].map((v) => v[1]).join());

if (
  sqlCategoryChecks.length === 0 ||
  sqlCategoryChecks.some((list) => list !== CATEGORIES.join())
) {
  throw new Error(
    `supabase/10-profiles.sql category CHECK (${sqlCategoryChecks.join(" | ")}) does not match CATEGORIES in app/config/categories.ts (${CATEGORIES.join()}).`,
  );
}

const REQUIRED_BUILD_ENV = [
  "NUXT_PUBLIC_SUPABASE_URL",
  "NUXT_PUBLIC_SUPABASE_KEY",
] as const;

const DEFAULT_LOCALE = "hr";

const LOCALES = [
  { code: "hr", language: "hr-HR", file: "hr.json", name: "Hrvatski" },
  { code: "en", language: "en-GB", file: "en.json", name: "English" },
  { code: "de", language: "de-AT", file: "de.json", name: "Deutsch" },
];

// Default locale (hr) has no prefix: `/`, `/archive`; others are `/en/...`, `/de/...`.
const localized = (paths: string[]) =>
  LOCALES.flatMap(({ code }) =>
    paths.map((p) => (code === DEFAULT_LOCALE ? p || "/" : `/${code}${p}`)),
  );

const taskRoutes = publishedTasks.flatMap((p) => [`/${p}`, `/${p}/rank`]);

const pagePaths = [
  "/archive",
  "/category",
  "/how-to-create-a-problem",
  ...taskRoutes,
];

const sitemapPaths = localized([
  "",
  "/archive",
  "/how-to-create-a-problem",
  ...taskRoutes,
]);

export default defineNuxtConfig({
  compatibilityDate: "2026-11-27",
  future: { compatibilityVersion: 5 },
  devtools: { enabled: true },
  modules: [
    "@nuxt/content",
    "@nuxtjs/i18n",
    "@nuxt/eslint",
    "@nuxt/fonts",
    "@nuxt/image",
  ],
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
        preload: true,
      },
      { name: "Fira Code", provider: "google", weights: [400] },
    ],
  },
  experimental: {
    prerenderErrorPages: true,
  },
  prerender: {
    routes: [...localized(["", ...pagePaths, "/404.html"]), "/auth/callback"],
  },
  nitro: {
    prerender: { failOnError: true },
    ignore: ["**/.DS_Store"],
  },
  hooks: {
    // Digits only, so `/en/xyz` isn't caught by the Croatian `/:year/:task` route.
    "pages:extend"(pages) {
      for (const page of pages) {
        page.path = page.path
          .replace(":year()", String.raw`:year(\d+)`)
          .replace(":task()", String.raw`:task(\d+)`);
      }
    },
    ready(nuxt) {
      if (nuxt.options.dev || nuxt.options._prepare) return;

      const missing = REQUIRED_BUILD_ENV.filter((name) => !process.env[name]);

      if (missing.length > 0) {
        throw new Error(
          `Missing ${missing.join(", ")}. These are baked in at build time: set them in .env locally, or as build variables in Cloudflare Workers Builds (Settings → Builds → Variables).`,
        );
      }
    },
    // Nuxt only treats root `/404.html` as an error page; keep the per-locale ones too.
    "nitro:init"(nitro) {
      const localized404 = new Set(
        localized(["/404.html"]).filter((p) => p !== "/404.html"),
      );

      nitro.hooks.hook("prerender:generate", (route) => {
        if (localized404.has(route.route) && route.error?.statusCode === 404) {
          delete route.error;
        }
      });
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
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    strategy: "prefix_except_default",
    locales: LOCALES,
    baseUrl: siteUrl,
    detectBrowserLanguage: false,
    experimental: { typedPages: false },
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
