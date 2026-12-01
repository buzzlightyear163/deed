import { handle, ownPlatformId, platformVaultFor, rpcBatch, solUsd, tokenCa, treasuryWallet } from "./_lib/solana";
import { FEATURES } from "../shared/brand";
import { SUPPLY_TOKENS } from "../shared/curve";
import { cached } from "./_lib/store";
import { ourCoins } from "./coins";

// The treasury, every payout it has sent, and the creators in line for creator airdrops.

type Receipt = { sig: string; at: number | null; to: string; amount: number; asset: string; mint: string | null };

type Sig = { signature: string; blockTime: number | null; err: unknown };
type Burn = { sig: string; at: number | null; kind: "buy" | "burn" | "buy+burn"; sol: number | null; tokens: number };

async function treasuryTxs(treasury: string): Promise<{ ok: Sig[]; txs: any[] }> {
  const [sigs] = await rpcBatch<Sig[]>([{ method: "getSignaturesForAddress", params: [treasury, { limit: 50 }] }]);
  const ok = (sigs || []).filter((s) => !s.err);
  const txs = await rpcBatch<any>(ok.map((s) => ({ method: "getTransaction", params: [s.signature, { encoding: "jsonParsed", maxSupportedTransactionVersion: 0 }] })));
  return { ok, txs };
}

// Buybacks and burns of the project's own coin by the treasury (FEATURES.burnLog), read from the same transactions.
function burnsFrom(treasury: string, mint: string, { ok, txs }: { ok: Sig[]; txs: any[] }): Burn[] {
  const out: Burn[] = [];
  txs.forEach((tx, i) => {
    if (!tx) return;
    const ixs: any[] = [...(tx.transaction?.message?.instructions || []), ...((tx.meta?.innerInstructions || []) as any[]).flatMap((x: any) => x.instructions || [])];
    let burned = 0;
    for (const ix of ixs) {
      const info = ix?.parsed?.info;
      if (ix?.program !== "spl-token" || !info || !/^burn/.test(ix.parsed.type)) continue;
      if (info.mint && info.mint !== mint) continue;
      if (info.authority !== treasury && info.multisigAuthority !== treasury) continue;
      burned += Number(info.tokenAmount?.uiAmount ?? Number(info.amount || 0) / 1e6);
    }
    const keys: any[] = tx.transaction?.message?.accountKeys || [];
    const ti = keys.findIndex((k) => (k?.pubkey ?? k) === treasury);
    const solDelta = ti >= 0 ? ((tx.meta?.postBalances?.[ti] ?? 0) - (tx.meta?.preBalances?.[ti] ?? 0)) / 1e9 : 0;
    const bal = (arr: any[]) => arr.filter((b) => b.mint === mint && b.owner === treasury).reduce((a, b) => a + Number(b.uiTokenAmount?.uiAmount || 0), 0);
    const got = bal(tx.meta?.postTokenBalances || []) - bal(tx.meta?.preTokenBalances || []) + burned;
    const bought = got > 0 && solDelta < -0.0005;
    if (!burned && !bought) return;
    out.push({
      sig: ok[i].signature,
      at: ok[i].blockTime,
      kind: bought && burned ? "buy+burn" : bought ? "buy" : "burn",
      sol: bought ? -solDelta : null,
      tokens: burned || got,
    });
  });
  return out;
}

async function burnedTotal(mint: string): Promise<number | null> {
  const [sup] = await rpcBatch<any>([{ method: "getTokenSupply", params: [mint] }]);
  const ui = sup?.value?.uiAmount;
  return typeof ui === "number" ? Math.max(0, SUPPLY_TOKENS - ui) : null;
}

