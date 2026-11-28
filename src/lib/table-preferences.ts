import { prisma } from "@/lib/prisma";
import type { SavedColumns } from "@/helpers/resolve-table-columns";

function parseIds(value: string): string[] {
  return value
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

/**
 * How this person arranged this table, or `null` if they never have.
 *
 * Read on the server, next to the rows themselves: the table is a server
 * component, and a selection fetched afterwards would show everybody the
 * default for an instant on every single load.
 */
export async function readSavedColumns(
  userId: string,
  tableId: string,
): Promise<SavedColumns | null> {
  const saved = await prisma.userTablePreference.findUnique({
    where: { userId_tableId: { userId, tableId } },
    select: { columns: true, hiddenColumns: true },
  });

  if (!saved) return null;

  return {
    columns: parseIds(saved.columns),
    hiddenColumns: parseIds(saved.hiddenColumns),
  };
}
