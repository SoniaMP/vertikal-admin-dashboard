/**
 * The same list with one entry moved a place up or down. A move that would
 * fall off either end leaves the list as it was.
 */
export function moveColumn<T extends { id: string }>(
  columns: T[],
  id: string,
  offset: -1 | 1,
): T[] {
  const from = columns.findIndex((column) => column.id === id);
  const to = from + offset;
  if (from === -1 || to < 0 || to >= columns.length) return columns;

  const moved = [...columns];
  [moved[from], moved[to]] = [moved[to], moved[from]];
  return moved;
}
