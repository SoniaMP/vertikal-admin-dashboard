import { describe, it, expect } from "vitest";
import { membershipStatusForPayment } from "@/helpers/membership-status-for-payment";

describe("membershipStatusForPayment", () => {
  it("activates the membership once the payment is settled", () => {
    expect(membershipStatusForPayment("COMPLETED")).toBe("ACTIVE");
  });

  it("parks the membership while the payment is pending", () => {
    expect(membershipStatusForPayment("PENDING")).toBe("PENDING_PAYMENT");
  });

  // Cancelling is its own action, and what a refund means for the membership
  // is not decided, so neither state is touched from here.
  it("implies nothing for a failed or refunded payment", () => {
    expect(membershipStatusForPayment("FAILED")).toBeUndefined();
    expect(membershipStatusForPayment("REFUNDED")).toBeUndefined();
  });
});
