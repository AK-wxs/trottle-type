# Typing Race Gameplay

## Build
- Add a passage list and testable, UI-independent race rules in `src/game/`.
- Add a React hook for countdown, keyboard input, live WPM/accuracy/time, speed response, finish state, and session results.
- Connect the race screen to one player bike and live passage progress; keep the existing scene style and omit rivals.
- Replace sample result values with saved race stats and a simple speed-over-time chart.
- Add focused tests for typing rules and stats, then verify the race and results flow in the preview.

## Technical details
- Keep game rules and hooks in `src/game/`; persist a finished run in `sessionStorage` only.
- Respect reduced-motion settings for wobble and speed effects.