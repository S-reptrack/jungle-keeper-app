// Rules behind the home "Aujourd'hui" panel, multi-meal entry and terrarium alerts.

const DAY_MS = 24 * 60 * 60 * 1000;

/** Local midnight of a date; a plain "YYYY-MM-DD" is read as a local calendar day. */
const dayOf = (value: string | Date): Date => {
  if (typeof value === "string") {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Whole days between today and a date: negative = past, 0 = today. */
export const daysUntil = (date: string | Date, today: Date = new Date()): number =>
  Math.round((dayOf(date).getTime() - dayOf(today).getTime()) / DAY_MS);

/**
 * Days until the next meal: negative = late, 0 = today.
 * Without any recorded meal the animal is due today (same rule as the "Repas à venir" list).
 */
export const daysUntilNextMeal = (
  lastFeedingDate: string | null,
  intervalDays: number,
  today: Date = new Date(),
): number => {
  if (!lastFeedingDate) return 0;
  const next = dayOf(lastFeedingDate);
  next.setDate(next.getDate() + intervalDays);
  return daysUntil(next, today);
};

export interface BulkFeedingValues {
  rodentType: string;
  rodentStage: string;
  quantity: number;
  feedingDate: string; // YYYY-MM-DD
  preyState: "live" | "dead";
  calcium: boolean;
  vitamins: boolean;
  refused: boolean;
  notes?: string;
}

/** One meal row per selected animal; a refusal is saved like in the single-meal form (quantity 0 + note). */
export const buildBulkFeedingRows = (
  reptileIds: string[],
  userId: string,
  v: BulkFeedingValues,
  refusedLabel: string,
) => {
  const refusedNote = v.refused ? `🚫 ${refusedLabel}` : "";
  const notes = [refusedNote, v.notes?.trim()].filter(Boolean).join(" — ") || null;
  return [...new Set(reptileIds)].map((reptile_id) => ({
    reptile_id,
    user_id: userId,
    rodent_type: v.rodentType,
    rodent_stage: v.rodentStage,
    quantity: v.refused ? 0 : v.quantity,
    feeding_date: v.feedingDate,
    prey_state: v.preyState,
    calcium: v.refused ? false : v.calcium,
    vitamins: v.refused ? false : v.vitamins,
    notes,
  }));
};

export type TerrariumAlert = "tooHot" | "tooCold" | "tooDry" | "tooHumid";

export interface TerrariumTargets {
  temp_min: number | null;
  temp_max: number | null;
  humidity_min: number | null;
  humidity_max: number | null;
}

export interface TerrariumMeasures {
  temp_hot: number | null;
  temp_cold: number | null;
  humidity: number | null;
}

/**
 * Latest known value for each measure, from readings sorted newest first.
 * A partial reading must not erase an alert for a measure it did not update.
 */
export const latestTerrariumMeasures = <T extends TerrariumMeasures>(readings: T[]): TerrariumMeasures | null => {
  if (readings.length === 0) return null;
  const latest = <K extends keyof TerrariumMeasures>(key: K): number | null =>
    readings.find((reading) => reading[key] !== null && reading[key] !== undefined)?.[key] ?? null;
  return {
    temp_hot: latest("temp_hot"),
    temp_cold: latest("temp_cold"),
    humidity: latest("humidity"),
  };
};

/** Which measures of a reading are outside the ranges the owner chose; no range = no alert. */
export const readingAlerts = (r: TerrariumMeasures | null | undefined, t: TerrariumTargets): TerrariumAlert[] => {
  if (!r) return [];
  const alerts: TerrariumAlert[] = [];
  const temps = [r.temp_hot, r.temp_cold].filter((x): x is number => x !== null && x !== undefined);
  if (temps.length) {
    if (t.temp_max !== null && Math.max(...temps) > t.temp_max) alerts.push("tooHot");
    if (t.temp_min !== null && Math.min(...temps) < t.temp_min) alerts.push("tooCold");
  }
  if (r.humidity !== null && r.humidity !== undefined) {
    if (t.humidity_min !== null && r.humidity < t.humidity_min) alerts.push("tooDry");
    if (t.humidity_max !== null && r.humidity > t.humidity_max) alerts.push("tooHumid");
  }
  return alerts;
};

/** Reads a typed number ("28,5" or "28.5"): null when empty, NaN when not a number. */
export const parseMeasure = (input: string): number | null => {
  const s = input.trim().replace(",", ".");
  if (s === "") return null;
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
