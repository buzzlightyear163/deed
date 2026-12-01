// How this launchpad looks. Change the theme, the fonts, the background and the home page layout here.
// Previews: add ?theme=ember&fonts=syne&hero=center&visual=curve&decor=grid to any URL (scripts/preview_themes.py does this).

import { themes, type Decor, type Theme } from "../lib/themes";
import type { FontSet } from "../lib/fonts";

// ice · ember · mint · violet · gold · rose · crimson · lime · graphite · ink · paper
// Or a preset with a few colors changed: { ...themes.ice, brand: "#2f6bff" }
export const THEME: Theme = themes.ink;

// bricolage · geist · syne · grotesk · unbounded · serif · engraved · plex
export const FONTS: FontSet = "engraved";

// The page background pattern: contours · rings · grid · dots · guilloche · none
export const DECOR: Decor = "guilloche";

export const LAYOUT: Layout = {
  // split: text left, visual right · center: big centered headline, visual wide below · board: headline and a live coin board
  hero: "split",
  // curve: the real bonding curve with live coins on it · moat: MOAT's 3D island · custom: src/brand/CustomVisual.tsx
  visual: "custom",
  // Home sections in order: strip · ledger · features · bundle (needs a custom curve) · streaks (needs airdrops) · end
  sections: ["strip", "ledger", "features", "end"],
};

export type Layout = {
  hero: "split" | "center" | "board";
  visual: "curve" | "moat" | "custom";
  sections: ("strip" | "ledger" | "features" | "bundle" | "streaks" | "end")[];
};
