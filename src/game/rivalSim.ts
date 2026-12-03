import type { Difficulty } from "./profile";
import { RIVALS, scaledWpm, type Rival } from "./rivals";

/** Where the finishing order is saved for the results page. */
export const PLACINGS_KEY = "tt:race-placings";

export interface Placing {
  id: string;
  name: string;
  timeMs: number;
}

/**
 * Each rival has a steady base speed (their WPM) plus a gentle wave on top, so they
 * surge and slip a little like a real typist. The numbers are fixed, not random, so the
 * race page and the results page always agree on who finished when.
 */
interface Wave {
  amp: number; // 0..1, how much the speed swings around the base
  period: number; // seconds per swing
  phase: number;
}

const WAVES: Record<string, Wave> = {
  ravi: { amp: 0.14, period: 2.3, phase: 0.6 },
  sana: { amp: 0.12, period: 1.9, phase: 2.1 },
  priya: { amp: 0.1, period: 2.7, phase: 4.0 },
};
const FALLBACK_WAVE: Wave = { amp: 0.1, period: 2, phase: 0 };

function waveFor(rival: Rival): Wave {
  return WAVES[rival.id] ?? FALLBACK_WAVE;
}

/** Characters this rival has typed after `seconds` (the integral of the wavy speed). */
function charsAt(rival: Rival, difficulty: Difficulty, seconds: number): number {
  const charsPerSecond = (scaledWpm(rival.wpm, difficulty) * 5) / 60;
  const { amp, period, phase } = waveFor(rival);
  return charsPerSecond * (seconds + amp * period * (Math.cos(phase) - Math.cos(seconds / period + phase)));
}

/** 0 to 1 progress along the track. */
export function rivalProgress(rival: Rival, difficulty: Difficulty, passageLength: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || passageLength <= 0) return 0;
  return Math.min(1, charsAt(rival, difficulty, elapsedMs / 1000) / passageLength);
}

/** The rival's speed right now, in WPM (used to spin their wheels). */
export function rivalWpmNow(rival: Rival, difficulty: Difficulty, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const { amp, period, phase } = waveFor(rival);
  return scaledWpm(rival.wpm, difficulty) * (1 + amp * Math.sin(elapsedMs / 1000 / period + phase));
}

/** How long (ms) this rival takes to finish the passage. */
export function rivalFinishMs(rival: Rival, difficulty: Difficulty, passageLength: number): number {
  let lo = 0;
  let hi = 1;
  while (charsAt(rival, difficulty, hi) < passageLength && hi < 3600) hi *= 2;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (charsAt(rival, difficulty, mid) < passageLength) lo = mid;
    else hi = mid;
  }
  return Math.round(hi * 1000);
}

/** Final order, fastest first. If times tie, the player wins. */
export function buildPlacings(
  playerName: string,
  playerTimeMs: number,
  difficulty: Difficulty,
  passageLength: number,
): Placing[] {
  const field: Placing[] = [
    { id: "you", name: playerName, timeMs: playerTimeMs },
    ...RIVALS.map((rival) => ({
      id: rival.id,
      name: rival.name,
      timeMs: rivalFinishMs(rival, difficulty, passageLength),
    })),
  ];
  return field.sort((a, b) => a.timeMs - b.timeMs);
}

export function isPlacings(value: unknown): value is Placing[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Placing).id === "string" &&
        typeof (item as Placing).name === "string" &&
        typeof (item as Placing).timeMs === "number",
    )
  );
}
