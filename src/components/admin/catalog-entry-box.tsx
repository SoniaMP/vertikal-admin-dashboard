import { cn } from "@/lib/utils";

type Props = {
  kind: "group" | "supplement";
  /** Dimming and the like from the caller; the box owns edge and label. */
  className?: string;
  children: React.ReactNode;
};

const KIND_LABELS: Record<Props["kind"], string> = {
  group: "Grupo",
  supplement: "Suplemento",
};

/**
 * The frame around one catalog entry, labelled with what it is.
 *
 * A group's header row and a standalone supplement used to render identically,
 * so the only hint that some names belonged inside another was their
 * indentation — admins read the list as one flat set. The word says it outright
 * now: a filled chip for the container, an outlined one for the single item.
 */
export function CatalogEntryBox({ kind, className, children }: Props) {
  return (
    <div
      className={cn(
        "rounded-md border border-primary px-3 py-2 text-sm",
        className,
      )}
    >
      <span
        className={cn(
          "mb-1 inline-flex h-[18px] items-center rounded-sm px-1.5 text-[10px] font-semibold uppercase tracking-wider",
          kind === "group"
            ? "bg-primary text-primary-foreground"
            : "border border-primary text-primary",
        )}
      >
        {KIND_LABELS[kind]}
      </span>
      {children}
    </div>
  );
}
