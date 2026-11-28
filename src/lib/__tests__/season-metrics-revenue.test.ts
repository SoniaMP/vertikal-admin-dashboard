import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCount = vi.fn();
const mockGroupBy = vi.fn();
const mockAggregate = vi.fn();
const mockFindFirst = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    membership: {
      count: (...a: unknown[]) => mockCount(...a),
      groupBy: (...a: unknown[]) => mockGroupBy(...a),
      aggregate: (...a: unknown[]) => mockAggregate(...a),
      findFirst: (...a: unknown[]) => mockFindFirst(...a),
    },
  },
}));

function revenueWhere() {
  return mockAggregate.mock.calls[0][0].where;
}

describe("fetchSeasonMetrics revenue", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCount.mockResolvedValue(0);
    mockGroupBy.mockResolvedValue([]);
    mockAggregate.mockResolvedValue({ _sum: { totalAmount: 7000 } });
    mockFindFirst.mockResolvedValue(null);
  });

  it("counts settled memberships and leaves waived ones out", async () => {
    const { fetchSeasonMetrics } = await import("@/lib/admin-queries");

    const metrics = await fetchSeasonMetrics("season-1");

    expect(revenueWhere()).toEqual({
      seasonId: "season-1",
      paymentStatus: "COMPLETED",
      isPaymentExempt: false,
    });
    expect(metrics.totalRevenue).toBe(70);
  });
});
