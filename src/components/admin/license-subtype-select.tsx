"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  subtypes: { id: string; name: string }[];
  selectedTypeId: string;
  defaultTypeId: string;
  defaultSubtypeId: string;
  onChange: (id: string) => void;
};

export function LicenseSubtypeSelect({
  subtypes,
  selectedTypeId,
  defaultTypeId,
  defaultSubtypeId,
  onChange,
}: Props) {
  // The prefilled subtype only belongs to the prefilled type: once the admin
  // picks another type, it would point at a subtype that is no longer listed.
  const defaultValue = selectedTypeId === defaultTypeId ? defaultSubtypeId : "";

  return (
    <div className="space-y-1">
      <Label htmlFor="subtypeId">Subtipo</Label>
      <Select
        key={`subtype-${selectedTypeId}`}
        name="subtypeId"
        defaultValue={defaultValue}
        onValueChange={onChange}
      >
        <SelectTrigger id="subtypeId">
          <SelectValue placeholder="Seleccionar..." />
        </SelectTrigger>
        <SelectContent>
          {subtypes.map((subtype) => (
            <SelectItem key={subtype.id} value={subtype.id}>
              {subtype.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
