// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as never;

const mockSearchByDni = vi.fn();
const mockCreate = vi.fn();

vi.mock("@/app/admin/(dashboard)/registros/dni-search-actions", () => ({
  searchByDni: (...a: unknown[]) => mockSearchByDni(...a),
}));

vi.mock("@/app/admin/(dashboard)/registros/create-member-actions", () => ({
  createMemberWithMembership: (...a: unknown[]) => mockCreate(...a),
}));

vi.mock("@/app/admin/(dashboard)/registros/catalog-actions", () => ({
  loadSeasonCatalog: vi.fn().mockResolvedValue([]),
}));

import { CreateMemberDialog } from "../create-member-dialog";

const SEASONS = [
  { id: "s-2029", year: 2029 },
  { id: "s-2026", year: 2026 },
];

const FOUND_MEMBER = {
  firstName: "Sonia",
  lastName: "Molina Perez",
  email: "sonia@example.com",
  phone: "666123456",
  dni: "48328127K",
  dateOfBirth: "1980-10-10",
  sex: "F",
  address: "Calle Mayor 1",
  city: "Santomera",
  postalCode: "30140",
  province: "Murcia",
  typeId: "type-1",
  subtypeId: "sub-1",
  categoryId: "cat-1",
  licenseSeasonId: "s-2026",
  memberships: [{ id: "ms-1", seasonId: "s-2026" }],
};

function renderDialog() {
  render(
    <CreateMemberDialog
      open
      onOpenChange={() => {}}
      catalog={[]}
      membershipFee={2000}
      seasons={SEASONS}
      defaultSeasonId="s-2026"
      activeYear={2026}
    />,
  );
}

async function searchFoundMember() {
  fireEvent.change(screen.getByPlaceholderText("Buscar por DNI..."), {
    target: { value: "48328127K" },
  });
  fireEvent.keyDown(screen.getByPlaceholderText("Buscar por DNI..."), {
    key: "Enter",
  });
}

describe("CreateMemberDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchByDni.mockResolvedValue(FOUND_MEMBER);
  });

  // The clash used to surface only on submit, and the admin would then change
  // the DNI in the search box — not in the form — and meet it again.
  it("warns before submitting when the season already has that member", async () => {
    renderDialog();
    await searchFoundMember();

    await waitFor(() =>
      expect(screen.getByText(/ya tiene una membresía/)).toBeTruthy(),
    );
    expect(
      screen.getByRole("button", { name: "Crear miembro" }),
    ).toHaveProperty("disabled", true);
    expect(screen.getByRole("link", { name: /abre la que ya tiene/ })).toBeTruthy();
  });

  // Reported from the panel: after the warning, changing the document left
  // the warning up and the button dead, so the enrolment could never be made.
  it("drops the warning once another document is typed", async () => {
    renderDialog();
    await searchFoundMember();
    await waitFor(() =>
      expect(screen.getByText(/ya tiene una membresía/)).toBeTruthy(),
    );

    fireEvent.change(screen.getByLabelText("DNI"), {
      target: { value: "77665544D" },
    });

    expect(screen.queryByText(/ya tiene una membresía/)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Crear miembro" }),
    ).toHaveProperty("disabled", false);
  });

  it("says nothing and stays submittable for a member with no clash", async () => {
    mockSearchByDni.mockResolvedValue({
      ...FOUND_MEMBER,
      memberships: [{ id: "ms-9", seasonId: "s-2029" }],
      licenseSeasonId: "s-2029",
    });
    renderDialog();
    await searchFoundMember();

    await waitFor(() => expect(screen.getByDisplayValue("Sonia")).toBeTruthy());
    expect(screen.queryByText(/ya tiene una membresía/)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Crear miembro" }),
    ).toHaveProperty("disabled", false);
  });

  it("offers to enrol when no season has prices", () => {
    render(
      <CreateMemberDialog
        open
        onOpenChange={() => {}}
        catalog={[]}
        membershipFee={2000}
        seasons={[]}
        defaultSeasonId=""
        activeYear={2026}
      />,
    );

    expect(screen.getByText(/Ninguna temporada tiene precios/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Crear miembro" })).toBeNull();
  });
});
