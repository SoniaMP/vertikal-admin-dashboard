import { prisma } from "@/lib/prisma";
import { buildLicenseLabel } from "@/helpers/license-label";

export type PricedLicense = {
  offeringId: string;
  licensePriceSnapshot: number;
  licenseLabelSnapshot: string;
};

type LicenseSelection = {
  seasonId: string;
  typeId: string;
  subtypeId: string;
  categoryId: string;
};

/**
 * What the season's catalog charges for a license combination, ready to be
 * snapshotted onto a membership. Returns null when the combination has no
 * price this season — the admin picked something that is not on sale, and
 * guessing an amount would plant a figure nobody agreed to.
 *
 * The price is resolved on the server on purpose: the manual enrolment form
 * shows it read-only and never submits it.
 */
export async function findPricedLicense({
  seasonId,
  typeId,
  subtypeId,
  categoryId,
}: LicenseSelection): Promise<PricedLicense | null> {
  const offering = await prisma.licenseOffering.findFirst({
    where: { seasonId, typeId, subtypeId, categoryId },
    include: { type: true, subtype: true, category: true },
  });

  if (!offering) return null;

  return {
    offeringId: offering.id,
    licensePriceSnapshot: offering.price,
    licenseLabelSnapshot: buildLicenseLabel({
      type: offering.type.name,
      subtype: offering.subtype.name,
      category: offering.category.name,
    }),
  };
}
