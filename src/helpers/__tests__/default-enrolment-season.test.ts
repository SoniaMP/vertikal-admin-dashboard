import { describe, it, expect } from "vitest";
import { selectDefaultSeasonId } from "@/helpers/default-enrolment-season";

const SEASONS = [
  { id: "s-2029", year: 2029 },
  { id: "s-2026", year: 2026 },
];

describe("selectDefaultSeasonId", () => {
  it("keeps the season the admin is looking at", () => {
    expect(selectDefaultSeasonId(SEASONS, "s-2029", 2026)).toBe("s-2029");
  });

  it("falls back to the season in force when the viewed one has no catalog", () => {
    expect(selectDefaultSeasonId(SEASONS, "s-2027", 2026)).toBe("s-2026");
  });

  it("falls back to the most recent priced season when today's has none", () => {
    expect(selectDefaultSeasonId(SEASONS, "", 2027)).toBe("s-2029");
  });

  it("returns nothing when no season has prices at all", () => {
    expect(selectDefaultSeasonId([], "s-2026", 2026)).toBe("");
  });
});
