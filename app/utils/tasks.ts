export function isPublished(year: number, num: number): boolean {
  return useRuntimeConfig().public.publishedTasks.includes(`${year}/${num}`);
}

export function taskPath(year: number, num: number) {
  return `/${year}/${num}`;
}

export function rankPath(year: number, num: number) {
  return `/${year}/${num}/rank`;
}

const dateFormat = new Intl.DateTimeFormat("hr-HR", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "Europe/Zagreb",
});

export function formatDate(iso: string): string {
  const parts = Object.fromEntries(
    dateFormat.formatToParts(new Date(iso)).map((p) => [p.type, p.value]),
  );

  return `${Number(parts.day)}. ${Number(parts.month)}. ${parts.year}.`;
}

const timeFormat = new Intl.DateTimeFormat("hr-HR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Zagreb",
});

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${timeFormat.format(new Date(iso))}`;
}
