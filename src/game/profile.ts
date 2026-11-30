import { useEffect, useState } from "react";

export const BODY_COLORS = ["#22D3EE", "#F472B6", "#FBBF24", "#A3E635", "#F8FAFC", "#EF4444"] as const;
export const HELMET_COLORS = ["#F8FAFC", "#22D3EE", "#F472B6", "#FBBF24", "#1E293B", "#A78BFA"] as const;
export const WHEEL_STYLES = ["spokes", "solid", "tri"] as const;
export const DECALS = ["none", "stripes", "flames", "stars"] as const;
export const DIFFICULTIES = ["Easy", "Normal", "Hard"] as const;

export type WheelStyle = (typeof WHEEL_STYLES)[number];
export type Decal = (typeof DECALS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface BikeLook {
  body: string;
  wheel: WheelStyle;
  helmet: string;
  decal: Decal;
}

export const DEFAULT_LOOK: BikeLook = { body: "#22D3EE", wheel: "spokes", helmet: "#F8FAFC", decal: "stripes" };

const KEYS = { name: "tt:name", look: "tt:look", difficulty: "tt:difficulty" } as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ({ ...fallback, ...(JSON.parse(raw) as object) } as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveName(name: string) {
  localStorage.setItem(KEYS.name, JSON.stringify(name));
}

/** Browser storage is read after hydration to avoid SSR mismatches. */
export function useProfile() {
  const [name, setName] = useState("Rider");
  const [look, setLookState] = useState<BikeLook>(DEFAULT_LOOK);
  const [difficulty, setDiffState] = useState<Difficulty>("Normal");

  useEffect(() => {
    try {
      const n = localStorage.getItem(KEYS.name);
      if (n) setName(JSON.parse(n) as string);
      const d = localStorage.getItem(KEYS.difficulty);
      if (d) setDiffState(JSON.parse(d) as Difficulty);
    } catch {
      /* ignore */
    }
    setLookState(read(KEYS.look, DEFAULT_LOOK));
  }, []);

  const setLook = (next: BikeLook) => {
    setLookState(next);
    localStorage.setItem(KEYS.look, JSON.stringify(next));
  };
  const setDifficulty = (d: Difficulty) => {
    setDiffState(d);
    localStorage.setItem(KEYS.difficulty, JSON.stringify(d));
  };
  return { name, look, setLook, difficulty, setDifficulty };
}
