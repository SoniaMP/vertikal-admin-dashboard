"use client";

import { Checkbox } from "@/components/ui/checkbox";

type Props = {
  defaultChecked?: boolean;
};

/**
 * Waives the cost of a membership the club is not charging for: board members,
 * honorary cases. Shared by the manual enrolment and the edit dialog so both
 * spell out the same consequences.
 *
 * The membership keeps the amount it was worth — the club still owes the
 * federation that license — and drops out of the revenue figures instead.
 */
export function PaymentExemptCheckbox({ defaultChecked = false }: Props) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3">
      <Checkbox
        name="isPaymentExempt"
        defaultChecked={defaultChecked}
        className="mt-0.5"
      />
      <span className="text-sm leading-snug">
        Exento de pago
        <span className="mt-1 block text-muted-foreground">
          Queda activa y saldada sin cobro. El importe sigue a la vista, pero no
          suma a los ingresos de la temporada.
        </span>
      </span>
    </label>
  );
}
