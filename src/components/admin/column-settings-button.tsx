"use client";

import { useState, useTransition } from "react";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ColumnSwitchList } from "./column-switch-list";
import { moveColumn } from "@/helpers/move-column";
import {
  saveTableColumns,
  resetTableColumns,
} from "@/app/admin/(dashboard)/registros/table-columns-actions";
import { MEMBERSHIPS_TABLE_ID } from "@/lib/table-ids";
import type { ColumnSwitch } from "@/lib/membership-columns-for-user";

type Props = {
  switches: ColumnSwitch[];
};

/**
 * Lets each admin choose the columns of the members table and their order.
 * Two of them read the panel for different things, so the choice is theirs
 * alone and not the club's.
 */
export function ColumnSettingsButton({ switches }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(switches);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(open: boolean) {
    // Opened on what is on screen, so a discarded edit does not come back.
    if (open) setDraft(switches);
    setIsOpen(open);
  }

  function toggle(id: string) {
    setDraft((columns) =>
      columns.map((column) =>
        column.id === id ? { ...column, isVisible: !column.isVisible } : column,
      ),
    );
  }

  function save() {
    startTransition(async () => {
      await saveTableColumns(
        MEMBERSHIPS_TABLE_ID,
        draft.map((column) => column.id),
        draft.filter((column) => !column.isVisible).map((column) => column.id),
      );
      setIsOpen(false);
    });
  }

  function reset() {
    startTransition(async () => {
      await resetTableColumns(MEMBERSHIPS_TABLE_ID);
      setIsOpen(false);
    });
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Configurar columnas">
          <Settings2 className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <div className="max-h-80 overflow-y-auto">
          <ColumnSwitchList
            switches={draft}
            onToggle={toggle}
            onMove={(id, offset) =>
              setDraft((columns) => moveColumn(columns, id, offset))
            }
          />
        </div>
        <div className="mt-3 flex justify-between border-t pt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            disabled={isPending}
          >
            Restablecer
          </Button>
          <Button size="sm" onClick={save} disabled={isPending}>
            {isPending ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
