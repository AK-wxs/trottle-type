/** Static design for the 3-2-1-GO countdown overlay. `stage` drives which lights glow. */
export function TrafficLight({ stage }: { stage: 3 | 2 | 1 | 0 }) {
  const label = stage === 0 ? "GO" : String(stage);
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-background/30">
      <div className="flex flex-col items-center gap-5">
        <div className="flex gap-4 rounded-2xl border border-border bg-card px-6 py-4 shadow-neon">
          {[3, 2, 1].map((n) => (
            <span key={n} className={`size-10 rounded-full transition ${stage <= n && stage !== 0 ? "bg-destructive shadow-[0_0_24px_var(--destructive)]" : "bg-muted"}`} />
          ))}
          <span className={`size-10 rounded-full ${stage === 0 ? "bg-success shadow-[0_0_24px_var(--success)]" : "bg-muted"}`} />
        </div>
        <span className={`font-display text-7xl font-black ${stage === 0 ? "text-success" : "text-foreground"} text-glow`}>{label}</span>
      </div>
    </div>
  );
}
