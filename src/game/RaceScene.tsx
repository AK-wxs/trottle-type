import { Bike } from "./Bike";
import type { BikeLook } from "./profile";
import type { Racer } from "./MiniMap";

export interface Lane extends Racer {
  look: BikeLook;
  isPlayer?: boolean;
}

const SKYLINE = [40, 70, 55, 90, 35, 110, 60, 80, 45, 120, 65, 50, 95, 40, 75, 100, 55, 85, 45, 70];

/** Side-view 4-lane road. Layout only; game logic will drive `progress` and `typed` later. */
export function RaceScene({ lanes, sentence, typed = 0 }: { lanes: Lane[]; sentence: string; typed?: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-night">
      {/* skyline */}
      <div className="relative h-28 sm:h-36">
        <div className="absolute inset-0 bg-linear-to-b from-background to-night" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-1 px-2">
          {SKYLINE.map((h, i) => (
            <div key={i} className="relative flex-1 bg-skyline" style={{ height: `${h}%` }}>
              {i % 3 === 0 && <span className="absolute left-1/3 top-3 size-1 bg-warning/70" />}
              {i % 4 === 1 && <span className="absolute right-1/4 top-6 size-1 bg-primary/60" />}
            </div>
          ))}
        </div>
      </div>
      {/* road */}
      <div className="relative bg-asphalt">
        {lanes.map((lane, i) => (
          <div key={lane.id} className={`relative flex items-center ${lane.isPlayer ? "h-28 sm:h-32" : "h-16 sm:h-20"} ${i > 0 ? "border-t-2 border-dashed border-foreground/15" : ""}`}>
            <div className="absolute z-10 w-20 sm:w-28" style={{ left: `calc(${lane.progress * 80}% + 4px)` }}>
              <Bike look={lane.look} className="w-full" glow={!!lane.isPlayer} />
            </div>
            <span className="absolute right-3 top-1 font-display text-[10px] tracking-widest" style={{ color: lane.color }}>
              {lane.name.toUpperCase()}
            </span>
            {lane.isPlayer && (
              <p className="absolute bottom-3 left-24 right-3 truncate font-mono text-lg tracking-wide sm:left-32 sm:text-2xl" style={{ transform: "perspective(400px) rotateX(25deg)" }}>
                <span className="text-primary text-glow">{sentence.slice(0, typed)}</span>
                <span className="text-foreground/40">{sentence.slice(typed)}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
