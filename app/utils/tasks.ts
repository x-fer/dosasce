import type { Task } from "~/config/years";

export function isPublished(year: number, num: number): boolean {
  return useRuntimeConfig().public.publishedTasks.includes(`${year}/${num}`);
}

export function taskPath(year: number, num: number) {
  return `/${year}/${num}`;
}

export function leaderboardPath(year: number, num: number) {
  return `/${year}/${num}/leaderboard`;
}

const ZONE = "Europe/Zagreb";
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(
  language: string,
  kind: "date" | "time",
): Intl.DateTimeFormat {
  const key = `${language}|${kind}`;
  let f = formatters.get(key);

  if (!f) {
    f = new Intl.DateTimeFormat(
      language,
      kind === "date"
        ? { day: "numeric", month: "numeric", year: "numeric", timeZone: ZONE }
        : { hour: "2-digit", minute: "2-digit", timeZone: ZONE },
    );
    formatters.set(key, f);
  }

  return f;
}

function currentLanguage(): string {
  const { $i18n } = useNuxtApp();

  return $i18n.localeProperties.value.language ?? $i18n.locale.value;
}

export function formatList(items: string[]): string {
  return new Intl.ListFormat(currentLanguage(), { type: "conjunction" }).format(
    items,
  );
}

export function formatDate(iso: string): string {
  const language = currentLanguage();
  const date = new Date(iso);

  if (!language.startsWith("hr"))
    return formatter(language, "date").format(date);

  // hr-HR pads with zeros ("01. 12. 2025."); keep the unpadded "1. 12. 2025.".
  const parts = Object.fromEntries(
    formatter(language, "date")
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );

  return `${Number(parts.day)}. ${Number(parts.month)}. ${parts.year}.`;
}

/** "29. studenoga 2026." / "29 November 2026" / "29. November 2026", in Zagreb time. */
export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat(currentLanguage(), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ZONE,
  }).format(new Date(iso));
}

export function formatTime(iso: string): string {
  return formatter(currentLanguage(), "time").format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${formatTime(iso)}`;
}

/** Task title in the current locale (`tasks.y<year>t<num>`), else the Croatian title from config. */
export function taskTitle(year: number, task: Task): string {
  const i18n = useNuxtApp().$i18n;
  const key = `tasks.y${year}t${task.num}`;

  return i18n.te(key) ? i18n.t(key) : task.title;
}
