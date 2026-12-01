import { WATCH } from "../shared/curve";
import { BRAND, FEATURES } from "../shared/brand";
import { HttpError, handle, launchApi, ownPlatformId, rpcBatch, tokenCa } from "./_lib/solana";
import { cached, listJson } from "./_lib/store";
import { type CoinRow, loadCoins } from "./_lib/coins";

// Every coin launched here: this project's platform and curve. With FEATURES.oneTicker, one coin per ticker.
// The project's own coin trades on Raydium LaunchLab and is not listed here.

export async function ourCoins(): Promise<{ coins: CoinRow[]; hidden: CoinRow[] }> {
  return cached("coins", 15_000, async () => {
    const registry = await listJson<{ mint: string; sig?: string }>("launches/");
    const mints = registry.map((r) => r.mint);
    const sigs = new Map(registry.filter((r) => r.sig).map((r) => [r.mint, r.sig as string]));
    const own = ownPlatformId();
    if (own) {
      try {
        for (const sort of ["new", "lastTrade"]) {
          const d = await launchApi<{ rows: any[] }>(`/get/list?sort=${sort}&size=100&mintType=default&includeNsfw=true&platformId=${own.toBase58()}`);
          for (const r of d.rows || []) mints.push(r.mint);
        }
      } catch {}
    }
    const rows = await loadCoins(mints, { withScans: FEATURES.scan });
    for (const r of rows) if (sigs.has(r.mint)) r.sig = sigs.get(r.mint);
    const ownId = own?.toBase58();
    const eligible = rows.filter((r) => r.isOurs && (!ownId || r.platformId === ownId)).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    // One coin per ticker: the first launch keeps it, later copies are hidden.
    const seen = new Set<string>();
    const coins: CoinRow[] = [];
    const hidden: CoinRow[] = [];
    for (const r of eligible) {
      const t = (r.symbol || "").toUpperCase();
      if (FEATURES.oneTicker && t && seen.has(t)) hidden.push(r);
      else {
        if (t) seen.add(t);
        coins.push(r);
      }
    }
    coins.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return { coins, hidden };
  });
}

// The same ticker trading elsewhere on Solana, from DexScreener's free search (FEATURES.outsideCheck).
export async function outsideCoins(ticker: string, ours: Set<string>) {
  if (!FEATURES.outsideCheck) return null;
  return cached(`outside:${ticker}`, 120_000, async () => {
    try {
      const r = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(ticker)}`);
      const d: { pairs?: any[] } = await r.json();
      const best = new Map<string, any>();
      for (const p of d.pairs || []) {
        const b = p?.baseToken;
        if (p?.chainId !== "solana" || !b?.address || String(b.symbol || "").toUpperCase() !== ticker || ours.has(b.address)) continue;
        const cur = best.get(b.address);
        if (!cur || (p?.liquidity?.usd || 0) > (cur?.liquidity?.usd || 0)) best.set(b.address, p);
      }
      const list = Array.from(best.values()).sort((a, b) => (b?.marketCap || 0) - (a?.marketCap || 0));
      const t = list[0];
      return {
        coins: list.length,
        top: t ? { name: String(t.baseToken.name || ""), symbol: String(t.baseToken.symbol || ""), url: String(t.url || ""), mcUsd: t.marketCap ?? null, dex: String(t.dexId || "") } : null,
      };
    } catch {
      return null;
    }
  });
}

// Is a ticker free to launch here?
//   FEATURES.deeds: taken for good by the first coin launched here with it (its deed). The project's own ticker is reserved.
//   otherwise: taken while a coin launched here with it has traded in the last 24 hours.
export async function tickerStatus(symbol: string, opts: { outside?: boolean } = {}) {
  const t = symbol.trim().replace(/^\$/, "").toUpperCase();
  if (!t) throw new HttpError(400, "Ticker is empty.");
  if (!FEATURES.oneTicker) return { ticker: t, free: true as const };
  const { coins } = await ourCoins();
  const same = coins.filter((c) => (c.symbol || "").toUpperCase() === t);
  const outside = opts.outside ? await outsideCoins(t, new Set([...coins.map((c) => c.mint), tokenCa() || ""])) : undefined;
  if (FEATURES.deeds) {
    if (t === BRAND.ticker.toUpperCase())
      return { ticker: t, free: false as const, reserved: true, by: { mint: tokenCa() || "", name: `${BRAND.name}'s own coin` }, outside };
    const first = same.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))[0];
    if (first) return { ticker: t, free: false as const, by: { mint: first.mint, name: first.name, creator: first.creator, createdAt: first.createdAt }, outside };
    return { ticker: t, free: true as const, outside };
  }
  if (!same.length) return { ticker: t, free: true as const, outside };
  const lasts = await rpcBatch<{ blockTime: number | null }[]>(same.map((c) => ({ method: "getSignaturesForAddress", params: [c.mint, { limit: 1 }] })));
  const now = Date.now() / 1000;
  for (let i = 0; i < same.length; i++) {
    const last = lasts[i]?.[0]?.blockTime ?? null;
    if (last == null || now - last < WATCH.tickerFreeHours * 3600)
      return { ticker: t, free: false as const, by: { mint: same[i].mint, name: same[i].name, lastTradeAt: last }, outside };
  }
  return { ticker: t, free: true as const, outside };
}

export default handle(async (req, res) => {
  if (req.query.ticker) {
    res.setHeader("Cache-Control", "no-store");
    return tickerStatus(String(req.query.ticker).slice(0, 12), { outside: true });
  }
  const { coins } = await ourCoins();
  res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
  return {
    at: Date.now(),
    coins,
    stats: {
      launched: coins.length,
      onCurve: coins.filter((c) => c.status === "curve").length,
      graduated: coins.filter((c) => c.status !== "curve").length,
      bundlersCaught: coins.reduce((s, c) => s + (c.scan?.bundled ?? 0), 0),
    },
  };
});
