// Every text on the site. The shape and the limits are in src/lib/copy-types.ts.
// No number by hand: the Live components keep the text true when the curve, the fees or the SOL price change.

import { Link } from "react-router-dom";
import type { Copy } from "../lib/copy-types";
import { CreatorFee, Fee, GradSol, StdOpen, TotalFee } from "../components/Live";
import { DeedCount } from "../components/Deed";

const Coming = () => <span className="coming mono">Coming</span>;

export const COPY: Copy = {
  hero: {
    eyebrow: "The ticker registry on Raydium LaunchLab",
    title: [
      "One ticker.",
      <>
        One <em>deed</em>.
      </>,
    ],
    lead: (
      <>
        <b>Every ticker launches on DEED once.</b> The first launch holds its deed for good, and no copy can follow it here. Buy $X on DEED and it is the only $X
        there is.
      </>
    ),
    primary: "Claim a ticker",
    secondary: "Open the registry",
    secondaryTo: "/registry",
    curveStrip: false,
    stat: { value: <DeedCount />, label: "tickers taken for good. Every other ticker is still free." },
  },
  token: { label: "Our own coin · fees buy it back and burn it" },
  nav: { explore: "Registry", rewards: "Burns" },
  strip: { label: "Latest deeds", empty: "No deeds yet. The first ticker is yours." },
  ledger: {
    title: (
      <>
        Everywhere else a ticker is up for grabs. <em>On DEED it has an owner.</em>
      </>
    ),
    left: "Everywhere else",
    right: "On DEED",
    rows: [
      { bad: "Ten coins share one ticker.", good: "One coin per ticker. The first launch takes the deed, and every later attempt is blocked.", tag: "One ticker" },
      { bad: "You buy the copy by mistake.", good: "Search a ticker here and there is one answer. Its page says so: the only one on DEED.", tag: "No wrong buy" },
      { bad: "The original gets vamped within the hour.", good: "A copy can't launch on DEED. Not tomorrow, and not after the original goes quiet.", tag: "Taken for good" },
      { bad: "Nobody can prove who was first.", good: "Every deed shows the launch time, the creator's wallet and the launch transaction.", tag: "Proof on chain" },
      { bad: "Copies elsewhere go unnoticed.", good: "Type a ticker and DEED tells you when it also trades outside DEED, straight from DexScreener.", tag: "Warned up front" },
      {
        bad: "Platform fees vanish into a wallet.",
        good: (
          <>
            The platform's <Fee /> of every trade buys back $DEED and burns it. Every burn is listed with its transaction.
          </>
        ),
        tag: "Bought and burned",
      },
    ],
  },
  features: {
    title: (
      <>
        What every deed <em>records</em>.
      </>
    ),
    lead: "Every coin page on DEED is a certificate of ownership, written from the chain.",
    items: [
      { title: "The ticker", text: "Set once, in capitals, and never issued again on DEED." },
      {
        title: "The holder of record",
        text: (
          <>
            The wallet that launched first. It earns <CreatorFee /> of every trade on the curve.
          </>
        ),
      },
      { title: "The moment of issue", text: "The block time of the launch, to the minute, in UTC." },
      { title: "The launch transaction", text: "The signature that created the coin, one click from Solscan." },
      {
        title: "Deed transfers",
        text: (
          <>
            <Coming /> Hand a deed and its creator fee to another wallet, or sell it.
          </>
        ),
      },
      {
        title: "Premium ticker auctions",
        text: (
          <>
            <Coming /> Short and famous tickers, sold by auction instead of first come.
          </>
        ),
      },
    ],
  },
  end: {
    title: (
      <>
        Claim your <em>ticker</em>.
      </>
    ),
    lead: "Name, ticker, image. If the ticker is free, the deed is yours and nobody can launch it on DEED again.",
    button: "Claim a ticker",
  },

  launch: {
    title: (
      <>
        Claim a ticker, <em>for good</em>.
      </>
    ),
    lead: "Type a ticker and the registry answers as you type. Free, and your launch takes its deed. Taken, and you see who holds it.",
    curveNote: "Raydium LaunchLab's standard curve. At graduation the coin moves to a Raydium pool and the LP is burned.",
    done: "The deed is yours.",
    tickerPlaceholder: "TICKER",
  },
  explore: {
    title: (
      <>
        Every deed, <em>A to Z</em>.
      </>
    ),
    lead: "Every ticker taken on DEED. Each one is the only coin with that ticker here, and the rest are still free.",
  },
  rewards: {
    title: (
      <>
        Fees in. <em>$DEED burned.</em>
      </>
    ),
    lead: "The platform's share of every trade goes to the treasury, buys back $DEED and burns it. Every burn below is read from the chain, with its transaction.",
    steps: [
      {
        title: "Every trade pays",
        text: (
          <>
            <Fee /> of every trade on DEED goes to the treasury wallet, on top of LaunchLab's own fee.
          </>
        ),
      },
      { title: "The treasury buys $DEED", text: "The fees are claimed and spent on $DEED on the open market." },
      { title: "Then burns it", text: "The $DEED it bought is burned, and the burn lands in the log below with its transaction." },
    ],
  },
  coin: {
    ours: "Holds the deed",
    tokenNote: (
      <>
        <b>DEED's own coin.</b> It trades on Raydium LaunchLab. The platform's fees buy it back and burn it.
      </>
    ),
    proofNote: (
      <>
        <b>The first deed.</b> The first coin launched on DEED's platform, kept live to show the launch and the registry working. It is not the $DEED coin.
      </>
    ),
    notOurs: "This coin is on LaunchLab but holds no deed here. It was not launched on DEED, so its ticker is not in the registry.",
  },
  docs: {
    title: (
      <>
        How a <em>deed</em> works.
      </>
    ),
    lead: "Every rule on one page: the registry, the checks, the curve and where the fees go.",
    curve: {
      title: "The standard LaunchLab curve.",
      body: (
        <>
          <p>
            DEED changes who may launch a ticker, not how a coin trades. Every coin launches on Raydium LaunchLab's standard curve: it opens at <StdOpen /> and
            graduates at <GradSol />, then trades on a Raydium pool with the LP burned.
          </p>
        </>
      ),
    },
    extra: [
      {
        id: "deed",
        title: "What a deed records.",
        body: (
          <ul className="facts">
            <li>Every coin page here is the coin's deed: the ticker, the holder of record, the moment of issue, the mint and the launch transaction.</li>
            <li>The holder of record is the wallet that launched the coin. It earns <CreatorFee /> of every trade on the curve.</li>
            <li>A deed's number is its place in the order of issue. No. 0001 was the first ticker taken here.</li>
            <li>Everything on a deed is read from the chain. The launch transaction links to Solscan.</li>
          </ul>
        ),
      },
      {
        id: "burns",
        title: "Fees buy back $DEED and burn it.",
        body: (
          <ul className="facts">
            <li>
              <Fee /> of every trade on DEED goes to the treasury, the platform wallet.
            </li>
            <li>The treasury claims those fees, buys $DEED on the open market and burns it. Buybacks are sent from the treasury by hand, not by a bot, and each one is posted on X.</li>
            <li>
              The <Link to="/rewards#burns">burn log</Link> reads every buyback and burn from the treasury's own transactions. The total burned is the starting supply minus the
              supply on chain now.
            </li>
          </ul>
        ),
      },
      {
        id: "coming",
        title: "Coming: transfers and auctions.",
        body: (
          <ul className="facts">
            <li>
              <Coming /> Deed transfers: a holder hands a deed and its creator fee to another wallet, or sells it.
            </li>
            <li>
              <Coming /> Premium ticker auctions: short and famous tickers sold by auction instead of first come.
            </li>
            <li>Neither is live yet. Both will be announced on X before they open.</li>
          </ul>
        ),
      },
    ],
    faq: [
      {
        q: "What makes a ticker taken?",
        a: "The first coin launched on DEED with it. From that moment the ticker belongs to that coin's deed, whether the coin runs or goes quiet.",
      },
      { q: "Does case matter?", a: "No. $Deed, $DEED and $deed are the same ticker here. Tickers are letters and digits, up to ten characters." },
      {
        q: "Can my ticker launch somewhere else?",
        a: "Yes. DEED can't stop a ticker on another launchpad. It makes sure there is only one on DEED, and warns buyers when the same ticker trades outside it.",
      },
      {
        q: "What if someone launches a copy on DEED's platform from another site?",
        a: "LaunchLab itself doesn't read tickers, so a copy can be created on chain. The registry keeps the first launch, and a later copy never appears on DEED: not in the registry, not in search and never on a deed.",
      },
      {
        q: "Can a deed be moved or sold?",
        a: "Not yet. Transfers and auctions for premium tickers are coming, and both will be announced on X before they open.",
      },
      {
        q: "Where does $DEED trade?",
        a: (
          <>
            $DEED is DEED's own coin on Raydium LaunchLab. The platform's share of fees buys it back and burns it. <Link to="/rewards">See every burn →</Link>
          </>
        ),
      },
    ],
  },
  og: {
    lead: (
      <>
        Every ticker launches once.
        <br />
        <b>The first launch holds the deed.</b>
      </>
    ),
    chips: [
      <>One coin per ticker</>,
      <>
        <i>
          <TotalFee />
        </i>{" "}
        per trade
      </>,
    ],
  },
};
