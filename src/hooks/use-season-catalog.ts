"use client";

import { useState, useTransition } from "react";
import { loadSeasonCatalog } from "@/app/admin/(dashboard)/registros/catalog-actions";
import type { LicenseCatalogType } from "@/types";

type SeasonCatalog = {
  seasonId: string;
  catalog: LicenseCatalogType[];
  isLoadingCatalog: boolean;
  selectSeason: (seasonId: string) => void;
};

/** Keeps the license picker in step with the season being enrolled into. */
export function useSeasonCatalog(
  initialSeasonId: string,
  initialCatalog: LicenseCatalogType[],
): SeasonCatalog {
  const [seasonId, setSeasonId] = useState(initialSeasonId);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [isLoadingCatalog, startTransition] = useTransition();

  function selectSeason(nextSeasonId: string) {
    if (nextSeasonId === seasonId) return;

    setSeasonId(nextSeasonId);
    // Emptied first: the licenses on screen belong to the season being left,
    // and picking one of those would price the membership from the wrong year.
    setCatalog([]);
    startTransition(async () => {
      setCatalog(await loadSeasonCatalog(nextSeasonId));
    });
  }

  return { seasonId, catalog, isLoadingCatalog, selectSeason };
}
