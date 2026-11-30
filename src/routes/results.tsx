import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike } from "@/game/Bike";
import { useProfile } from "@/game/profile";
import { RIVALS } from "@/game/rivals";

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

function Results() {
  const { name, look } = useProfile();
  const priya = RIVALS[2]!;
  const sana = RIVALS[1]!;
  // Sample finishing order until race logic exists.
  const podium = [
    { place: 2, name, color: "var(--primary)", look, h: "h-28", tone: "bg-silver" },
    { place: 1, name: priya.name, color: priya.color, look: priya.look, h: "h-40", tone: "bg-gold" },
    { place: 3, name: sana.name, color: sana.color, look: sana.look, h: "h-20", tone: "bg-bronze" },
  ];
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-8">
      <h1 className="font-display text-2xl font-bold tracking-widest text-primary text-glow">RESULTS</h1>
      <section className="mt-8 grid grid-cols-3 items-end gap-3">
        {podium.map((p) => (
          <div key={p.place} className="flex flex-col items-center">
            <Bike look={p.look} className="w-full max-w-40" />
            <p className="mt-1 truncate font-display text-xs font-bold sm:text-sm" style={{ color: p.color }}>{p.name}</p>
            <div className={`mt-2 flex w-full items-start justify-center rounded-t-lg ${p.h} ${p.tone} pt-2 font-display text-3xl font-black text-primary-foreground`}>{p.place}</div>
          </div>
        ))}
      </section>
      <section className="mt-8 grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card p-4">
          {[["WPM", "48"], ["ACCURACY", "96%"], ["TIME", "0:52"], ["MISTAKES", "4"]].map(([k, v]) => (
            <div key={k}>
              <p className="font-display text-[10px] tracking-[0.25em] text-muted-foreground">{k}</p>
              <p className="font-display text-3xl font-bold text-primary text-glow">{v}</p>
            </div>
          ))}
        </div>
        <div className="flex min-h-48 flex-col rounded-2xl border border-dashed border-border bg-card/50 p-4">
          <p className="font-display text-xs tracking-[0.25em] text-muted-foreground">SPEED OVER THE RACE</p>
          <div className="flex flex-1 items-center justify-center font-mono text-xs text-muted-foreground/60">chart coming soon</div>
        </div>
      </section>
      <div className="mt-10 flex justify-center gap-4">
        <Link to="/race" className="keycap rounded-xl border border-secondary bg-secondary px-6 py-4 font-display font-bold tracking-widest text-secondary-foreground">RACE AGAIN</Link>
        <Link to="/garage" className="keycap rounded-xl border border-border bg-card px-6 py-4 font-display text-sm tracking-widest text-muted-foreground">BACK TO GARAGE</Link>
      </div>
    </main>
  );
}
