import { useId } from "react";
import type { BikeLook } from "./profile";

const OUT = "#05071A";

function Wheel({ cx, style, speed }: { cx: number; style: BikeLook["wheel"]; speed: number }) {
  const cy = 122;
  const spinDuration = Math.max(0.18, 0.62 - speed * 0.28);
  return (
    <g>
      <circle cx={cx} cy={cy} r={27} fill="#11142E" stroke={OUT} strokeWidth={4} />
      <circle cx={cx} cy={cy} r={21} fill="#1C2148" />
      <g style={speed > 0.01 ? { transformOrigin: `${cx}px ${cy}px`, animation: `wheel-spin ${spinDuration}s linear infinite` } : undefined}>
        {style === "spokes" &&
          [0, 36, 72, 108, 144].map((a) => (
            <rect key={a} x={cx - 1.5} y={cy - 19} width={3} height={38} rx={1.5} fill="#CBD5E1" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
        {style === "solid" && (
          <>
            <circle cx={cx} cy={cy} r={17} fill="#64748B" stroke={OUT} strokeWidth={2} />
            <path d={`M${cx - 12} ${cy - 6} A14 14 0 0 1 ${cx + 6} ${cy - 13}`} stroke="#E2E8F0" strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        )}
        {style === "tri" &&
          [0, 120, 240].map((a) => (
            <path key={a} d={`M${cx} ${cy} L${cx - 7} ${cy - 19} Q${cx} ${cy - 23} ${cx + 7} ${cy - 19} Z`} fill="#F472B6" stroke={OUT} strokeWidth={1.5} transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
      </g>
      <circle cx={cx} cy={cy} r={6} fill="#FBBF24" stroke={OUT} strokeWidth={2} />
    </g>
  );
}

/** Cartoon sport bike with tucked rider. Colors come from `look`; speed drives its motion effects. */
export function Bike({
  look,
  className,
  glow,
  speed = 0,
  wobble = false,
  reducedMotion = false,
}: {
  look: BikeLook;
  className?: string;
  glow?: boolean;
  speed?: number;
  wobble?: boolean;
  reducedMotion?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const fairing = "M62 104 L84 78 L118 70 L150 58 L186 62 L206 82 L198 100 L170 108 L100 112 Z";
  const motionSpeed = Math.max(0, Math.min(1.4, speed));
  return (
    <svg
      viewBox="0 0 250 160"
      className={className}
      role="img"
      aria-label="Motorbike"
      overflow="visible"
      style={wobble && !reducedMotion ? { animation: "bike-wobble 220ms ease-in-out" } : undefined}
    >
      <defs>
        <clipPath id={`${id}c`}><path d={fairing} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`${id}f`}>
          <stop offset="0" stopColor="#FEF3C7" />
          <stop offset="0.4" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#F472B6" stopOpacity="0" />
        </radialGradient>
      </defs>
      {glow && <ellipse cx={125} cy={152} rx={110} ry={7} fill={look.body} opacity={0.45} />}
      <ellipse cx={125} cy={150} rx={96} ry={4} fill="#000" opacity={0.5} />
      {motionSpeed > 0.05 && !reducedMotion && (
        <g
          stroke={look.body}
          strokeLinecap="round"
          opacity={0.7}
          style={{ animation: `speed-streak ${Math.max(0.12, 0.5 - motionSpeed * 0.2)}s linear infinite` }}
        >
          <line x1={-30} y1={72} x2={20} y2={72} strokeWidth={3} />
          <line x1={-50} y1={92} x2={10} y2={92} strokeWidth={2} />
          <line x1={-20} y1={110} x2={25} y2={110} strokeWidth={2.5} />
          <ellipse cx={18} cy={104} rx={22} ry={8} fill={`url(#${id}f)`} stroke="none" style={{ animation: `flame ${Math.max(0.12, 0.32 - motionSpeed * 0.1)}s ease-in-out infinite alternate` }} />
        </g>
      )}
      {/* exhaust */}
      <path d="M34 100 L92 108 L92 116 L36 108 Z" fill="#94A3B8" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <Wheel cx={64} style={look.wheel} speed={motionSpeed} />
      <Wheel cx={196} style={look.wheel} speed={motionSpeed} />
      {/* swingarm + fork */}
      <path d="M64 122 L120 108" stroke={OUT} strokeWidth={9} strokeLinecap="round" />
      <path d="M64 122 L120 108" stroke="#475569" strokeWidth={4} strokeLinecap="round" />
      <path d="M196 122 L180 74" stroke={OUT} strokeWidth={9} strokeLinecap="round" />
      <path d="M196 122 L180 74" stroke="#E2E8F0" strokeWidth={4} strokeLinecap="round" />
      {/* engine */}
      <rect x={110} y={96} width={44} height={22} rx={5} fill="#334155" stroke={OUT} strokeWidth={3} />
      <path d="M118 102 h28 M118 108 h28" stroke="#64748B" strokeWidth={2} />
      {/* fairing */}
      <path d={fairing} fill={look.body} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <g clipPath={`url(#${id}c)`}>
        {look.decal === "stripes" && (
          <>
            <path d="M50 96 L220 70" stroke="#F8FAFC" strokeWidth={7} />
            <path d="M50 106 L220 80" stroke={OUT} strokeWidth={4} />
          </>
        )}
        {look.decal === "flames" && (
          <path d="M60 112 Q90 92 100 100 Q108 76 124 94 Q132 70 148 88 Q160 72 170 92 Q182 80 190 104 Z" fill="#FBBF24" stroke="#EF4444" strokeWidth={2} />
        )}
        {look.decal === "stars" &&
          [[100, 92, 7], [128, 80, 5], [150, 92, 8], [178, 76, 5], [115, 104, 4]].map(([x, y, s]) => (
            <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${(s ?? 5) / 5})`} d="M0 -5 L1.5 -1.5 L5 -1.5 L2.2 1 L3.2 4.5 L0 2.5 L-3.2 4.5 L-2.2 1 L-5 -1.5 L-1.5 -1.5 Z" fill="#F8FAFC" stroke={OUT} strokeWidth={0.6} />
          ))}
        <rect x={40} y={50} width={200} height={70} fill={`url(#${id}g)`} />
      </g>
      {/* number plate */}
      <circle cx={170} cy={88} r={9} fill="#F8FAFC" stroke={OUT} strokeWidth={2.5} />
      <text x={170} y={92} textAnchor="middle" fontSize={11} fontWeight={900} fontFamily="Orbitron, sans-serif" fill={OUT}>7</text>
      {/* windscreen + headlight */}
      <path d="M186 62 L196 46 L208 52 L206 82 Z" fill="#22D3EE" opacity={0.55} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <path d="M200 84 L214 82 L212 92 L198 94 Z" fill="#FEF3C7" stroke={OUT} strokeWidth={2.5} />
      {glow && <path d="M214 86 L260 74 L260 104 Z" fill="#FBBF24" opacity={0.22} />}
      {/* rider: tucked racer */}
      <path d="M96 76 Q120 40 168 48" stroke={OUT} strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d="M96 76 Q120 40 168 48" stroke="#1E293B" strokeWidth={15} strokeLinecap="round" fill="none" />
      <path d="M104 64 Q126 44 160 48" stroke={look.body} strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* leg */}
      <path d="M100 76 L132 88 L118 104" stroke={OUT} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M100 76 L132 88 L118 104" stroke="#1E293B" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x={110} y={100} width={16} height={9} rx={3} fill={look.helmet} stroke={OUT} strokeWidth={2.5} />
      {/* arm */}
      <path d="M156 50 L174 70 L190 62" stroke={OUT} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M156 50 L174 70 L190 62" stroke="#1E293B" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={190} cy={62} r={5} fill={look.helmet} stroke={OUT} strokeWidth={2.5} />
      {/* helmet */}
      <g transform="translate(176 36)">
        <path d="M-18 4 Q-18 -18 2 -18 Q20 -18 20 2 Q20 12 8 14 L-12 14 Q-18 12 -18 4 Z" fill={look.helmet} stroke={OUT} strokeWidth={4} />
        <path d="M2 -6 Q18 -6 18 4 L4 6 Z" fill={OUT} />
        <path d="M6 -4 Q14 -4 15 0" stroke="#22D3EE" strokeWidth={2} strokeLinecap="round" fill="none" />
        <path d="M-12 -8 Q-6 -15 4 -14" stroke="#fff" strokeOpacity={0.7} strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M-18 0 L-4 0" stroke={look.body} strokeWidth={4} />
      </g>
    </svg>
  );
}
