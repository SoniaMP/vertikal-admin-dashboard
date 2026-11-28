"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SeasonOption } from "@/types/membership-filters";

type Props = {
  seasons: SeasonOption[];
  seasonId: string;
  /** Marked in the list, so enrolling into another year is a deliberate act. */
  activeYear: number;
  onChange: (seasonId: string) => void;
};

export function MembershipSeasonSelect({
  seasons,
  seasonId,
  activeYear,
  onChange,
}: Props) {
  return (
    <div className="space-y-1">
      <Label htmlFor="seasonId">Temporada</Label>
      <Select name="seasonId" value={seasonId} onValueChange={onChange}>
        <SelectTrigger id="seasonId">
          <SelectValue placeholder="Seleccionar..." />
        </SelectTrigger>
        <SelectContent>
          {seasons.map((season) => (
            <SelectItem key={season.id} value={season.id}>
              {season.year}
              {season.year === activeYear ? " (actual)" : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
