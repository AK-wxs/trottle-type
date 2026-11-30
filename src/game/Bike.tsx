import type { BikeLook } from "./profile";

function Wheel({ cx, style }: { cx: number; style: BikeLook["wheel"] }) {
  const cy = 118;
  return (
    <g>
      <circle cx={cx} cy={cy} r={26} fill="#0B0F2A" stroke="#1E293B" strokeWidth={8} />
      <circle cx={cx} cy={cy} r={26} fill="none" stroke="#334155" strokeWidth={2} />
      {style === "spokes" &&
        [0, 30, 60, 90, 120, 150].map((a) => (
          <line key={a} x1={cx - 20} y1={cy} x2={cx + 20} y2={cy} stroke="#94A3B8" strokeWidth={1.5} transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
      {style === "solid" && <circle cx={cx} cy={cy} r={18} fill="#475569" stroke="#94A3B8" strokeWidth={2} />}
      {style === "tri" &&
        [0, 120, 240].map((a) => (
          <rect key={a} x={cx - 3} y={cy - 20} width={6} height={20} rx={3} fill="#94A3B8" transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
      <circle cx={cx} cy={cy} r={5} fill="#E2E8F0" />
    </g>
  );
}

export function Bike({ look, className, glow }: { look: BikeLook; className?: string; glow?: boolean }) {
  const id = `b${look.body.slice(1)}${look.decal}`;
  return (
    <svg viewBox="0 0 240 150" className={className} role="img" aria-label="Motorbike">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d="M70 92 L100 70 L160 66 L188 84 L176 100 L92 104 Z" />
        </clipPath>
      </defs>
      {glow && <ellipse cx={120} cy={146} rx={100} ry={6} fill={look.body} opacity={0.35} />}
      <Wheel cx={58} style={look.wheel} />
      <Wheel cx={186} style={look.wheel} />
      {/* frame */}
      <path d="M58 118 L96 96 L150 100 L186 118" stroke="#64748B" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M186 118 L172 70" stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" />
      {/* body */}
      <path d="M70 92 L100 70 L160 66 L188 84 L176 100 L92 104 Z" fill={look.body} />
      <g clipPath={`url(#${id}-clip)`}>
        {look.decal === "stripes" && (
          <>
            <rect x={60} y={80} width={140} height={5} fill="#0B0F2A" opacity={0.7} />
            <rect x={60} y={89} width={140} height={3} fill="#F8FAFC" opacity={0.8} />
          </>
        )}
        {look.decal === "flames" && (
          <path d="M92 104 Q110 84 120 96 Q128 76 140 94 Q150 78 162 92 Q170 82 178 100 Z" fill="#FBBF24" opacity={0.9} />
        )}
        {look.decal === "stars" &&
          [[110, 84], [134, 78], [156, 88], [124, 96]].map(([x, y]) => (
            <path key={`${x}-${y}`} transform={`translate(${x} ${y})`} d="M0 -5 L1.5 -1.5 L5 -1.5 L2.2 1 L3.2 4.5 L0 2.5 L-3.2 4.5 L-2.2 1 L-5 -1.5 L-1.5 -1.5 Z" fill="#F8FAFC" />
          ))}
      </g>
      <path d="M160 66 L172 50 L184 54 L176 72 Z" fill={look.body} opacity={0.85} />
      <rect x={188} y={80} width={8} height={5} rx={2} fill="#FBBF24" />
      {/* rider */}
      <path d="M110 70 L128 40 L150 46 L148 62" stroke="#1E293B" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M150 50 L170 58" stroke="#1E293B" strokeWidth={8} strokeLinecap="round" />
      <path d="M108 72 L124 92" stroke="#1E293B" strokeWidth={10} strokeLinecap="round" />
      <circle cx={136} cy={26} r={15} fill={look.helmet} />
      <path d="M138 22 L151 22 Q152 30 146 32 L138 30 Z" fill="#0B0F2A" opacity={0.85} />
    </svg>
  );
}
