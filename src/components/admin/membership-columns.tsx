import Link from "next/link";
import type { ReactNode } from "react";
import { TruncatedText } from "@/components/ui/truncated-text";
import { formatBirthDate } from "@/helpers/birth-date-display";
import type { ColumnKind } from "@/helpers/table-column-classes";
import type { SortField } from "@/types/membership-filters";
import { FederationCell } from "./membership-federation-cell";
import { licenseLabel } from "./membership-helpers";
import type { MembershipRow } from "./membership-row-types";
import { StatusBadges } from "./membership-status-badges";

export type MembershipColumn = {
  /** Stable name for the column, independent of its label. */
  id: string;
  label: string;
  /** Set when the column can be ordered; absent when it cannot. */
  sortField?: SortField;
  kind?: ColumnKind;
  /**
   * Width and tone, on the header and the cells alike. Alignment is not
   * here: that comes from `kind`, so the two halves cannot drift apart.
   */
  className?: string;
  cell: (membership: MembershipRow) => ReactNode;
};

/**
 * Which columns the members table shows, in the order it shows them.
 *
 * The header and the row both map over this list, so each column is declared
 * once. They used to be written twice — the header in the table, the cell in
 * the row — with nothing keeping the two in step.
 *
 * This set is the one the club asked for on 2026-11-28. Changing it is moving
 * an entry, which is why the configurator that would let them choose their own
 * is a layer on top of this list rather than a rewrite of the table.
 *
 * The actions column is deliberately not here: it is not data, it is never
 * hidden, and it always comes last.
 */
export const MEMBERSHIP_COLUMNS: MembershipColumn[] = [
  {
    id: "memberName",
    label: "Nombre",
    sortField: "memberName",
    className: "max-w-[220px]",
    cell: (m) => (
      <Link
        href={`/admin/registros/${m.id}`}
        className="font-medium hover:underline"
      >
        <TruncatedText text={`${m.member.firstName} ${m.member.lastName}`} />
      </Link>
    ),
  },
  {
    id: "email",
    label: "Email",
    sortField: "email",
    className: "max-w-[240px] text-muted-foreground",
    cell: (m) => m.member.email,
  },
  {
    id: "dni",
    label: "DNI",
    cell: (m) => m.member.dni,
  },
  {
    id: "dateOfBirth",
    label: "Fecha nac.",
    sortField: "dateOfBirth",
    kind: "date",
    cell: (m) => formatBirthDate(m.member.dateOfBirth),
  },
  {
    id: "licenseType",
    label: "Tipo de federativa",
    cell: (m) => licenseLabel(m),
  },
  {
    id: "paymentStatus",
    label: "Estado del pago",
    sortField: "paymentStatus",
    kind: "status",
    // Table cells clip at 120px so long names stay in line. A pair of pills
    // is not text to clip: capped, the second one is cut in half.
    className: "max-w-none",
    cell: (m) => (
      <StatusBadges
        paymentStatus={m.paymentStatus}
        membershipStatus={m.status}
        isPaymentExempt={m.isPaymentExempt}
      />
    ),
  },
  {
    id: "federationStatus",
    label: "Estado de la federativa",
    className: "max-w-none",
    cell: (m) => <FederationCell membership={m} />,
  },
];
