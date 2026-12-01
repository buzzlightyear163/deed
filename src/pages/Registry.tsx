// The registry (FEATURES.deeds): every ticker taken here, A to Z, with the "Is $X free?" check on top.
// It lists only coins that hold a deed: the first launch of each ticker on this platform.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Avatar, Eyebrow, Mc, Pill } from "../components/Bits";
import { DeedCard } from "../components/Deed";
import { cleanTicker, deedNo, issued, useRegistry, useTickerCheck, type Deed } from "../lib/deeds";
import { short } from "../lib/format";
import { BRAND } from "../../shared/brand";
import { COPY } from "../brand/copy";

const LETTERS = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
const letterOf = (t: string) => (/^[A-Z]/.test(t) ? t[0] : "#");

export default function Registry() {
  const { deeds, byMint, loaded, error } = useRegistry();
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const check = useTickerCheck(q);

  const groups = useMemo(() => {
    let list = [...deeds].sort((a, b) => a.symbol.toUpperCase().localeCompare(b.symbol.toUpperCase()));
    if (check.ticker) list = list.filter((d) => d.symbol.toUpperCase().startsWith(check.ticker));
    if (letter) list = list.filter((d) => letterOf(d.symbol.toUpperCase()) === letter);
    const m = new Map<string, Deed[]>();
    for (const d of list) {
      const l = letterOf(d.symbol.toUpperCase());
      m.set(l, [...(m.get(l) || []), d]);
    }
    return Array.from(m.entries());
  }, [deeds, check.ticker, letter]);
  const has = useMemo(() => new Set(deeds.map((d) => letterOf(d.symbol.toUpperCase()))), [deeds]);
  const holder = check.status?.by ? byMint.get(check.status.by.mint) : undefined;
  const outside = check.status?.outside;
  const graduated = deeds.filter((d) => d.status !== "curve").length;

  return (
    <main className="page registry">
      <div className="wrap">
        <div className="page-head">
          <Eyebrow>Registry</Eyebrow>
          <h1 className="h-page">{COPY.explore.title}</h1>
          <p className="lead">{COPY.explore.lead}</p>
        </div>

        <section className="reg-ask">
          <label className="reg-q">
            <span className="dv-q-w">Is</span>
            <span className="dv-q-d">$</span>
            <input
              value={q}
              onChange={(e) => setQ(cleanTicker(e.target.value))}
              placeholder="TICKER"
              aria-label="Ticker"
              spellCheck={false}
              autoComplete="off"
              maxLength={10}
            />
            <span className="dv-q-w">free?</span>
          </label>
          <div className={`reg-ans s-${check.state}`}>
            {check.state === "idle" && (
              <span className="muted">Type a ticker. The registry answers as you type, and the list below narrows to it.</span>
            )}
            {check.state === "checking" && <span className="muted">Checking ${check.ticker}…</span>}
            {check.state === "error" && <span className="down">The registry can't be reached right now. Try again in a moment.</span>}
            {check.state === "free" && (
              <>
                <span>
                  <b className="ok">${check.ticker} is free.</b> <span className="muted">No deed holds it on {BRAND.name}. The first launch takes it for good.</span>
                </span>
                <Link to={`/launch?ticker=${check.ticker}`} className="btn-primary">
                  Claim ${check.ticker} <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
            {check.state === "taken" && (
              <>
                <span>
                  <b className="hl">${check.ticker} is taken.</b>{" "}
                  {check.status?.reserved ? (
                    <span className="muted">Reserved for {BRAND.name}'s own coin.</span>
                  ) : (
                    <span className="muted">
                      {holder ? `${deedNo(holder.no)}, ` : ""}held by <span className="mono">{short(check.status?.by?.creator || holder?.creator || "", 4)}</span> since{" "}
                      {issued(check.status?.by?.createdAt ?? holder?.createdAt)}.
                    </span>
                  )}
                </span>
                {check.status?.by?.mint && (
                  <Link to={`/c/${check.status.by.mint}`} className="btn-ghost">
                    Open the deed <span aria-hidden="true">→</span>
                  </Link>
                )}
              </>
            )}
          </div>
          {outside && outside.coins > 0 && (
            <div className="reg-out">
              <i /> ${check.ticker} also trades outside {BRAND.name}: {outside.coins} coin{outside.coins === 1 ? "" : "s"} on Solana
              {outside.top ? (
                <>
                  , the biggest is{" "}
                  <a href={outside.top.url} target="_blank" rel="noreferrer">
                    {outside.top.name || outside.top.symbol}
                  </a>
                </>
              ) : null}
              . {check.state === "free" ? `Launch it here and yours is the only $${check.ticker} on ${BRAND.name}.` : "Those are not on this registry."}
            </div>
          )}
        </section>

        <div className="reg-stats">
          <div>
            <b className="mono">{loaded ? deeds.length : "–"}</b>
            <span>deeds issued</span>
          </div>
          <div>
            <b className="mono">{loaded ? deeds.length - graduated : "–"}</b>
            <span>on the curve</span>
          </div>
          <div>
            <b className="mono">{loaded ? graduated : "–"}</b>
            <span>graduated</span>
          </div>
          <div>
            <b className="mono">1</b>
            <span>coin per ticker</span>
          </div>
        </div>

        <nav className="reg-az" aria-label="Jump to a letter">
          <button className={!letter ? "on" : ""} onClick={() => setLetter(null)}>
            All
          </button>
          {LETTERS.map((l) => (
            <button key={l} className={`${letter === l ? "on" : ""}${has.has(l) ? "" : " none"}`} disabled={!has.has(l)} onClick={() => setLetter(letter === l ? null : l)}>
              {l === "#" ? "0–9" : l}
            </button>
          ))}
        </nav>

        <section className="reg-book">
          {!loaded && !error && <div className="empty">Reading the registry…</div>}
          {error && !loaded && <div className="empty">The registry can't be reached right now. Retrying.</div>}
          {loaded && deeds.length === 0 && (
            <div className="empty">
              No deeds yet. Every ticker is free. <Link to="/launch">Claim the first one →</Link>
            </div>
          )}
          {loaded && deeds.length > 0 && groups.length === 0 && (
            <div className="empty">
              No deed starts with ${check.ticker || letter}.{" "}
              {check.state === "free" && <Link to={`/launch?ticker=${check.ticker}`}>Claim ${check.ticker} →</Link>}
            </div>
          )}
          {groups.map(([l, list]) => (
            <div className="reg-group" key={l} id={`letter-${l}`}>
              <div className="reg-letter">{l === "#" ? "0–9" : l}</div>
              <div className="reg-rows">
                <div className="reg-row reg-hd">
                  <span>Deed</span>
                  <span>Ticker</span>
                  <span>Holder of record</span>
                  <span>Issued</span>
                  <span className="r">Market cap</span>
                </div>
                {list.map((d) => (
                  <Link to={`/c/${d.mint}`} className="reg-row" key={d.mint}>
                    <span className="mono dim">{deedNo(d.no)}</span>
                    <span className="reg-t">
                      <Avatar coin={d} size={30} />
                      <b>${d.symbol.toUpperCase()}</b>
                      <span className="muted">{d.name}</span>
                    </span>
                    <span className="mono muted">{short(d.creator, 4)}</span>
                    <span className="mono muted">{issued(d.createdAt).split(" · ")[0]}</span>
                    <span className="r reg-mc">
                      <span className="mono">
                        <Mc solValue={d.mcSol} usdValue={d.mcUsd} />
                      </span>
                      {d.status !== "curve" && <Pill tone="ok">Graduated</Pill>}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="reg-next">
          <DeedCard deed={null} ticker="PREMIUM" free className="reg-card" />
          <div>
            <h3>
              Deeds that change hands. <span className="coming mono">Coming</span>
            </h3>
            <p className="muted">
              Transfers will let a holder hand a deed and its creator fee to another wallet, or sell it. Premium tickers, short and famous ones, will be sold by
              auction instead of first come. Both are announced on X before they open.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
