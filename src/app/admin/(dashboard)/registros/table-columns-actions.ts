"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin, getAuthSession, type ActionResult } from "@/lib/actions";
import { MEMBERSHIP_COLUMNS } from "@/components/admin/membership-columns";
import { MEMBERSHIPS_TABLE_ID } from "@/lib/table-ids";

/** The ids each table offers, which is what a saved selection is checked against. */
const COLUMN_IDS: Record<string, string[]> = {
  [MEMBERSHIPS_TABLE_ID]: MEMBERSHIP_COLUMNS.map((column) => column.id),
};

const UNKNOWN_COLUMN_ERROR = "Esa columna no existe en la tabla";

export async function saveTableColumns(
  tableId: string,
  columns: string[],
  hiddenColumns: string[],
): Promise<ActionResult> {
  const authError = await requireAdmin();
  if (authError) return authError;

  const session = await getAuthSession();
  if (!session?.user?.id) return { success: false, error: "No autorizado" };

  const known = COLUMN_IDS[tableId];
  if (!known) return { success: false, error: "Esa tabla no se configura" };

  // An id that is not on the list would survive in the database and be
  // dropped silently on every read, which looks like a selection that will
  // not save.
  const isKnown = (id: string) => known.includes(id);
  if (!columns.every(isKnown) || !hiddenColumns.every(isKnown)) {
    return { success: false, error: UNKNOWN_COLUMN_ERROR };
  }

  const data = {
    columns: columns.join(","),
    hiddenColumns: hiddenColumns.join(","),
  };

  await prisma.userTablePreference.upsert({
    where: { userId_tableId: { userId: session.user.id, tableId } },
    create: { userId: session.user.id, tableId, ...data },
    update: data,
  });

  revalidatePath("/admin");
  return { success: true };
}

/**
 * Drops the row rather than storing a copy of today's default, so a column
 * added later reaches whoever reset.
 */
export async function resetTableColumns(tableId: string): Promise<ActionResult> {
  const authError = await requireAdmin();
  if (authError) return authError;

  const session = await getAuthSession();
  if (!session?.user?.id) return { success: false, error: "No autorizado" };

  await prisma.userTablePreference.deleteMany({
    where: { userId: session.user.id, tableId },
  });

  revalidatePath("/admin");
  return { success: true };
}
