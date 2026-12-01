import { useId } from "react";

// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// DEED: a deed on ink, its ticker line engraved, sealed in antique gold at the corner.

function scallop(cx: number, cy: number, r: number, lobes: number, depth: number) {
  const pts: string[] = [];
  const steps = lobes * 8;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r + depth * Math.cos(lobes * t);
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(2)} ${(cy + rr * Math.sin(t)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}
const SEAL = scallop(42.5, 44.5, 11, 16, 0.7);

export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent2)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--brand)" }} />
          <stop offset="1" style={{ stopColor: "var(--brand2)" }} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="15" style={{ fill: "var(--panel3)" }} />
      <rect x="15.5" y="9.5" width="28" height="38" rx="2.5" style={{ fill: "var(--accent3)" }} />
      <rect x="20.5" y="16.5" width="15" height="3.6" rx="1.2" style={{ fill: "var(--panel3)" }} />
      <rect x="20.5" y="24" width="18" height="1.9" rx=".9" style={{ fill: "var(--panel3)", fillOpacity: 0.45 }} />
      <rect x="20.5" y="29" width="12" height="1.9" rx=".9" style={{ fill: "var(--panel3)", fillOpacity: 0.45 }} />
      <path d={SEAL} fill={`url(#s${id})`} style={{ stroke: "var(--panel3)" }} strokeWidth="1.6" />
      <circle cx="42.5" cy="44.5" r="6" fill="none" style={{ stroke: "var(--accent3)", strokeOpacity: 0.7 }} strokeWidth="1.3" />
    </svg>
  );
}
