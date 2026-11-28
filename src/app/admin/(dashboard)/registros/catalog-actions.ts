"use server";

import { requireAuth } from "@/lib/actions";
import { fetchLicenseCatalog } from "@/lib/license-catalog";
import type { LicenseCatalogType } from "@/types";

/**
 * The license catalog of another season, for the manual enrolment dialog:
 * each season prices its own licenses, so changing the season has to change
 * what the picker offers.
 */
export async function loadSeasonCatalog(
  seasonId: string,
): Promise<LicenseCatalogType[]> {
  const authError = await requireAuth();
  if (authError) return [];

  return fetchLicenseCatalog(seasonId);
}
