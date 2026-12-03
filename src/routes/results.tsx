import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike } from "@/game/Bike";
import { isRaceStats, RACE_RESULT_KEY, type RaceStats } from "@/game/engine";
import { useProfile } from "@/game/profile";
import { RIVALS } from "@/game/rivals";
import { isPlacings, PLACINGS_KEY, type Placing } from "@/game/rivalSim";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Results — Throttle Type" },
      { name: "description", content: "See the podium and your race stats." },
      { property: "og:title", content: "Results — Throttle Type" },
      { property: "og:description", content: "Podium and race stats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Results,
});

function formatTime(ms: number) {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function ordinal(place: number) {
  return ["1st", "2nd", "3rd", "4th"][place - 1] ?? `${place}th`;
}

/** Speed over the race, drawn from the once-per-second WPM samples. */
function SpeedChart({ samples }: { samples: number[] }) {
  if (samples.length < 2) {
    return (
      <div className="flex flex-1 items-center justify-center font-mono text-xs text-muted-foreground/60">
        Not enough data for a chart. Try a longer race.
      </div>
    );
  }
  const width = 300;
  const height = 120;
  const pad = 8;
  const maxWpm = Math.max(10, ...samples);
  const points = samples.map((value, index) => {
    const x = pad + (index / (samples.length - 1)) * (width - pad * 2);
    const y = height - pad - (value / maxWpm) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <div className="mt-3 flex flex-1 flex-col">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full min-h-32 w-full text-primary"
        role="img"
        aria-label={`Speed over the race. Top speed ${Math.round(maxWpm)} words per minute.`}
      >
        <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="currentColor" strokeOpacity={0.25} />
        <line x1={pad} y1={pad} x2={width - pad} y2={pad} stroke="currentColor" strokeOpacity={0.12} strokeDasharray="3 4" />
        <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>0s</span>
        <span>top {Math.round(maxWpm)} WPM</span>
        <span>{samples.length - 1}s</span>
      </div>
    </div>
  );
}

function Results() {
  const { name, look } = useProfile();
  const [loaded, setLoaded] = useState(false);
  const [stats, setStats] = useState<RaceStats | null>(null);
  const [placings, setPlacings] = useState<Placing[] | null>(null);

  useEffect(() => {
    try {
      const rawStats = window.sessionStorage.getItem(RACE_RESULT_KEY);
      if (rawStats) {
        const parsed: unknown = JSON.parse(rawStats);
        if (isRaceStats(parsed)) setStats(parsed);
      }
      const rawPlacings = window.sessionStorage.getItem(PLACINGS_KEY);
      if (rawPlacings) {
        const parsed: unknown = JSON.parse(rawPlacings);
        if (isPlacings(parsed)) setPlacings(parsed);
      }
    } catch {
      // Unreadable storage is treated the same as "no race yet".
    }
    setLoaded(true);
  }, []);

  if (!loaded) return <main className="min-h-screen" />;

  if (!stats || !placings) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-6 px-4 py-8 text-center">
        <h1 className="font-display text-2xl font-bold tracking-widest text-primary text-glow">RESULTS</h1>
        <p className="font-mono text-sm text-muted-foreground">No race yet. Finish a race to see your podium and stats.</p>
        <Link to="/grid" className="keycap rounded-xl border border-secondary bg-secondary px-6 py-4 font-display font-bold tracking-widest text-secondary-foreground">GO TO THE GRID</Link>
      </main>
    );
  }

  const racerInfo = (placing: Placing) => {
    if (placing.id === "you") return { name: placing.name, color: "var(--primary)", look };
    const rival = RIVALS.find((r) => r.id === placing.id) ?? RIVALS[0]!;
    return { name: placing.name, color: rival.color, look: rival.look };
  };

  const [first, second, third] = placings;
  const podium = [
    { place: 2, placing: second, h: "h-28", tone: "bg-silver" },
    { place: 1, placing: first, h: "h-40", tone: "bg-gold" },
    { place: 3, placing: third, h: "h-20", tone: "bg-bronze" },
  ].flatMap((slot) => (slot.placing ? [{ ...slot, placing: slot.placing, ...racerInfo(slot.placing) }] : []));

  const yourPlace = placings.findIndex((placing) => placing.id === "you") + 1;
  const fourth = placings[3];

  const summary: [string, string][] = [
    ["WPM", String(Math.round(stats.finalWpm))],
    ["ACCURACY", `${stats.accuracy}%`],
    ["TIME", formatTime(stats.timeMs)],
    ["MISTAKES", String(stats.mistakes)],
  ];

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-8">
      <h1 className="font-display text-2xl font-bold tracking-widest text-primary text-glow">RESULTS</h1>
      <p className="mt-1 font-mono text-sm text-muted-foreground">You finished {ordinal(yourPlace)}.</p>
      <section className="mt-8 grid grid-cols-3 items-end gap-3">
        {podium.map((p) => (
          <div key={p.place} className="flex flex-col items-center">
            <Bike look={p.look} className="w-full max-w-40" />
            <p className="mt-1 truncate font-display text-xs font-bold sm:text-sm" style={{ color: p.color }}>{p.name}</p>
            <p className="font-mono text-[10px] text-muted-foreground">{formatTime(p.placing.timeMs)}</p>
            <div className={`mt-2 flex w-full items-start justify-center rounded-t-lg ${p.h} ${p.tone} pt-2 font-display text-3xl font-black text-primary-foreground`}>{p.place}</div>
          </div>
        ))}
      </section>
      {fourth && (
        <p className="mt-3 text-center font-mono text-xs text-muted-foreground">
          4th: {fourth.name} ({formatTime(fourth.timeMs)})
        </p>
      )}
      <section className="mt-8 grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card p-4">
          {summary.map(([label, value]) => (
            <div key={label}>
              <p className="font-display text-[10px] tracking-[0.25em] text-muted-foreground">{label}</p>
              <p className="font-display text-3xl font-bold text-primary text-glow">{value}</p>
            </div>
          ))}
        </div>
        <div className="flex min-h-48 flex-col rounded-2xl border border-border bg-card/50 p-4">
          <p className="font-display text-xs tracking-[0.25em] text-muted-foreground">SPEED OVER THE RACE</p>
          <SpeedChart samples={stats.wpmSamples} />
        </div>
      </section>
      <div className="mt-10 flex justify-center gap-4">
        <Link to="/race" className="keycap rounded-xl border border-secondary bg-secondary px-6 py-4 font-display font-bold tracking-widest text-secondary-foreground">RACE AGAIN</Link>
        <Link to="/garage" className="keycap rounded-xl border border-border bg-card px-6 py-4 font-display text-sm tracking-widest text-muted-foreground">BACK TO GARAGE</Link>
      </div>
    </main>
  );
}