function receiptsFrom(treasury: string, { ok, txs }: { ok: Sig[]; txs: any[] }): Receipt[] {
  const out: Receipt[] = [];
  txs.forEach((tx, i) => {
    if (!tx) return;
    const ixs: any[] = [...(tx.transaction?.message?.instructions || []), ...((tx.meta?.innerInstructions || []) as any[]).flatMap((x: any) => x.instructions || [])];
    const post: any[] = tx.meta?.postTokenBalances || [];
    for (const ix of ixs) {
      const info = ix?.parsed?.info;
      if (!info) continue;
      if (ix.program === "system" && ix.parsed.type === "transfer" && info.source === treasury && info.destination !== treasury) {
        const amount = Number(info.lamports || 0) / 1e9;
        if (amount >= 0.001) out.push({ sig: ok[i].signature, at: ok[i].blockTime, to: info.destination, amount, asset: "SOL", mint: null });
      }
      if (
        ix.program === "spl-token" &&
        (ix.parsed.type === "transfer" || ix.parsed.type === "transferChecked") &&
        (info.authority === treasury || info.multisigAuthority === treasury)
      ) {
        const dest = post.find((b) => b.accountIndex != null && tx.transaction.message.accountKeys[b.accountIndex]?.pubkey === info.destination);
        const mint = info.mint || dest?.mint || null;
        const amount = Number(info.tokenAmount?.uiAmount ?? (dest ? Number(info.amount) / 10 ** (dest.uiTokenAmount?.decimals ?? 6) : 0));
        if (amount > 0)
          out.push({
            sig: ok[i].signature,
            at: ok[i].blockTime,
            to: dest?.owner || info.destination,
            amount,
            asset: mint === "So11111111111111111111111111111111111111112" ? "SOL" : "token",
            mint,
          });
      }
    }
  });
  return out;
}

export default handle(async (_req, res) => {
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=120");
  return cached("rewards", 60_000, async () => {
    const treasury = treasuryWallet();
    const own = ownPlatformId();
    const [sol, { coins }] = await Promise.all([solUsd().catch(() => ({ usd: 0 })), ourCoins()]);
    let treasuryBalanceSol: number | null = null;
    let unclaimedFeesSol: number | null = null;
    let list: Receipt[] = [];
    let burns: Burn[] = [];
    let burned: number | null = null;
    if (treasury) {
      const [bal, vault] = await rpcBatch<any>([
        { method: "getBalance", params: [treasury] },
        ...(own ? [{ method: "getTokenAccountBalance", params: [platformVaultFor(own).toBase58()] }] : []),
      ]);
      treasuryBalanceSol = bal?.value != null ? bal.value / 1e9 : null;
      unclaimedFeesSol = vault?.value?.uiAmount ?? (own ? 0 : null);
      const got = await treasuryTxs(treasury).catch(() => ({ ok: [], txs: [] }));
      list = receiptsFrom(treasury, got);
      const ca = tokenCa();
      if (FEATURES.burnLog && ca) {
        burns = burnsFrom(treasury, ca, got);
        burned = await burnedTotal(ca).catch(() => null);
      }
    }
    // Creators ranked by their best coin here. A creator who funded a bundle or sold the dev buy is left out.
    const byCreator = new Map<string, { creator: string; coins: number; bestMcUsd: number | null; bestSymbol: string; bestMint: string; flagged: boolean }>();
    for (const c of coins) {
      const mc = c.mcUsd ?? (c.mcSol != null && sol.usd > 0 ? c.mcSol * sol.usd : null);
      const cur = byCreator.get(c.creator) || { creator: c.creator, coins: 0, bestMcUsd: null, bestSymbol: c.symbol, bestMint: c.mint, flagged: false };
      cur.coins += 1;
      if (mc != null && (cur.bestMcUsd == null || mc > cur.bestMcUsd)) {
        cur.bestMcUsd = mc;
        cur.bestSymbol = c.symbol;
        cur.bestMint = c.mint;
      }
      if (c.scan?.creatorFlag) cur.flagged = true;
      byCreator.set(c.creator, cur);
    }
    const creators = Array.from(byCreator.values())
      .sort((a, b) => (b.bestMcUsd ?? 0) - (a.bestMcUsd ?? 0))
      .slice(0, 12);
    return { at: Date.now(), treasury, treasuryBalanceSol, unclaimedFeesSol, receipts: list, creators, burns, burned };
  });
});
