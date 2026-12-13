import { type KontestisId, toKontestisId } from "../utils/brand.ts";
import { CATEGORIES, type Category } from "./categories.ts";

export type Task = {
  num: number;
  title: string;
  /** ISO 8601 UTC (Z), e.g. 2026-11-29T23:01:00Z. Shown in Europe/Zagreb. */
  opensAt: string;
  closesAt: string;
  authors?: string[];
  kontestisContestId?: KontestisId;
  kontestisProblemId?: KontestisId;
  /** Kontestis join code. Participants must join with it before submitting, otherwise their score never counts. */
  kontestisJoinCode?: string;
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

export const YEARS: Year[] = [
  {
    year: 2026,
    // TODO: confirm awards date/room, sponsors, Kontestis ids.
    awards: {
      date: "2026-12-21T18:00:00Z", // 21.12.2026. 19:00 Zagreb
      location: "FER, Unska ul. 3",
    },
    sponsors: [],
    categories: [...CATEGORIES],
    hiddenKontestisIds: [],
    // All tasks close when the competition ends: 20.12.2026. 23:59 Zagreb.
    tasks: [
      {
        num: 1,
        title: "Zapetljane božićne lampice",
        opensAt: "2026-11-29T23:01:00Z", // 30.11.2026. 00:01 Zagreb
        closesAt: "2026-12-20T22:59:00Z", // 20.12.2026. 23:59 Zagreb
        authors: ["Dominik Kanjuh"],
        kontestisContestId: toKontestisId("649753720833183744"), // dosasce-26-1
        kontestisProblemId: toKontestisId("649754597862150144"),
        kontestisJoinCode: "643ffc40917b6fa6",
      },
      {
        num: 2,
        title: "Božićni sajam",
        opensAt: "2026-12-06T23:01:00Z", // 07.12.2026. 00:01 Zagreb
        closesAt: "2026-12-20T22:59:00Z", // 20.12.2026. 23:59 Zagreb
        authors: ["Jakov Kanjuh", "Toma Petrušić"],
        kontestisContestId: toKontestisId("649753829394354176"), // dosasce-26-2
        kontestisProblemId: toKontestisId("649754761498726400"),
        kontestisJoinCode: "c19495f096c9100f",
      },
      {
        num: 3,
        title: "Rudolfov božićni radar",
        opensAt: "2026-12-13T23:01:00Z", // 14.12.2026. 00:01 Zagreb
        closesAt: "2026-12-20T22:59:00Z", // 20.12.2026. 23:59 Zagreb
        authors: ["Matej Ban"],
        kontestisContestId: toKontestisId("649753961082916864"), // dosasce-26-3
        kontestisProblemId: toKontestisId("649754874266783744"),
        kontestisJoinCode: "e96e4684c1591a19",
      },
    ],
  },
  {
    year: 2025,
    archived: true,
    awards: {
      date: "2025-12-20T17:00:00Z",
      location: "FER, Unska 3, A201",
    },
    sponsors: [],
    categories: [...CATEGORIES],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Velika Božićna Patuljasta Fotografija",
        opensAt: "2025-11-30T23:01:00Z",
        closesAt: "2025-12-19T22:59:00Z",
        authors: ["Dominik Kanjuh"],
      },
      {
        num: 2,
        title: "Djedove Saonice",
        opensAt: "2025-12-05T23:01:00Z",
        closesAt: "2025-12-19T22:59:00Z",
        authors: ["Toma Petrušić"],
      },
      {
        num: 3,
        title: "Dostava poklona Djeda Mraza",
        opensAt: "2025-12-12T23:01:00Z",
        closesAt: "2025-12-19T22:59:00Z",
        authors: ["Dario Vuksan"],
      },
    ],
  },
  {
    year: 2024,
    archived: true,
    awards: {
      date: "2024-12-21T18:00:00Z",
      location: "FER, Unska 3, A202",
    },
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Prioritetne Liste Želja",
        opensAt: "2024-12-06T23:01:00Z",
        closesAt: "2024-12-13T22:59:00Z",
        authors: ["Toma Petrušić"],
        tester: false,
      },
      {
        num: 2,
        title: "Advent u Zagrebu",
        opensAt: "2024-12-13T23:01:00Z",
        closesAt: "2024-12-20T22:59:00Z",
        authors: ["Ivan Milinović"],
        tester: false,
      },
    ],
  },
  {
    year: 2023,
    archived: true,
    awards: {
      date: "2023-12-21T18:00:00Z",
      location: "FER, Unska 3, A202",
    },
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      {
        num: 1,
        title: "Sarme",
        opensAt: "2023-11-29T23:01:00Z",
        closesAt: "2023-12-20T22:59:00Z",
        authors: ["Ivan Milinović"],
        tester: false,
      },
      {
        num: 2,
        title: "Božićna pisma",
        opensAt: "2023-12-06T23:01:00Z",
        closesAt: "2023-12-20T22:59:00Z",
        authors: ["Milan Vrankić", "Zvonimir Haramustek"],
        tester: false,
      },
      {
        num: 3,
        title: "Vilenjaci",
        opensAt: "2023-12-13T23:01:00Z",
        closesAt: "2023-12-20T22:59:00Z",
        authors: ["Nikola Kušen"],
        tester: false,
      },
    ],
  },
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z$/;

function parseDate(value: string, where: string): number {
  const time = Date.parse(value);

  if (!ISO_DATE_RE.test(value) || Number.isNaN(time)) {
    throw new Error(
      `years.ts: ${where} "${value}" is not a valid ISO 8601 UTC date (e.g. 2026-11-29T23:01:00Z).`,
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

      // Registration window in supabase/12-profiles-access.sql: Nov 1 - Dec 20, Europe/Zagreb (UTC+1).
      if (
        opensAt < Date.UTC(y.year, 9, 31, 23) ||
        closesAt > Date.UTC(y.year, 11, 20, 23)
      ) {
        throw new Error(
          `years.ts: ${where} must open and close between ${y.year}-11-01 and ${y.year}-12-20 (Zagreb); supabase/12-profiles-access.sql only allows registration then.`,
        );
      }
    }
  }

  return active[0]!;
}

export const currentYear: Year = validateYears(YEARS);
