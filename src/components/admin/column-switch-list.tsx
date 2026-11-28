"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { ColumnSwitch } from "@/lib/membership-columns-for-user";

type Props = {
  switches: ColumnSwitch[];
  onToggle: (id: string) => void;
  onMove: (id: string, offset: -1 | 1) => void;
};

/** The columns of a table, in order, each with its switch and its place. */
export function ColumnSwitchList({ switches, onToggle, onMove }: Props) {
  return (
    <ul className="space-y-0.5">
      {switches.map((column, index) => (
        <li key={column.id} className="flex items-center gap-2">
          <label className="flex flex-1 cursor-pointer items-center gap-2 py-1 text-sm">
            <Checkbox
              checked={column.isVisible}
              disabled={column.isPinned}
              onCheckedChange={() => onToggle(column.id)}
            />
            {column.label}
          </label>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === 0}
            aria-label={`Subir ${column.label}`}
            onClick={() => onMove(column.id, -1)}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === switches.length - 1}
            aria-label={`Bajar ${column.label}`}
            onClick={() => onMove(column.id, 1)}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
