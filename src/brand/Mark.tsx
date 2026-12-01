import { useId } from "react";

// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// DEED: a solid D with one square cut into it: one ticker, one deed.
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent3)" }} />
          <stop offset="1" style={{ stopColor: "var(--accent)" }} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="15" style={{ fill: "var(--panel3)" }} />
      <path d="M17 14h13.5C41.3 14 50 22.1 50 32s-8.7 18-19.5 18H17z" fill={`url(#d${id})`} />
      <rect x="25" y="26" width="12" height="12" rx="2" style={{ fill: "var(--panel3)" }} />
    </svg>
  );
}
