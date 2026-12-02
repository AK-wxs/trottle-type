export interface Racer {
  id: string;
  name: string;
  color: string;
  progress: number; // 0..1
}

export function MiniMap({ racers }: { racers: Racer[] }) {
  return (
    <div className="relative h-8 rounded-full border border-border bg-card/60 px-6">
      <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-border" />
      <span className="absolute left-2 top-1/2 -translate-y-1/2 font-display text-[10px] text-muted-foreground">S</span>
      <span className="absolute right-2 top-1/2 -translate-y-1/2 font-display text-[10px] text-muted-foreground">F</span>
      <div className="absolute inset-x-6 inset-y-0">
        {racers.map((r) => (
          <span
            key={r.id}
            title={r.name}
            className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${Math.max(0, Math.min(100, r.progress * 100))}%`, background: r.color, boxShadow: `0 0 10px ${r.color}` }}
          />
        ))}
      </div>
    </div>
  );
}
