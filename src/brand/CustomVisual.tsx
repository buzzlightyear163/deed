// DEED's hero: the registry desk. Ask whether a ticker is free and the deed answers.
// Idle, it turns through the latest deeds issued here. Typed, it shows the deed that holds the ticker,
// or an unissued deed with a button to claim it. Reads /api/coins, the same registry /launch checks.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DeedCertificate } from "../components/Deed";
import { cleanTicker, deedNo, useRegistry, useTickerCheck, type Deed } from "../lib/deeds";
import { useReducedMotion, useVisible } from "../lib/hooks";
import { SHOT } from "../lib/preview";
import { BRAND } from "../../shared/brand";

export default function CustomVisual({ className = "" }: { className?: string }) {
  const { deeds, byMint, loaded } = useRegistry();
  const { ref, visible } = useVisible<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [q, setQ] = useState("");
  const check = useTickerCheck(q);
  const newest = useMemo(() => [...deeds].reverse().slice(0, 8), [deeds]);
  const [i, setI] = useState(0);

  // Idle: turn through the newest deeds.
  useEffect(() => {
    if (q || SHOT || reduced || !visible || newest.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % newest.length), 4600);
    return () => clearInterval(t);
  }, [q, reduced, visible, newest.length]);

  let deed: Deed | null = null;
  let ticker = "";
  if (check.state === "idle") {
    deed = newest[i % Math.max(1, newest.length)] ?? null;
    ticker = deed?.symbol ?? (loaded ? "YOURS" : "");
  } else {
    ticker = check.ticker;
    const by = check.status?.by;
    if (check.state === "taken" && by) deed = byMint.get(by.mint) ?? null;
    if (check.state === "checking") deed = deeds.find((d) => d.symbol.toUpperCase() === check.ticker) ?? null;
  }
  const outside = check.status?.outside;

  return (
    <div ref={ref} className={`deedvis ${className}`}>
      <form className="dv-q" onSubmit={(e) => e.preventDefault()} role="search">
        <label className="dv-q-in">
          <span className="dv-q-w">Is</span>
          <span className="dv-q-d">$</span>
          <input
            value={q}
            onChange={(e) => setQ(cleanTicker(e.target.value))}
            placeholder={newest[0]?.symbol ?? "TICKER"}
            aria-label="Ticker"
            spellCheck={false}
            autoComplete="off"
            maxLength={10}
            style={{ width: `${Math.max(3, (q || newest[0]?.symbol || "TICKER").length) * 0.74 + 0.4}em` }}
          />
          <span className="dv-q-w">free?</span>
        </label>
        <Answer state={check.state} deed={deed} ticker={check.ticker} />
      </form>
      <DeedCertificate
        deed={check.state === "free" ? null : deed}
        ticker={ticker}
        spin={!SHOT && !reduced && visible}
        className="dv-deed"
        action={
          check.state === "free" ? (
            <Link to={`/launch?ticker=${check.ticker}`} className="btn-primary">
              Claim ${check.ticker} <span aria-hidden="true">→</span>
            </Link>
          ) : !deed && loaded && check.state === "idle" ? (
            <Link to="/launch" className="btn-primary">
              Claim the first deed <span aria-hidden="true">→</span>
            </Link>
          ) : null
        }
      />
      <div className="dv-foot mono">
        {outside && outside.coins > 0 ? (
          <a className="dv-out" href={`https://dexscreener.com/search?q=${check.ticker}`} target="_blank" rel="noreferrer">
            <i /> ${check.ticker} also trades outside {BRAND.name} · {outside.coins} coin{outside.coins === 1 ? "" : "s"} on Solana
          </a>
        ) : check.state === "idle" && newest.length > 1 ? (
          <span className="dv-dots" aria-hidden="true">
            {newest.map((d, k) => (
              <b key={d.mint} className={k === i % newest.length ? "on" : ""} />
            ))}
          </span>
        ) : (
          <span className="dim">Checked against the {BRAND.name} registry and DexScreener</span>
        )}
      </div>
    </div>
  );
}

function Answer({ state, deed, ticker }: { state: string; deed: Deed | null; ticker: string }) {
  if (state === "idle") return <span className="dv-a dim">Latest deeds</span>;
  if (state === "checking") return <span className="dv-a dim">Checking…</span>;
  if (state === "error") return <span className="dv-a down">Registry unreachable</span>;
  if (state === "free")
    return (
      <span className="dv-a ok">
        <i /> Free
      </span>
    );
  return (
    <span className="dv-a taken">
      <i /> Taken{deed ? ` · ${deedNo(deed.no)}` : ` · $${ticker}`}
    </span>
  );
}
