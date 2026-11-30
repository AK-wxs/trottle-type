import { createFileRoute, Link } from "@tanstack/react-router";
import { MiniMap } from "@/game/MiniMap";
import { RaceScene, type Lane } from "@/game/RaceScene";
import { TrafficLight } from "@/game/TrafficLight";
import { useProfile } from "@/game/profile";
import { RIVALS } from "@/game/rivals";

export const Route = createFileRoute("/race")({
  head: () => ({
    meta: [
      { title: "Race — Throttle Type" },
      { name: "description", content: "Type the sentence on the road to race your bike to the finish." },
      { property: "og:title", content: "Race — Throttle Type" },
      { property: "og:description", content: "Type fast, ride faster." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Race,
});

const SAMPLE = "the city lights blur as you lean into the final curve";
const showLights = false; // toggle to preview the countdown overlay
const SAMPLE_PROGRESS = [0.3, 0.45, 0.2, 0.6];

function Race() {
  const { name, look } = useProfile();
  // Placeholder layout: progress values are static until game logic is added.
  const lanes: Lane[] = [
    ...RIVALS.map((r, i) => ({ id: r.id, name: r.name, color: r.color, look: r.look, progress: SAMPLE_PROGRESS[i] ?? 0 })),
    { id: "you", name, color: "var(--primary)", look, progress: SAMPLE_PROGRESS[3] ?? 0, isPlayer: true },
  ];
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 px-4 py-6">
      <MiniMap racers={lanes} />
      <div className="grid grid-cols-[1fr_auto] items-center gap-4">
        <div className="grid grid-cols-3 gap-3">
          {[["WPM", "48"], ["ACCURACY", "96%"], ["TIME", "0:23"]].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-border bg-card px-3 py-2">
              <p className="font-display text-[10px] tracking-[0.25em] text-muted-foreground">{k}</p>
              <p className="font-display text-2xl font-bold text-primary text-glow">{v}</p>
            </div>
          ))}
        </div>
        <div className="flex size-20 -rotate-6 items-center justify-center rounded-2xl border-2 border-secondary bg-card font-display text-4xl font-black text-secondary text-glow">P2</div>
      </div>
      <div className="relative">
        <RaceScene lanes={lanes} sentence={SAMPLE} typed={14} />
        {showLights && <TrafficLight stage={1} />}
      </div>
      <p className="text-center font-mono text-xs text-muted-foreground">Race preview — gameplay coming soon. <Link to="/results" className="text-primary underline">See results screen</Link></p>
    </main>
  );
}
