import { describe, it, expect } from "vitest";
import { readPersonalData } from "@/helpers/personal-data-form";

describe("readPersonalData", () => {
  it("reads every field the personal-data schema validates", () => {
    const formData = new FormData();
    formData.set("firstName", "Ana");
    formData.set("sex", "F");

    const data = readPersonalData(formData);

    // `sex` is the one that used to be forgotten, which blocked every edit.
    expect(data.sex).toBe("F");
    expect(Object.keys(data).sort()).toEqual([
      "address",
      "city",
      "dateOfBirth",
      "dni",
      "email",
      "firstName",
      "lastName",
      "phone",
      "postalCode",
      "province",
      "sex",
    ]);
  });

  it("reports a field that was never submitted as null", () => {
    const data = readPersonalData(new FormData());

    expect(data.sex).toBeNull();
    expect(data.firstName).toBeNull();
  });
});
