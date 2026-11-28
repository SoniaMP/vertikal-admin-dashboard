import { describe, it, expect } from "vitest";
import {
  buildMemberExportCsv,
  type ExportableMembership,
} from "@/lib/member-export-csv";

function makeMembership(
  overrides: Partial<ExportableMembership> = {},
): ExportableMembership {
  return {
    season: { year: 2026 },
    member: {
      firstName: "Ana",
      lastName: "Molina Ruiz",
      dni: "12345678Z",
      dateOfBirth: "1990-01-15",
      sex: "F",
      email: "ana@example.com",
      phone: "600111222",
      province: "Granada",
      city: "Granada",
    },
    type: { name: "Federado" },
    subtype: { name: "Escalada" },
    category: { name: "Adulto" },
    isFederated: true,
    isPaymentExempt: false,
    totalAmount: 4500,
    status: "ACTIVE",
    paymentStatus: "COMPLETED",
    createdAt: new Date("2026-03-04T10:30:00.000Z"),
    ...overrides,
  };
}

function parse(csv: string): string[][] {
  return csv
    .replace(/^﻿/, "")
    .split("\n")
    .map((line) => line.split(";"));
}

describe("buildMemberExportCsv", () => {
  it("includes the birth date, with its own header", () => {
    const [header, row] = parse(buildMemberExportCsv([makeMembership()]));

    expect(header).toContain("Fecha nacimiento");
    expect(row[header.indexOf("Fecha nacimiento")]).toBe("1990-01-15");
  });

  it("names the season of every row", () => {
    const [header, row] = parse(
      buildMemberExportCsv([makeMembership({ season: { year: 2027 } })]),
    );

    expect(header[0]).toBe("Temporada");
    expect(row[0]).toBe("2027");
  });

  it("writes one row per membership, header aside", () => {
    const csv = buildMemberExportCsv([
      makeMembership(),
      makeMembership({ season: { year: 2027 } }),
    ]);

    expect(parse(csv)).toHaveLength(3);
  });

  it("writes the header alone when there is nothing to export", () => {
    expect(parse(buildMemberExportCsv([]))).toHaveLength(1);
  });

  it("spells out the sex and leaves an unknown one blank", () => {
    const sexOf = (sex: string) => {
      const [header, row] = parse(
        buildMemberExportCsv([
          makeMembership({ member: { ...makeMembership().member, sex } }),
        ]),
      );
      return row[header.indexOf("Sexo")];
    };

    expect(sexOf("F")).toBe("Mujer");
    expect(sexOf("M")).toBe("Hombre");
    expect(sexOf("")).toBe("");
  });

  it("flags a waived membership while keeping its amount", () => {
    const [header, row] = parse(
      buildMemberExportCsv([
        makeMembership({ isPaymentExempt: true, totalAmount: 3500 }),
      ]),
    );

    expect(row[header.indexOf("Exento")]).toBe("Sí");
    expect(row[header.indexOf("Total")]).toBe("35.00");
  });

  it("turns the total in cents into euros", () => {
    const [header, row] = parse(
      buildMemberExportCsv([makeMembership({ totalAmount: 12345 })]),
    );

    expect(row[header.indexOf("Total")]).toBe("123.45");
  });

  it("leaves the license columns empty when nothing is linked", () => {
    const [header, row] = parse(
      buildMemberExportCsv([
        makeMembership({ type: null, subtype: null, category: null }),
      ]),
    );

    expect(row[header.indexOf("Tipo licencia")]).toBe("");
    expect(row[header.indexOf("Subtipo")]).toBe("");
    expect(row[header.indexOf("Categoría")]).toBe("");
  });
});
