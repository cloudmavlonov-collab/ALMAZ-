import { cn } from "@/lib/utils";

export function GemIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-6", className)}
    >
      <polygon
        points="19,12 45,12 58,25 32,55 6,25"
        fill="currentColor"
      />
      <polyline
        points="6,25 58,25"
        stroke="#151516"
        strokeWidth="3"
        fill="none"
      />
      <polyline
        points="19,12 26,25 32,55 38,25 45,12"
        stroke="#151516"
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );
}

export function Logo({
  compact = false,
  iconOnlyOnPhone = false,
}: {
  compact?: boolean;
  iconOnlyOnPhone?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="chamfer-sm flex h-10 w-10 shrink-0 items-center justify-center bg-crimson text-paper">
        <GemIcon className="h-6 w-6" />
      </span>
      <span className={cn("flex-col leading-none", iconOnlyOnPhone ? "hidden sm:flex" : "flex")}>
        <span className="font-display text-2xl font-bold uppercase tracking-tight text-paper">
          ALMAZ
        </span>
        <span
          className={cn(
            "font-mono text-[11px] font-semibold tracking-[0.22em] text-ember",
            compact && "tracking-[0.16em]",
          )}
        >
          FF SHOP
        </span>
      </span>
    </span>
  );
}

export function BadgePill({
  kind,
  text,
}: {
  kind: "hit" | "sale" | "rare" | "new";
  text: string;
}) {
  const styles: Record<string, string> = {
    hit: "bg-crimson text-paper",
    sale: "bg-gold text-obsidian",
    rare: "bg-paper text-obsidian",
    new: "bg-iron text-gold border border-gold/50",
  };
  return (
    <span
      className={cn(
        "chamfer-sm inline-flex items-center px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider",
        styles[kind],
      )}
    >
      {text}
    </span>
  );
}
