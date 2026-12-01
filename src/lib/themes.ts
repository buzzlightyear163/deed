// The ten color themes. Engine file: pick one in src/brand/theme.ts, or spread one and change a few colors:
//   export const THEME = { ...themes.ice, brand: "#2f6bff" };
//
// Keys:
//   bg, bg2              page background (bg2 a touch lighter)
//   panel, panel2, panel3 cards and inputs, from flat to raised
//   text, soft, muted, dim body text, from strongest to faintest
//   accent, accent2, accent3 the highlight color in three steps; accent3 has the most contrast against bg
//   brand, brand2        the strong brand color and its deep shade (bars, glows, the curve)
//   onAccent             text on primary buttons
//   ok, down             good and bad (graduated, clean / bundled, left out)

export type Theme = {
  mode: "dark" | "light";
  bg: string;
  bg2: string;
  panel: string;
  panel2: string;
  panel3: string;
  text: string;
  soft: string;
  muted: string;
  dim: string;
  accent: string;
  accent2: string;
  accent3: string;
  brand: string;
  brand2: string;
  onAccent: string;
  ok: string;
  down: string;
};

const dark = (t: Omit<Theme, "mode">): Theme => ({ mode: "dark", ...t });

export const themes = {
  // MOAT. Security, infrastructure, deep water.
  ice: dark({
    bg: "#060b14",
    bg2: "#08101d",
    panel: "#0d1626",
    panel2: "#111d31",
    panel3: "#16243b",
    text: "#e9f2ff",
    soft: "#b6c4da",
    muted: "#8291a9",
    dim: "#56657d",
    accent: "#9fd8ff",
    accent2: "#cdebff",
    accent3: "#eef8ff",
    brand: "#3e8bff",
    brand2: "#1d4ed8",
    onAccent: "#06223f",
    ok: "#7cebc6",
    down: "#ff6b8a",
  }),
  // Launch, heat, energy, the forge.
  ember: dark({
    bg: "#0d0806",
    bg2: "#120b08",
    panel: "#1a110c",
    panel2: "#221610",
    panel3: "#2c1d15",
    text: "#fbefe6",
    soft: "#d8c4b6",
    muted: "#a28c7d",
    dim: "#6f5b4e",
    accent: "#ffb27a",
    accent2: "#ffd2b0",
    accent3: "#fff0e4",
    brand: "#ff6a2b",
    brand2: "#c2410c",
    onAccent: "#3a1203",
    ok: "#8be0a4",
    down: "#ff5f6d",
  }),
  // Money, volume, growth.
  mint: dark({
    bg: "#04100c",
    bg2: "#061510",
    panel: "#0a1d17",
    panel2: "#0e261e",
    panel3: "#133127",
    text: "#e6fbf2",
    soft: "#b3d6c8",
    muted: "#7fa395",
    dim: "#4f6f63",
    accent: "#7ff0c4",
    accent2: "#bdf7df",
    accent3: "#ecfff6",
    brand: "#19c98b",
    brand2: "#0b8a5e",
    onAccent: "#032a1b",
    ok: "#b4f58a",
    down: "#ff6b7d",
  }),
  // AI, premium, privacy.
  violet: dark({
    bg: "#0a0712",
    bg2: "#0e0a18",
    panel: "#151022",
    panel2: "#1b142c",
    panel3: "#241b38",
    text: "#f0ebff",
    soft: "#c6bde0",
    muted: "#9188ad",
    dim: "#5f587a",
    accent: "#c4a8ff",
    accent2: "#e0d2ff",
    accent3: "#f6f1ff",
    brand: "#8b5cf6",
    brand2: "#5b21b6",
    onAccent: "#1e0b45",
    ok: "#7ee8c5",
    down: "#ff6b9a",
  }),
  // Rewards, royalties, premium.
  gold: dark({
    bg: "#0c0a05",
    bg2: "#110e07",
    panel: "#18140b",
    panel2: "#201a0f",
    panel3: "#2a2214",
    text: "#fbf5e6",
    soft: "#d9ccae",
    muted: "#a5977a",
    dim: "#6f644d",
    accent: "#f4cf72",
    accent2: "#f9e3aa",
    accent3: "#fff8e6",
    brand: "#e0a526",
    brand2: "#a16207",
    onAccent: "#2e1f02",
    ok: "#9be08b",
    down: "#ff6b6b",
  }),
  // Social, culture, community.
  rose: dark({
    bg: "#10070b",
    bg2: "#160a10",
    panel: "#1f0f17",
    panel2: "#28141e",
    panel3: "#331a27",
    text: "#ffeef4",
    soft: "#dcbccb",
    muted: "#a88696",
    dim: "#735a66",
    accent: "#ffa3c4",
    accent2: "#ffcfe0",
    accent3: "#fff0f5",
    brand: "#f43f7f",
    brand2: "#be185d",
    onAccent: "#420a20",
    ok: "#86e8bf",
    down: "#ff8a4c",
  }),
  // War, alarm, risk.
  crimson: dark({
    bg: "#0b0606",
    bg2: "#110808",
    panel: "#190c0c",
    panel2: "#211010",
    panel3: "#2b1515",
    text: "#fbecea",
    soft: "#d8bcb8",
    muted: "#a38581",
    dim: "#6e5653",
    accent: "#ff8a80",
    accent2: "#ffc1ba",
    accent3: "#fff0ee",
    brand: "#e5322d",
    brand2: "#991b1b",
    onAccent: "#3d0705",
    ok: "#8fe3b0",
    down: "#ffb44d",
  }),
  // Degen, speed.
  lime: dark({
    bg: "#070a04",
    bg2: "#0a0e06",
    panel: "#10150a",
    panel2: "#151c0e",
    panel3: "#1c2513",
    text: "#f2fbe4",
    soft: "#c9d9b0",
    muted: "#93a47b",
    dim: "#5f6d4d",
    accent: "#d4ff5c",
    accent2: "#e8ffa6",
    accent3: "#f8ffe6",
    brand: "#9be00f",
    brand2: "#5c8a00",
    onAccent: "#1c2900",
    ok: "#5ef0c0",
    down: "#ff5f7a",
  }),
  // Minimal, monochrome, serious.
  graphite: dark({
    bg: "#0a0a0b",
    bg2: "#0e0e10",
    panel: "#151517",
    panel2: "#1b1b1e",
    panel3: "#232327",
    text: "#f2f2f3",
    soft: "#c4c4c8",
    muted: "#8e8e94",
    dim: "#5d5d63",
    accent: "#e6e6e9",
    accent2: "#f3f3f5",
    accent3: "#ffffff",
    brand: "#b9b9bf",
    brand2: "#6e6e75",
    onAccent: "#111113",
    ok: "#8ee0b2",
    down: "#ff6b6b",
  }),
  // Deeds, registries, official documents. Ink black, ivory engraving, an antique-gold seal (DEED).
  ink: dark({
    bg: "#08090b",
    bg2: "#0b0c0f",
    panel: "#111216",
    panel2: "#16171c",
    panel3: "#1d1e24",
    text: "#f3ede1",
    soft: "#cfc7b6",
    muted: "#978f7f",
    dim: "#615c53",
    accent: "#e2d2ae",
    accent2: "#efe4cb",
    accent3: "#fbf6ea",
    brand: "#c39a55",
    brand2: "#8a6630",
    onAccent: "#1d1508",
    ok: "#a7d7b6",
    down: "#e8806f",
  }),
  // Light, editorial, trust.
  paper: {
    mode: "light",
    bg: "#f5f2ea",
    bg2: "#efeadf",
    panel: "#fffdf8",
    panel2: "#f8f4ea",
    panel3: "#efe9dc",
    text: "#17171a",
    soft: "#3d3c40",
    muted: "#6b6964",
    dim: "#98948b",
    accent: "#2346d1",
    accent2: "#1a35a6",
    accent3: "#10236e",
    brand: "#2f5bff",
    brand2: "#1d3fd1",
    onAccent: "#ffffff",
    ok: "#0f8f5f",
    down: "#d92d4a",
  } as Theme,
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;
export type Decor = "contours" | "rings" | "grid" | "dots" | "guilloche" | "none";
export const DECORS: Decor[] = ["contours", "rings", "grid", "dots", "guilloche", "none"];

// A banknote-style rosette: bands of interlaced waves around one center (DEED).
function guillocheBody() {
  const out: string[] = [];
  const bands = [
    { r: 250, a: 16, n: 18 },
    { r: 380, a: 22, n: 26 },
    { r: 520, a: 26, n: 34 },
    { r: 670, a: 30, n: 42 },
  ];
  for (const b of bands)
    for (let k = 0; k < 4; k++) {
      const ph = (k / 4) * Math.PI * 2;
      const pts: string[] = [];
      const steps = b.n * 7;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const r = b.r + b.a * Math.sin(b.n * t + ph);
        pts.push(`${(800 + r * Math.cos(t)).toFixed(0)} ${(800 + r * Math.sin(t)).toFixed(0)}`);
      }
      out.push(`<path d='M${pts.join("L")}Z'/>`);
    }
  return out.join("");
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const v =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h.slice(0, 6);
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
const triple = (hex: string) => rgb(hex).join(" ");
export function mix(a: string, b: string, t: number) {
  const x = rgb(a),
    y = rgb(b);
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function decorSvg(kind: Decor, color: string, light: boolean) {
  const op = light ? 0.09 : 0.05;
  const c = encodeURIComponent(color);
  let body = "";
  if (kind === "contours")
    body = [480, 660, 860, 1080, 1320, 1580]
      .map((w, i) => `<rect x='${(1600 - w) / 2}' y='${(1600 - w) / 2}' width='${w}' height='${w}' rx='${[120, 160, 200, 240, 290, 340][i]}'/>`)
      .join("");
  else if (kind === "rings") body = [200, 300, 410, 530, 660, 790].map((r) => `<circle cx='800' cy='800' r='${r}'/>`).join("");
  else if (kind === "guilloche") body = guillocheBody();
  else if (kind === "grid") body = Array.from({ length: 17 }, (_, i) => `<path d='M${i * 100} 0V1600M0 ${i * 100}H1600'/>`).join("");
  else if (kind === "dots") {
    const d: string[] = [];
    for (let y = 40; y < 1600; y += 80) for (let x = 40; x < 1600; x += 80) d.push(`<circle cx='${x}' cy='${y}' r='2.2'/>`);
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1600'><g fill='${color}' fill-opacity='${op * 2.2}'>${d.join("")}</g></svg>`)}")`;
  } else return "none";
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1600' viewBox='0 0 1600 1600'><g fill='none' stroke='${decodeURIComponent(c)}' stroke-opacity='${op}'>${body}</g></svg>`)}")`;
}

// Writes a theme into CSS variables on <html>. Every color in styles.css comes from here.
export function applyTheme(t: Theme, decor: Decor) {
  const light = t.mode === "light";
  const v: Record<string, string> = {};
  for (const k of ["bg", "bg2", "panel", "panel2", "panel3", "text", "soft", "muted", "dim", "accent", "accent2", "accent3", "brand", "brand2", "ok", "down"] as const) {
    v[`--${k}`] = t[k];
    v[`--${k}-rgb`] = triple(t[k]);
  }
  const lineBase = light ? t.text : t.accent;
  v["--line"] = `rgb(${triple(lineBase)} / ${light ? 0.11 : 0.09})`;
  v["--line2"] = `rgb(${triple(lineBase)} / ${light ? 0.18 : 0.17})`;
  v["--line3"] = `rgb(${triple(lineBase)} / ${light ? 0.3 : 0.28})`;
  v["--btn-a"] = light ? t.brand : mix(t.accent3, t.accent, 0.22);
  v["--btn-b"] = light ? t.brand2 : t.accent;
  v["--btn-text"] = t.onAccent;
  v["--em-a"] = t.accent3;
  v["--em-b"] = mix(t.accent, t.brand, light ? 0.6 : 0.3);
  v["--em-c"] = mix(t.brand, t.accent, 0.3);
  v["--down2"] = light ? mix(t.down, "#000000", 0.15) : mix(t.down, "#ffffff", 0.5);
  v["--ok2"] = mix(t.ok, light ? "#000000" : t.bg, 0.25);
  v["--on-ok"] = light ? "#ffffff" : mix(t.ok, "#000000", 0.82);
  v["--glow-rgb"] = triple(light ? t.brand : mix(t.accent, t.brand, 0.35));
  v["--shade-rgb"] = light ? "22 22 26" : triple(mix(t.bg, "#000000", 0.5));
  v["--shadow-rgb"] = light ? "70 60 40" : "0 0 0";
  v["--decor"] = decorSvg(decor, t.accent, light);
  v["color-scheme"] = t.mode;
  const root = document.documentElement;
  for (const [k, val] of Object.entries(v)) root.style.setProperty(k, val);
  root.dataset.mode = t.mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bg);
}

// A theme color as a hex string, read from the live CSS variables (for canvas and WebGL scenes).
export function themeColor(name: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || "#888888";
}
