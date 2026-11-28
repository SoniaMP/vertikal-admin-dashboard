import { describe, it, expect, vi, beforeEach } from "vitest";

const mockUpsert = vi.fn();
const mockDeleteMany = vi.fn();
const mockAuth = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    userTablePreference: {
      upsert: (...a: unknown[]) => mockUpsert(...a),
      deleteMany: (...a: unknown[]) => mockDeleteMany(...a),
    },
  },
}));

vi.mock("@/lib/auth", () => ({ auth: () => mockAuth() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const ADMIN = { user: { id: "user-1", role: "ADMIN" } };

describe("saveTableColumns", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue(ADMIN);
  });

  it("stores the order and which columns are switched off", async () => {
    const { saveTableColumns } = await import("../table-columns-actions");

    const result = await saveTableColumns(
      "memberships",
      ["dni", "memberName", "email"],
      ["email"],
    );

    expect(result).toEqual({ success: true });
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_tableId: { userId: "user-1", tableId: "memberships" } },
        update: { columns: "dni,memberName,email", hiddenColumns: "email" },
      }),
    );
  });

  // A stored id the registry does not know would be dropped on every read,
  // which looks like a selection that refuses to save.
  it("refuses a column the table does not have", async () => {
    const { saveTableColumns } = await import("../table-columns-actions");

    const result = await saveTableColumns("memberships", ["inventada"], []);

    expect(result.success).toBe(false);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it("refuses a table that has no configurator", async () => {
    const { saveTableColumns } = await import("../table-columns-actions");

    const result = await saveTableColumns("inventada", ["dni"], []);

    expect(result.success).toBe(false);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it("is admin only", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-2", role: "EDITOR" } });
    const { saveTableColumns } = await import("../table-columns-actions");

    const result = await saveTableColumns("memberships", ["dni"], []);

    expect(result.success).toBe(false);
    expect(mockUpsert).not.toHaveBeenCalled();
  });
});

describe("resetTableColumns", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue(ADMIN);
  });

  // Dropping the row rather than storing today's default is what lets a
  // column added later reach whoever reset.
  it("drops this person's row for the table", async () => {
    const { resetTableColumns } = await import("../table-columns-actions");

    const result = await resetTableColumns("memberships");

    expect(result).toEqual({ success: true });
    expect(mockDeleteMany).toHaveBeenCalledWith({
      where: { userId: "user-1", tableId: "memberships" },
    });
  });

  it("is admin only", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-2", role: "EDITOR" } });
    const { resetTableColumns } = await import("../table-columns-actions");

    await resetTableColumns("memberships");

    expect(mockDeleteMany).not.toHaveBeenCalled();
  });
});
