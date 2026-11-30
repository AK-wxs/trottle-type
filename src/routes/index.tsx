import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type MouseEvent } from "react";
import { saveName } from "@/game/profile";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Throttle Type — Start your engine" },
      { name: "description", content: "Type your name to start the engine and race down a neon night highway." },
      { property: "og:title", content: "Throttle Type — Start your engine" },
      { property: "og:description", content: "A neon typing race on motorbikes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [starting, setStarting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const move = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--x", `${e.clientX}px`);
    el.style.setProperty("--y", `${e.clientY}px`);
  };

  const start = () => {
    const n = name.trim();
    if (!n || starting) return;
    saveName(n);
    setStarting(true);
    setTimeout(() => navigate({ to: "/garage" }), 900);
  };

  return (
    <div
      ref={ref}
      onMouseMove={move}
      onClick={() => inputRef.current?.focus()}
      className={`relative flex min-h-screen cursor-none items-center justify-center overflow-hidden bg-night ${starting ? "animate-engine" : ""}`}
      style={{ ["--x" as string]: "50vw", ["--y" as string]: "45vh" }}
    >
      {/* hidden-in-darkness scene */}
      <div className="absolute inset-0 [perspective:400px]">
        <div
          className="absolute -bottom-10 left-1/2 h-[70vh] w-[160vw] -translate-x-1/2 origin-bottom bg-asphalt [transform:rotateX(62deg)]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 49.4%, var(--warning) 49.4%, var(--warning) 50.6%, transparent 50.6%), linear-gradient(transparent 50%, var(--asphalt) 50%), linear-gradient(90deg, transparent 8%, var(--primary) 8%, var(--primary) 8.5%, transparent 8.5%, transparent 91.5%, var(--primary) 91.5%, var(--primary) 92%, transparent 92%)",
            backgroundSize: "100% 80px, 100% 80px, 100% 100%",
            backgroundBlendMode: "normal",
            animation: "road-move 0.8s linear infinite",
          }}
        />
      </div>
      <h1 className="absolute top-[18vh] font-display text-5xl font-black tracking-[0.2em] text-primary text-glow sm:text-7xl">
        THROTTLE TYPE
      </h1>
      {/* darkness mask with headlight hole */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 260px at var(--x) var(--y), transparent 0%, color-mix(in oklab, var(--night) 60%, transparent) 45%, color-mix(in oklab, var(--night) 78%, transparent) 75%)",
        }}
      />
      <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
        <p className="font-mono text-sm text-muted-foreground sm:text-lg">
          {starting ? "Engine started…" : "Type your name to start the engine"}
          {!starting && <span className="animate-blink text-primary">_</span>}
        </p>
        <label className="relative block">
          <span className="sr-only">Your name</span>
          <input
            ref={inputRef}
            autoFocus
            maxLength={16}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && start()}
            className="absolute inset-0 h-full w-full cursor-none opacity-0"
            autoComplete="off"
            enterKeyHint="go"
          />
          <span className="block min-h-16 font-mono text-4xl font-semibold text-secondary text-glow sm:text-6xl">
            {name}
            <span className="animate-blink text-primary">|</span>
          </span>
        </label>
        {name.trim() && !starting && <p className="font-display text-xs tracking-widest text-muted-foreground">PRESS ENTER ↵</p>}
      </div>
      <span
        className="pointer-events-none absolute z-20 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-warning shadow-[0_0_20px_var(--warning)]"
        style={{ left: "var(--x)", top: "var(--y)" }}
      />
    </div>
  );
}
