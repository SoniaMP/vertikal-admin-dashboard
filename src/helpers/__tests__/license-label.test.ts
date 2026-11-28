import { describe, it, expect } from "vitest";
import { buildLicenseLabel } from "@/helpers/license-label";

describe("buildLicenseLabel", () => {
  it("joins type, subtype and category as checkout stores them", () => {
    const label = buildLicenseLabel({
      type: "FERM",
      subtype: "BÁSICA A",
      category: "Adulto",
    });

    expect(label).toBe("FERM - BÁSICA A - Adulto");
  });
});
