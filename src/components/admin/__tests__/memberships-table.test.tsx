// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as never;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/admin",
}));

vi.mock("@/app/admin/(dashboard)/registros/membership-actions", () => ({
  updateMembership: vi.fn(),
  updateMembershipStatus: vi.fn(),
  deleteMembership: vi.fn(),
  toggleMembershipFederated: vi.fn(),
  verifyExternalLicense: vi.fn(),
}));

import { MembershipsTable } from "../memberships-table";
import { MEMBERSHIP_COLUMNS } from "../membership-columns";
import type { MembershipRow } from "../membership-row-types";

const ROW: MembershipRow = {
  id: "ms-1",
  status: "ACTIVE",
  paymentStatus: "COMPLETED",
  isFederated: true,
  isPaymentExempt: false,
  hasClubLicense: true,
  externalLicenseLabel: null,
  externalLicenseFileUrl: null,
  externalLicenseVerifiedAt: null,
  totalAmount: 4300,
  createdAt: new Date("2026-11-20T10:00:00Z"),
  member: {
    firstName: "Lucía",
    lastName: "Fernández",
    email: "lucia@example.com",
    phone: "612345678",
    dni: "12345678A",
    dateOfBirth: "1990-01-01",
    sex: "F",
    address: "Calle Mayor 1",
    city: "Murcia",
    postalCode: "30001",
    province: "Murcia",
  },
  type: { name: "FEDME" },
  subtype: { name: "A" },
};

function renderTable(columns = MEMBERSHIP_COLUMNS) {
  render(
    <MembershipsTable
      memberships={[ROW]}
      columns={columns}
      sortBy="createdAt"
      sortDir="desc"
    />,
  );
}

const ASKED_FOR = [
  "memberName",
  "email",
  "dni",
  "dateOfBirth",
  "licenseType",
  "paymentStatus",
  "federationStatus",
];

describe("MEMBERSHIP_COLUMNS", () => {
  it("opens with the columns the club asked for, in order", () => {
    const shown = MEMBERSHIP_COLUMNS.filter(
      (column) => !column.isHiddenByDefault,
    );

    expect(shown.map((column) => column.id)).toEqual(ASKED_FOR);
  });

  // The configurator can only offer what this list declares, so everything a
  // member carries is in it, switched off.
  it("offers every other field a member carries, switched off", () => {
    const offered = MEMBERSHIP_COLUMNS.filter(
      (column) => column.isHiddenByDefault,
    );

    expect(offered.map((column) => column.id)).toEqual([
      "phone",
      "sex",
      "address",
      "city",
      "postalCode",
      "province",
      "totalAmount",
      "createdAt",
    ]);
  });

  it("offers ordering on the columns that can be ordered, and no others", () => {
    const sortable = MEMBERSHIP_COLUMNS.filter(
      (column) => column.sortField,
    ).map((column) => column.id);

    expect(sortable).toEqual([
      "memberName",
      "email",
      "dateOfBirth",
      "paymentStatus",
      "totalAmount",
      "createdAt",
    ]);
  });
});

describe("MembershipsTable", () => {
  it("writes one header per column, in the registry's order, plus the actions", () => {
    renderTable();
    const headers = screen.getAllByRole("columnheader");

    expect(headers).toHaveLength(MEMBERSHIP_COLUMNS.length + 1);
    expect(headers.slice(0, -1).map((head) => head.textContent)).toEqual(
      MEMBERSHIP_COLUMNS.map((column) => column.label),
    );
  });

  // The header and the cells used to be written in two different files, which
  // is how a column could end up sitting over somebody else's data.
  it("gives the row exactly as many cells as the header has columns", () => {
    renderTable();

    expect(screen.getAllByRole("cell")).toHaveLength(
      screen.getAllByRole("columnheader").length,
    );
  });

  // What the configurator hands it: this admin's columns, already arranged.
  it("draws only the columns it is given, in the order given", () => {
    const chosen = ["dni", "memberName"].map(
      (id) => MEMBERSHIP_COLUMNS.find((column) => column.id === id)!,
    );
    renderTable(chosen);
    const headers = screen.getAllByRole("columnheader");

    expect(headers).toHaveLength(3);
    expect(headers.slice(0, -1).map((head) => head.textContent)).toEqual([
      "DNI",
      "Nombre",
    ]);
    // Only out of the table: the mobile card keeps its own content and does
    // not follow the registry.
    const cells = screen.getAllByRole("cell").map((cell) => cell.textContent);
    expect(cells.join(" ")).not.toContain("lucia@example.com");
  });

  it("shows the document and the birth date the club asked for", () => {
    renderTable();

    expect(screen.getByText("12345678A")).toBeTruthy();
    expect(screen.getByText("01/01/1990")).toBeTruthy();
  });
});
