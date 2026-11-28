// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FederationCascadingSelects } from "../federation-cascading-selects";
import type { LicenseCatalogType } from "@/types";

const CATALOG = [
  {
    id: "type-1",
    name: "FERM",
    description: "",
    active: true,
    subtypes: [
      {
        id: "sub-1",
        name: "BÁSICA A",
        description: "",
        active: true,
        licenseTypeId: "type-1",
      },
    ],
    categories: [
      {
        id: "cat-1",
        name: "Adulto",
        prices: [{ subtypeId: "sub-1", price: 3500 }],
      },
    ],
  },
] as unknown as LicenseCatalogType[];

function renderPicked() {
  render(
    <FederationCascadingSelects
      catalog={CATALOG}
      membershipFee={2000}
      defaultTypeId="type-1"
      defaultSubtypeId="sub-1"
      defaultCategoryId="cat-1"
    />,
  );
}

describe("FederationCascadingSelects", () => {
  it("adds the membership fee to the license price", () => {
    renderPicked();

    // 35,00 also labels the option in the category select, hence getAllByText.
    expect(screen.getAllByText(/35,00/).length).toBeGreaterThan(0);
    expect(screen.getByText("Cuota de socio")).toBeTruthy();
    expect(screen.getByText(/20,00/)).toBeTruthy();
    expect(screen.getByText(/55,00/)).toBeTruthy();
  });

  // The field used to be editable and snapped back to the catalog price as
  // soon as it was cleared, so the amount could never be adjusted by hand.
  // The server prices the membership now, and the form only reports it.
  it("shows the amount read-only, with no price input", () => {
    renderPicked();

    expect(screen.queryByLabelText("Precio (€)")).toBeNull();
  });

  it("says nothing about price until a category is picked", () => {
    render(<FederationCascadingSelects catalog={CATALOG} membershipFee={2000} />);

    expect(screen.queryByText("Resumen de precio")).toBeNull();
  });
});
