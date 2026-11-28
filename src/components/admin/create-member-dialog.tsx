"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormDialogActions } from "./form-dialog-actions";
import { MemberFormFields } from "./member-form-fields";
import { DniSearchField } from "./dni-search-field";
import { MembershipFields } from "./membership-fields";
import { ExistingMembershipNotice } from "./existing-membership-notice";
import { useSeasonCatalog } from "@/hooks/use-season-catalog";
import { findBlockingMembership } from "@/helpers/blocking-membership";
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
  const [typedDni, setTypedDni] = useState("");
  const [formKey, setFormKey] = useState(0);
  const { seasonId, catalog: seasonCatalog, isLoadingCatalog, selectSeason } =
    useSeasonCatalog(defaultSeasonId, catalog);

  // The season the person is already enrolled in is the one clash the form
  // cannot resolve by itself, so it is shown instead of the submit button.
  const clash = findBlockingMembership(prefill, typedDni, seasonId);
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
    setTypedDni(member.dni);
    setFormKey((key) => key + 1);
  }

  /** Follows the DNI field, which decides who the form is about. */
  function handleFieldChange(event: React.FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (field instanceof HTMLInputElement && field.name === "dni") {
      setTypedDni(field.value);
    }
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

            <form
              onSubmit={handleSubmit}
              onChange={handleFieldChange}
              className="space-y-4"
              key={formKey}
            >
              <MemberFormFields defaults={prefill} />

              <MembershipFields
                seasons={seasons}
                seasonId={seasonId}
                activeYear={activeYear}
                onSeasonChange={selectSeason}
                catalog={seasonCatalog}
                membershipFee={membershipFee}
                licensePrefill={licensePrefill}
              />

              {clash && clashYear !== undefined && (
                <ExistingMembershipNotice
                  membershipId={clash.id}
                  year={clashYear}
                />
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
              <FormDialogActions
                onCancel={() => onOpenChange(false)}
                isPending={isPending}
                isBlocked={isLoadingCatalog || clash !== undefined}
                label="Crear miembro"
                pendingLabel="Creando..."
              />
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
