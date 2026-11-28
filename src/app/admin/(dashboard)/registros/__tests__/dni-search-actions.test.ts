import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindFirst = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: { member: { findFirst: (...a: unknown[]) => mockFindFirst(...a) } },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({ user: { id: "admin" } }),
}));

const MEMBER = {
  firstName: "Sonia",
  lastName: "Molina Perez",
  email: "sonia@example.com",
  phone: "666123456",
  dni: "48328127K",
  dateOfBirth: "1980-10-10",
  sex: "F",
  address: "Calle Mayor 1",
  city: "Santomera",
  postalCode: "30140",
  province: "Murcia",
  memberships: [
    {
      id: "ms-1",
      seasonId: "s-2026",
      typeId: "type-1",
      subtypeId: "sub-1",
      categoryId: "cat-1",
    },
  ],
};

describe("searchByDni", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindFirst.mockResolvedValue(MEMBER);
  });

  // Typed with dots and in lowercase it used to find nobody, so the admin
  // filled the form by hand and created the same person twice.
  it("finds a member whose id was typed with dots and lowercase", async () => {
    const { searchByDni } = await import("../dni-search-actions");

    await searchByDni("48.328.127-k");

    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { OR: [{ dni: "48328127K" }, { dni: "48328127k" }] },
      }),
    );
  });

  it("reports the seasons the member is already enrolled in", async () => {
    const { searchByDni } = await import("../dni-search-actions");

    const result = await searchByDni("48328127K");

    expect(result?.memberships).toEqual([{ id: "ms-1", seasonId: "s-2026" }]);
  });

  it("names the season the prefilled license belongs to", async () => {
    const { searchByDni } = await import("../dni-search-actions");

    const result = await searchByDni("48328127K");

    expect(result?.licenseSeasonId).toBe("s-2026");
    expect(result?.typeId).toBe("type-1");
  });

  it("returns nothing for an unknown document", async () => {
    const { searchByDni } = await import("../dni-search-actions");
    mockFindFirst.mockResolvedValue(null);

    expect(await searchByDni("00000000X")).toBeNull();
  });
});
