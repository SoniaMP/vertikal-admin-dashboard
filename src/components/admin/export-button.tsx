import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Exports every member of every season, whatever the screen is filtering by. */
export function ExportButton() {
  return (
    <Button variant="outline" asChild>
      <a href="/admin/export" download>
        <Download aria-hidden="true" />
        Exportar
      </a>
    </Button>
  );
}
