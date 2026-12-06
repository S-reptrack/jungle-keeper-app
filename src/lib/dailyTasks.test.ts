import { describe, expect, it } from "vitest";
import { buildBulkFeedingRows, daysUntilNextMeal, latestTerrariumMeasures, parseMeasure, readingAlerts } from "./dailyTasks";

const today = new Date(2026, 11, 4, 15, 30);

describe("next meal", () => {
  it("is due today when the interval ends today", () => {
    expect(daysUntilNextMeal("2026-11-27", 7, today)).toBe(0);
  });
  it("is late by the number of days past the interval", () => {
    expect(daysUntilNextMeal("2026-11-20", 7, today)).toBe(-7);
  });
  it("is upcoming when the interval has not elapsed", () => {
    expect(daysUntilNextMeal("2026-12-02", 7, today)).toBe(5);
  });
  it("is due today when no meal was ever recorded", () => {
    expect(daysUntilNextMeal(null, 10, today)).toBe(0);
  });
});

describe("several meals at once", () => {
  const values = {
    rodentType: "mouse", rodentStage: "small", quantity: 2, feedingDate: "2026-12-04",
    preyState: "dead" as const, calcium: true, vitamins: false, refused: false, notes: " rack A ",
  };
  it("creates one meal per selected animal, without duplicates", () => {
    const rows = buildBulkFeedingRows(["a", "b", "a"], "u1", values, "Alimentation refusée");
    expect(rows.map((r) => r.reptile_id)).toEqual(["a", "b"]);
    expect(rows[0]).toMatchObject({ user_id: "u1", quantity: 2, calcium: true, feeding_date: "2026-12-04", notes: "rack A" });
  });
  it("saves a refusal with quantity 0, no supplements and the refusal note", () => {
    const [row] = buildBulkFeedingRows(["a"], "u1", { ...values, refused: true }, "Alimentation refusée");
    expect(row).toMatchObject({ quantity: 0, calcium: false, vitamins: false, prey_state: "dead" });
    expect(row.notes).toBe("🚫 Alimentation refusée — rack A");
  });
});

describe("terrarium alerts", () => {
  const targets = { temp_min: 24, temp_max: 32, humidity_min: 50, humidity_max: 70 };
  it("raises nothing inside the chosen ranges", () => {
    expect(readingAlerts({ temp_hot: 32, temp_cold: 24, humidity: 60 }, targets)).toEqual([]);
  });
  it("flags too hot, too cold, too dry and too humid", () => {
    expect(readingAlerts({ temp_hot: 33, temp_cold: 23, humidity: 40 }, targets)).toEqual(["tooHot", "tooCold", "tooDry"]);
    expect(readingAlerts({ temp_hot: null, temp_cold: null, humidity: 80 }, targets)).toEqual(["tooHumid"]);
  });
  it("raises nothing without ranges or without a reading", () => {
    const none = { temp_min: null, temp_max: null, humidity_min: null, humidity_max: null };
    expect(readingAlerts({ temp_hot: 50, temp_cold: 5, humidity: 99 }, none)).toEqual([]);
    expect(readingAlerts(null, targets)).toEqual([]);
  });
  it("keeps the last known temperature when a newer reading only contains humidity", () => {
    const latest = latestTerrariumMeasures([
      { temp_hot: null, temp_cold: null, humidity: 60 },
      { temp_hot: 35, temp_cold: 26, humidity: 55 },
    ]);
    expect(latest).toEqual({ temp_hot: 35, temp_cold: 26, humidity: 60 });
    expect(readingAlerts(latest, targets)).toEqual(["tooHot"]);
  });
  it("uses each measure's most recent non-empty value", () => {
    expect(latestTerrariumMeasures([
      { temp_hot: 29, temp_cold: null, humidity: null },
      { temp_hot: 35, temp_cold: 25, humidity: 65 },
    ])).toEqual({ temp_hot: 29, temp_cold: 25, humidity: 65 });
    expect(latestTerrariumMeasures([])).toBeNull();
  });
});

describe("typed measures", () => {
  it("accepts comma or dot decimals, empty as no value, and rejects text", () => {
    expect(parseMeasure("28,5")).toBe(28.5);
    expect(parseMeasure(" 30.2 ")).toBe(30.2);
    expect(parseMeasure("")).toBeNull();
    expect(parseMeasure("chaud")).toBeNaN();
  });
});
