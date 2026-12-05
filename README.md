# 🏍️ Throttle Type

**Your fingers are the engine.** Throttle Type is a neon night-highway typing race. The faster and more accurately you type, the faster your bike goes. Make a mistake and your bike stumbles. Race three rivals, climb the podium, and see exactly where you sped up and slowed down.

**Play it live:** https://throttle-type.lovable.app

![The race screen: a custom bike on a hilly neon road, rivals alongside, and big scrolling text to type](docs/screenshots/race.png)

## Features

- **Typing is the throttle.** Your bike's speed follows your live words-per-minute. Stop typing and the bike slows to a halt.
- **Mistakes cost you.** A wrong letter turns red and the cursor moves straight on to the next letter, with no Backspace needed. Your bike stumbles, wobbles and slows down, then recovers.
- **Race three rivals.** Rookie Ravi (about 25 WPM), Street Sana (about 45 WPM) and Pro Priya (about 70 WPM). Each one surges and slips like a real typist. Pick **Easy**, **Normal** or **Hard** to change how fast they go.
- **A long race on a curvy track.** The camera follows your bike over rolling hills while the city scrolls past. The finish line only appears when you get close.
- **Big, easy-to-read text.** Only a few words show at a time, with the current letter always in the centre.
- **Build your own bike.** Choose the body colour, wheels, helmet and decals in the garage. Your choices are saved in your browser.
- **Real results.** See the podium, your WPM, accuracy, time, mistakes, and a chart of your speed over the whole race.
- **Reduced motion support.** Wobble, speed streaks and flashes switch off if your device asks for less motion.

## How it looks

| Landing | Garage |
| --- | --- |
| ![Landing page: type your name to start the engine](docs/screenshots/landing.png) | ![Garage: customise your bike's colours, wheels, helmet and decals](docs/screenshots/garage.png) |

| Starting grid | Results |
| --- | --- |
| ![Starting grid with the player and three rivals, plus difficulty choice](docs/screenshots/grid.png) | ![Results: podium, stats and speed-over-the-race chart](docs/screenshots/results.png) |

## How to play

1. Type your name on the landing page and press **Enter** to start the engine.
2. Customise your bike in the **Garage**.
3. On the **Starting grid**, choose a difficulty and press **Start race**.
4. Wait for the 3-2-1-GO lights, then type the text on screen. The highlighted letter is the one to type next.
5. Cross the finish line to see your **Results**.

## How it works

- **Speed.** Your speed is based on the correct letters you typed in the last 3 seconds (rolling WPM). Speed fades to zero if you stop typing for about 2 seconds, and drops sharply after a wrong key.
- **Progress.** Every key moves the cursor forward by one letter, right or wrong. The race ends when you reach the last letter.
- **Accuracy and WPM.** Accuracy is correct keystrokes divided by all keystrokes. Final WPM counts correct letters only.
- **Rivals.** Each rival has a fixed base speed that is scaled by the difficulty (Easy 0.75×, Normal 1×, Hard 1.3×) with a gentle wave added on top. Because the waves are fixed, the race screen and the results page always agree on the finishing order.
- **Results.** When you finish, your stats and the finishing order are saved in `sessionStorage` and read back on the results page.

## Tech stack

- [TanStack Start](https://tanstack.com/start) and [TanStack Router](https://tanstack.com/router) with [React 19](https://react.dev) and TypeScript
- [Tailwind CSS v4](https://tailwindcss.com) for styling
- [Vite](https://vite.dev) for the dev server and build
- [Vitest](https://vitest.dev) for tests
- Hand-drawn SVG bikes and an HTML/CSS/SVG race scene, with no game engine needed

## Getting started

You need [Node.js](https://nodejs.org) (or [Bun](https://bun.sh)) installed.

```sh
git clone https://github.com/AK-wxs/trottle-type.git
cd trottle-type
npm install
npm run dev
```

Then open the local address shown in the terminal.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm test` | Run the tests |
| `npm run lint` | Check the code style |

## Project structure

```
src/
├── routes/            # One file per page
│   ├── index.tsx      # Landing: type your name
│   ├── garage.tsx     # Customise your bike
│   ├── grid.tsx       # Starting grid and difficulty
│   ├── race.tsx       # The race
│   └── results.tsx    # Podium, stats and speed chart
└── game/              # Game logic and race visuals
    ├── engine.ts          # Typing rules, WPM and accuracy (pure, tested)
    ├── useTypingEngine.ts # React hook: countdown, keys, speed, finish
    ├── rivals.ts          # The three rivals and difficulty scaling
    ├── rivalSim.ts        # Rival movement and finishing order
    ├── passages.ts        # Sentences used to build each race
    ├── RaceScene.tsx      # Full-screen chase-camera track
    ├── TypingLine.tsx     # Big scrolling text line
    ├── Bike.tsx           # The customisable SVG bike
    ├── MiniMap.tsx        # Progress strip at the top
    ├── TrafficLight.tsx   # 3-2-1-GO lights
    └── profile.ts         # Saved name, bike look and difficulty
```

## Ideas for the future

- Engine sound that rises with your speed
- Online multiplayer races against friends
- More tracks and themes, such as a desert sunset or a rainy city
- Unlockable bike parts earned by winning races
- A mobile-friendly layout with an on-screen keyboard

## Built with

Designed and built with vibe coding using [Lovable](https://lovable.dev) and [Claude](https://claude.ai).

## Author

[Aarthi Kamble](https://github.com/AK-wxs)
