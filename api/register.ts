import { HttpError, body, connection, handle, pk } from "./_lib/solana";
import { putFile, readJson } from "./_lib/store";
import { loadCoins } from "./_lib/coins";
import { BRAND } from "../shared/brand";

type Record_ = { mint: string; at: number; sig?: string; ticker?: string };

// The launch transaction is kept only when it really touched this mint, and never replaces one already kept.
async function launchSig(mint: string, sig: unknown): Promise<string | undefined> {
  const s = String(sig || "");
  if (!/^[1-9A-HJ-NP-Za-km-z]{60,100}$/.test(s)) return undefined;
  try {
    const tx = await connection().getTransaction(s, { maxSupportedTransactionVersion: 0, commitment: "confirmed" });
    const keys = tx?.transaction.message.getAccountKeys({ accountKeysFromLookups: tx.meta?.loadedAddresses }).staticAccountKeys ?? [];
    return keys.some((k) => k.toBase58() === mint) ? s : undefined;
  } catch {
    return undefined;
  }
}

// Adds a launch to the list once it is on chain, on this platform and curve. With deeds, the launch transaction goes on its deed.
export default handle(async (req) => {
  const b = body(req);
  const mint = pk(b.mint, "mint").toBase58();
  let row = null;
  for (let i = 0; i < 4 && !row; i++) {
    [row] = await loadCoins([mint]);
    if (!row) await new Promise((r) => setTimeout(r, 1500));
  }
  if (!row) throw new HttpError(404, "The launch is not on chain yet. Try again in a few seconds.");
  if (!row.isOurs) throw new HttpError(400, `This coin was not launched on ${BRAND.name}.`);
  const prev = await readJson<Record_>(`launches/${mint}.json`);
  const sig = prev?.sig || (await launchSig(mint, b.sig));
  const rec: Record_ = { mint, at: prev?.at ?? Date.now(), ...(sig ? { sig } : {}), ...(row.symbol ? { ticker: row.symbol.toUpperCase() } : {}) };
  await putFile(`launches/${mint}.json`, JSON.stringify(rec), "application/json");
  return { ok: true, mint };
});
