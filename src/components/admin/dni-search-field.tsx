"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  searchByDni,
  type DniSearchResult,
} from "@/app/admin/(dashboard)/registros/dni-search-actions";

type Props = {
  onFound: (member: NonNullable<DniSearchResult>) => void;
};

/** Looks a member up by DNI so an enrolment reuses the person on record. */
export function DniSearchField({ onFound }: Props) {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  async function search() {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const result = await searchByDni(query.trim());
      if (result) onFound(result);
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="space-y-1">
      <Label htmlFor="dni-search">Buscar un socio ya registrado</Label>
      <div className="flex gap-2">
      <Input
        id="dni-search"
        placeholder="DNI del socio a buscar..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            search();
          }
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={search}
        disabled={isSearching}
      >
        <Search className="h-4 w-4" />
      </Button>
      </div>
    </div>
  );
}
