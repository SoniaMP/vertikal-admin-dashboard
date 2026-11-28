"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { LicenseCatalogType } from "@/types";

type Props = {
  catalog: LicenseCatalogType[];
  defaultTypeId: string;
  selectedTypeId: string;
  onChange: (id: string) => void;
};

export function LicenseTypeSelect({
  catalog,
  defaultTypeId,
  selectedTypeId,
  onChange,
}: Props) {
  return (
    <div className="space-y-1">
      <Label htmlFor="typeId">Tipo de licencia</Label>
      <Select
        name="typeId"
        defaultValue={defaultTypeId}
        value={selectedTypeId}
        onValueChange={onChange}
      >
        <SelectTrigger id="typeId">
          <SelectValue placeholder="Seleccionar..." />
        </SelectTrigger>
        <SelectContent>
          {catalog.map((licenseType) => (
            <SelectItem key={licenseType.id} value={licenseType.id}>
              {licenseType.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
