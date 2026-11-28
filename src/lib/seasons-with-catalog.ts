import { prisma } from "@/lib/prisma";
import type { SeasonOption } from "@/types/membership-filters";

/**
 * The seasons an admin can enrol a member into: those whose catalog already
 * holds at least one priced license.
 *
 * A season with no prices would open an empty license picker and reject the
 * enrolment on submit, so offering it would only waste the admin's time.
 */
export async function fetchSeasonsWithCatalog(): Promise<SeasonOption[]> {
  return prisma.season.findMany({
    where: { offerings: { some: {} } },
    select: { id: true, year: true },
    orderBy: { year: "desc" },
  });
}
