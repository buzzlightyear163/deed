// How this launchpad looks. Change the theme, the fonts, the background and the home page layout here.
// Previews: add ?theme=ember&fonts=syne&hero=center&visual=curve&decor=grid to any URL (scripts/preview_themes.py does this).

import { themes, type Decor, type Theme } from "../lib/themes";
import type { FontSet } from "../lib/fonts";

// ice · ember · mint · violet · gold · rose · crimson · lime · graphite · paper
// Or a preset with a few colors changed: { ...themes.ice, brand: "#2f6bff" }
// Graphite with the ice-blue accent from the X graphics (grafik/cfg.json, palette "graphite").
export const THEME: Theme = {
  ...themes.graphite,
  bg: "#0b0c0f",
  bg2: "#0f1115",
  panel: "#14161b",
  panel2: "#191c22",
  panel3: "#20242b",
  accent: "#9cc4e4",
  accent2: "#c9e0f2",
  accent3: "#eef5fb",
  brand: "#6f9cc4",
  brand2: "#4f6f8c",
  onAccent: "#0b1520",
};

// bricolage · geist · syne · grotesk · unbounded · serif · plex
export const FONTS: FontSet = "geist";

// The page background pattern: contours · rings · grid · dots · none
export const DECOR: Decor = "none";

export const LAYOUT: Layout = {
  // split: text left, visual right · center: big centered headline, visual wide below · board: headline and a live coin board
  hero: "split",
  // curve: the real bonding curve with live coins on it · moat: MOAT's 3D island · custom: src/brand/CustomVisual.tsx (DEED's black deed card)
  visual: "custom",
  // Home sections in order: strip · ledger · features · bundle (needs a custom curve) · streaks (needs airdrops) · end
  sections: ["strip", "ledger", "features", "end"],
};

export type Layout = {
  hero: "split" | "center" | "board";
  visual: "curve" | "moat" | "custom";
  sections: ("strip" | "ledger" | "features" | "bundle" | "streaks" | "end")[];
};
