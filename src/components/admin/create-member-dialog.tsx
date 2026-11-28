"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MemberFormFields } from "./member-form-fields";
import { DniSearchField } from "./dni-search-field";
import { MembershipSeasonSelect } from "./membership-season-select";
import { FederationCascadingSelects } from "./federation-cascading-selects";
import { PaymentExemptCheckbox } from "./payment-exempt-checkbox";
import { ExistingMembershipNotice } from "./existing-membership-notice";
import { useSeasonCatalog } from "@/hooks/use-season-catalog";
import { createMemberWithMembership } from "@/app/admin/(dashboard)/registros/create-member-actions";
import type { DniSearchResult } from "@/app/admin/(dashboard)/registros/dni-search-actions";
import type { LicenseCatalogType } from "@/types";
import type { SeasonOption } from "@/types/membership-filters";
import type { ActionResult } from "@/lib/actions";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: LicenseCatalogType[];
  membershipFee: number;
  seasons: SeasonOption[];
  defaultSeasonId: string;
  activeYear: number;
};

export function CreateMemberDialog({
  open,
  onOpenChange,
  catalog,
  membershipFee,
  seasons,
  defaultSeasonId,
  activeYear,
}: Props) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [prefill, setPrefill] = useState<NonNullable<DniSearchResult>>();
  const [formKey, setFormKey] = useState(0);
  const { seasonId, catalog: seasonCatalog, isLoadingCatalog, selectSeason } =
    useSeasonCatalog(defaultSeasonId, catalog);

  // The season the person is already enrolled in is the one clash the form
  // cannot resolve by itself, so it is shown instead of the submit button.
  const clash = prefill?.memberships.find(
    (membership) => membership.seasonId === seasonId,
  );
  const clashYear = seasons.find((season) => season.id === seasonId)?.year;

  // Each season has its own catalog rows, so a license prefilled from the
  // member's last membership only means something in that same season.
  // Elsewhere it would select an id that is not on the list, leaving three
  // dropdowns blank with no placeholder to say they need picking.
  const licensePrefill =
    prefill?.licenseSeasonId === seasonId ? prefill : undefined;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Cleared first: a message left over from the previous attempt reads as
    // if this one failed the same way.
    setError(undefined);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result: ActionResult = await createMemberWithMembership(
        { success: false },
        formData,
      );
      if (result.success) {
        onOpenChange(false);
      } else {
        setError(result.error);
      }
    });
  }

  function handleFound(member: NonNullable<DniSearchResult>) {
    setPrefill(member);
    setFormKey((key) => key + 1);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nuevo miembro</DialogTitle>
        </DialogHeader>

        {seasons.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ninguna temporada tiene precios cargados todavía, así que no hay
            licencias que asignar. Clónalos desde Federativas y vuelve.
          </p>
        ) : (
          <>
            <DniSearchField onFound={handleFound} />

            <form onSubmit={handleSubmit} className="space-y-4" key={formKey}>
              <MemberFormFields defaults={prefill} />

              <MembershipSeasonSelect
                seasons={seasons}
                seasonId={seasonId}
                activeYear={activeYear}
                onChange={selectSeason}
              />

              {/* Remounted per season: a license picked in the season being
                  left has no price in the one being entered. */}
              <FederationCascadingSelects
                key={seasonId}
                catalog={seasonCatalog}
                membershipFee={membershipFee}
                defaultTypeId={licensePrefill?.typeId}
                defaultSubtypeId={licensePrefill?.subtypeId}
                defaultCategoryId={licensePrefill?.categoryId}
              />

              <PaymentExemptCheckbox />

              {clash && clashYear !== undefined && (
                <ExistingMembershipNotice
                  membershipId={clash.id}
                  year={clashYear}
                />
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isPending || isLoadingCatalog || clash !== undefined}
                >
                  {isPending ? "Creando..." : "Crear miembro"}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
