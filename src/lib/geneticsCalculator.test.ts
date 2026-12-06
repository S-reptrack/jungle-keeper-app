import { describe, expect, it, vi } from "vitest";
vi.mock("@/i18n/config", () => ({ default: { language: "fr" } }));
import { calculateMultiGeneCross, translateOffspringDescription } from "./geneticsCalculator";

describe("genetic result translations", () => {
  it("translates an existing visual result after the language changes", () => {
    expect(translateOffspringDescription("Albino (visuel)", "fr")).toBe("Albino (visuel)");
    expect(translateOffspringDescription("Albino (visuel)", "en")).toBe("Albino (visual)");
    expect(translateOffspringDescription("Albino (visuel)", "de")).toBe("Albino (visuell)");
  });

  it("translates a stored no-gene result without recalculating the cross", () => {
    const [result] = calculateMultiGeneCross([], []);
    expect(result.description).toBe("Normal (aucun gène sélectionné)");
    expect(translateOffspringDescription(result.description, "en")).toBe("Normal (no gene selected)");
  });
});
