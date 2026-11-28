"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPrice } from "@/helpers/price-calculator";
import type { CategoryOffering } from "@/types";

type Props = {
  categories: CategoryOffering[];
  selectedSubtypeId: string;
  selectedCategoryId: string;
  defaultCategoryId: string;
  onChange: (id: string) => void;
};

export function LicenseCategorySelect({
  categories,
  selectedSubtypeId,
  selectedCategoryId,
  defaultCategoryId,
  onChange,
}: Props) {
  const priced = categories.filter((category) =>
    category.prices.some((price) => price.subtypeId === selectedSubtypeId),
  );

  return (
    <div className="space-y-1">
      <Label htmlFor="categoryId">Categoría</Label>
      <Select
        key={`category-${selectedSubtypeId}`}
        name="categoryId"
        defaultValue={defaultCategoryId}
        value={selectedCategoryId || undefined}
        onValueChange={onChange}
      >
        <SelectTrigger id="categoryId">
          <SelectValue placeholder="Seleccionar..." />
        </SelectTrigger>
        <SelectContent>
          {priced.map((category) => {
            const cents = category.prices.find(
              (price) => price.subtypeId === selectedSubtypeId,
            )?.price;
            return (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
                {cents != null && ` — ${formatPrice(cents)}`}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
