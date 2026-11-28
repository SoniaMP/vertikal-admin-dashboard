import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindUnique = vi.fn();
const mockMemberUpdate = vi.fn();
const mockMembershipUpdate = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    membership: {
      findUnique: (...a: unknown[]) => mockFindUnique(...a),
      update: (...a: unknown[]) => mockMembershipUpdate(...a),
    },
    member: {
      update: (...a: unknown[]) => mockMemberUpdate(...a),
    },
    $transaction: (ops: unknown[]) => mockTransaction(ops),
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({ user: { id: "admin" } }),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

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
    sex: "F",
    address: "Calle Mayor 10",
    city: "Madrid",
    postalCode: "28001",
    province: "Madrid",
    paymentStatus: "COMPLETED",
  };
  const merged = { ...defaults, ...overrides };
  const fd = new FormData();
  for (const [k, v] of Object.entries(merged)) {
    if (v !== null) fd.set(k, v);
  }
  return fd;
}

function membershipUpdateData() {
  return mockMembershipUpdate.mock.calls[0][0].data;
}

describe("updateMembership", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindUnique.mockResolvedValue({ memberId: "member-1" });
    mockTransaction.mockResolvedValue([]);
  });

  // The action used to leave `sex` out of the object it validated, so this
  // never passed and no membership could be edited at all.
  it("saves an edit that carries every personal field", async () => {
    const { updateMembership } = await import("../membership-actions");

    const result = await updateMembership(
      "ms-1",
      { success: false },
      buildFormData(),
    );

    expect(result).toEqual({ success: true });
    expect(mockMemberUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ sex: "F" }),
      }),
    );
  });

  it("rejects an edit whose sex is not one of the two stored values", async () => {
    const { updateMembership } = await import("../membership-actions");

    const result = await updateMembership(
      "ms-1",
      { success: false },
      buildFormData({ sex: "" }),
    );

    expect(result).toEqual({ success: false, error: "Selecciona el sexo" });
  });

  it("stores the payment status the admin picked", async () => {
    const { updateMembership } = await import("../membership-actions");

    await updateMembership(
      "ms-1",
      { success: false },
      buildFormData({ paymentStatus: "PENDING" }),
    );

    expect(membershipUpdateData()).toEqual({
      isPaymentExempt: false,
      paymentStatus: "PENDING",
      status: "PENDING_PAYMENT",
    });
  });

  // The edit used to write the payment alone, so a membership marked as paid
  // by hand stayed "Pend. pago" for ever: in the pending queue, in the
  // metrics, and with two pills contradicting each other in the list.
  it("activates the membership when the payment is marked as settled", async () => {
    const { updateMembership } = await import("../membership-actions");

    await updateMembership(
      "ms-1",
      { success: false },
      buildFormData({ paymentStatus: "COMPLETED" }),
    );

    expect(membershipUpdateData()).toEqual({
      isPaymentExempt: false,
      paymentStatus: "COMPLETED",
      status: "ACTIVE",
    });
  });

  it("leaves the membership state alone on a failed payment", async () => {
    const { updateMembership } = await import("../membership-actions");

    await updateMembership(
      "ms-1",
      { success: false },
      buildFormData({ paymentStatus: "FAILED" }),
    );

    expect(membershipUpdateData()).toEqual({
      isPaymentExempt: false,
      paymentStatus: "FAILED",
    });
  });

  it("settles a waived membership whatever the status select said", async () => {
    const { updateMembership } = await import("../membership-actions");

    await updateMembership(
      "ms-1",
      { success: false },
      buildFormData({ paymentStatus: "PENDING", isPaymentExempt: "on" }),
    );

    expect(membershipUpdateData()).toEqual({
      isPaymentExempt: true,
      paymentStatus: "COMPLETED",
      status: "ACTIVE",
    });
  });

  it("reports a membership that is no longer there", async () => {
    const { updateMembership } = await import("../membership-actions");
    mockFindUnique.mockResolvedValue(null);

    const result = await updateMembership(
      "ms-1",
      { success: false },
      buildFormData(),
    );

    expect(result).toEqual({
      success: false,
      error: "Membresía no encontrada",
    });
  });
});
