// The ticker registry (FEATURES.deeds): every ticker launched here is taken for good, and its coin page is its deed.
// Shared by the hero, /launch, /registry and the coin pages. Engine module, switched on in shared/brand.ts.

import { useEffect, useMemo, useState } from "react";
import { getJSON, type Board, type Coin } from "./api";
import { useShared } from "./hooks";

export type Outside = { coins: number; top: { name: string; symbol: string; url: string; mcUsd: number | null; dex: string } | null };
export type TickerStatus = {
  ticker: string;
  free: boolean;
  reserved?: boolean; // the project's own ticker
  by?: { mint: string; name: string; creator?: string; createdAt?: number | null; lastTradeAt?: number | null };
  outside?: Outside | null;
};

export type Deed = Coin & { no: number };

// Tickers are kept as typed, compared in upper case: A–Z and 0–9, at most 10 characters.
export function cleanTicker(s: string) {
  return s
    .replace(/^\$/, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 10);
}

export const deedNo = (n: number) => `No. ${String(n).padStart(4, "0")}`;

// Every deed in the order it was issued. The number is the coin's place in that order.
export function numberDeeds(coins: Coin[]): Deed[] {
  return [...coins]
    .filter((c) => c.symbol)
    .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
    .map((c, i) => ({ ...c, no: i + 1 }));
}

export function useRegistry() {
  const { data, error } = useShared<Board>("/api/coins", 15_000);
  const deeds = useMemo(() => numberDeeds(data?.coins ?? []), [data]);
  const byTicker = useMemo(() => new Map(deeds.map((d) => [d.symbol.toUpperCase(), d])), [deeds]);
  const byMint = useMemo(() => new Map(deeds.map((d) => [d.mint, d])), [deeds]);
  return { deeds, byTicker, byMint, loaded: !!data, error };
}

// Asks the registry whether a ticker is free, a moment after the typing stops.
export function useTickerCheck(raw: string, delay = 320) {
  const ticker = cleanTicker(raw);
  const [res, setRes] = useState<{ ticker: string; status: TickerStatus | null; error: string | null }>({ ticker: "", status: null, error: null });
  useEffect(() => {
    if (!ticker) return;
    let alive = true;
    const t = setTimeout(() => {
      getJSON<TickerStatus>(`/api/coins?ticker=${encodeURIComponent(ticker)}`)
        .then((s) => alive && setRes({ ticker, status: s, error: null }))
        .catch((e) => alive && setRes({ ticker, status: null, error: String(e?.message || e) }));
    }, delay);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [ticker, delay]);
  const current = res.ticker === ticker;
  const state: "idle" | "checking" | "free" | "taken" | "error" = !ticker
    ? "idle"
    : !current
      ? "checking"
      : res.error
        ? "error"
        : res.status?.free
          ? "free"
          : "taken";
  return { ticker, state, status: current ? res.status : null, error: current ? res.error : null };
}

// "1 Dec 2026 · 19:42 UTC"
export function issued(ms: number | null | undefined) {
  if (!ms) return "–";
  const d = new Date(ms);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `${day} · ${time} UTC`;
}
