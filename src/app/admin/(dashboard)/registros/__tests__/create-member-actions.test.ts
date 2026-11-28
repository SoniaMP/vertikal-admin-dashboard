import { describe, it, expect, vi, beforeEach } from "vitest";

const mockUpsert = vi.fn();
const mockCreate = vi.fn();
const mockTransaction = vi.fn();
const mockOfferingFindFirst = vi.fn();
const mockSeasonFindUnique = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    licenseOffering: {
      findFirst: (...a: unknown[]) => mockOfferingFindFirst(...a),
    },
    season: {
      findUnique: (...a: unknown[]) => mockSeasonFindUnique(...a),
    },
    $transaction: (fn: (tx: unknown) => Promise<void>) => mockTransaction(fn),
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({ user: { id: "admin" } }),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("@/lib/settings", () => ({
  getMembershipFee: vi.fn().mockResolvedValue(2000),
}));

const OFFERING = {
  id: "offering-1",
  price: 3500,
  type: { name: "FERM" },
  subtype: { name: "BÁSICA A" },
  category: { name: "Adulto" },
};

function buildTx() {
  return {
    membership: { create: mockCreate },
    member: { upsert: mockUpsert },
  };
}

function buildFormData(
  overrides: Record<string, string | null> = {},
): FormData {
  const defaults: Record<string, string> = {
    firstName: "Ana",
    lastName: "Garcia Lopez",
    email: "ana@example.com",
    phone: "612345678",
    dni: "12345678A",
    dateOfBirth: "1990-01-15",
    sex: "M",
    address: "Calle Mayor 10",
    city: "Madrid",
    postalCode: "28001",
    province: "Madrid",
    seasonId: "season-1",
    typeId: "ft-1",
    subtypeId: "fs-1",
    categoryId: "cat-1",
  };
  const merged = { ...defaults, ...overrides };
  const fd = new FormData();
  for (const [k, v] of Object.entries(merged)) {
    if (v !== null) fd.set(k, v);
  }
  return fd;
}

function createdMembership() {
  return mockCreate.mock.calls[0][0].data;
}

describe("createMemberWithMembership", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOfferingFindFirst.mockResolvedValue(OFFERING);
    mockSeasonFindUnique.mockResolvedValue({ id: "season-1", year: 2026 });
    mockUpsert.mockResolvedValue({ id: "m-1" });
    mockTransaction.mockImplementation(
      async (fn: (tx: unknown) => Promise<void>) => fn(buildTx()),
    );
  });

  it("returns validation error for empty license type", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData({ typeId: "" }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Selecciona un tipo de licencia");
  });

  it("returns validation error when license type is missing (null)", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData({ typeId: null }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Selecciona un tipo de licencia");
  });

  it("returns validation error for empty subtype", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData({ subtypeId: "" }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Selecciona un subtipo");
  });

  it("catches database errors gracefully", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );
    mockTransaction.mockRejectedValue(new Error("DB constraint error"));

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData(),
    );

    expect(result).toEqual({
      success: false,
      error: "Error al crear la membresía",
    });
  });

  it("names the clash when the socio is already in this season", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );
    mockTransaction.mockRejectedValue(
      Object.assign(new Error("Unique constraint failed"), { code: "P2002" }),
    );

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData(),
    );

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/El DNI 12345678A ya tiene una membresía/);
  });

  it("prices the membership in the season the form chose, not today's", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );
    mockSeasonFindUnique.mockResolvedValue({ id: "season-9", year: 2029 });

    await createMemberWithMembership(
      { success: false },
      buildFormData({ seasonId: "season-9" }),
    );

    expect(mockSeasonFindUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "season-9" } }),
    );
    expect(mockOfferingFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ seasonId: "season-9" }),
      }),
    );
    expect(createdMembership()).toMatchObject({ seasonId: "season-9" });
  });

  it("asks for a season when the form carries none", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData({ seasonId: null }),
    );

    expect(result).toEqual({
      success: false,
      error: "Selecciona una temporada",
    });
  });

  it("reports a season that is no longer there", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );
    mockSeasonFindUnique.mockResolvedValue(null);

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData(),
    );

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/ya no existe/);
  });

  it("refuses a license combination the season does not price", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );
    mockOfferingFindFirst.mockResolvedValue(null);

    const result = await createMemberWithMembership(
      { success: false },
      buildFormData(),
    );

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/no tiene precio/);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("charges the license plus the membership fee, never a typed amount", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    const result = await createMemberWithMembership(
      { success: false },
      // A crafted amount must not reach the database.
      buildFormData({ totalAmount: "1" }),
    );

    expect(result).toEqual({ success: true });
    expect(createdMembership()).toMatchObject({
      totalAmount: 5500,
      licensePriceSnapshot: 3500,
      licenseLabelSnapshot: "FERM - BÁSICA A - Adulto",
      offeringId: "offering-1",
    });
  });

  it("leaves a payable membership pending", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    await createMemberWithMembership({ success: false }, buildFormData());

    expect(createdMembership()).toMatchObject({
      isPaymentExempt: false,
      paymentStatus: "PENDING",
      status: "PENDING_PAYMENT",
    });
  });

  it("opens a waived membership active and settled, amount intact", async () => {
    const { createMemberWithMembership } = await import(
      "../create-member-actions"
    );

    await createMemberWithMembership(
      { success: false },
      buildFormData({ isPaymentExempt: "on" }),
    );

    expect(createdMembership()).toMatchObject({
      isPaymentExempt: true,
      paymentStatus: "COMPLETED",
      status: "ACTIVE",
      totalAmount: 5500,
    });
  });
});
