import type { BikeLook, Difficulty } from "./profile";

export interface Rival {
  id: string;
  name: string;
  wpm: number;
  color: string;
  look: BikeLook;
}

export const RIVALS: Rival[] = [
  { id: "ravi", name: "Rookie Ravi", wpm: 25, color: "#FB923C", look: { body: "#FB923C", wheel: "solid", helmet: "#FED7AA", decal: "none" } },
  { id: "sana", name: "Street Sana", wpm: 45, color: "#F472B6", look: { body: "#F472B6", wheel: "tri", helmet: "#F8FAFC", decal: "stars" } },
  { id: "priya", name: "Pro Priya", wpm: 70, color: "#A78BFA", look: { body: "#A78BFA", wheel: "spokes", helmet: "#1E293B", decal: "flames" } },
];

export const DIFFICULTY_SCALE: Record<Difficulty, number> = { Easy: 0.75, Normal: 1, Hard: 1.3 };

export function scaledWpm(wpm: number, d: Difficulty) {
  return Math.round(wpm * DIFFICULTY_SCALE[d]);
}
