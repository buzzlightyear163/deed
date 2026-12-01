// The deed: a ticker's proof of ownership, drawn as a black metal card with a hologram.
// Used by the hero, the coin pages, /launch and the registry when FEATURES.deeds is on.

import { useRef, useState, type CSSProperties } from "react";
import { BRAND } from "../../shared/brand";
import { Mark } from "../brand/Mark";
import { deedNo, issued, useRegistry, type Deed } from "../lib/deeds";
import { short } from "../lib/format";
import { useReducedMotion } from "../lib/hooks";
import { SHOT } from "../lib/preview";

function rosette(cx: number, cy: number, r: number, amp: number, lobes: number, phases: number) {
  const out: string[] = [];
  for (let k = 0; k < phases; k++) {
    const ph = (k / phases) * Math.PI * 2;
    const pts: string[] = [];
    const steps = lobes * 10;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const rr = r + amp * Math.sin(lobes * t + ph);
      pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)} ${(cy + rr * Math.sin(t)).toFixed(1)}`);
    }
    out.push(`M${pts.join("L")}Z`);
  }
  return out;
}

// Security microprint behind the card's face, and the lines on the hologram.
const MICRO = rosette(500, 315, 210, 26, 22, 5).concat(rosette(500, 315, 150, 16, 16, 4), rosette(500, 315, 300, 30, 30, 5));
const HOLO = rosette(50, 50, 30, 7, 12, 4).concat(rosette(50, 50, 18, 4, 9, 3));

type CardProps = {
  deed: Deed | null; // an issued deed, or null for an unclaimed ticker
  ticker: string;
  free?: boolean;
  sig?: string | null; // the launch transaction, shown instead of the mint when known
  light?: { x: number; y: number }; // where the light falls, 0..1 (from the tilt)
  className?: string;
};

export function DeedCard({ deed, ticker, free, sig, light, className = "" }: CardProps) {
  const t = (deed?.symbol || ticker || "").toUpperCase();
  const mx = light ? light.x : 0.3;
  const style = { "--mx": mx, "--ha": `${Math.round(mx * 300 + (light?.y ?? 0.4) * 120)}deg` } as CSSProperties;
  const has = !!deed && !free;
  return (
    <div className={`bc-card${free ? " bc-free" : ""} ${className}`} style={style}>
      <svg className="bc-micro" viewBox="0 0 1000 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {MICRO.map((p, k) => (
          <path key={k} d={p} />
        ))}
      </svg>
      <div className="bc-grain" />
      <div className="bc-top">
        <span className="bc-brand">
          <Mark size={18} /> {BRAND.name}
        </span>
        <span className="bc-no mono">{free ? "Unclaimed" : deed ? (deed.no ? deedNo(deed.no) : "Being entered") : "–"}</span>
      </div>
      <div className="bc-mid">
        <div className="bc-ticker" key={t}>
          ${t || "TICKER"}
        </div>
        <div className="bc-only">{free ? "No holder of record yet." : `The only $${t} on ${BRAND.name}`}</div>
      </div>
      <div className="bc-holo" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          {HOLO.map((p, k) => (
            <path key={k} d={p} />
          ))}
        </svg>
      </div>
      <div className="bc-fields">
        <div>
          <span>Holder of record</span>
          <b className="mono">{has ? short(deed!.creator, 4) : "—"}</b>
        </div>
        <div>
          <span>Issued</span>
          <b className="mono">{has ? issued(deed!.createdAt).split(" · ")[0] : "—"}</b>
        </div>
        <div>
          <span>{sig ? "Launch tx" : "Mint"}</span>
          <b className="mono">{has ? short(sig || deed!.mint, 4) : "—"}</b>
        </div>
      </div>
      <div className="bc-sheen" />
    </div>
  );
}

// The card on a stage: it leans toward the pointer, with earlier deeds stacked behind it.
export function TiltCard({ ghosts = true, rest = { rx: 7, ry: -13 }, className = "", ...card }: CardProps & { ghosts?: boolean; rest?: { rx: number; ry: number } }) {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState<{ x: number; y: number } | null>(null);
  const live = !SHOT && !reduced;
  const rx = tilt ? (0.5 - tilt.y) * 12 : rest.rx;
  const ry = tilt ? (tilt.x - 0.5) * 18 : rest.ry;
  return (
    <div
      ref={stage}
      className={`bc-stage${ghosts ? "" : " no-ghosts"} ${className}`}
      onPointerMove={(e) => {
        if (!live || e.pointerType !== "mouse") return;
        const r = stage.current!.getBoundingClientRect();
        setTilt({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
      }}
      onPointerLeave={() => setTilt(null)}
    >
      {ghosts && (
        <>
          <div className="bc-ghost g2" />
          <div className="bc-ghost" />
        </>
      )}
      <div className="bc-tilt" style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        <DeedCard {...card} light={tilt ?? undefined} />
      </div>
    </div>
  );
}

// How many deeds have been issued, live.
export function DeedCount() {
  const { deeds, loaded } = useRegistry();
  return <>{loaded ? deeds.length.toLocaleString("en-US") : "…"}</>;
}
