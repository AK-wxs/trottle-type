import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MiniMap } from "@/game/MiniMap";
import { RaceScene, type Lane } from "@/game/RaceScene";
import { TrafficLight } from "@/game/TrafficLight";
import { TypingLine } from "@/game/TypingLine";
import { RACE_RESULT_KEY } from "@/game/engine";
import { chooseRaceText } from "@/game/passages";
import { useProfile, type BikeLook, type Difficulty } from "@/game/profile";
import { RIVALS } from "@/game/rivals";
import { buildPlacings, PLACINGS_KEY, rivalProgress, rivalWpmNow } from "@/game/rivalSim";
import { useTypingEngine } from "@/game/useTypingEngine";

export const Route = createFileRoute("/race")({
  head: () => ({
    meta: [
      { title: "Race — Throttle Type" },
      { name: "description", content: "Type the text on the road to race your bike to the finish." },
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
 * The text is picked in the browser (after the page loads) so the server and the
 * browser never disagree about which random text it is.
 */
function Race() {
  const { name, look, difficulty } = useProfile();
  const [passage, setPassage] = useState<string | null>(null);

  useEffect(() => {
    setPassage(chooseRaceText());
  }, []);

  if (passage === null) return <main className="h-svh bg-night" />;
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
  // Keep the latest navigate in a ref: the game re-renders 10 times a second, and a
  // changing navigate function must never restart the redirect timer.
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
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
    const timer = window.setTimeout(() => navigateRef.current({ to: "/results" }), 2200);
    return () => window.clearTimeout(timer);
  }, [placings]);

  const hud: [string, string][] = [
    ["WPM", String(Math.round(game.currentWpm))],
    ["ACCURACY", `${game.accuracy}%`],
    ["TIME", formatTime(game.elapsedMs)],
  ];

  let hint = "Type the highlighted letter. Wrong letters slow your bike down, so stay accurate.";
  if (game.countdown !== null && game.countdown !== 0) hint = "Get ready… typing starts at GO.";
  if (game.isFinished) hint = "Finished! Loading your results…";

  return (
    <main className="relative h-svh w-full overflow-hidden bg-night">
      <RaceScene
        lanes={lanes}
        trackChars={passage.length}
        finished={game.isFinished}
        stumbling={game.stumbling}
        mistakes={game.mistakes}
        speed={game.visibleSpeed}
        wobble={game.wobble}
        reducedMotion={game.reducedMotion}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-2 p-3 sm:p-4">
        <MiniMap racers={lanes} />
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-2">
            {hud.map(([label, value]) => (
              <div key={label} className="min-w-24 rounded-xl border border-border bg-card/80 px-3 py-1.5">
                <p className="font-display text-[10px] tracking-[0.25em] text-muted-foreground">{label}</p>
                <p className="font-display text-xl font-bold text-primary text-glow sm:text-2xl">{value}</p>
              </div>
            ))}
          </div>
          <div
            aria-live="polite"
            aria-label={`Position ${position}`}
            className="flex size-16 -rotate-6 items-center justify-center rounded-2xl border-2 border-secondary bg-card/80 font-display text-3xl font-black text-secondary text-glow sm:size-20 sm:text-4xl"
          >
            P{position}
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2 p-3 sm:p-5">
        <TypingLine text={passage} typed={game.typed} wrongIndices={game.wrongIndices} />
        <p className="text-center font-mono text-xs text-muted-foreground">{hint}</p>
      </div>

      {game.countdown !== null && <TrafficLight stage={game.countdown} />}
    </main>
  );
}
