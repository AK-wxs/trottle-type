import { useEffect, useMemo, useRef, useState } from "react";
import { Bike } from "./Bike";
import type { BikeLook } from "./profile";
import type { Racer } from "./MiniMap";

export interface Lane extends Racer {
  look: BikeLook;
  isPlayer?: boolean;
  /** Visual speed for rival bikes (0 to 1.4). The player's speed comes from the `speed` prop. */
  speed?: number;
}

/** Track length per typed letter, in stage pixels. 1 letter = 1 "metre" on the edge markers. */
export const PX_PER_CHAR = 60;

// The scene is drawn on a fixed 600px-tall stage and scaled to fill the screen.
const STAGE_H = 600;
const START_X = 360;
const PLAYER_SCREEN = 0.3; // where the player's bike sits across the screen
const TILE = 1400;
const ROAD_TOP = 195;
const ROAD_BOTTOM = 425;
const SKYLINE_BASE = 255;
const LANE_Y = [268, 312, 356, 412]; // ground line for the 3 rivals, then the player
const LANE_W = [150, 172, 196, 290];
const BIKE_RATIO = 160 / 250;
const GROUND = 0.94; // wheels touch the ground this far down the bike drawing
const PILL_Y = 250; // first row of the off-screen rival arrows
const PILL_GAP = 44;

const FAR = Array.from({ length: 26 }, (_, i) => 35 + ((i * 37) % 55));
const NEAR = Array.from({ length: 20 }, (_, i) => 45 + ((i * 53) % 55));

/** The road's ups and downs. Flat at the start, then rolling hills. */
function hill(x: number) {
  const ramp = Math.min(1, Math.max(0, (x - START_X) / 900));
  return (Math.sin(x / 430) * 16 + Math.sin(x / 190 + 1.3) * 6 + Math.sin(x / 1000 + 0.4) * 20) * ramp;
}

