// The deed: a ticker's certificate of ownership, drawn like an engraved document with a seal.
// Used by the hero, the coin pages and the registry when FEATURES.deeds is on. Colors come from the theme.

import type { ReactNode } from "react";
import { BRAND } from "../../shared/brand";
import { deedNo, issued, useRegistry, type Deed } from "../lib/deeds";
import { short } from "../lib/format";

const W = 1000;
const H = 640;

// A point on a rounded rectangle's outline, with its outward normal, at distance s along it.
function rrPath(inset: number, rc: number) {
  const x0 = inset,
    y0 = inset,
    x1 = W - inset,
    y1 = H - inset;
  const sw = x1 - x0 - 2 * rc,
    sh = y1 - y0 - 2 * rc,
    arc = (Math.PI / 2) * rc;
  const segs = [sw, arc, sh, arc, sw, arc, sh, arc];
  const P = segs.reduce((a, b) => a + b, 0);
  const at = (s: number): [number, number, number, number] => {
    let u = ((s % P) + P) % P;
    let i = 0;
    while (u > segs[i]) u -= segs[i++];
    const corner = (cx: number, cy: number, a0: number) => {
      const a = a0 + u / rc;
      return [cx + rc * Math.cos(a), cy + rc * Math.sin(a), Math.cos(a), Math.sin(a)] as [number, number, number, number];
    };
    switch (i) {
      case 0:
        return [x0 + rc + u, y0, 0, -1];
      case 1:
        return corner(x1 - rc, y0 + rc, -Math.PI / 2);
      case 2:
        return [x1, y0 + rc + u, 1, 0];
      case 3:
        return corner(x1 - rc, y1 - rc, 0);
      case 4:
        return [x1 - rc - u, y1, 0, 1];
      case 5:
        return corner(x0 + rc, y1 - rc, Math.PI / 2);
      case 6:
        return [x0, y1 - rc - u, -1, 0];
      default:
        return corner(x0 + rc, y0 + rc, Math.PI);
    }
  };
  return { P, at };
}

// Interlaced waves running around the border: the guilloché band of a banknote.
function band(inset: number, rc: number, amp: number, wave: number, phases: number) {
  const { P, at } = rrPath(inset, rc);
  const n = Math.round(P / wave);
  const steps = n * 9;
  const out: string[] = [];
  for (let k = 0; k < phases; k++) {
    const ph = (k / phases) * Math.PI * 2;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const s = (i / steps) * P;
      const [x, y, nx, ny] = at(s);
      const o = amp * Math.sin((s / P) * n * Math.PI * 2 + ph);
      pts.push(`${(x + nx * o).toFixed(1)} ${(y + ny * o).toFixed(1)}`);
    }
    out.push(`M${pts.join("L")}Z`);
  }
  return out;
}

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

const OUTER = band(36, 26, 9, 30, 3);
const INNER = band(58, 14, 3, 14, 2);
const CORNERS = [
  [72, 72],
  [W - 72, 72],
  [72, H - 72],
  [W - 72, H - 72],
].flatMap(([x, y]) => rosette(x, y, 10, 5, 9, 3));

export function DeedFrame() {
  return (
    <svg className="deed-frame" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id="deed-sec" width="48" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 3.5 C 8 0.5, 16 0.5, 24 3.5 S 40 6.5, 48 3.5" fill="none" className="deed-sec" />
        </pattern>
      </defs>
      <rect x="66" y="66" width={W - 132} height={H - 132} fill="url(#deed-sec)" />
      <rect x="16" y="16" width={W - 32} height={H - 32} rx="34" className="deed-hair" />
      {OUTER.map((d, i) => (
        <path key={`o${i}`} d={d} className="deed-band" />
      ))}
      <rect x="50" y="50" width={W - 100} height={H - 100} rx="18" className="deed-hair" />
      {INNER.map((d, i) => (
        <path key={`i${i}`} d={d} className="deed-band thin" />
      ))}
      <rect x="66" y="66" width={W - 132} height={H - 132} rx="8" className="deed-hair" />
      {CORNERS.map((d, i) => (
        <path key={`c${i}`} d={d} className="deed-band corner" />
      ))}
    </svg>
  );
}

