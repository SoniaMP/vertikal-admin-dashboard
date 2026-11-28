import { describe, it, expect } from "vitest";
import { moveColumn } from "@/helpers/move-column";

const COLUMNS = [{ id: "a" }, { id: "b" }, { id: "c" }];

function ids(columns: { id: string }[]): string[] {
  return columns.map((column) => column.id);
}

describe("moveColumn", () => {
  it("swaps an entry with the one above it", () => {
    expect(ids(moveColumn(COLUMNS, "b", -1))).toEqual(["b", "a", "c"]);
  });

  it("swaps an entry with the one below it", () => {
    expect(ids(moveColumn(COLUMNS, "b", 1))).toEqual(["a", "c", "b"]);
  });

  it("leaves the list alone at either end", () => {
    expect(ids(moveColumn(COLUMNS, "a", -1))).toEqual(["a", "b", "c"]);
    expect(ids(moveColumn(COLUMNS, "c", 1))).toEqual(["a", "b", "c"]);
  });

  it("leaves the list alone for an id that is not in it", () => {
    expect(ids(moveColumn(COLUMNS, "z", 1))).toEqual(["a", "b", "c"]);
  });
});
