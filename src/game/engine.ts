export interface RaceState {
  /** Where the cursor is. Every key moves it forward by one, right or wrong. */
  typed: number;
  /** How many of those keys were the right letter. */
  correct: number;
  /** Positions in the passage that were typed wrong (shown in red). */
  wrongIndices: number[];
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
    correct: 0,
    wrongIndices: [],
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

/**
 * One key press. A wrong letter is counted as a mistake and the cursor still moves on to
 * the next letter, so there is nothing to fix. Backspace and other keys are ignored.
 */
export function applyRaceKey(state: RaceState, passage: string, key: string, at: number): RaceState {
  if (state.startedAt === null || state.finishedAt !== null) return state;
  if (key.length !== 1) return state;

  const isCorrect = key === passage.charAt(state.typed);
  const typed = state.typed + 1;
  return {
    ...state,
    typed,
    correct: isCorrect ? state.correct + 1 : state.correct,
    wrongIndices: isCorrect ? state.wrongIndices : [...state.wrongIndices, state.typed],
    mistakes: isCorrect ? state.mistakes : state.mistakes + 1,
    totalKeystrokes: state.totalKeystrokes + 1,
    correctTimestamps: isCorrect ? [...state.correctTimestamps, at] : state.correctTimestamps,
    lastCorrectAt: isCorrect ? at : state.lastCorrectAt,
    finishedAt: typed >= passage.length ? at : null,
  };
}

export function rollingWpm(correctTimestamps: number[], now: number): number {
  const recent = correctTimestamps.filter((time) => time >= now - 3000 && time <= now).length;
  return (recent / 5) * 20;
}

export function accuracyPercent(state: Pick<RaceState, "correct" | "totalKeystrokes">): number {
  return state.totalKeystrokes === 0 ? 100 : Math.round((state.correct / state.totalKeystrokes) * 100);
}

export function createRaceStats(state: RaceState, wpmSamples: number[]): RaceStats {
  const start = state.startedAt ?? state.finishedAt ?? 0;
  const finish = state.finishedAt ?? start;
  const timeMs = Math.max(0, finish - start);
  const minutes = timeMs / 60_000;
  const finalWpm = minutes === 0 ? 0 : Math.round((state.correct / 5 / minutes) * 10) / 10;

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
