import {
  MEMBERSHIP_STATUS,
  PAYMENT_STATUS,
  type MembershipStatus,
  type PaymentStatus,
} from "@/types";

/**
 * The membership state a payment state implies, or `undefined` when it
 * implies nothing.
 *
 * A settled payment activates the membership and an unpaid one parks it:
 * the same pair the Stripe webhook writes in one go (`checkout-completion.ts`
 * sets `COMPLETED` and `ACTIVE` together). Marking a payment by hand used to
 * write only the payment, so a member who had paid stayed "Pend. pago" for
 * ever — in the pending queue, in the metrics, and with two pills in the list
 * contradicting each other.
 *
 * `FAILED` and `REFUNDED` imply nothing on purpose: what either means for the
 * membership has not been decided, and cancelling is its own action.
 */
export function membershipStatusForPayment(
  paymentStatus: PaymentStatus | string,
): MembershipStatus | undefined {
  if (paymentStatus === PAYMENT_STATUS.COMPLETED) {
    return MEMBERSHIP_STATUS.ACTIVE;
  }
  if (paymentStatus === PAYMENT_STATUS.PENDING) {
    return MEMBERSHIP_STATUS.PENDING_PAYMENT;
  }
  return undefined;
}
