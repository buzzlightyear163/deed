// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// DEED: four slots, one of them taken. One ticker, one deed. Same mark as the X profile (grafik/cfg.json).
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  const box = { stroke: "var(--accent)", fill: "none" } as const;
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="3" y="3" width="58" height="58" rx="15" style={{ fill: "var(--panel3)" }} />
      <rect x="15" y="15" width="15" height="15" rx="3.5" strokeWidth="3" style={box} />
      <rect x="34" y="15" width="15" height="15" rx="3.5" strokeWidth="3" style={box} />
      <rect x="15" y="34" width="15" height="15" rx="3.5" strokeWidth="3" style={box} />
      <rect x="33" y="33" width="17" height="17" rx="4" style={{ fill: "var(--accent)" }} />
    </svg>
  );
}
