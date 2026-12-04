import { describe, expect, it, vi } from "vitest";
import { isAppStoreReviewEligible, requestAppStoreReviewOnce } from "./appStoreReview";

const eligibility = {
  nativeIOS: true,
  signedUpAt: "2026-01-15T12:00:00Z",
  firstAnimalAt: "2026-01-15T12:00:00Z",
  now: new Date("2026-02-15T12:00:00Z"),
};
function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
}

describe("App Store review after one month of use", () => {
  it("waits a full month, including the exact boundary", () => {
    expect(isAppStoreReviewEligible({ ...eligibility, now: new Date("2026-02-15T11:59:59Z") })).toBe(false);
    expect(isAppStoreReviewEligible(eligibility)).toBe(true);
  });
  it("handles short months as one calendar month", () => {
    expect(isAppStoreReviewEligible({ ...eligibility, signedUpAt: "2026-01-31T12:00:00Z", firstAnimalAt: "2026-01-31T12:00:00Z", now: new Date("2026-02-28T12:00:00Z") })).toBe(true);
  });
  it("requires a month of recorded use, not merely an old empty account", () => {
    expect(isAppStoreReviewEligible({ ...eligibility, firstAnimalAt: null })).toBe(false);
    expect(isAppStoreReviewEligible({ ...eligibility, firstAnimalAt: "2026-02-01T12:00:00Z" })).toBe(false);
  });
  it("never requests a review on the web or Android", async () => {
    const request = vi.fn().mockResolvedValue(undefined);
    expect(await requestAppStoreReviewOnce("owner", { ...eligibility, nativeIOS: false }, memoryStorage(), request)).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });
  it("rejects invalid dates", () => {
    expect(isAppStoreReviewEligible({ ...eligibility, signedUpAt: "invalid" })).toBe(false);
    expect(isAppStoreReviewEligible({ ...eligibility, firstAnimalAt: "invalid" })).toBe(false);
  });
  it("invokes the Apple sheet once per account on this installation", async () => {
    const storage = memoryStorage();
    const request = vi.fn().mockResolvedValue(undefined);
    expect(await requestAppStoreReviewOnce("owner", eligibility, storage, request)).toBe(true);
    expect(await requestAppStoreReviewOnce("owner", eligibility, storage, request)).toBe(false);
    expect(request).toHaveBeenCalledTimes(1);
    expect(await requestAppStoreReviewOnce("other-owner", eligibility, storage, request)).toBe(true);
  });
  it("claims concurrent requests before awaiting the native response", async () => {
    const storage = memoryStorage();
    const request = vi.fn().mockResolvedValue(undefined);
    const results = await Promise.all([requestAppStoreReviewOnce("owner", eligibility, storage, request), requestAppStoreReviewOnce("owner", eligibility, storage, request)]);
    expect(results).toEqual([true, false]);
    expect(request).toHaveBeenCalledTimes(1);
  });
  it("allows another attempt after a native error", async () => {
    const storage = memoryStorage();
    expect(await requestAppStoreReviewOnce("owner", eligibility, storage, vi.fn().mockRejectedValue(new Error("unavailable")))).toBe(false);
    expect(await requestAppStoreReviewOnce("owner", eligibility, storage, vi.fn().mockResolvedValue(undefined))).toBe(true);
  });
  it("does not prompt when storage is unavailable or the user is signed out", async () => {
    const request = vi.fn().mockResolvedValue(undefined);
    const storage = { ...memoryStorage(), getItem: () => { throw new Error("storage disabled"); } };
    expect(await requestAppStoreReviewOnce("owner", eligibility, storage, request)).toBe(false);
    expect(await requestAppStoreReviewOnce("", eligibility, memoryStorage(), request)).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });
});