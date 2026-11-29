// https://nuxt.com/docs/api/configuration/nuxt-config
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { CATEGORIES } from "./app/config/categories.ts";
import { LEGAL_EFFECTIVE } from "./app/config/legal.ts";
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

const taskRoutes = publishedTasks.flatMap((p) => [
  `/${p}`,
  `/${p}/leaderboard`,
]);

const pagePaths = [
  "/archive",
  "/category",
  "/how-to-create-a-problem",
  "/terms",
  "/privacy",
  ...taskRoutes,
];

const sitemapPaths = localized([
  "",
  "/archive",
  "/how-to-create-a-problem",
  "/terms",
  "/privacy",
  ...taskRoutes.filter(
    (p) =>
      !p.endsWith("/leaderboard") ||
      !YEARS.find((y) => y.year === Number(p.split("/")[1]))?.archived,
  ),
]);

const git = (...args: string[]) =>
  execFileSync("git", args, {
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 60_000,
  }).trim();

// Workers Builds clones shallow, which would date every file to the last commit.
const hasGitHistory = (() => {
  try {
    if (git("rev-parse", "--is-shallow-repository") === "true") {
      git("fetch", "--unshallow", "--filter=blob:none", "--quiet");
    }
    return git("rev-parse", "--is-shallow-repository") === "false";
  } catch {
    return false;
  }
})();

/** Last commit date of the files a sitemap URL is built from; omitted when unknown (e.g. live leaderboards). */
const lastmod = (path: string) => {
  if (/^(\/[a-z]{2})?\/(terms|privacy)$/.test(path)) return LEGAL_EFFECTIVE;
  if (!hasGitHistory) return;

  const prefix = LOCALES.find(
    ({ code }) => path === `/${code}` || path.startsWith(`/${code}/`),
  )?.code;
  const code = prefix ?? DEFAULT_LOCALE;
  const base = prefix ? path.slice(prefix.length + 1) : path;
  const page = (file: string) =>
    existsSync(new URL(`./content/${code}/${file}.md`, import.meta.url))
      ? `content/${code}/${file}.md`
      : `content/${DEFAULT_LOCALE}/${file}.md`;

  const sources =
    base === "" || base === "/"
      ? [
          "app/pages/index.vue",
          "app/components/sections",
          "app/config/years.ts",
          `i18n/locales/${code}.json`,
        ]
      : base === "/archive"
        ? [
            "app/pages/archive.vue",
            "app/components/task-list.vue",
            "app/config/years.ts",
          ]
        : /^\/\d+\/\d+$/.test(base)
          ? [page(base.slice(1)), `public/problem-assets${base}`]
          : /^\/[\w-]+$/.test(base)
            ? [page(`pages${base}`)]
            : [];

  if (sources.length === 0) return;

  try {
    return git("log", "-1", "--format=%cI", "--", ...sources) || undefined;
  } catch {
    return;
  }
};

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
      meta: [
        { name: "theme-color", content: "#dc2e44" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      link: [
        { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        {
          rel: "icon",
          href: "/favicon-96x96.png",
          sizes: "96x96",
          type: "image/png",
        },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        ...(process.env.NUXT_PUBLIC_SUPABASE_URL
          ? [
              {
                rel: "preconnect" as const,
                href: new URL(process.env.NUXT_PUBLIC_SUPABASE_URL).origin,
                crossorigin: "" as const,
              },
            ]
          : []),
      ],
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
    // Static only, even when Workers Builds runs `nuxt build` (it would otherwise pick cloudflare-module).
    preset: "static",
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
        .map((p) => {
          const date = lastmod(p);
          return `  <url><loc>${siteUrl}${p}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
        })
        .join("\n");

      writeFileSync(
        join(nitro.options.output.publicDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      );

      const frontmatter = (path: string, key: string) => {
        const file = new URL(`./content/${path}.md`, import.meta.url);
        if (!existsSync(file)) return "";
        const match = new RegExp(`^${key}: "(.*)"$`, "m").exec(
          readFileSync(file, "utf8"),
        );
        return match?.[1] ?? "";
      };
      const link = (path: string, url: string) =>
        `- [${frontmatter(path, "title")}](${siteUrl}${url}): ${frontmatter(path, "description")}`;
      const tasksByYear = YEARS.map((y) => ({
        year: y.year,
        tasks: publishedTasks.filter((p) => p.startsWith(`${y.year}/`)),
      })).filter((y) => y.tasks.length > 0);

      writeFileSync(
        join(nitro.options.output.publicDir, "llms.txt"),
        [
          "# došašće++",
          "",
          "> Online Christmas coding competition run by X.FER, a student association at FER (University of Zagreb), inspired by Advent of Code. Every week from late November until Christmas a new NP-hard optimisation problem opens; better solutions earn more points.",
          "",
          "Anyone can compete, in one of four categories: school pupils, undergraduate students, graduate students and open. Any programming language or tool is allowed, since only the output is checked. Solutions are submitted on the Kontestis platform. The site is in Croatian (default, no prefix), English (/en) and German (/de).",
          "",
          "## Pages",
          "",
          `- [Home](${siteUrl}/en): Competition overview, schedule, categories, prizes and FAQ`,
          `- [Archive](${siteUrl}/en/archive): Problems and leaderboards from previous years`,
          link(
            "en/pages/how-to-create-a-problem",
            "/en/how-to-create-a-problem",
          ),
          ...tasksByYear.flatMap(({ year, tasks }) => [
            "",
            `## Problems ${year}`,
            "",
            ...tasks.map((p) => link(`en/${p}`, `/en/${p}`)),
          ]),
          "",
        ].join("\n"),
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
