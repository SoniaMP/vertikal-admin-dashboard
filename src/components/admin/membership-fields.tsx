"use client";

import { MembershipSeasonSelect } from "./membership-season-select";
import { FederationCascadingSelects } from "./federation-cascading-selects";
import { PaymentExemptCheckbox } from "./payment-exempt-checkbox";
import type { LicenseCatalogType } from "@/types";
import type { SeasonOption } from "@/types/membership-filters";

type LicensePrefill = {
  typeId: string;
  subtypeId: string;
  categoryId: string;
};

type Props = {
  seasons: SeasonOption[];
  seasonId: string;
  activeYear: number;
  onSeasonChange: (seasonId: string) => void;
  catalog: LicenseCatalogType[];
  membershipFee: number;
  /** Only ever from the chosen season: ids do not cross seasons. */
  licensePrefill?: LicensePrefill;
};

/** What the membership itself is: season, license and whether it is waived. */
export function MembershipFields({
  seasons,
  seasonId,
  activeYear,
  onSeasonChange,
  catalog,
  membershipFee,
  licensePrefill,
}: Props) {
  return (
    <>
      <MembershipSeasonSelect
        seasons={seasons}
        seasonId={seasonId}
        activeYear={activeYear}
        onChange={onSeasonChange}
      />

      {/* Remounted per season: a license picked in the season being left has
          no price in the one being entered. */}
      <FederationCascadingSelects
        key={seasonId}
        catalog={catalog}
        membershipFee={membershipFee}
        defaultTypeId={licensePrefill?.typeId}
        defaultSubtypeId={licensePrefill?.subtypeId}
        defaultCategoryId={licensePrefill?.categoryId}
      />

      <PaymentExemptCheckbox />
    </>
  );
}
