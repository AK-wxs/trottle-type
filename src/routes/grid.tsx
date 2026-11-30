import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike } from "@/game/Bike";
import { Keycap } from "@/components/Keycap";
import { DIFFICULTIES, useProfile } from "@/game/profile";
import { RIVALS, scaledWpm } from "@/game/rivals";

export const Route = createFileRoute("/grid")({
  head: () => ({
    meta: [
      { title: "Starting Grid — Throttle Type" },
      { name: "description", content: "Meet your rivals and pick a difficulty before the race." },
      { property: "og:title", content: "Starting Grid — Throttle Type" },
      { property: "og:description", content: "Line up against three rivals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Grid,
});

function Grid() {
  const { name, look, difficulty, setDifficulty } = useProfile();
  const racers = [
    { id: "you", name, wpm: null as number | null, color: "var(--primary)", look },
    ...RIVALS.map((r) => ({ ...r, wpm: scaledWpm(r.wpm, difficulty) as number | null })),
  ];
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-8">
      <h1 className="font-display text-2xl font-bold tracking-widest text-primary text-glow">STARTING GRID</h1>
      <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-asphalt p-4 md:grid-cols-4">
        {racers.map((r, i) => (
          <div key={r.id} className="relative flex flex-col items-center rounded-xl border-2 border-dashed border-foreground/20 p-3 pt-6">
            <span className="absolute left-2 top-2 font-display text-xs text-muted-foreground">{i + 1}</span>
            <Bike look={r.look} className="w-full max-w-44" />
            <p className="mt-2 font-display text-sm font-bold" style={{ color: r.color }}>{r.name}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {r.wpm === null ? "That's you" : `Usual speed ~${r.wpm} WPM`}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center gap-3">
        <h2 className="font-display text-xs tracking-[0.25em] text-muted-foreground">DIFFICULTY</h2>
        <div className="flex gap-3">
          {DIFFICULTIES.map((d) => (
            <Keycap key={d} label={d} selected={difficulty === d} onClick={() => setDifficulty(d)}>{d}</Keycap>
          ))}
        </div>
      </div>
      <div className="mt-10 flex justify-center gap-4">
        <Link to="/garage" className="keycap rounded-xl border border-border bg-card px-6 py-4 font-display text-sm tracking-widest text-muted-foreground">← GARAGE</Link>
        <Link to="/race" className="keycap rounded-xl border border-secondary bg-secondary px-8 py-4 font-display font-bold tracking-widest text-secondary-foreground">START RACE</Link>
      </div>
    </main>
  );
}
