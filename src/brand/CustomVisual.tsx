// DEED's hero: ask whether a ticker is free and the deed answers.
// Idle, it turns through the latest deeds issued here, as black metal cards. Typed, it shows the deed that holds
// the ticker, or an unclaimed card with a button to claim it. Reads /api/coins, the same registry /launch checks.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TiltCard } from "../components/Deed";
import { cleanTicker, deedNo, useRegistry, useTickerCheck, type Deed } from "../lib/deeds";
import { useReducedMotion, useVisible } from "../lib/hooks";
import { SHOT } from "../lib/preview";
import { BRAND } from "../../shared/brand";

export default function CustomVisual({ className = "" }: { className?: string }) {
  const d = useDesk();
  return (
    <div ref={d.vis.ref} className={`deedvis bc ${className}`}>
      <Ask d={d} />
      <TiltCard deed={d.deed} ticker={d.ticker} free={d.free} />
      <Foot d={d} />
    </div>
  );
}

// ── shared: the question, the answer and which deed to show ──
function useDesk() {
  const { deeds, byMint, loaded } = useRegistry();
  const vis = useVisible<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [q, setQ] = useState("");
  const check = useTickerCheck(q);
  const newest = useMemo(() => [...deeds].reverse().slice(0, 8), [deeds]);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (q || SHOT || reduced || !vis.visible || newest.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % newest.length), 4800);
    return () => clearInterval(t);
  }, [q, reduced, vis.visible, newest.length]);

  let deed: Deed | null = null;
  let ticker = "";
  if (check.state === "idle") {
    deed = newest[i % Math.max(1, newest.length)] ?? null;
    ticker = deed?.symbol.toUpperCase() ?? "";
  } else {
    ticker = check.ticker;
    const by = check.status?.by;
    if (check.state === "taken" && by) deed = byMint.get(by.mint) ?? null;
    if (check.state === "checking") deed = deeds.find((d) => d.symbol.toUpperCase() === check.ticker) ?? null;
  }
  const free = check.state === "free" || (check.state === "idle" && loaded && !deeds.length);
  return { deeds, newest, loaded, q, setQ, check, deed: free ? null : deed, ticker: ticker || (free ? check.ticker || "YOURS" : ""), free, i, vis, reduced };
}

type Desk = ReturnType<typeof useDesk>;

function Ask({ d, big }: { d: Desk; big?: boolean }) {
  const { check, newest, q, setQ } = d;
  const ph = newest[0]?.symbol.toUpperCase() ?? "TICKER";
  return (
    <form className={`dq${big ? " dq-big" : ""}`} onSubmit={(e) => e.preventDefault()} role="search">
      <label className="dq-in">
        <span className="dq-w">Is</span>
        <span className="dq-d">$</span>
        <input
          value={q}
          onChange={(e) => setQ(cleanTicker(e.target.value))}
          placeholder={ph}
          aria-label="Ticker"
          spellCheck={false}
          autoComplete="off"
          maxLength={10}
          style={{ width: `${Math.max(3, (q || ph).length) * 0.68 + 0.3}em` }}
        />
        <span className="dq-w">free?</span>
      </label>
      <span className={`dq-a s-${check.state}`}>
        {check.state === "idle" && "Latest deeds"}
        {check.state === "checking" && "Checking…"}
        {check.state === "error" && "Registry unreachable"}
        {check.state === "free" && (
          <>
            <i /> Free
          </>
        )}
        {check.state === "taken" && (
          <>
            <i /> Taken{d.deed ? ` · ${deedNo(d.deed.no)}` : ""}
          </>
        )}
      </span>
    </form>
  );
}

function Foot({ d }: { d: Desk }) {
  const { check, newest, i } = d;
  const outside = check.status?.outside;
  if (check.state === "free")
    return (
      <div className="dq-foot">
        <Link to={`/launch?ticker=${check.ticker}`} className="btn-primary">
          Claim ${check.ticker} <span aria-hidden="true">→</span>
        </Link>
        {outside && outside.coins > 0 && (
          <span className="dq-out">
            <i /> Also trades outside {BRAND.name} · {outside.coins} coin{outside.coins === 1 ? "" : "s"} on Solana
          </span>
        )}
      </div>
    );
  if (outside && outside.coins > 0)
    return (
      <div className="dq-foot">
        <span className="dq-out">
          <i /> ${check.ticker} also trades outside {BRAND.name} · {outside.coins} coin{outside.coins === 1 ? "" : "s"} on Solana
        </span>
      </div>
    );
  if (check.state === "idle" && newest.length > 1)
    return (
      <div className="dq-foot">
        <span className="dq-dots" aria-hidden="true">
          {newest.map((x, k) => (
            <b key={x.mint} className={k === i % newest.length ? "on" : ""} />
          ))}
        </span>
      </div>
    );
  return <div className="dq-foot" />;
}