const SEAL_EDGE = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 480; i++) {
    const t = (i / 480) * Math.PI * 2;
    const r = 95 + 3 * Math.cos(40 * t);
    pts.push(`${(100 + r * Math.cos(t)).toFixed(2)} ${(100 + r * Math.sin(t)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();
const SEAL_ROSE = rosette(100, 100, 45, 9, 14, 4);
const SEAL_ROSE2 = rosette(100, 100, 29, 4, 10, 3);

// The seal: antique gold, an engraved rosette that turns slowly, and the registry's words around it.
export function Seal({ className = "", spin = true, label }: { className?: string; spin?: boolean; label?: string }) {
  const words = label ?? `ONE TICKER · ONE DEED · ENTERED IN THE ${BRAND.name} REGISTRY · `;
  return (
    <svg className={`seal ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient id="seal-g" cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" style={{ stopColor: "var(--accent3)" }} />
          <stop offset="0.32" style={{ stopColor: "var(--accent)" }} />
          <stop offset="0.62" style={{ stopColor: "var(--brand)" }} />
          <stop offset="1" style={{ stopColor: "var(--brand2)" }} />
        </radialGradient>
        <path id="seal-text" d="M100,100 m-73,0 a73,73 0 1,1 146,0 a73,73 0 1,1 -146,0" />
      </defs>
      <path d={SEAL_EDGE} fill="url(#seal-g)" className="seal-edge" />
      <circle cx="100" cy="100" r="84" className="seal-line" />
      <circle cx="100" cy="100" r="62" className="seal-line" />
      <text className="seal-words">
        <textPath href="#seal-text" startOffset="0" textLength={456} lengthAdjust="spacing">
          {words}
        </textPath>
      </text>
      <g className={spin ? "seal-rose spin" : "seal-rose"}>
        {SEAL_ROSE.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g className="seal-rose2">
        {SEAL_ROSE2.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <text x="100" y="101" className="seal-d" textAnchor="middle" dominantBaseline="central">
        {BRAND.name.charAt(0)}
      </text>
    </svg>
  );
}

type Props = {
  deed?: Deed | null; // an issued deed
  ticker: string; // shown when the deed is unissued
  sig?: string | null; // the launch transaction, when the registry has it
  action?: ReactNode; // a button on an unissued deed
  spin?: boolean;
  className?: string;
};

export function DeedCertificate({ deed, ticker, sig, action, spin = true, className = "" }: Props) {
  const t = (deed?.symbol || ticker || "").toUpperCase();
  const open = !deed;
  return (
    <div className={`deed ${open ? "deed-open" : ""} ${className}`}>
      <DeedFrame />
      <div className="deed-body">
        <div className="deed-top">
          <span>{deed ? (deed.no ? deedNo(deed.no) : "Being entered") : "Unissued"}</span>
          <span className="deed-kind">Deed of ticker</span>
          <span>Raydium LaunchLab</span>
        </div>
        <div className="deed-ticker" key={t}>
          <span className="deed-dollar">$</span>
          {t || "TICKER"}
        </div>
        <div className="deed-only">
          {open ? (
            <>No holder of record. This ticker is free on {BRAND.name}.</>
          ) : (
            <>
              The only ${t} on {BRAND.name}
            </>
          )}
        </div>
        <dl className="deed-fields">
          <div>
            <dt>Holder of record</dt>
            <dd className="mono">{deed ? short(deed.creator, 5) : "—"}</dd>
          </div>
          <div>
            <dt>Issued</dt>
            <dd className="mono">
              {deed ? (
                <>
                  <span className="iss-l">{issued(deed.createdAt)}</span>
                  <span className="iss-s">{issued(deed.createdAt).split(" · ")[0]}</span>
                </>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div>
            <dt>Mint</dt>
            <dd className="mono">{deed ? short(deed.mint, 5) : "—"}</dd>
          </div>
          <div>
            <dt>Launch tx</dt>
            <dd className="mono">{sig ? short(sig, 5) : deed ? "On Solscan" : "—"}</dd>
          </div>
        </dl>
        {action && <div className="deed-action">{action}</div>}
      </div>
      <Seal className={open ? "seal-open" : ""} spin={spin && !open} />
    </div>
  );
}

// How many deeds have been issued, live.
export function DeedCount() {
  const { deeds, loaded } = useRegistry();
  return <>{loaded ? deeds.length.toLocaleString("en-US") : "…"}</>;
}
