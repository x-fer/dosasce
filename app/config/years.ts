import type { KontestisId } from "../utils/brand.ts";

export type Category = "skola" | "preddiplomski" | "diplomski" | "open";

export type Task = {
  num: number;
  title: string;
  /** ISO 8601 with Croatian offset. */
  opensAt: string;
  closesAt: string;
  author?: string;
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
  skola: "Škola",
  preddiplomski: "Preddiplomski studij",
  diplomski: "Diplomski studij",
  open: "Open",
} as const satisfies Record<Category, string>;

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && Object.hasOwn(CATEGORY_LABELS, value);
}

export function categoryLabel(value: string): string {
  return isCategory(value) ? CATEGORY_LABELS[value] : value;
}

export const YEARS: Year[] = [
  {
    year: 2026,
    // TODO: awards date/location, sponsors, Kontestis ids.
    sponsors: [],
    categories: ["skola", "preddiplomski", "diplomski", "open"],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Zadatak 1",
        opensAt: "2026-11-30T00:01:00+01:00",
        closesAt: "2026-12-20T23:59:00+01:00",
      },
      {
        num: 2,
        title: "Zadatak 2",
        opensAt: "2026-12-06T00:01:00+01:00",
        closesAt: "2026-12-20T23:59:00+01:00",
      },
      {
        num: 3,
        title: "Zadatak 3",
        opensAt: "2026-12-12T00:01:00+01:00",
        closesAt: "2026-12-20T23:59:00+01:00",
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
        opensAt: "2025-12-01T00:01:00+01:00",
        closesAt: "2025-12-19T23:59:00+01:00",
        author: "Dominik Kanjuh",
      },
      {
        num: 2,
        title: "Djedove Saonice",
        opensAt: "2025-12-06T00:01:00+01:00",
        closesAt: "2025-12-19T23:59:00+01:00",
        author: "Toma Petrušić",
      },
      {
        num: 3,
        title: "Dostava poklona Djeda Mraza",
        opensAt: "2025-12-13T00:01:00+01:00",
        closesAt: "2025-12-19T23:59:00+01:00",
        author: "Dario Vuksan",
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
        opensAt: "2024-12-07T00:01:00+01:00",
        closesAt: "2024-12-13T23:59:00+01:00",
        author: "Toma Petrušić",
        tester: false,
      },
      {
        num: 2,
        title: "Advent u Zagrebu",
        opensAt: "2024-12-14T00:01:00+01:00",
        closesAt: "2024-12-20T23:59:00+01:00",
        author: "Ivan Milinović",
        tester: false,
      },
    ],
  },
  {
    year: 2023,
    archived: true,
    awards: {
      date: "2023-12-21T19:00:00+01:00",
      location: "FER, Unska 3, A202",
    },
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Sarme",
        opensAt: "2023-11-30T00:01:00+01:00",
        closesAt: "2023-12-20T23:59:00+01:00",
        author: "Ivan Milinović",
        tester: false,
      },
      {
        num: 2,
        title: "Božićna pisma",
        opensAt: "2023-12-07T00:01:00+01:00",
        closesAt: "2023-12-20T23:59:00+01:00",
        author: "Milan Vrankić, Zvonimir Haramustek",
        tester: false,
      },
      {
        num: 3,
        title: "Vilenjaci",
        opensAt: "2023-12-14T00:01:00+01:00",
        closesAt: "2023-12-20T23:59:00+01:00",
        author: "Nikola Kušen",
        tester: false,
      },
    ],
  },
];

const ISO_DATE_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

function parseDate(value: string, where: string): number {
  const time = Date.parse(value);

  if (!ISO_DATE_RE.test(value) || Number.isNaN(time)) {
    throw new Error(
      `years.ts: ${where} "${value}" is not a valid ISO 8601 date with offset (e.g. 2026-11-30T00:01:00+01:00).`,
    );
  }

  return time;
}

function validateYears(years: Year[]): Year {
  const active = years.filter((y) => !y.archived);

  if (active.length !== 1) {
    throw new Error(
      `years.ts: expected exactly one year without \`archived: true\`, found ${active.length} (${active.map((y) => y.year).join(", ") || "none"}). On season rollover, archive the old year and add the new one.`,
    );
  }

  const seenYears = new Set<number>();

  for (const y of years) {
    if (seenYears.has(y.year)) {
      throw new Error(`years.ts: year ${y.year} is listed more than once.`);
    }

    seenYears.add(y.year);

    if (y.awards) parseDate(y.awards.date, `${y.year} awards.date`);

    const seenNums = new Set<number>();

    for (const t of y.tasks) {
      const where = `${y.year} task ${t.num}`;

      if (seenNums.has(t.num)) {
        throw new Error(`years.ts: ${y.year} has duplicate task num ${t.num}.`);
      }

      seenNums.add(t.num);

      const opensAt = parseDate(t.opensAt, `${where} opensAt`);
      const closesAt = parseDate(t.closesAt, `${where} closesAt`);

      if (opensAt >= closesAt) {
        throw new Error(
          `years.ts: ${where} opensAt (${t.opensAt}) must be before closesAt (${t.closesAt}).`,
        );
      }
    }
  }

  return active[0]!;
}

export const currentYear: Year = validateYears(YEARS);
