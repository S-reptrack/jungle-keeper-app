import { describe, expect, it } from "vitest";
import {
  isActiveAppleEntitlement,
  summarizeAppleReceipts,
} from "./appleEntitlements";

const MONTHLY_APPLE = "com.sreptrack.app.premium.monthly";
const YEARLY_APPLE = "com.sreptrack.app.premium.yearly";
const NOW = new Date("2026-12-16T12:00:00.000Z");

describe("isActiveAppleEntitlement", () => {
  it("keeps an Apple subscription whose end date is in the future", () => {
    expect(isActiveAppleEntitlement({
      subscribed: true,
      product_id: MONTHLY_APPLE,
      subscription_end: "2027-01-16T12:00:00.000Z",
      checked_at: "2026-12-01T12:00:00.000Z",
    }, NOW)).toBe(true);
  });

  it("keeps an Apple subscription checked less than 24 hours ago when it has no end date", () => {
    expect(isActiveAppleEntitlement({
      subscribed: true,
      product_id: YEARLY_APPLE,
      subscription_end: null,
      checked_at: "2026-12-16T11:30:00.000Z",
    }, NOW)).toBe(true);
  });

  it("does not keep an expired Apple subscription", () => {
    expect(isActiveAppleEntitlement({
      subscribed: true,
      product_id: MONTHLY_APPLE,
      subscription_end: "2026-12-16T11:59:59.000Z",
      checked_at: "2026-12-16T11:00:00.000Z",
    }, NOW)).toBe(false);
  });

  it("does not treat a Stripe product as an Apple entitlement", () => {
    expect(isActiveAppleEntitlement({
      subscribed: true,
      product_id: "prod_stripe_premium",
      subscription_end: "2027-01-16T12:00:00.000Z",
      checked_at: "2026-12-16T11:30:00.000Z",
    }, NOW)).toBe(false);
  });
});

describe("summarizeAppleReceipts", () => {
  it("selects the approved Apple subscription with the latest future expiry", () => {
    const nowMs = NOW.getTime();
    const result = summarizeAppleReceipts([
      { product_id: MONTHLY_APPLE, expires_date_ms: String(nowMs + 1000) },
      { product_id: YEARLY_APPLE, expires_date_ms: String(nowMs + 2000) },
    ], nowMs);

    expect(result.activeSubscription?.product_id).toBe(YEARLY_APPLE);
    expect(result.collection).toHaveLength(2);
    expect(result.collection.every((purchase) => !purchase.isExpired)).toBe(true);
  });

  it("ignores products that are not S-reptrack Premium", () => {
    const result = summarizeAppleReceipts([
      { product_id: "another.application.subscription", expires_date_ms: String(NOW.getTime() + 10000) },
    ], NOW.getTime());

    expect(result.activeSubscription).toBeNull();
    expect(result.collection).toHaveLength(0);
  });
});