function SkylineTile({ heights, className, height, windows }: { heights: number[]; className: string; height: number; windows?: boolean }) {
  return (
    <div className="relative flex flex-none items-end gap-1.5" style={{ width: TILE, height }}>
      {heights.map((h, i) => (
        <div key={i} className={`relative flex-1 rounded-t-sm ${className}`} style={{ height: `${h}%` }}>
          {windows && (
            <div className="absolute inset-1.5 grid grid-cols-2 gap-1 opacity-80">
              {Array.from({ length: 6 }, (_, j) => (
                <span key={j} className={`h-1.5 ${(i + j) % 3 === 0 ? "bg-warning/70" : (i + j) % 5 === 0 ? "bg-primary/60" : "bg-transparent"}`} />
              ))}
            </div>
          )}
          {i % 4 === 2 && (
            <span className="absolute -top-3 left-1/2 h-3 w-px bg-secondary">
              <span className="absolute -left-0.5 -top-1 size-1.5 rounded-full bg-secondary shadow-[0_0_8px_var(--secondary)]" />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

interface Live {
  lanes: Lane[];
  layout: { id: string; name: string; color: string; slot: number; w: number; isPlayer: boolean }[];
  finished: boolean;
  stumbling: boolean;
  speed: number;
  reducedMotion: boolean;
  stageW: number;
  trackPx: number;
}

/**
 * Full-screen chase-camera race. The camera follows the player's bike along a hilly,
 * curving road while the city slides past. Rival bikes race in the lanes beside you.
 */
export function RaceScene({
  lanes,
  trackChars,
  finished = false,
  stumbling = false,
  mistakes = 0,
  speed = 0,
  wobble = false,
  reducedMotion = false,
}: {
  lanes: Lane[];
  trackChars: number;
  finished?: boolean;
  stumbling?: boolean;
  mistakes?: number;
  speed?: number;
  wobble?: boolean;
  reducedMotion?: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1280, h: 720 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth || 1280, h: el.clientHeight || 720 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = size.h / STAGE_H;
  const stageW = size.w / scale;
  const trackPx = trackChars * PX_PER_CHAR;
  const finishX = START_X + trackPx;
  const worldW = finishX + 2600;

  // Road shapes, built once per track length.
  const road = useMemo(() => {
    const top: string[] = [];
    const bottom: string[] = [];
    const dividers: string[][] = [[], [], []];
    for (let x = 0; x <= worldW; x += 20) {
      const h = hill(x);
      top.push(`${x},${(ROAD_TOP + h).toFixed(1)}`);
      bottom.push(`${x},${(ROAD_BOTTOM + h).toFixed(1)}`);
      for (let k = 0; k < 3; k++) {
        const mid = ((LANE_Y[k] ?? 0) + (LANE_Y[k + 1] ?? 0)) / 2 + 6;
        dividers[k]?.push(`${x},${(mid + h).toFixed(1)}`);
      }
    }
    return { top, bottom, dividers };
  }, [worldW]);

  const markers = useMemo(() => {
    const list: number[] = [];
    for (let m = 25; START_X + m * PX_PER_CHAR < finishX - 300; m += 25) list.push(m);
    return list;
  }, [finishX]);

  // Who goes in which lane: rivals take the upper lanes, the player the front lane.
  let rivalIndex = 0;
  const layout = lanes.map((lane) => {
    const isPlayer = !!lane.isPlayer;
    const slot = isPlayer ? LANE_Y.length - 1 : Math.min(rivalIndex++, LANE_Y.length - 2);
    return { id: lane.id, name: lane.name, color: lane.color, slot, w: LANE_W[slot] ?? 160, isPlayer };
  });

  const liveRef = useRef<Live | null>(null);
  liveRef.current = { lanes, layout, finished, stumbling, speed, reducedMotion, stageW, trackPx };

  const worldRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const racerEls = useRef<Record<string, HTMLDivElement | null>>({});
  const edgeEls = useRef<Record<string, HTMLDivElement | null>>({});
  const positions = useRef<Record<string, number>>({});

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const xs = positions.current;

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const live = liveRef.current;
      if (!live) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
      last = t;
      const end = START_X + live.trackPx;

      // Glide every bike toward where the game says it is. A wrong key makes the player's bike lag.
      let playerX = START_X;
      for (const lane of live.lanes) {
        const isPlayer = !!lane.isPlayer;
        const target =
          isPlayer && live.finished
            ? end + 260
            : START_X + Math.max(0, Math.min(1, lane.progress)) * live.trackPx;
        const rate = isPlayer ? (live.finished ? 2.2 : live.stumbling ? 2.2 : 9) : 10;
        const previous = xs[lane.id] ?? START_X;
        const next = previous + (target - previous) * (1 - Math.exp(-rate * dt));
        xs[lane.id] = next;
        if (isPlayer) playerX = next;
      }

      const cam = Math.max(0, playerX - live.stageW * PLAYER_SCREEN);
      if (worldRef.current) worldRef.current.style.transform = `translate3d(${-cam}px,0,0)`;
      if (farRef.current) farRef.current.style.transform = `translate3d(${-((cam * 0.06) % TILE)}px,0,0)`;
      if (nearRef.current) nearRef.current.style.transform = `translate3d(${-((cam * 0.16) % TILE)}px,0,0)`;

      for (const item of live.layout) {
        const x = xs[item.id] ?? START_X;
        const groundY = (LANE_Y[item.slot] ?? 400) + hill(x);
        const slope = (hill(x + 3) - hill(x - 3)) / 6;
        const angle = (Math.atan(slope) * 180) / Math.PI;
        const bob = item.isPlayer && !live.reducedMotion ? Math.sin(t / 60) * Math.min(1.4, live.speed) * 1.6 : 0;
        const bikeH = item.w * BIKE_RATIO;

        const racer = racerEls.current[item.id];
        if (racer) {
          racer.style.transform = `translate3d(${x - item.w / 2}px,${groundY - bikeH * GROUND + bob}px,0) rotate(${angle.toFixed(2)}deg)`;
        }

        // Rivals who are off-screen get an arrow at the edge showing how far away they are.
        if (!item.isPlayer) {
          const pill = edgeEls.current[item.id];
          if (pill) {
            const screenX = x - cam;
            const metres = Math.round(Math.abs(x - playerX) / PX_PER_CHAR);
            const side = screenX > live.stageW - 30 ? 1 : screenX < -item.w * 0.2 ? -1 : 0;
            if (side === 0) {
              pill.style.opacity = "0";
            } else {
              const text = side > 0 ? `${item.name.split(" ")[1] ?? item.name} ${metres}m ▶` : `◀ ${item.name.split(" ")[1] ?? item.name} ${metres}m`;
              if (pill.dataset.text !== text) {
                pill.textContent = text;
                pill.dataset.text = text;
              }
              pill.style.opacity = "1";
              pill.style.transform =
                side > 0
                  ? `translate3d(${live.stageW - 14}px,${PILL_Y + item.slot * PILL_GAP}px,0) translateX(-100%)`
                  : `translate3d(14px,${PILL_Y + item.slot * PILL_GAP}px,0)`;
            }
          }
        }
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const streakOpacity = reducedMotion ? 0 : Math.max(0, Math.min(0.55, (speed - 0.35) * 0.9));
  const streakDuration = Math.max(0.25, 0.8 - speed * 0.35);
  const showDust = !reducedMotion && speed > 0.15;
  const finishTop = ROAD_TOP + hill(finishX);
  const finishBottom = ROAD_BOTTOM + hill(finishX);
  const startX = START_X - 150;

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden bg-night" aria-hidden="true">
      <style>{`
        @keyframes tt-streak { from { transform: translateX(105vw); } to { transform: translateX(-25vw); } }
        @keyframes tt-flash { from { opacity: 1; } to { opacity: 0; } }
        @keyframes tt-dust { 0% { opacity: .55; transform: translate(0,0) scale(.6); } 100% { opacity: 0; transform: translate(-46px,-14px) scale(1.7); } }
      `}</style>

      <div className="relative origin-top-left" style={{ width: stageW, height: STAGE_H, transform: `scale(${scale})` }}>
        {/* sky and sun */}
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-sky-top via-sky-mid to-sky-low" style={{ height: 320 }} />
        <div
          className="absolute size-24 rounded-full bg-sun shadow-[0_0_70px_var(--secondary)]"
          style={{
            right: "12%",
            top: 70,
            backgroundImage: "repeating-linear-gradient(transparent 0 60%, var(--sky-mid) 60% 68%)",
            backgroundSize: "100% 14px",
            backgroundPosition: "0 55%",
          }}
        />

        {/* city layers that slide past slower than the road */}
        <div className="absolute left-0 overflow-hidden opacity-60" style={{ top: SKYLINE_BASE - 170, width: stageW, height: 170 }}>
          <div ref={farRef} className="flex" style={{ width: TILE * 3, willChange: "transform" }}>
            {[0, 1, 2].map((n) => <SkylineTile key={n} heights={FAR} className="bg-skyline-far" height={170} />)}
          </div>
        </div>
        <div className="absolute left-0 overflow-hidden" style={{ top: SKYLINE_BASE - 130, width: stageW, height: 130 }}>
          <div ref={nearRef} className="flex" style={{ width: TILE * 3, willChange: "transform" }}>
            {[0, 1, 2].map((n) => <SkylineTile key={n} heights={NEAR} className="bg-skyline" height={130} windows />)}
          </div>
        </div>

        {/* the world: road, markers and bikes all move together with the camera */}
        <div ref={worldRef} className="absolute left-0 top-0" style={{ width: worldW, height: STAGE_H, willChange: "transform" }}>
          <svg width={worldW} height={STAGE_H} className="absolute left-0 top-0">
            <defs>
              <pattern id="tt-check" width="24" height="24" patternUnits="userSpaceOnUse">
                <rect width="24" height="24" fill="var(--night)" />
                <rect width="12" height="12" fill="var(--foreground)" />
                <rect x="12" y="12" width="12" height="12" fill="var(--foreground)" />
              </pattern>
            </defs>
            <polygon points={`${road.bottom.join(" ")} ${worldW},${STAGE_H} 0,${STAGE_H}`} fill="var(--night)" />
            <polygon points={`${road.top.join(" ")} ${[...road.bottom].reverse().join(" ")}`} fill="var(--asphalt)" />
            {road.dividers.map((points, k) => (
              <polyline key={k} points={points.join(" ")} fill="none" stroke="var(--foreground)" strokeOpacity={0.28} strokeWidth={3} strokeDasharray="42 32" />
            ))}
            <polyline points={road.top.join(" ")} fill="none" stroke="var(--night)" strokeWidth={9} />
            <polyline points={road.top.join(" ")} fill="none" stroke="var(--warning)" strokeWidth={9} strokeDasharray="20 20" />
            <polyline points={road.top.join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2} strokeOpacity={0.9} transform="translate(0 6)" />
            <polyline points={road.bottom.join(" ")} fill="none" stroke="var(--destructive)" strokeWidth={9} />
            <polyline points={road.bottom.join(" ")} fill="none" stroke="var(--foreground)" strokeWidth={9} strokeDasharray="22 22" />

            {markers.map((m) => {
              const x = START_X + m * PX_PER_CHAR;
              return (
                <g key={m}>
                  <line x1={x} y1={ROAD_TOP + hill(x) - 6} x2={x} y2={ROAD_TOP + hill(x) - 34} stroke="var(--foreground)" strokeOpacity={0.6} strokeWidth={3} />
                  <text x={x} y={ROAD_TOP + hill(x) - 42} textAnchor="middle" fill="var(--foreground)" fillOpacity={0.75} fontSize={22} fontFamily="var(--font-display)">{m}m</text>
                </g>
              );
            })}

            <polygon
              points={`${startX},${ROAD_TOP + hill(startX)} ${startX + 18},${ROAD_TOP + hill(startX + 18)} ${startX + 18},${ROAD_BOTTOM + hill(startX + 18)} ${startX},${ROAD_BOTTOM + hill(startX)}`}
              fill="url(#tt-check)"
              opacity={0.85}
            />
            <text x={startX + 9} y={ROAD_TOP + hill(startX) - 16} textAnchor="middle" fill="var(--foreground)" fillOpacity={0.75} fontSize={22} fontFamily="var(--font-display)">START</text>

            <polygon
              points={`${finishX},${finishTop} ${finishX + 36},${ROAD_TOP + hill(finishX + 36)} ${finishX + 36},${ROAD_BOTTOM + hill(finishX + 36)} ${finishX},${finishBottom}`}
              fill="url(#tt-check)"
            />
            <line x1={finishX + 18} y1={finishTop - 60} x2={finishX + 18} y2={finishTop} stroke="var(--warning)" strokeWidth={4} />
            <text x={finishX + 18} y={finishTop - 70} textAnchor="middle" fill="var(--warning)" fontSize={40} fontWeight={900} letterSpacing={8} fontFamily="var(--font-display)">FINISH</text>
          </svg>

          {layout.map((item) => {
            const lane = lanes.find((l) => l.id === item.id);
            if (!lane) return null;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  racerEls.current[item.id] = el;
                }}
                className="absolute left-0 top-0"
                style={{ width: item.w, zIndex: item.slot + 1, transformOrigin: "50% 94%", willChange: "transform" }}
              >
                <span
                  className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border bg-night px-2.5 py-0.5 font-display text-[11px] font-bold tracking-wider"
                  style={{ borderColor: lane.color, color: lane.color, boxShadow: `0 0 12px ${lane.color}` }}
                >
                  {item.isPlayer ? `▶ ${lane.name.toUpperCase()}` : (lane.name.split(" ")[1] ?? lane.name).toUpperCase()}
                </span>
                <Bike
                  look={lane.look}
                  className="w-full"
                  glow={item.isPlayer}
                  speed={item.isPlayer ? speed : (lane.speed ?? 0)}
                  wobble={item.isPlayer && wobble}
                  reducedMotion={reducedMotion}
                />
                {item.isPlayer && showDust &&
                  [0, 0.2, 0.4].map((delay) => (
                    <span
                      key={delay}
                      className="absolute size-5 rounded-full bg-foreground/40"
                      style={{ left: "12%", bottom: "4%", animation: `tt-dust ${streakDuration + 0.2}s ease-out ${delay}s infinite` }}
                    />
                  ))}
              </div>
            );
          })}
        </div>

        {/* arrows for rivals who are off-screen */}
        {layout.filter((item) => !item.isPlayer).map((item) => (
          <div
            key={item.id}
            ref={(el) => {
              edgeEls.current[item.id] = el;
            }}
            className="absolute left-0 top-0 z-20 whitespace-nowrap rounded-full border bg-night/90 px-3 py-1 font-display text-[13px] font-bold tracking-wider"
            style={{ opacity: 0, borderColor: item.color, color: item.color, boxShadow: `0 0 12px ${item.color}` }}
          />
        ))}
      </div>

      {/* speed streaks and the red flash after a wrong key */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300" style={{ opacity: streakOpacity }}>
        {[48, 55, 61, 67, 73, 79].map((top, i) => (
          <span
            key={top}
            className="absolute left-0 h-0.5 rounded-full bg-linear-to-r from-transparent to-foreground/70"
            style={{ top: `${top}%`, width: 120 + (i % 3) * 70, animation: `tt-streak ${streakDuration + (i % 3) * 0.12}s linear ${i * 0.07}s infinite` }}
          />
        ))}
      </div>
      {mistakes > 0 && !reducedMotion && (
        <div
          key={mistakes}
          className="pointer-events-none absolute inset-0"
          style={{ animation: "tt-flash 400ms ease-out forwards", boxShadow: "inset 0 0 120px 20px color-mix(in oklab, var(--destructive) 55%, transparent)" }}
        />
      )}
    </div>
  );
}
