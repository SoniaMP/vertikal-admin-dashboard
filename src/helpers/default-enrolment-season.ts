import type { SeasonOption } from "@/types/membership-filters";

/**
 * Which season a manual enrolment starts on.
 *
 * The season being looked at on screen wins: an admin who switched the list
 * to another year means to work in that year. It falls back to the season in
 * force today, and then to the most recent one with prices, so the picker is
 * never left pointing at nothing.
 */
export function selectDefaultSeasonId(
  seasons: SeasonOption[],
  viewedSeasonId: string,
  activeYear: number,
): string {
  const viewed = seasons.find((season) => season.id === viewedSeasonId);
  if (viewed) return viewed.id;

  const active = seasons.find((season) => season.year === activeYear);
  if (active) return active.id;

  return seasons[0]?.id ?? "";
}
