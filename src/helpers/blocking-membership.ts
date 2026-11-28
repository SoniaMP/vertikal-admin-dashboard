import { normalizeDni } from "@/helpers/dni";

type FoundMember =
  | { dni: string; memberships: { id: string; seasonId: string }[] }
  | undefined;

/**
 * The membership that stops this enrolment: the one the person found by DNI
 * already holds in the season being enrolled into.
 *
 * It is tied to the document currently typed in the form, not to the search
 * that prefilled it. The moment the admin types a different one the form is
 * about somebody else, and a warning about the person they looked up a second
 * ago would block an enrolment that is perfectly fine. Both documents are
 * normalised before comparing, so re-typing the same one with dots does not
 * read as a different person.
 */
export function findBlockingMembership(
  member: FoundMember,
  typedDni: string,
  seasonId: string,
): { id: string; seasonId: string } | undefined {
  if (!member) return undefined;
  if (normalizeDni(typedDni) !== normalizeDni(member.dni)) return undefined;

  return member.memberships.find(
    (membership) => membership.seasonId === seasonId,
  );
}
