// The font sets. Engine file: pick one in src/brand/theme.ts with FONTS.
// display = headlines and the wordmark, sans = body, mono = numbers and labels.

import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";

export type FontSet = "bricolage" | "geist" | "syne" | "grotesk" | "unbounded" | "serif" | "engraved" | "plex";

type Spec = {
  display: string;
  sans?: string;
  mono?: string;
  weight: number; // headline weight
  tracking: string; // headline letter spacing
  em: "normal" | "italic"; // how <em> in headlines is set
  scale?: number; // headline size against the default (wide faces run smaller)
  load: () => Promise<unknown>;
};

const GEIST = '"Geist Variable", system-ui, -apple-system, "Segoe UI", sans-serif';
const GEIST_MONO = '"Geist Mono Variable", ui-monospace, "SFMono-Regular", Menlo, monospace';

export const FONT_SETS: Record<FontSet, Spec> = {
  // MOAT. Friendly grotesque with character.
  bricolage: {
    display: '"Bricolage Grotesque Variable"',
    weight: 800,
    tracking: "-0.04em",
    em: "normal",
    load: () => import("@fontsource-variable/bricolage-grotesque/index.css"),
  },
  // Clean trading-app feel (KIN).
  geist: { display: '"Geist Variable"', weight: 700, tracking: "-0.05em", em: "normal", load: async () => {} },
  // Wide, artsy, confident (ROYALTY).
  syne: { display: '"Syne Variable"', weight: 700, tracking: "-0.035em", em: "normal", scale: 0.8, load: () => import("@fontsource-variable/syne/index.css") },
  // Technical grotesque.
  grotesk: { display: '"Space Grotesk Variable"', weight: 700, tracking: "-0.045em", em: "normal", load: () => import("@fontsource-variable/space-grotesk/index.css") },
  // Wide and loud. Headlines run shorter: 11 characters a line.
  unbounded: {
    display: '"Unbounded Variable"',
    weight: 700,
    tracking: "-0.04em",
    em: "normal",
    scale: 0.78,
    load: () => import("@fontsource-variable/unbounded/index.css"),
  },
  // Editorial serif with an italic <em>.
  serif: {
    display: '"Instrument Serif"',
    weight: 400,
    tracking: "-0.02em",
    em: "italic",
    scale: 1.12,
    load: () => Promise.all([import("@fontsource/instrument-serif/400.css"), import("@fontsource/instrument-serif/400-italic.css")]),
  },
  // Engraved, official: a high-contrast Garamond for headlines, deeds and certificates (DEED).
  engraved: {
    display: '"Cormorant Garamond Variable"',
    weight: 600,
    tracking: "-0.015em",
    em: "italic",
    scale: 1.1,
    load: () => Promise.all([import("@fontsource-variable/cormorant-garamond/wght.css"), import("@fontsource-variable/cormorant-garamond/wght-italic.css")]),
  },
  // Industrial: IBM Plex all the way down.
  plex: {
    display: '"IBM Plex Sans Variable"',
    sans: '"IBM Plex Sans Variable", system-ui, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
    weight: 650,
    tracking: "-0.035em",
    em: "normal",
    load: () =>
      Promise.all([
        import("@fontsource-variable/ibm-plex-sans/index.css"),
        import("@fontsource/ibm-plex-mono/400.css"),
        import("@fontsource/ibm-plex-mono/500.css"),
        import("@fontsource/ibm-plex-mono/600.css"),
      ]),
  },
};

// Loads a font set and points the CSS variables at it. Resolves when the fonts are ready (or after 1.5 s).
export async function applyFonts(name: FontSet) {
  const f = FONT_SETS[name] ?? FONT_SETS.bricolage;
  const root = document.documentElement.style;
  root.setProperty("--display", `${f.display}, ${GEIST}`);
  root.setProperty("--sans", f.sans ?? GEIST);
  root.setProperty("--mono", f.mono ?? GEIST_MONO);
  root.setProperty("--display-weight", String(f.weight));
  root.setProperty("--display-tracking", f.tracking);
  root.setProperty("--em-style", f.em);
  root.setProperty("--display-scale", String(f.scale ?? 1));
  document.documentElement.dataset.fonts = name;
  const timeout = new Promise((r) => setTimeout(r, 1500));
  await Promise.race([f.load().then(() => document.fonts?.ready), timeout]).catch(() => {});
}
