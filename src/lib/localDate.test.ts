import { afterEach, describe, expect, it, vi } from "vitest";
import { parseDay, toDayISO, todayISO } from "./localDate";

describe("calendar days", () => {
  afterEach(() => vi.useRealTimers());

  it("shows a stored day as that same day on the device", () => {
    const d = parseDay("2026-12-07");
    expect([d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours()]).toEqual([2026, 12, 7, 0]);
    expect(toDayISO(d)).toBe("2026-12-07");
  });

  it("records today's device date even late in the evening", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 7, 23, 30));
    expect(todayISO()).toBe("2026-12-07");
    vi.setSystemTime(new Date(2026, 11, 7, 0, 15));
    expect(todayISO()).toBe("2026-12-07");
  });

  it("keeps full timestamps unchanged", () => {
    expect(parseDay("2026-12-07T19:31:37Z").getTime()).toBe(Date.parse("2026-12-07T19:31:37Z"));
  });
});
