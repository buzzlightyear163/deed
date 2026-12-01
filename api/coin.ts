import { waitUntil } from "@vercel/functions";
import { HttpError, connection, handle, tokenCa, pk } from "./_lib/solana";
import { PublicKey } from "@solana/web3.js";
import { FEATURES } from "../shared/brand";
import { putJson, readJson } from "./_lib/store";
import { loadCoins } from "./_lib/coins";
import { getScan, type Scan } from "./_lib/scan";
import { loadHolders } from "./_lib/holders";
import { ourCoins } from "./coins";

// The transaction that created a mint: the oldest signature on it. Kept on the deed once found.
async function firstSig(mint: string): Promise<string | null> {
  const conn = connection();
  let before: string | undefined;
  let oldest: string | null = null;
  for (let page = 0; page < 6; page++) {
    const sigs = await conn.getSignaturesForAddress(new PublicKey(mint), { limit: 1000, before });
    if (!sigs.length) break;
    oldest = sigs[sigs.length - 1].signature;
    if (sigs.length < 1000) return oldest;
    before = oldest;
  }
  return null; // more history than we page through: leave it to Solscan
}

type LaunchRecord = { mint: string; at: number; sig?: string; ticker?: string };

async function deedInfo(mint: string, symbol: string) {
  const rec = await readJson<LaunchRecord>(`launches/${mint}.json`);
  let sig = rec?.sig ?? null;
  const { coins, hidden } = await ourCoins();
  const copy = hidden.some((h) => h.mint === mint);
  const holder = copy ? coins.find((c) => (c.symbol || "").toUpperCase() === symbol.toUpperCase()) : null;
  if (!sig && !copy) {
    const find = firstSig(mint)
      .then(async (s) => {
        if (s) await putJson(`launches/${mint}.json`, { ...(rec || { mint, at: Date.now() }), sig: s, ticker: symbol.toUpperCase() });
        return s;
      })
      .catch(() => null);
    waitUntil(find);
    sig = await withTimeout(find, 5000);
  }
  return { sig, copyOf: holder ? { mint: holder.mint, name: holder.name } : null };
}

type Holders = Awaited<ReturnType<typeof loadHolders>>;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

// One coin: pool state, the first-block scan (FEATURES.scan) and the airdrop board (FEATURES.airdrops).
// Slow chain reads keep running after the response (waitUntil) and are stored, so the next load has them.
export default handle(async (req, res) => {
  const mint = pk(req.query.mint, "mint").toBase58();
  const [coin] = await loadCoins([mint], { withScans: true });
  if (!coin) throw new HttpError(404, "This coin is not on LaunchLab.");
  const isOurs = coin.isOurs || (!!tokenCa() && mint === tokenCa());
  let scan: Scan | null = null;
  let holders: Holders | null = null;
  if (isOurs && (FEATURES.scan || FEATURES.airdrops)) {
    const scanP = getScan(coin).catch(() => null);
    waitUntil(scanP);
    scan = (await withTimeout(scanP, 9000)) ?? (await readJson<Scan>(`scans/${mint}.json`));
    const sc = scan;
    const holdersP = (async () => {
      if (!FEATURES.airdrops) return null;
      const stored = await readJson<Holders>(`holders/${mint}.json`);
      if (stored && Date.now() - stored.at < 5 * 60_000) return stored;
      const fresh = await loadHolders(coin, sc);
      if (fresh.list.length) await putJson(`holders/${mint}.json`, fresh);
      return fresh.list.length ? fresh : (stored ?? fresh);
    })().catch(() => null);
    waitUntil(holdersP);
    holders = await withTimeout(holdersP, 9000);
    if (scan)
      coin.scan = {
        state: scan.state,
        scannedAt: scan.scannedAt,
        buyers: scan.buyers,
        firstBlock: scan.firstBlock,
        bundled: scan.bundled,
        bundledShare: scan.bundledShare,
        creatorFlag: scan.creatorFlag,
      };
  }
  const deed = FEATURES.deeds && coin.isOurs ? await deedInfo(mint, coin.symbol).catch(() => null) : null;
  res.setHeader("Cache-Control", "s-maxage=8, stale-while-revalidate=30");
  return { coin, scan, holders, deed, now: Math.floor(Date.now() / 1000) };
});
