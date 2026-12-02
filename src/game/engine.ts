export interface RaceState {
  typed: number;
  wrongCharacter: string | null;
  mistakes: number;
  totalKeystrokes: number;
  correctTimestamps: number[];
  startedAt: number | null;
  finishedAt: number | null;
  lastCorrectAt: number | null;
}

export interface RaceStats {
  finalWpm: number;
  accuracy: number;
  timeMs: number;
  mistakes: number;
  wpmSamples: number[];
}

export const RACE_RESULT_KEY = "tt:race-result";

export function createRaceState(): RaceState {
  return {
    typed: 0,
    wrongCharacter: null,
    mistakes: 0,
    totalKeystrokes: 0,
    correctTimestamps: [],
    startedAt: null,
    finishedAt: null,
    lastCorrectAt: null,
  };
}

export function startRace(state: RaceState, at: number): RaceState {
  if (state.startedAt !== null || state.finishedAt !== null) return state;
  return { ...state, startedAt: at };
}

export function applyRaceKey(state: RaceState, passage: string, key: string, at: number): RaceState {
  if (state.startedAt === null || state.finishedAt !== null) return state;

  if (key === "Backspace") {
    return state.wrongCharacter === null ? state : { ...state, wrongCharacter: null };
  }

  if (state.wrongCharacter !== null || key.length !== 1) return state;

  const expected = passage.charAt(state.typed);
  if (key !== expected) {
    return {
      ...state,
      wrongCharacter: key,
      mistakes: state.mistakes + 1,
      totalKeystrokes: state.totalKeystrokes + 1,
    };
  }

  const typed = state.typed + 1;
  return {
    ...state,
    typed,
    totalKeystrokes: state.totalKeystrokes + 1,
    correctTimestamps: [...state.correctTimestamps, at],
    lastCorrectAt: at,
    finishedAt: typed === passage.length ? at : null,
  };
}

export function rollingWpm(correctTimestamps: number[], now: number): number {
  const recent = correctTimestamps.filter((time) => time >= now - 3000 && time <= now).length;
  return (recent / 5) * 20;
}

export function accuracyPercent(state: Pick<RaceState, "typed" | "totalKeystrokes">): number {
  return state.totalKeystrokes === 0 ? 100 : Math.round((state.typed / state.totalKeystrokes) * 100);
}

export function createRaceStats(state: RaceState, wpmSamples: number[]): RaceStats {
  const start = state.startedAt ?? state.finishedAt ?? 0;
  const finish = state.finishedAt ?? start;
  const timeMs = Math.max(0, finish - start);
  const minutes = timeMs / 60_000;
  const finalWpm = minutes === 0 ? 0 : Math.round((state.typed / 5 / minutes) * 10) / 10;

  return {
    finalWpm,
    accuracy: accuracyPercent(state),
    timeMs,
    mistakes: state.mistakes,
    wpmSamples: [...wpmSamples],
  };
}

export function isRaceStats(value: unknown): value is RaceStats {
  if (typeof value !== "object" || value === null) return false;
  const stats = value as Partial<RaceStats>;
  return (
    typeof stats.finalWpm === "number" &&
    typeof stats.accuracy === "number" &&
    typeof stats.timeMs === "number" &&
    typeof stats.mistakes === "number" &&
    Array.isArray(stats.wpmSamples) &&
    stats.wpmSamples.every((sample) => typeof sample === "number")
  );
}