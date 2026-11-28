"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAuth, type ActionResult } from "@/lib/actions";
import { personalDataSchema } from "@/validations/registration";
import { readPersonalData } from "@/helpers/personal-data-form";
import { membershipStatusForPayment } from "@/helpers/membership-status-for-payment";
import type { MembershipStatus } from "@/types";

const paymentStatusSchema = z.enum([
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
]);

const updateMembershipSchema = personalDataSchema.extend({
  paymentStatus: paymentStatusSchema,
  // An unchecked checkbox sends nothing at all, so anything else is "off".
  isPaymentExempt: z.preprocess((v) => v === "on", z.boolean()),
});

export async function updateMembership(
  membershipId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await requireAuth();
  if (authError) return authError;

  const parsed = updateMembershipSchema.safeParse({
    ...readPersonalData(formData),
    paymentStatus: formData.get("paymentStatus"),
    isPaymentExempt: formData.get("isPaymentExempt"),
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Datos inválidos";
    return { success: false, error: firstError };
  }

  const { paymentStatus, isPaymentExempt, ...personalData } = parsed.data;
  const membership = await prisma.membership.findUnique({
    where: { id: membershipId },
    select: { memberId: true },
  });

  if (!membership) {
    return { success: false, error: "Membresía no encontrada" };
  }

  try {
    await prisma.$transaction([
      prisma.member.update({
        where: { id: membership.memberId },
        data: personalData,
      }),
      prisma.membership.update({
        where: { id: membershipId },
        // A waived membership is settled by definition: nobody is going to pay
        // it, so the payment status the admin left in the select is ignored
        // rather than parking the row in the pending queue for ever.
        //
        // The membership state follows the payment, the way it does when
        // Stripe confirms one. Writing the payment alone left a membership
        // that had been paid sitting at "Pend. pago".
        data: buildPaymentData(
          isPaymentExempt ? "COMPLETED" : paymentStatus,
          isPaymentExempt,
        ),
      }),
    ]);
  } catch {
    return { success: false, error: "Error al actualizar la membresía" };
  }

  revalidatePath("/admin");
  return { success: true };
}

/** The payment fields of an edit, plus the state that payment implies. */
function buildPaymentData(paymentStatus: string, isPaymentExempt: boolean) {
  const status = membershipStatusForPayment(paymentStatus);

  return {
    isPaymentExempt,
    paymentStatus,
    ...(status ? { status } : {}),
  };
}

export async function updateMembershipStatus(
  id: string,
  status: MembershipStatus,
): Promise<ActionResult> {
  const authError = await requireAuth();
  if (authError) return authError;

  await prisma.membership.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
  return { success: true };
}

export async function toggleMembershipFederated(
  id: string,
  isFederated: boolean,
): Promise<ActionResult> {
  const authError = await requireAuth();
  if (authError) return authError;

  await prisma.membership.update({ where: { id }, data: { isFederated } });
  revalidatePath("/admin");
  return { success: true };
}

export async function deleteMembership(id: string): Promise<ActionResult> {
  const authError = await requireAuth();
  if (authError) return authError;

  const membership = await prisma.membership.findUnique({
    where: { id },
    select: { memberId: true },
  });

  if (!membership) {
    return { success: false, error: "Membresía no encontrada" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.membershipSupplement.deleteMany({
        where: { membershipId: id },
      });
      await tx.membership.delete({ where: { id } });

      const remaining = await tx.membership.count({
        where: { memberId: membership.memberId },
      });
      if (remaining === 0) {
        await tx.member.delete({ where: { id: membership.memberId } });
      }
    });
  } catch {
    return { success: false, error: "Error al eliminar la membresía" };
  }

  revalidatePath("/admin");
  return { success: true };
}

/**
 * Stamps (or clears) the moment an admin checked the PDF of a license the
 * member obtained outside the club. Only membership rows with
 * `hasClubLicense = false` carry one.
 */
export async function verifyExternalLicense(
  id: string,
  isVerified: boolean,
): Promise<ActionResult> {
  const authError = await requireAuth();
  if (authError) return authError;

  await prisma.membership.update({
    where: { id },
    data: { externalLicenseVerifiedAt: isVerified ? new Date() : null },
  });
  revalidatePath("/admin");
  return { success: true };
}
