import type { KontestisId } from "../utils/brand.ts";

export type Category =
  "osnovna" | "srednja" | "preddiplomski" | "diplomski" | "open";

export type Task = {
  num: number;
  title: string;
  /** ISO 8601 with Croatian offset. */
  opensAt: string;
  closesAt: string;
  kontestisContestId?: KontestisId;
  kontestisProblemId?: KontestisId;
  /** Set to false when the task has no tester.py. */
  tester?: false;
};

export type Sponsor = {
  name: string;
  logo: string;
  url: string;
  text: string;
};

export type Year = {
  year: number;
  archived?: boolean;
  announcement?: { title: string; description: string };
  awards?: { date: string; location: string };
  sponsors: Sponsor[];
  categories: Category[];
  hiddenKontestisIds: KontestisId[];
  tasks: Task[];
};

export const CATEGORY_LABELS = {
  osnovna: "Osnovna škola",
  srednja: "Srednja škola",
  preddiplomski: "Preddiplomski studij",
  diplomski: "Diplomski studij",
  open: "Open",
} as const satisfies Record<Category, string>;

/** Categories used before 2026, only in archive JSON. */
export const LEGACY_CATEGORY_LABELS = {
  skolarci: "Školarci",
} as const satisfies Record<string, string>;

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && Object.hasOwn(CATEGORY_LABELS, value);
}

export function categoryLabel(value: string): string {
  if (isCategory(value)) return CATEGORY_LABELS[value];

  const legacy: Partial<Record<string, string>> = LEGACY_CATEGORY_LABELS;

  return legacy[value] ?? value;
}

export const YEARS: Year[] = [
  {
    year: 2026,
    // TODO: awards date/location, sponsors, Kontestis ids.
    sponsors: [],
    categories: ["osnovna", "srednja", "preddiplomski", "diplomski", "open"],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Zadatak 1",
        opensAt: "2026-11-30T00:00:00+01:00",
        closesAt: "2026-12-19T23:59:59+01:00",
      },
      {
        num: 2,
        title: "Zadatak 2",
        opensAt: "2026-12-06T00:00:00+01:00",
        closesAt: "2026-12-25T23:59:59+01:00",
      },
      {
        num: 3,
        title: "Zadatak 3",
        opensAt: "2026-12-12T00:00:00+01:00",
        closesAt: "2026-12-31T23:59:59+01:00",
      },
    ],
  },
  {
    year: 2025,
    archived: true,
    awards: {
      date: "2025-12-20T18:00:00+01:00",
      location: "FER, Unska 3, A201",
    },
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Velika Božićna Patuljasta Fotografija",
        opensAt: "2025-12-01T00:00:00+01:00",
        closesAt: "2025-12-19T23:59:00+01:00",
      },
      {
        num: 2,
        title: "Djedove Saonice",
        opensAt: "2025-12-06T00:00:00+01:00",
        closesAt: "2025-12-19T23:59:00+01:00",
      },
      {
        num: 3,
        title: "Dostava poklona Djeda Mraza",
        opensAt: "2025-12-13T00:00:00+01:00",
        closesAt: "2025-12-19T23:59:00+01:00",
      },
    ],
  },
  {
    year: 2024,
    archived: true,
    awards: {
      date: "2024-12-21T19:00:00+01:00",
      location: "FER, Unska 3, A202",
    },
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Prioritetne Liste Želja",
        opensAt: "2024-12-07T00:00:00+01:00",
        closesAt: "2024-12-13T23:59:59+01:00",
        tester: false,
      },
      {
        num: 2,
        title: "Advent u Zagrebu",
        opensAt: "2024-12-14T00:00:00+01:00",
        closesAt: "2024-12-20T23:59:59+01:00",
        tester: false,
      },
    ],
  },
  {
    year: 2023,
    archived: true,
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Sarme",
        opensAt: "2023-11-30T00:00:00+01:00",
        closesAt: "2023-12-21T00:00:00+01:00",
        tester: false,
      },
      {
        num: 2,
        title: "Božićna pisma",
        opensAt: "2023-12-07T00:00:00+01:00",
        closesAt: "2023-12-21T00:00:00+01:00",
        tester: false,
      },
      {
        num: 3,
        title: "Vilenjaci",
        opensAt: "2023-12-14T00:00:00+01:00",
        closesAt: "2023-12-21T00:00:00+01:00",
        tester: false,
      },
    ],
  },
];

export const currentYear = YEARS.find((y) => !y.archived)!;
