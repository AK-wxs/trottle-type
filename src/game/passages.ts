export const PASSAGES = [
  "the little red bike raced beneath the glowing signs of the city.",
  "a quick rider followed the yellow line through the midnight rain.",
  "we drift past the old bridge as bright neon lights bloom ahead.",
  "the engine hummed softly while the empty highway stretched on.",
  "silver wheels flashed as the racers swept around the final bend.",
  "under the violet sky we chased the sunrise beyond the harbor.",
  "the steady rhythm of each keystroke carried us toward the finish.",
  "bright shop windows streaked by as the motorcycle gained speed.",
  "the road curved gently past the quiet park and railway station.",
  "a cool breeze followed the rider through the sleeping downtown.",
  "our headlights danced across the road beneath the evening stars.",
  "the last corner opened wide into a straight road to the finish.",
] as const;

export function choosePassage(random = Math.random): string {
  const index = Math.floor(random() * PASSAGES.length);
  return PASSAGES[index] ?? PASSAGES[0] ?? "the road leads onward beneath the city lights";
}

/** A longer race: several different passages joined into one text. */
export function chooseRaceText(count = 3, random = Math.random): string {
  const pool: string[] = [...PASSAGES];
  const picked: string[] = [];
  while (picked.length < count && pool.length > 0) {
    const index = Math.floor(random() * pool.length);
    picked.push(pool.splice(index, 1)[0] ?? "");
  }
  return picked.join(" ");
}
