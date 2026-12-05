import { useMemo } from "react";

const FADE = "linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)";

/**
 * One big line of text. The current letter always sits in the middle and the text slides
 * past it, so only a few words are visible at a time.
 */
export function TypingLine({
  text,
  typed,
  wrongIndices,
}: {
  text: string;
  typed: number;
  wrongIndices: number[];
}) {
  const wrong = useMemo(() => new Set(wrongIndices), [wrongIndices]);

  return (
    <div
      className="rounded-2xl border border-primary/30 bg-night/80 shadow-neon"
      role="img"
      aria-label={`Typing text. ${typed} of ${text.length} letters typed.`}
    >
      <div
        className="relative h-[1.9em] overflow-hidden font-mono text-[clamp(28px,4.2vw,56px)] font-semibold leading-[1.9em]"
        style={{ maskImage: FADE, WebkitMaskImage: FADE }}
      >
        <div
          className="absolute left-1/2 top-0 whitespace-pre transition-transform duration-100 ease-out"
          style={{ transform: `translateX(${-(typed + 0.5)}ch)` }}
        >
          {Array.from(text).map((character, index) => {
            let className = "text-foreground/45";
            if (index < typed) {
              className = wrong.has(index)
                ? "rounded-sm bg-destructive/25 text-destructive underline decoration-2 underline-offset-4"
                : "text-primary text-glow";
            } else if (index === typed) {
              className = "rounded-sm bg-warning text-night";
            }
            return (
              <span key={index} className={className}>
                {character}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
