import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MiniMap } from "@/game/MiniMap";
import { RaceScene, type Lane } from "@/game/RaceScene";
import { TrafficLight } from "@/game/TrafficLight";
import { RACE_RESULT_KEY } from "@/game/engine";
import { choosePassage } from "@/game/passages";
import { useProfile, type BikeLook, type Difficulty } from "@/game/profile";
import { RIVALS } from "@/game/rivals";
import { buildPlacings, PLACINGS_KEY, rivalProgress, rivalWpmNow } from "@/game/rivalSim";
import { useTypingEngine } from "@/game/useTypingEngine";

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

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/**
 * The sentence is picked in the browser (after the page loads) so the server and the
 * browser never disagree about which random sentence it is.
 */
function Race() {
  const { name, look, difficulty } = useProfile();
  const [passage, setPassage] = useState<string | null>(null);

  useEffect(() => {
    setPassage(choosePassage());
  }, []);

  if (passage === null) return <main className="min-h-screen" />;
  return <RaceRun passage={passage} name={name} look={look} difficulty={difficulty} />;
}

function RaceRun({
  passage,
  name,
  look,
  difficulty,
}: {
  passage: string;
  name: string;
  look: BikeLook;
  difficulty: Difficulty;
}) {
  const navigate = useNavigate();
  const game = useTypingEngine(passage);

  // Clear any old result so the results page can never show a previous race.
  useEffect(() => {
    try {
      window.sessionStorage.removeItem(RACE_RESULT_KEY);
      window.sessionStorage.removeItem(PLACINGS_KEY);
    } catch {
      // Storage can be blocked in private windows; the race still works.
    }
  }, []);

  const rivalElapsedMs = game.startedAt === null ? 0 : Math.max(0, game.now - game.startedAt);

  const rivals = RIVALS.map((rival) => {
    const progress = rivalProgress(rival, difficulty, passage.length, rivalElapsedMs);
    const racing = rivalElapsedMs > 0 && progress < 1;
    const speed = racing ? Math.min(1.4, rivalWpmNow(rival, difficulty, rivalElapsedMs) / 60) : 0;
    return { rival, progress, speed };
  });

  const lanes: Lane[] = [
    ...rivals.map(({ rival, progress, speed }) => ({
      id: rival.id,
      name: rival.name,
      color: rival.color,
      look: rival.look,
      progress,
      speed,
    })),
    { id: "you", name, color: "var(--primary)", look, progress: game.progress, isPlayer: true },
  ];

  // Final order, worked out once the player crosses the line.
  const placings = useMemo(
    () => (game.result ? buildPlacings(name, game.result.timeMs, difficulty, passage.length) : null),
    [game.result, name, difficulty, passage.length],
  );

  const livePosition = 1 + rivals.filter((entry) => entry.progress > game.progress).length;
  const position = placings ? placings.findIndex((placing) => placing.id === "you") + 1 : livePosition;

  useEffect(() => {
    if (!placings) return;
    try {
      window.sessionStorage.setItem(PLACINGS_KEY, JSON.stringify(placings));
    } catch {
      // Without storage the results page just shows an empty state.
    }
    const timer = window.setTimeout(() => navigate({ to: "/results" }), 1500);
    return () => window.clearTimeout(timer);
  }, [placings, navigate]);

  const hud: [string, string][] = [
    ["WPM", String(Math.round(game.currentWpm))],
    ["ACCURACY", `${game.accuracy}%`],
    ["TIME", formatTime(game.elapsedMs)],
  ];

  let hint = "Type the letters on the road. Wrong key? Press Backspace to fix it.";
  if (game.countdown !== null && game.countdown !== 0) hint = "Get ready… typing starts at GO.";
  if (game.wrongCharacter !== null) hint = "Wrong key. Press Backspace, then type the highlighted letter.";
  if (game.isFinished) hint = "Finished! Loading your results…";

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 px-4 py-6">
      <MiniMap racers={lanes} />
      <div className="grid grid-cols-[1fr_auto] items-center gap-4">
        <div className="grid grid-cols-3 gap-3">
          {hud.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-card px-3 py-2">
              <p className="font-display text-[10px] tracking-[0.25em] text-muted-foreground">{label}</p>
              <p className="font-display text-2xl font-bold text-primary text-glow">{value}</p>
            </div>
          ))}
        </div>
        <div
          aria-live="polite"
          aria-label={`Position ${position}`}
          className="flex size-20 -rotate-6 items-center justify-center rounded-2xl border-2 border-secondary bg-card font-display text-4xl font-black text-secondary text-glow"
        >
          P{position}
        </div>
      </div>
      <div className="relative">
        <RaceScene
          lanes={lanes}
          sentence={passage}
          typed={game.typed}
          wrongCharacter={game.wrongCharacter}
          speed={game.visibleSpeed}
          wobble={game.wobble}
          reducedMotion={game.reducedMotion}
        />
        {game.countdown !== null && <TrafficLight stage={game.countdown} />}
      </div>
      <p className="text-center font-mono text-xs text-muted-foreground">{hint}</p>
    </main>
  );
}
