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
  /** The document belongs to nobody on record, so the form starts blank. */
  onNotFound: () => void;
};

/** Looks a member up by DNI so an enrolment reuses the person on record. */
export function DniSearchField({ onFound, onNotFound }: Props) {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [hasNoMatch, setHasNoMatch] = useState(false);

  async function search() {
    if (!query.trim()) return;
    setIsSearching(true);
    setHasNoMatch(false);
    try {
      const result = await searchByDni(query.trim());
      // A search that found nobody used to do nothing at all: no answer, and
      // the person from the previous search still filling the form. Reading
      // that as "this document is already registered" is what it looked like.
      if (result) {
        onFound(result);
      } else {
        setHasNoMatch(true);
        onNotFound();
      }
    } finally {
      setIsSearching(false);
    }
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    // The answer belongs to the document that was searched, not to this one.
    setHasNoMatch(false);
  }

  return (
    <div className="space-y-1">
      <Label htmlFor="dni-search">Buscar un socio ya registrado</Label>
      <div className="flex gap-2">
        <Input
          id="dni-search"
          placeholder="DNI del socio a buscar..."
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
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
      {hasNoMatch && (
        <p role="status" className="text-sm text-muted-foreground">
          No hay ningún socio con ese DNI.
        </p>
      )}
    </div>
  );
}
