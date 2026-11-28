"use client";

import { Button } from "@/components/ui/button";

type Props = {
  onCancel: () => void;
  isPending: boolean;
  /** Blocks the submit for a reason the form already explains on screen. */
  isBlocked?: boolean;
  label: string;
  pendingLabel: string;
};

/** The cancel/submit pair every admin form dialog closes with. */
export function FormDialogActions({
  onCancel,
  isPending,
  isBlocked = false,
  label,
  pendingLabel,
}: Props) {
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit" disabled={isPending || isBlocked}>
        {isPending ? pendingLabel : label}
      </Button>
    </div>
  );
}
