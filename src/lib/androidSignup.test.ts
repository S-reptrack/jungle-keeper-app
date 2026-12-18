import { describe, expect, it } from "vitest";
import { androidSignupSchema } from "./androidSignup";

const base = { email: " Ana@Example.com ", phoneModel: "", wantsTesting: false, wantsAnnouncement: false };

describe("Android waiting list", () => {
  it("accepts testing, the announcement, or both", () => {
    expect(androidSignupSchema.safeParse({ ...base, wantsTesting: true }).success).toBe(true);
    expect(androidSignupSchema.safeParse({ ...base, wantsAnnouncement: true }).success).toBe(true);
    expect(androidSignupSchema.safeParse({ ...base, wantsTesting: true, wantsAnnouncement: true }).success).toBe(true);
  });
  it("refuses a signup with no choice", () => {
    expect(androidSignupSchema.safeParse(base).success).toBe(false);
  });
  it("refuses an invalid e-mail and tidies a valid one", () => {
    expect(androidSignupSchema.safeParse({ ...base, email: "ana@", wantsTesting: true }).success).toBe(false);
    const ok = androidSignupSchema.parse({ ...base, wantsTesting: true });
    expect(ok.email).toBe("ana@example.com");
    expect(ok.phoneModel).toBeNull();
  });
});
