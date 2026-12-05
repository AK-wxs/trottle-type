import { describe, expect, it } from "vitest";
import {
  accuracyPercent,
  applyRaceKey,
  createRaceStats,
  createRaceState,
  rollingWpm,
  startRace,
} from "./engine";
import { chooseRaceText, PASSAGES } from "./passages";

describe("typing race rules", () => {
  it("moves on to the next letter after a wrong key, with nothing to fix", () => {
    const passage = "abc";
    let race = startRace(createRaceState(), 1000);
    race = applyRaceKey(race, passage, "a", 1100);
    expect(race.typed).toBe(1);
    expect(race.correct).toBe(1);

    const wrong = applyRaceKey(race, passage, "x", 1200);
    expect(wrong.typed).toBe(2);
    expect(wrong.correct).toBe(1);
    expect(wrong.mistakes).toBe(1);
    expect(wrong.wrongIndices).toEqual([1]);

    const finished = applyRaceKey(wrong, passage, "c", 1300);
    expect(finished.typed).toBe(3);
    expect(finished.finishedAt).toBe(1300);
    expect(finished.wrongIndices).toEqual([1]);
  });

  it("ignores Backspace, non-letter keys, and keys before the start or after the finish", () => {
    const passage = "ab";
    const notStarted = createRaceState();
    expect(applyRaceKey(notStarted, passage, "a", 1000)).toBe(notStarted);

    const race = startRace(createRaceState(), 1000);
    expect(applyRaceKey(race, passage, "Backspace", 1100)).toBe(race);
    expect(applyRaceKey(race, passage, "Enter", 1100)).toBe(race);

    const done = applyRaceKey(applyRaceKey(race, passage, "a", 1100), passage, "b", 1200);
    expect(done.finishedAt).toBe(1200);
    expect(applyRaceKey(done, passage, "a", 1300)).toBe(done);
  });

  it("computes rolling WPM from correct characters in the last three seconds", () => {
    expect(rollingWpm([1000, 1500, 2500, 3000], 3000)).toBe(16);
    expect(rollingWpm([1000, 1500, 2500, 3000], 4001)).toBe(12);
  });

  it("does not count wrong keys towards speed", () => {
    const passage = "abcd";
    let race = startRace(createRaceState(), 0);
    race = applyRaceKey(race, passage, "x", 100);
    race = applyRaceKey(race, passage, "y", 200);
    expect(race.typed).toBe(2);
    expect(race.mistakes).toBe(2);
    expect(race.correctTimestamps).toEqual([]);
    expect(rollingWpm(race.correctTimestamps, 300)).toBe(0);
    race = applyRaceKey(race, passage, "c", 400);
    expect(race.correctTimestamps).toEqual([400]);
  });

  it("saves real final speed, accuracy, elapsed time, mistakes, and samples", () => {
    const completed = {
      ...createRaceState(),
      typed: 65,
      correct: 60,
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

  it("builds a long race text from different passages", () => {
    const text = chooseRaceText(3);
    expect(text.length).toBeGreaterThan(150);
    expect(text).toMatch(/^[a-z .,!?]+$/);
    const parts = PASSAGES.filter((passage) => text.includes(passage));
    expect(parts).toHaveLength(3);
  });
});
