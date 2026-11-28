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
  const search = screen.getByLabelText("Buscar un socio ya registrado");
  fireEvent.change(search, { target: { value: "48328127K" } });
  fireEvent.keyDown(search, { key: "Enter" });
}

describe("CreateMemberDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchByDni.mockResolvedValue(FOUND_MEMBER);
  });

  // The clash is the server's call, on submit. The dialog used to warn as
  // soon as the search found someone and disable the button, which left the
  // form dead once the admin typed a different document.
  it("never blocks the submit, whoever the search found", async () => {
    renderDialog();
    await searchFoundMember();

    await waitFor(() => expect(screen.getByDisplayValue("Sonia")).toBeTruthy());
    expect(screen.queryByText(/ya tiene una membresía/)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Crear miembro" }),
    ).toHaveProperty("disabled", false);
  });

  it("shows what the server answered when the enrolment is refused", async () => {
    mockCreate.mockResolvedValue({
      success: false,
      error: "El DNI 48328127K ya tiene una membresía en la temporada 2026.",
    });
    renderDialog();
    await searchFoundMember();
    await waitFor(() => expect(screen.getByDisplayValue("Sonia")).toBeTruthy());

    // Submitted on the form, not on the button: the handler reads the fields
    // off `currentTarget`, which on the button is not a form at all.
    const form = screen
      .getByRole("button", { name: "Crear miembro" })
      .closest("form") as HTMLFormElement;
    fireEvent.submit(form);

    await waitFor(() =>
      expect(screen.getByText(/El DNI 48328127K ya tiene/)).toBeTruthy(),
    );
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
