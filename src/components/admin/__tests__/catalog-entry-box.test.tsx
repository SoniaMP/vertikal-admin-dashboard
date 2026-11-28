// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CatalogEntryBox } from "../catalog-entry-box";

describe("CatalogEntryBox", () => {
  it("names a group as such", () => {
    render(<CatalogEntryBox kind="group">Espeleosocorristas</CatalogEntryBox>);

    expect(screen.getByText("Grupo")).toBeTruthy();
  });

  it("names a standalone supplement as such", () => {
    render(<CatalogEntryBox kind="supplement">Tarjeta impresa</CatalogEntryBox>);

    expect(screen.getByText("Suplemento")).toBeTruthy();
  });

  it("keeps the dimming the caller asked for", () => {
    const { container } = render(
      <CatalogEntryBox kind="supplement" className="text-muted-foreground">
        Tarjeta impresa
      </CatalogEntryBox>,
    );

    expect(container.firstElementChild?.className).toContain(
      "text-muted-foreground",
    );
  });
});
