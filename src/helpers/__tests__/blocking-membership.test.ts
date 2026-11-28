import { describe, it, expect } from "vitest";
import { findBlockingMembership } from "@/helpers/blocking-membership";

const MEMBER = {
  dni: "48328127K",
  memberships: [{ id: "ms-1", seasonId: "s-2026" }],
};

describe("findBlockingMembership", () => {
  it("finds the membership the season already holds for that person", () => {
    expect(findBlockingMembership(MEMBER, "48328127K", "s-2026")).toEqual({
      id: "ms-1",
      seasonId: "s-2026",
    });
  });

  // The whole point: typing another document means another person, and the
  // warning has to go with it instead of blocking the form for good.
  it("lets go as soon as another document is typed", () => {
    expect(findBlockingMembership(MEMBER, "77665544D", "s-2026")).toBeUndefined();
  });

  it("holds on when the same document is retyped with dots", () => {
    expect(findBlockingMembership(MEMBER, "48.328.127-k", "s-2026")).toEqual({
      id: "ms-1",
      seasonId: "s-2026",
    });
  });

  it("says nothing about a season the person is not in", () => {
    expect(findBlockingMembership(MEMBER, "48328127K", "s-2029")).toBeUndefined();
  });

  it("says nothing when nobody was found", () => {
    expect(findBlockingMembership(undefined, "48328127K", "s-2026")).toBeUndefined();
  });

  it("says nothing while the document field is empty", () => {
    expect(findBlockingMembership(MEMBER, "", "s-2026")).toBeUndefined();
  });
});
