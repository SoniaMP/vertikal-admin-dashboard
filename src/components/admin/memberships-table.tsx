import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import type { SortField, SortDirection } from "@/types/membership-filters";
import { DataHead } from "./data-head";
import { SortableHeader } from "./sortable-header";
import { MEMBERSHIP_COLUMNS } from "./membership-columns";
import { DesktopRow } from "./membership-row-desktop";
import { MobileCard } from "./membership-row-mobile";
import type { MembershipRow } from "./membership-row-types";
import { EmptyState } from "./empty-state";

type Props = {
  memberships: MembershipRow[];
  sortBy: SortField;
  sortDir: SortDirection;
};

export function MembershipsTable({ memberships, sortBy, sortDir }: Props) {
  if (memberships.length === 0) {
    return <EmptyState />;
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {memberships.map((m) => (
          <MobileCard key={m.id} membership={m} />
        ))}
      </div>
      {/* Seven columns and the actions do not fit a narrow desktop window, so
          the table scrolls sideways rather than folding columns away. */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {MEMBERSHIP_COLUMNS.map((column) =>
                column.sortField ? (
                  <SortableHeader
                    key={column.id}
                    field={column.sortField}
                    label={column.label}
                    currentSort={sortBy}
                    currentDir={sortDir}
                    kind={column.kind}
                    className={column.className}
                  />
                ) : (
                  <DataHead
                    key={column.id}
                    kind={column.kind}
                    className={column.className}
                  >
                    {column.label}
                  </DataHead>
                ),
              )}
              <DataHead kind="actions">
                <span className="sr-only">Acciones</span>
              </DataHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {memberships.map((m) => (
              <DesktopRow key={m.id} membership={m} />
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
