export type ColumnDefault = {
  id: string;
  /** Offered by the configurator, but off until somebody switches it on. */
  isHiddenByDefault?: boolean;
};

export type SavedColumns = {
  /** Every id the person has arranged, in their order, hidden ones included. */
  columns: string[];
  /** Which of those they switched off. */
  hiddenColumns: string[];
};

export type ResolvedColumn = {
  id: string;
  isVisible: boolean;
};

/**
 * The columns of a table for one person: every column the table offers, in
 * the order they put them, saying which ones they show.
 *
 * A saved selection is a wish, not a contract. The registry is what exists:
 * an id that is no longer in it is dropped, and a column added to it later
 * appears at the end rather than staying invisible to everyone who ever
 * opened the configurator. A column the person has never seen follows its
 * own default, so growing the registry does not flood anybody's table.
 *
 * `alwaysVisibleId` is the column the table cannot do without — in the
 * members list, the name, which is the row's identity and its only link to
 * the membership.
 */
export function resolveTableColumns(
  registry: ColumnDefault[],
  saved: SavedColumns | null,
  alwaysVisibleId?: string,
): ResolvedColumn[] {
  const arranged = saved?.columns ?? [];
  const hidden = saved?.hiddenColumns ?? [];
  const byId = new Map(registry.map((column) => [column.id, column]));

  function isVisible(id: string): boolean {
    if (id === alwaysVisibleId) return true;
    if (arranged.includes(id)) return !hidden.includes(id);
    return !byId.get(id)?.isHiddenByDefault;
  }

  const ids = registry.map((column) => column.id);
  const kept = ids.filter((id) => arranged.includes(id));
  kept.sort((a, b) => arranged.indexOf(a) - arranged.indexOf(b));
  const added = ids.filter((id) => !kept.includes(id));

  return [...kept, ...added].map((id) => ({ id, isVisible: isVisible(id) }));
}
