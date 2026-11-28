"use client";

import { useMemo, useState } from "react";
import { PriceSummary } from "@/components/registration/price-summary";
import { calculateTotal } from "@/helpers/price-calculator";
import { LicenseTypeSelect } from "./license-type-select";
import { LicenseSubtypeSelect } from "./license-subtype-select";
import { LicenseCategorySelect } from "./license-category-select";
import type { LicenseCatalogType } from "@/types";

type Props = {
  catalog: LicenseCatalogType[];
  membershipFee: number;
  defaultTypeId?: string;
  defaultSubtypeId?: string;
  defaultCategoryId?: string;
};

/**
 * License picker for the admin's manual enrolment, with the price the member
 * owes shown read-only. The amount is never an input: the server recomputes it
 * from the season catalog, so a hand-typed figure cannot drift from it, and the
 * admin still reads the exact total to quote over the phone.
 */
export function FederationCascadingSelects({
  catalog,
  membershipFee,
  defaultTypeId = "",
  defaultSubtypeId = "",
  defaultCategoryId = "",
}: Props) {
  const [selectedTypeId, setSelectedTypeId] = useState(defaultTypeId);
  const [selectedSubtypeId, setSelectedSubtypeId] = useState(defaultSubtypeId);
  const [selectedCategoryId, setSelectedCategoryId] =
    useState(defaultCategoryId);

  const selectedType = catalog.find((type) => type.id === selectedTypeId);
  const selectedCategory = selectedType?.categories.find(
    (category) => category.id === selectedCategoryId,
  );

  const breakdown = useMemo(() => {
    const cents = selectedCategory?.prices.find(
      (price) => price.subtypeId === selectedSubtypeId,
    )?.price;
    if (cents == null || !selectedCategory) return null;
    return calculateTotal(selectedCategory.name, cents, [], membershipFee);
  }, [selectedCategory, selectedSubtypeId, membershipFee]);

  function handleTypeChange(typeId: string) {
    setSelectedTypeId(typeId);
    setSelectedSubtypeId("");
    setSelectedCategoryId("");
  }

  function handleSubtypeChange(subtypeId: string) {
    setSelectedSubtypeId(subtypeId);
    setSelectedCategoryId("");
  }

  return (
    <>
      <LicenseTypeSelect
        catalog={catalog}
        defaultTypeId={defaultTypeId}
        selectedTypeId={selectedTypeId}
        onChange={handleTypeChange}
      />

      <LicenseSubtypeSelect
        subtypes={selectedType?.subtypes ?? []}
        selectedTypeId={selectedTypeId}
        defaultTypeId={defaultTypeId}
        defaultSubtypeId={defaultSubtypeId}
        onChange={handleSubtypeChange}
      />

      <LicenseCategorySelect
        categories={selectedType?.categories ?? []}
        selectedSubtypeId={selectedSubtypeId}
        selectedCategoryId={selectedCategoryId}
        defaultCategoryId={
          selectedTypeId === defaultTypeId &&
          selectedSubtypeId === defaultSubtypeId
            ? defaultCategoryId
            : ""
        }
        onChange={setSelectedCategoryId}
      />

      {breakdown && <PriceSummary breakdown={breakdown} />}
    </>
  );
}
