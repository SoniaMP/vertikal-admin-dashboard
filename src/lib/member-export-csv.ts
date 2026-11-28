import { buildCsv } from "@/lib/csv-utils";

/** A membership as the export reads it, with the related names resolved. */
export type ExportableMembership = {
  season: { year: number };
  member: {
    firstName: string;
    lastName: string;
    dni: string;
    dateOfBirth: string;
    sex: string;
    email: string;
    phone: string;
    province: string;
    city: string;
  };
  type: { name: string } | null;
  subtype: { name: string } | null;
  category: { name: string } | null;
  isFederated: boolean;
  isPaymentExempt: boolean;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: Date;
};

const HEADER = [
  "Temporada",
  "Nombre",
  "Apellidos",
  "DNI",
  "Fecha nacimiento",
  "Sexo",
  "Email",
  "Teléfono",
  "Provincia",
  "Ciudad",
  "Tipo licencia",
  "Subtipo",
  "Categoría",
  "Federado",
  "Total",
  "Exento",
  "Estado",
  "Estado pago",
  "Fecha",
];

function formatSex(value: string): string {
  if (value === "M") return "Hombre";
  if (value === "F") return "Mujer";
  return "";
}

function toRow(membership: ExportableMembership): string[] {
  const { member } = membership;
  return [
    String(membership.season.year),
    member.firstName,
    member.lastName,
    member.dni,
    // Kept as the stored `YYYY-MM-DD`, like the course export: a birth date has
    // no time zone, so it is never reparsed into a Date here.
    member.dateOfBirth,
    formatSex(member.sex),
    member.email,
    member.phone,
    member.province,
    member.city,
    membership.type?.name ?? "",
    membership.subtype?.name ?? "",
    membership.category?.name ?? "",
    membership.isFederated ? "Sí" : "No",
    (membership.totalAmount / 100).toFixed(2),
    // The amount stays as the membership was worth even when waived, so the
    // column is what tells the two apart in a spreadsheet.
    membership.isPaymentExempt ? "Sí" : "No",
    membership.status,
    membership.paymentStatus,
    membership.createdAt.toISOString().slice(0, 10),
  ];
}

/**
 * Every membership in a single table. The season travels in its own column
 * rather than in a file per season, so Excel can filter or group by it.
 */
export function buildMemberExportCsv(
  memberships: ExportableMembership[],
): string {
  return buildCsv(HEADER, memberships.map(toRow));
}
