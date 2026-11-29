// Keep in sync with the profiles.category CHECK in supabase/10-profiles.sql (nuxt.config.ts fails on drift).
export const CATEGORIES = [
  "skola",
  "preddiplomski",
  "diplomski",
  "otvorena",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Rank-list tab: every row, or one category. "all" is never a category. */
export type RankFilter = "all" | Category;

const LEGACY_CATEGORIES: Record<string, Category> = {
  osnovna: "skola",
  srednja: "skola",
  open: "otvorena",
};

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((c) => c === value);
}

/** Archive rows may carry pre-2026 ids; anything unknown has no category. */
export function toCategory(value: unknown): Category | undefined {
  if (isCategory(value)) return value;

  return typeof value === "string" && Object.hasOwn(LEGACY_CATEGORIES, value)
    ? LEGACY_CATEGORIES[value]
    : undefined;
}

export function categoryKey(value: Category) {
  return `category.${value}` as const;
}
