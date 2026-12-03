import { useEffect, useRef, useState } from "react";
import {
  accuracyPercent,
  applyRaceKey,
  createRaceStats,
  createRaceState,
  RACE_RESULT_KEY,
  rollingWpm,
  startRace,
  type RaceStats,
  type RaceState,
} from "./engine";

export function useTypingEngine(passage: string) {
  const [race, setRace] = useState<RaceState>(createRaceState);
  const raceRef = useRef(race);
  const [countdown, setCountdown] = useState<3 | 2 | 1 | 0 | null>(3);
  const [now, setNow] = useState(0);
  const [wpmSamples, setWpmSamples] = useState<number[]>([]);
  const samplesRef = useRef(wpmSamples);
  const [visibleSpeed, setVisibleSpeed] = useState(0);
  const speedRef = useRef(0);
  const errorSpeedRef = useRef(0);
  const [wobble, setWobble] = useState(false);
  const wobbleTimerRef = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [result, setResult] = useState<RaceStats | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setCountdown(2), 1000));
    timers.push(window.setTimeout(() => setCountdown(1), 2000));
    timers.push(
      window.setTimeout(() => {
        const startedAt = Date.now();
        const nextRace = startRace(raceRef.current, startedAt);
        raceRef.current = nextRace;
        setRace(nextRace);
        const initialSamples = [0];
        samplesRef.current = initialSamples;
        setWpmSamples(initialSamples);
        setNow(startedAt);
        setCountdown(0);
        timers.push(window.setTimeout(() => setCountdown(null), 700));
      }, 3000),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = raceRef.current;
      const tick = Date.now();

      if (current.startedAt !== null) {
        setNow(tick);
        if (current.finishedAt === null) {
          const elapsedSeconds = Math.floor((tick - current.startedAt) / 1000);
          if (elapsedSeconds >= samplesRef.current.length) {
            const samples = [...samplesRef.current];
            while (samples.length <= elapsedSeconds) {
              samples.push(rollingWpm(current.correctTimestamps, tick));
            }
            samplesRef.current = samples;
            setWpmSamples(samples);
          }
        }
      }

      let targetSpeed = 0;
      if (current.startedAt !== null && current.finishedAt === null) {
        if (current.wrongCharacter !== null) {
          targetSpeed = errorSpeedRef.current;
        } else {
          const recentWpm = rollingWpm(current.correctTimestamps, tick);
          const lastActionAt = current.lastCorrectAt ?? current.startedAt;
          const idleFactor = Math.max(0, 1 - Math.max(0, tick - lastActionAt) / 2000);
          targetSpeed = Math.min(1.4, recentWpm / 60) * idleFactor;
        }
      }

      const easedSpeed = speedRef.current + (targetSpeed - speedRef.current) * 0.22;
      speedRef.current = Math.abs(easedSpeed) < 0.005 ? 0 : easedSpeed;
      setVisibleSpeed(speedRef.current);
    }, 100);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === " ") event.preventDefault();
      if (
        event.shiftKey ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        ["Shift", "Control", "Alt", "Meta", "Tab"].includes(event.key) ||
        event.key.startsWith("Arrow")
      ) {
        return;
      }
      if (event.key !== "Backspace" && event.key.length !== 1) return;

      const current = raceRef.current;
      const next = applyRaceKey(current, passage, event.key, Date.now());
      if (next === current) return;

      if (current.wrongCharacter === null && next.wrongCharacter !== null) {
        const reducedSpeed = speedRef.current * 0.3;
        speedRef.current = reducedSpeed;
        errorSpeedRef.current = reducedSpeed;
        setVisibleSpeed(reducedSpeed);
        if (!reducedMotion) {
          setWobble(true);
          if (wobbleTimerRef.current !== null) window.clearTimeout(wobbleTimerRef.current);
          wobbleTimerRef.current = window.setTimeout(() => setWobble(false), 220);
        }
      }

      raceRef.current = next;
      setRace(next);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [passage, reducedMotion]);

  useEffect(() => {
    if (race.finishedAt === null) return;
    const finalStats = createRaceStats(race, samplesRef.current);
    setResult(finalStats);
    try {
      window.sessionStorage.setItem(RACE_RESULT_KEY, JSON.stringify(finalStats));
    } catch {
      // The completed race remains visible even if browser storage is unavailable.
    }
  }, [race]);

  useEffect(
    () => () => {
      if (wobbleTimerRef.current !== null) window.clearTimeout(wobbleTimerRef.current);
    },
    [],
  );

  const currentWpm = race.startedAt === null ? 0 : rollingWpm(race.correctTimestamps, race.finishedAt ?? now);
  const elapsedMs =
    race.startedAt === null ? 0 : Math.max(0, (race.finishedAt ?? now) - race.startedAt);
  const progress = passage.length === 0 ? 0 : race.typed / passage.length;

  return {
    accuracy: accuracyPercent(race),
    countdown,
    currentWpm,
    elapsedMs,
    isFinished: race.finishedAt !== null,
    progress,
    now,
    reducedMotion,
    result,
    startedAt: race.startedAt,
    typed: race.typed,
    visibleSpeed,
    wobble,
    wrongCharacter: race.wrongCharacter,
  };
}
