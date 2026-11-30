import type { ReactNode } from "react";

export function Keycap({ selected, onClick, children, label }: { selected?: boolean; onClick: () => void; children: ReactNode; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      data-pressed={selected}
      onClick={onClick}
      className={`keycap flex h-12 min-w-12 items-center justify-center rounded-lg border px-3 font-display text-xs uppercase tracking-wider ${
        selected ? "border-primary bg-muted text-primary text-glow" : "border-border bg-card text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
