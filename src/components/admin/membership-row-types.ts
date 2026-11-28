/**
 * One row of the members table, as the list query returns it.
 *
 * It lives apart from the table and from the column registry because both
 * need it: leaving it in the table would make the two import each other.
 */
export type MembershipRow = {
  id: string;
  status: string;
  paymentStatus: string;
  isFederated: boolean;
  isPaymentExempt: boolean;
  hasClubLicense: boolean;
  externalLicenseLabel: string | null;
  externalLicenseFileUrl: string | null;
  externalLicenseVerifiedAt: Date | null;
  totalAmount: number;
  createdAt: Date;
  member: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dni: string;
    dateOfBirth: string;
    sex: string;
    address: string;
    city: string;
    postalCode: string;
    province: string;
  };
  type: { name: string } | null;
  subtype: { name: string } | null;
};
