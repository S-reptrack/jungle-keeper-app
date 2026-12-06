import { describe, expect, it } from "vitest";
import { getCommonAllowedFoodTypes } from "./speciesDiets";

describe("foods shared by several animals", () => {
  it("offers every food when no animal is selected", () => {
    expect(getCommonAllowedFoodTypes([])).toContain("vegetable");
  });

  it("keeps foods shared by the selected species", () => {
    expect(getCommonAllowedFoodTypes(["Python regius", "Boa constrictor"])).toEqual(["rat", "mouse", "rabbit"]);
  });

  it("offers no incompatible food to a python and a bearded dragon", () => {
    expect(getCommonAllowedFoodTypes(["Python regius", "Pogona vitticeps"])).toEqual([]);
  });
});
