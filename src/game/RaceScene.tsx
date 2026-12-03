import { Bike } from "./Bike";
import type { BikeLook } from "./profile";
import type { Racer } from "./MiniMap";

export interface Lane extends Racer {
  look: BikeLook;
  isPlayer?: boolean;
  /** Visual speed for rival bikes (0 to 1.4). The player's speed comes from the `speed` prop. */
  speed?: number;
}

const FAR = [30, 55, 40, 70, 45, 85, 35, 60, 50, 75, 40, 65, 55, 80, 45, 60, 35, 70];
const NEAR = [50, 80, 60, 95, 55, 70, 100, 65, 85, 50, 90, 60, 75, 55];

function Skyline({ heights, className, windows }: { heights: number[]; className: string; windows?: boolean }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex h-full items-end gap-1.5">
      {heights.map((h, i) => (
        <div key={i} className={`relative flex-1 rounded-t-sm ${className}`} style={{ height: `${h}%` }}>
          {windows && (
            <div className="absolute inset-1.5 grid grid-cols-2 gap-1 opacity-80">
              {Array.from({ length: 6 }, (_, j) => (
                <span key={j} className={`h-1.5 ${(i + j) % 3 === 0 ? "bg-warning/70" : (i + j) % 5 === 0 ? "bg-primary/60" : "bg-transparent"}`} />
              ))}
            </div>
          )}
          {i % 4 === 2 && <span className="absolute -top-3 left-1/2 h-3 w-px bg-secondary"><span className="absolute -top-1 -left-0.5 size-1.5 rounded-full bg-secondary shadow-[0_0_8px_var(--secondary)]" /></span>}
        </div>
      ))}
    </div>
  );
}

/** Side-view neon race track. Layout only; game logic will drive `progress` and `typed` later. */
export function RaceScene({
  lanes,
  sentence,
  typed = 0,
  wrongCharacter = null,
  speed = 0,
  wobble = false,
  reducedMotion = false,
}: {
  lanes: Lane[];
  sentence: string;
  typed?: number;
  wrongCharacter?: string | null;
  speed?: number;
  wobble?: boolean;
  reducedMotion?: boolean;
}) {
  const dashDuration = Math.max(0.18, 1.2 - speed * 0.65);
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-primary/40 bg-night shadow-neon">
      {/* sky */}
      <div className="relative h-32 overflow-hidden bg-linear-to-b from-sky-top via-sky-mid to-sky-low sm:h-44">
        <div className="absolute right-[12%] top-4 size-14 rounded-full bg-sun shadow-[0_0_60px_var(--secondary)] sm:size-20"
          style={{ backgroundImage: "repeating-linear-gradient(transparent 0 60%, var(--sky-mid) 60% 68%)", backgroundSize: "100% 12px", backgroundPosition: "0 55%" }} />
        <div className="absolute inset-0 h-full" style={{ animation: "parallax 40s linear infinite" }}>
          <div className="absolute inset-x-0 bottom-0 h-3/4 opacity-60"><Skyline heights={[...FAR, ...FAR]} className="bg-skyline-far" /></div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-2/3"><Skyline heights={NEAR} className="bg-skyline" windows /></div>
      </div>
      {/* guard rail */}
      <div className="h-3 border-y-2 border-primary/70 bg-[repeating-linear-gradient(90deg,var(--warning)_0_18px,var(--night)_18px_36px)] shadow-[0_0_14px_var(--primary)]" style={{ animation: !reducedMotion && speed > 0.02 ? `dash-scroll ${dashDuration}s linear infinite` : "none" }} />
      {/* track */}
      <div className="relative bg-asphalt" style={{ backgroundImage: "radial-gradient(var(--skyline) 1px, transparent 1px)", backgroundSize: "6px 6px" }}>
        {/* start + finish lines */}
        <div className="absolute inset-y-0 left-[6%] z-0 w-3 bg-[repeating-conic-gradient(var(--foreground)_0_25%,var(--night)_0_50%)] bg-size-[12px_12px] opacity-70" />
        <div className="absolute inset-y-0 right-4 z-0 w-4 bg-[repeating-conic-gradient(var(--foreground)_0_25%,var(--night)_0_50%)] bg-size-[16px_16px]" />
        <div className="absolute right-10 top-1 z-0 font-display text-[10px] font-black tracking-[0.3em] text-warning text-glow">FINISH</div>
        {[25, 50, 75].map((m) => (
          <span key={m} className="absolute bottom-0 z-0 font-display text-[9px] text-muted-foreground/50" style={{ left: `${m}%` }}>{m}%</span>
        ))}
        {lanes.map((lane, i) => (
          <div key={lane.id} className={`relative flex items-center ${lane.isPlayer ? "h-36 border-t-2 border-primary/60 bg-primary/5 sm:h-40" : "h-20 sm:h-24"}`}>
            {i > 0 && !lane.isPlayer && <div className="absolute inset-x-0 top-0 h-0.5 bg-[repeating-linear-gradient(90deg,var(--foreground)_0_28px,transparent_28px_56px)] opacity-25" style={{ animation: !reducedMotion && speed > 0.02 ? `dash-scroll ${dashDuration}s linear infinite` : "none" }} />}
            <div className={`absolute z-10 ${lane.isPlayer ? "top-1 w-28 sm:w-36" : "w-24 sm:w-28"}`} style={{ left: `calc(${Math.max(0, Math.min(1.08, lane.progress)) * 83}% + 2%)` }}>
              <div className="relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 font-display text-[9px] font-bold tracking-wider bg-night"
                  style={{ borderColor: lane.color, color: lane.color, boxShadow: `0 0 10px ${lane.color}` }}>
                  {lane.isPlayer ? `▶ ${lane.name.toUpperCase()}` : lane.name.split(" ")[1]?.toUpperCase()}
                </span>
                <Bike look={lane.look} className="w-full" glow={!!lane.isPlayer} speed={lane.isPlayer ? speed : (lane.speed ?? 0)} wobble={lane.isPlayer && wobble} reducedMotion={reducedMotion} />
              </div>
            </div>
            {lane.isPlayer && (
              <p className="absolute bottom-2 left-4 right-10 rounded-md px-2 font-mono text-base font-semibold leading-6 sm:text-lg"
                style={{ transform: "perspective(500px) rotateX(28deg)", transformOrigin: "bottom" }}>
                {Array.from(sentence).map((character, index) => {
                  const className =
                    index < typed
                      ? "text-primary text-glow"
                      : index === typed && wrongCharacter !== null
                        ? "bg-warning text-destructive underline decoration-2 underline-offset-4"
                        : index === typed
                          ? "rounded-sm bg-warning px-0.5 text-night"
                          : "text-foreground/50";
                  return <span key={index} className={className}>{character === " " ? "\u00a0" : character}</span>;
                })}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="h-2 bg-[repeating-linear-gradient(90deg,var(--destructive)_0_18px,var(--foreground)_18px_36px)]" style={{ animation: !reducedMotion && speed > 0.02 ? `dash-scroll ${dashDuration}s linear infinite` : "none" }} />
    </div>
  );
}
