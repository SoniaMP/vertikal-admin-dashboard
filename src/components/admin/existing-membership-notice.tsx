import Link from "next/link";

type Props = {
  membershipId: string;
  year: number;
};

/**
 * Says the person found by DNI is already enrolled in the season on screen,
 * before anything is filled in.
 *
 * The clash used to surface only on submit, as a rejection: the admin would
 * then change the DNI — the one in the search box, not the one in the form —
 * and meet the very same rejection, with no way to tell the two fields apart.
 */
export function ExistingMembershipNotice({ membershipId, year }: Props) {
  return (
    <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
      Este socio ya tiene una membresía en la temporada {year}. Un socio solo
      puede tener una por temporada:{" "}
      <Link
        href={`/admin/registros/${membershipId}`}
        className="font-medium underline underline-offset-2"
      >
        abre la que ya tiene
      </Link>{" "}
      o elige otra temporada.
    </p>
  );
}
