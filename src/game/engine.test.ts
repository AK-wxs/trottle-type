import { describe, expect, it } from "vitest";
import {
  accuracyPercent,
  applyRaceKey,
  createRaceStats,
  createRaceState,
  rollingWpm,
  startRace,
} from "./engine";
import { PASSAGES } from "./passages";

describe("typing race rules", () => {
  it("keeps progress blocked until Backspace clears a wrong character", () => {
    const passage = "ab";
    let race = startRace(createRaceState(), 1000);
    race = applyRaceKey(race, passage, "a", 1100);
    expect(race.typed).toBe(1);
    expect(applyRaceKey(race, passage, "Backspace", 1150)).toBe(race);

    const wrong = applyRaceKey(race, passage, "x", 1200);
    expect(wrong.wrongCharacter).toBe("x");
    expect(wrong.mistakes).toBe(1);
    expect(applyRaceKey(wrong, passage, "b", 1250)).toBe(wrong);

    const cleared = applyRaceKey(wrong, passage, "Backspace", 1300);
    expect(cleared.wrongCharacter).toBeNull();
    const finished = applyRaceKey(cleared, passage, "b", 1400);
    expect(finished.typed).toBe(2);
    expect(finished.finishedAt).toBe(1400);
  });

  it("computes rolling WPM from correct characters in the last three seconds", () => {
    expect(rollingWpm([1000, 1500, 2500, 3000], 3000)).toBe(16);
    expect(rollingWpm([1000, 1500, 2500, 3000], 4001)).toBe(12);
  });

  it("saves real final speed, accuracy, elapsed time, mistakes, and samples", () => {
    const completed = {
      ...createRaceState(),
      typed: 60,
      mistakes: 5,
      totalKeystrokes: 65,
      startedAt: 1000,
      finishedAt: 61000,
    };
    expect(accuracyPercent(completed)).toBe(92);
    expect(createRaceStats(completed, [0, 12, 16])).toEqual({
      finalWpm: 12,
      accuracy: 92,
      timeMs: 60000,
      mistakes: 5,
      wpmSamples: [0, 12, 16],
    });
  });

  it("offers at least ten lowercase passages between 60 and 90 characters", () => {
    expect(PASSAGES.length).toBeGreaterThanOrEqual(10);
    for (const passage of PASSAGES) {
      expect(passage.length).toBeGreaterThanOrEqual(60);
      expect(passage.length).toBeLessThanOrEqual(90);
      expect(passage).toBe(passage.toLowerCase());
      expect(passage).toMatch(/^[a-z .,!?]+$/);
    }
  });
});