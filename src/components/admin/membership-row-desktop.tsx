import { TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { MEMBERSHIP_STATUS } from "@/types";
import { DataCell } from "./data-cell";
import { MEMBERSHIP_COLUMNS } from "./membership-columns";
import { MembershipActions } from "./membership-actions";
import type { MembershipRow } from "./membership-row-types";

type Props = { membership: MembershipRow };

export function DesktopRow({ membership: m }: Props) {
  const isCancelled = m.status === MEMBERSHIP_STATUS.CANCELLED;

  return (
    <TableRow className={cn("h-12", isCancelled && "opacity-50")}>
      {MEMBERSHIP_COLUMNS.map((column) => (
        <DataCell
          key={column.id}
          kind={column.kind}
          className={column.className}
        >
          {column.cell(m)}
        </DataCell>
      ))}
      <DataCell kind="actions">
        <MembershipActions
          membership={{
            ...m.member,
            id: m.id,
            status: m.status,
            paymentStatus: m.paymentStatus,
            isPaymentExempt: m.isPaymentExempt,
          }}
        />
      </DataCell>
    </TableRow>
  );
}
