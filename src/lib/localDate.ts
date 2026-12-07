/**
 * Calendar days ("2026-12-07") carry no time zone. `new Date("2026-12-07")` reads them as
 * midnight UTC, which is the previous evening west of Greenwich, and `toISOString()` writes
 * the UTC day, which is tomorrow late in the evening there. Always go through these helpers.
 */
const DAY_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Reads a stored calendar day as local midnight; other values behave like `new Date(value)`. */
export function parseDay(value: string | number | Date): Date {
  if (typeof value === "string") {
    const match = DAY_ONLY.exec(value);
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(value);
}

/** The calendar day of a moment, as seen on the user's device ("YYYY-MM-DD"). */
export function toDayISO(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Today on the user's device ("YYYY-MM-DD"). */
export function todayISO(): string {
  return toDayISO(new Date());
}
