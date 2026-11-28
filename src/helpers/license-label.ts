type LicenseNames = {
  type: string;
  subtype: string;
  category: string;
};

/**
 * How a club license reads wherever it is quoted to a member: Stripe line
 * items, confirmation emails and the `licenseLabelSnapshot` stored on the
 * membership. Public checkout and the admin's manual enrolment share it so a
 * membership reads the same whoever created it.
 */
export function buildLicenseLabel({
  type,
  subtype,
  category,
}: LicenseNames): string {
  return `${type} - ${subtype} - ${category}`;
}
