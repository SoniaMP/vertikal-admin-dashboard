"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAuth, type ActionResult } from "@/lib/actions";
import { personalDataSchema } from "@/validations/registration";
import { readPersonalData } from "@/helpers/personal-data-form";
import { getMembershipFee } from "@/lib/settings";
import { findPricedLicense, type PricedLicense } from "@/lib/manual-license-price";
import { isUniqueConstraintError } from "@/helpers/prisma-error";

const requiredSelect = (message: string) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v : ""),
    z.string().min(1, message),
  );

const createMemberSchema = personalDataSchema.extend({
  seasonId: requiredSelect("Selecciona una temporada"),
  typeId: requiredSelect("Selecciona un tipo de licencia"),
  subtypeId: requiredSelect("Selecciona un subtipo"),
  categoryId: requiredSelect("Selecciona una categoría"),
  // An unchecked checkbox sends nothing at all, so anything else is "off".
  isPaymentExempt: z.preprocess((v) => v === "on", z.boolean()),
});

const NO_PRICE_ERROR =
  "Esa combinación de licencia no tiene precio en la temporada elegida";

type MembershipDraft = {
  memberId: string;
  seasonId: string;
  typeId: string;
  subtypeId: string;
  categoryId: string;
  license: PricedLicense;
  membershipFee: number;
  isPaymentExempt: boolean;
};

/**
 * An exempt membership is born active and settled: nobody is going to pay it,
 * and leaving it pending would park it in the admin's pending queue for ever.
 *
 * `totalAmount` carries what the membership was worth even when exempt — the
 * club still owes the federation that license — so the waived money stays on
 * record. Revenue figures leave exempt rows out instead of reading a zero.
 */
function buildMembershipData(draft: MembershipDraft) {
  const { license, isPaymentExempt } = draft;

  return {
    memberId: draft.memberId,
    seasonId: draft.seasonId,
    typeId: draft.typeId,
    subtypeId: draft.subtypeId,
    categoryId: draft.categoryId,
    offeringId: license.offeringId,
    licensePriceSnapshot: license.licensePriceSnapshot,
    licenseLabelSnapshot: license.licenseLabelSnapshot,
    totalAmount: license.licensePriceSnapshot + draft.membershipFee,
    isPaymentExempt,
    paymentStatus: isPaymentExempt ? "COMPLETED" : "PENDING",
    status: isPaymentExempt ? "ACTIVE" : "PENDING_PAYMENT",
  };
}

export async function createMemberWithMembership(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await requireAuth();
  if (authError) return authError;

  const parsed = createMemberSchema.safeParse({
    ...readPersonalData(formData),
    seasonId: formData.get("seasonId"),
    typeId: formData.get("typeId"),
    subtypeId: formData.get("subtypeId"),
    categoryId: formData.get("categoryId"),
    isPaymentExempt: formData.get("isPaymentExempt"),
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Datos inválidos";
    return { success: false, error: firstError };
  }

  const {
    seasonId,
    typeId,
    subtypeId,
    categoryId,
    isPaymentExempt,
    ...personalData
  } = parsed.data;

  // The season comes from the form, not from the calendar: the admin may be
  // enrolling into a year that is not the current one, and the license prices
  // have to be read from that same year.
  const [season, membershipFee] = await Promise.all([
    prisma.season.findUnique({
      where: { id: seasonId },
      select: { id: true, year: true },
    }),
    getMembershipFee(),
  ]);

  if (!season) {
    return { success: false, error: "La temporada elegida ya no existe" };
  }

  const license = await findPricedLicense({
    seasonId: season.id,
    typeId,
    subtypeId,
    categoryId,
  });

  if (!license) return { success: false, error: NO_PRICE_ERROR };

  try {
    await prisma.$transaction(async (tx) => {
      const member = await tx.member.upsert({
        where: { dni: personalData.dni },
        create: personalData,
        update: personalData,
      });
      await tx.membership.create({
        data: buildMembershipData({
          memberId: member.id,
          seasonId: season.id,
          typeId,
          subtypeId,
          categoryId,
          license,
          membershipFee,
          isPaymentExempt,
        }),
      });
    });
  } catch (error) {
    // A member can only hold one membership per season. Saying so beats the
    // generic failure: the admin is looking at a DNI that is already in this
    // season and needs to edit that membership, not create a second one.
    if (isUniqueConstraintError(error)) {
      return {
        success: false,
        // The document is spelled out: the dialog has a search box and a DNI
        // field, and seeing which one was submitted is what tells the admin
        // they changed the wrong one.
        error: `El DNI ${personalData.dni} ya tiene una membresía en la temporada ${season.year}.`,
      };
    }
    console.error("Manual membership creation failed", error);
    return { success: false, error: "Error al crear la membresía" };
  }

  revalidatePath("/admin");
  return { success: true };
}
