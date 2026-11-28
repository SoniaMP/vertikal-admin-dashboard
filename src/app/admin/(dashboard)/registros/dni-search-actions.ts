"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/actions";
import { normalizeDni } from "@/helpers/dni";

export type DniSearchResult = {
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
  typeId: string;
  subtypeId: string;
  categoryId: string;
  /** The season those three ids belong to; they mean nothing outside it. */
  licenseSeasonId: string;
  /** Every season this person is already enrolled in, to head off a clash. */
  memberships: { id: string; seasonId: string }[];
} | null;

export async function searchByDni(dni: string): Promise<DniSearchResult> {
  const authError = await requireAuth();
  if (authError) return null;

  // Normalised like the registration schema stores it, so "48.328.127-k"
  // finds the member rather than coming back empty and inviting a duplicate.
  const normalized = normalizeDni(dni);

  const member = await prisma.member.findFirst({
    where: {
      OR: [{ dni: normalized }, { dni: normalized.toLowerCase() }],
    },
    include: {
      memberships: {
        orderBy: { createdAt: "desc" },
        select: { id: true, seasonId: true, typeId: true, subtypeId: true, categoryId: true },
      },
    },
  });

  if (!member) return null;

  const lastMembership = member.memberships[0];
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email,
    phone: member.phone,
    dni: member.dni,
    dateOfBirth: member.dateOfBirth,
    sex: member.sex,
    address: member.address,
    city: member.city,
    postalCode: member.postalCode,
    province: member.province,
    typeId: lastMembership?.typeId ?? "",
    subtypeId: lastMembership?.subtypeId ?? "",
    categoryId: lastMembership?.categoryId ?? "",
    licenseSeasonId: lastMembership?.seasonId ?? "",
    memberships: member.memberships.map((membership) => ({
      id: membership.id,
      seasonId: membership.seasonId,
    })),
  };
}
