import { describe, it, expect } from "vitest";
import { isUniqueConstraintError } from "@/helpers/prisma-error";

describe("isUniqueConstraintError", () => {
  it("recognises Prisma's unique constraint code", () => {
    expect(isUniqueConstraintError({ code: "P2002" })).toBe(true);
  });

  it("leaves any other database failure alone", () => {
    expect(isUniqueConstraintError({ code: "P2025" })).toBe(false);
    expect(isUniqueConstraintError(new Error("boom"))).toBe(false);
    expect(isUniqueConstraintError(null)).toBe(false);
    expect(isUniqueConstraintError(undefined)).toBe(false);
  });
});
