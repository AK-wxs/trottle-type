import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Bike } from "@/game/Bike";
import { Keycap } from "@/components/Keycap";
import { BODY_COLORS, DECALS, HELMET_COLORS, WHEEL_STYLES, useProfile } from "@/game/profile";

export const Route = createFileRoute("/garage")({
  head: () => ({
    meta: [
      { title: "Garage — Throttle Type" },
      { name: "description", content: "Customize your motorbike: body, wheels, helmet and decals." },
      { property: "og:title", content: "Garage — Throttle Type" },
      { property: "og:description", content: "Customize your race bike." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Garage,
});

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[140px_1fr] sm:items-center">
      <h3 className="font-display text-xs tracking-[0.25em] text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  );
}

function Garage() {
  const { name, look, setLook } = useProfile();
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-8">
      <header className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-bold tracking-widest text-primary text-glow">GARAGE</h1>
        <p className="font-mono text-sm text-muted-foreground">
          Rider: <span className="text-secondary">{name}</span>
        </p>
      </header>

      <section className="relative mt-6 flex h-80 items-end justify-center sm:h-96">
        <div className="absolute inset-x-0 top-0 mx-auto h-full w-2/3 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_25%,transparent),transparent_70%)]" />
        <div className="absolute bottom-4 h-24 w-80 [perspective:600px] sm:w-[28rem]">
          <div
            className="size-full rounded-full border-2 border-primary/50 bg-[repeating-conic-gradient(var(--card)_0_15deg,var(--muted)_15deg_30deg)] shadow-neon"
            style={{ transform: "rotateX(70deg)", animation: "spin-slow 12s linear infinite" }}
          />
        </div>
        <Bike look={look} glow className="relative z-10 mb-14 w-80 sm:w-[26rem]" />
      </section>

      <section className="mt-6 space-y-6 rounded-2xl border border-border bg-card/60 p-5">
        <Row title="BODY">
          {BODY_COLORS.map((c) => (
            <Keycap key={c} label={`Body ${c}`} selected={look.body === c} onClick={() => setLook({ ...look, body: c })}>
              <span className="size-5 rounded-full" style={{ background: c }} />
            </Keycap>
          ))}
        </Row>
        <Row title="WHEELS">
          {WHEEL_STYLES.map((w) => (
            <Keycap key={w} label={`Wheels ${w}`} selected={look.wheel === w} onClick={() => setLook({ ...look, wheel: w })}>
              {w}
            </Keycap>
          ))}
        </Row>
        <Row title="HELMET">
          {HELMET_COLORS.map((c) => (
            <Keycap key={c} label={`Helmet ${c}`} selected={look.helmet === c} onClick={() => setLook({ ...look, helmet: c })}>
              <span className="size-5 rounded-full border border-border" style={{ background: c }} />
            </Keycap>
          ))}
        </Row>
        <Row title="DECAL">
          {DECALS.map((d) => (
            <Keycap key={d} label={`Decal ${d}`} selected={look.decal === d} onClick={() => setLook({ ...look, decal: d })}>
              {d}
            </Keycap>
          ))}
        </Row>
      </section>

      <Link to="/grid" className="keycap mx-auto mt-8 rounded-xl border border-primary bg-primary px-8 py-4 font-display font-bold tracking-widest text-primary-foreground">
        GO TO THE GRID →
      </Link>
    </main>
  );
}
