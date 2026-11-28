import { describe, it, expect } from "vitest";
import { resolveTableColumns } from "@/helpers/resolve-table-columns";

const REGISTRY = ["name", "email", "dni", "payment"];

function ids(columns: { id: string }[]): string[] {
  return columns.map((column) => column.id);
}

function visible(columns: { id: string; isVisible: boolean }[]): string[] {
  return columns.filter((column) => column.isVisible).map((c) => c.id);
}

describe("resolveTableColumns", () => {
  it("falls back to the registry, all of it showing, with nothing saved", () => {
    const resolved = resolveTableColumns(REGISTRY, null);

    expect(ids(resolved)).toEqual(REGISTRY);
    expect(visible(resolved)).toEqual(REGISTRY);
  });

  it("arranges the columns the way the person saved them", () => {
    const resolved = resolveTableColumns(REGISTRY, {
      columns: ["payment", "dni", "name", "email"],
      hiddenColumns: [],
    });

    expect(ids(resolved)).toEqual(["payment", "dni", "name", "email"]);
  });

  it("keeps a switched-off column in its place, not showing", () => {
    const resolved = resolveTableColumns(REGISTRY, {
      columns: ["name", "email", "dni", "payment"],
      hiddenColumns: ["email"],
    });

    expect(ids(resolved)).toEqual(REGISTRY);
    expect(visible(resolved)).toEqual(["name", "dni", "payment"]);
  });

  // Otherwise a column we add later would never reach anybody who had ever
  // opened the configurator.
  it("puts a column the registry grew at the end, showing", () => {
    const resolved = resolveTableColumns(REGISTRY, {
      columns: ["name", "email"],
      hiddenColumns: [],
    });

    expect(ids(resolved)).toEqual(["name", "email", "dni", "payment"]);
    expect(visible(resolved)).toContain("dni");
  });

  it("drops an id the registry no longer has", () => {
    const resolved = resolveTableColumns(REGISTRY, {
      columns: ["name", "sex", "email", "dni", "payment"],
      hiddenColumns: ["sex"],
    });

    expect(ids(resolved)).not.toContain("sex");
  });

  it("shows the column the table cannot do without, saved as hidden or not", () => {
    const resolved = resolveTableColumns(
      REGISTRY,
      { columns: REGISTRY, hiddenColumns: ["name", "email"] },
      "name",
    );

    expect(visible(resolved)).toEqual(["name", "dni", "payment"]);
  });

  it("never repeats a column, whatever the saved list says", () => {
    const resolved = resolveTableColumns(REGISTRY, {
      columns: ["name", "name", "email"],
      hiddenColumns: [],
    });

    expect(ids(resolved)).toEqual(REGISTRY);
  });
});
