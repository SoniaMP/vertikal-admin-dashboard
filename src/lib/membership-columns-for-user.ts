import { MEMBERSHIP_COLUMNS, type MembershipColumn } from "@/components/admin/membership-columns";
import { resolveTableColumns } from "@/helpers/resolve-table-columns";
import { readSavedColumns } from "@/lib/table-preferences";
import { MEMBERSHIPS_TABLE_ID } from "@/lib/table-ids";

/** The row's identity and its only link to the membership: it cannot be hidden. */
const PINNED_COLUMN_ID = "memberName";

export type ColumnSwitch = {
  id: string;
  label: string;
  isVisible: boolean;
  /** Shown as fixed in the configurator rather than as a switch. */
  isPinned: boolean;
};

export type MembershipColumnArrangement = {
  /** What the table draws, in this person's order. */
  visible: MembershipColumn[];
  /** Every column the table offers, for the configurator to list. */
  switches: ColumnSwitch[];
};

/**
 * How one person sees the members table. Two admins read the panel for
 * different things, so this is per user rather than a club-wide setting.
 */
export async function readMembershipColumnArrangement(
  userId: string | undefined,
): Promise<MembershipColumnArrangement> {
  const saved = userId
    ? await readSavedColumns(userId, MEMBERSHIPS_TABLE_ID)
    : null;

  const byId = new Map(MEMBERSHIP_COLUMNS.map((column) => [column.id, column]));
  const arrangement = resolveTableColumns(
    MEMBERSHIP_COLUMNS.map((column) => column.id),
    saved,
    PINNED_COLUMN_ID,
  );

  const columns = arrangement.flatMap((entry) => {
    const column = byId.get(entry.id);
    return column ? [{ entry, column }] : [];
  });

  return {
    visible: columns
      .filter(({ entry }) => entry.isVisible)
      .map(({ column }) => column),
    switches: columns.map(({ entry, column }) => ({
      id: column.id,
      label: column.label,
      isVisible: entry.isVisible,
      isPinned: column.id === PINNED_COLUMN_ID,
    })),
  };
}
