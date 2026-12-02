# DEED

**One ticker. One deed.** A launchpad on Raydium LaunchLab where every ticker launches once. The first launch holds the ticker's deed for good, so no copy can launch on DEED after it.

Built from `launchpad-mall` (Vite + React + TS + Vercel functions). Vercel project: `deed` (Liam Halvarsson's projects).

## What runs live

- `/launch`: the registry answers as you type. A taken ticker is blocked and shows who holds the deed. A ticker that also trades elsewhere on Solana gets a warning (DexScreener's free search). The server checks again before it builds the launch. One Phantom signature creates the coin, the pool and the dev buy.
- `/c/<mint>`: every coin page is a deed: ticker, deed number, holder of record, issued time, mint and launch transaction. A later copy of a ticker launched around the site says it holds no deed and is never listed.
- `/registry`: every taken ticker A to Z, with the "Is $X free?" check on top.
- `/rewards` (Burns): the treasury, fees waiting in LaunchLab, total $DEED burned and a burn log read from the treasury's own transactions.
- `$DEED` itself is reserved and can't be launched on the pad.

Coming (marked on the site): deed transfers and premium ticker auctions.

## Settings

- `shared/brand.ts`: name, fees (1% treasury, 0.25% creator, 0.25% LaunchLab), standard curve, LP burned, `FEATURES.deeds`, `outsideCheck`, `burnLog`.
- `src/brand/`: theme `ink`, fonts `engraved` (Cormorant Garamond), background `guilloche`, the registry desk hero (`CustomVisual.tsx`), the logo and all copy.

## Deploy

1. Import the repo in Vercel (framework Vite) and connect a Blob store.
2. Environment: `RPC_URL` (a Helius key). Later `PLATFORM_ADMIN`, `TOKEN_CA`, and optionally `X_URL`, `SITE_URL`.
3. Open `/api/selftest`: `results[].err` should be `null` and `curveProblems` empty.
4. Platform: a new Phantom wallet as treasury with about 0.05 SOL, open `/setup`, approve once, set `PLATFORM_ADMIN` to that wallet and redeploy. The first coin launched from `/launch` is the first deed.
5. When $DEED is live: set `TOKEN_CA`. The burn log and the total burned start reading it.

Buybacks are sent from the treasury by hand and posted on X; the site says so.
