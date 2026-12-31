// Color math: OKLCH <-> sRGB, WCAG contrast, palettes with verified contrast.
// No dependencies. Every ratio we report is computed here, not estimated.

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const gam = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
const lin = (x) => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));

function oklchToLinear(L, C, H) {
  const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** Reduce chroma until the color fits sRGB. Returns [L, C, H]. */
export function toGamut(L, C, H) {
  L = clamp(L);
  if (inGamut(oklchToLinear(L, C, H))) return [L, C, H];
  let lo = 0, hi = C;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear(L, mid, H))) lo = mid; else hi = mid;
  }
  return [L, lo, H];
}
export function oklchToHex(L, C, H) {
  const [l, c, h] = toGamut(L, C, H);
  return "#" + oklchToLinear(l, c, h).map((v) => Math.round(clamp(gam(clamp(v))) * 255).toString(16).padStart(2, "0")).join("");
}
export function parseHex(hex) {
  let s = String(hex || "").trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split("").map((ch) => ch + ch).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
}
export function hexToOklch(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [L, Math.hypot(A, B), H];
}
export function luminance(hex) {
  const [r, g, b] = parseHex(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
const r2 = (n) => Math.round(n * 100) / 100;
export const css = (L, C, H) => { const [l, c, h] = toGamut(L, C, H); return `oklch(${r2(l * 100)}% ${Math.round(c * 1000) / 1000} ${Math.round(h * 10) / 10})`; };

/** Move lightness away from the background until the target ratio holds. */
export function ensureContrast([L, C, H], bgHex, target) {
  const darker = luminance(bgHex) > 0.4;
  let l = L;
  for (let i = 0; i < 100; i++) {
    if (contrast(oklchToHex(l, C, H), bgHex) >= target) break;
    l = clamp(l + (darker ? -0.01 : 0.01));
  }
  return [l, toGamut(l, C, H)[1], H];
}

export function checkContrast(fg, bg) {
  if (!parseHex(fg) || !parseHex(bg)) return { error: "Use hex colors like #1a1a1a." };
  const ratio = contrast(fg, bg);
  const out = { fg, bg, ratio: r2(ratio), aa_text: ratio >= 4.5, aa_large_text: ratio >= 3, aa_ui: ratio >= 3, aaa_text: ratio >= 7 };
  if (ratio < 4.5) {
    const fixed = ensureContrast(hexToOklch(fg), bg, 4.5);
    out.suggestion = { fg: oklchToHex(...fixed), ratio: r2(contrast(oklchToHex(...fixed), bg)), note: "Same hue, lightness nudged until AA passes." };
  }
  return out;
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT = [0.975, 0.945, 0.89, 0.82, 0.73, 0.64, 0.55, 0.46, 0.37, 0.28, 0.2];
function ramp(H, cmax) {
  const o = {};
  STEPS.forEach((s, i) => {
    const bell = Math.sin(Math.PI * Math.pow(i / (STEPS.length - 1), 0.85));
    o[s] = [LIGHT[i], cmax * (0.12 + 0.88 * bell), H];
  });
  return o;
}
const CHROMA = { muted: 0.07, balanced: 0.125, vivid: 0.19 };
const SCHEMES = { analogous: 32, split: 150, complement: 180, triad: 120, mono: 0 };
const isYellowish = (H) => H >= 70 && H <= 128;

/**
 * Build a full light and dark token set from one hue.
 * intensity: muted | balanced | vivid. scheme decides where the accent sits.
 */
export function makePalette({ hue = 32, intensity = "balanced", scheme = "split", neutral = "tinted" } = {}) {
  const H = ((hue % 360) + 360) % 360;
  const cmax = CHROMA[intensity] || CHROMA.balanced;
  const accentH = (H + (SCHEMES[scheme] ?? 150)) % 360;
  const nC = neutral === "pure" ? 0 : neutral === "warm" ? 0.012 : neutral === "cool" ? 0.012 : 0.01;
  const nH = neutral === "warm" ? 70 : neutral === "cool" ? 250 : H;
  const brand = ramp(H, cmax), acc = ramp(accentH, cmax * 0.9), neu = ramp(nH, nC * 1.6);
  const hex = (t) => oklchToHex(...t);
  const status = { success: 150, warning: 75, danger: 27, info: 245 };

  const theme = (dark) => {
    const bg = hex(dark ? [0.17, nC * 1.4, nH] : [0.985, nC * 0.6, nH]);
    const surface = hex(dark ? [0.215, nC * 1.5, nH] : [0.955, nC * 0.9, nH]);
    const text = hex(ensureContrast(dark ? [0.95, nC, nH] : [0.2, nC * 1.6, nH], surface, 12));
    const muted = hex(ensureContrast(dark ? [0.72, nC * 1.2, nH] : [0.48, nC * 1.6, nH], surface, 4.6));
    const border = hex(dark ? [0.3, nC * 1.5, nH] : [0.88, nC, nH]);
    const borderStrong = hex(ensureContrast(dark ? [0.52, nC * 1.5, nH] : [0.62, nC * 1.6, nH], bg, 3.05));
    const fillL = isYellowish(H) ? (dark ? 0.86 : 0.87) : dark ? 0.72 : 0.55;
    const brandFill = hex([fillL, cmax, H]);
    const ink = hex([0.18, nC * 1.6, nH]), paper = hex([0.99, nC * 0.4, nH]);
    const onBrand = contrast(paper, brandFill) >= 4.5 ? paper : contrast(ink, brandFill) >= 4.5 ? ink : contrast(paper, brandFill) > contrast(ink, brandFill) ? "#ffffff" : "#000000";
    const link = hex(ensureContrast([dark ? 0.78 : 0.5, cmax, H], surface, 4.6));
    const accent = hex(ensureContrast([dark ? 0.8 : 0.52, cmax * 0.9, accentH], surface, 4.6));
    const focus = hex(ensureContrast([dark ? 0.8 : 0.5, Math.max(cmax, 0.14), accentH], bg, 3.1));
    const t = { bg, surface, text, muted, border, "border-strong": borderStrong, brand: brandFill, "on-brand": onBrand, link, accent, focus };
    for (const [k, h] of Object.entries(status)) t[k] = hex(ensureContrast([dark ? 0.78 : 0.5, 0.15, h], surface, 4.6));
    return t;
  };
  const light = theme(false), dark = theme(true);
  const pairs = (t) => [
    ["text", "bg", 4.5], ["text", "surface", 4.5], ["muted", "bg", 4.5], ["muted", "surface", 4.5], ["link", "bg", 4.5], ["link", "surface", 4.5],
    ["accent", "surface", 4.5], ["on-brand", "brand", 4.5], ["border-strong", "bg", 3], ["focus", "bg", 3],
    ["success", "surface", 4.5], ["warning", "surface", 4.5], ["danger", "surface", 4.5], ["info", "surface", 4.5],
  ].map(([f, b, need]) => ({ pair: `${f} on ${b}`, ratio: r2(contrast(t[f], t[b])), needs: need, pass: contrast(t[f], t[b]) >= need }));
  const ramps = {};
  for (const [name, r] of [["brand", brand], ["accent", acc], ["neutral", neu]]) {
    ramps[name] = {};
    for (const s of STEPS) ramps[name][s] = { hex: hex(r[s]), oklch: css(...r[s]) };
  }
  return {
    input: { hue: H, intensity, scheme, neutral, accentHue: accentH },
    light, dark, ramps,
    contrast: { light: pairs(light), dark: pairs(dark) },
    allPass: [...pairs(light), ...pairs(dark)].every((p) => p.pass),
    note: isYellowish(H) ? "Yellow and lime fills cannot carry white text. The brand fill stays bright and takes dark text; links use a darker cut of the same hue." : undefined,
  };
}

export function paletteCss(p, { selector = ":root", darkMode = true } = {}) {
  const block = (t) => Object.entries(t).map(([k, v]) => `  --${k}: ${v};`).join("\n");
  const rampVars = Object.entries(p.ramps).flatMap(([n, r]) => Object.entries(r).map(([s, v]) => `  --${n}-${s}: ${v.oklch};`)).join("\n");
  let out = `${selector} {\n  color-scheme: light${darkMode ? " dark" : ""};\n${block(p.light)}\n${rampVars}\n}`;
  if (darkMode) out += `\n@media (prefers-color-scheme: dark) {\n  ${selector} {\n${block(p.dark).replace(/^/gm, "  ")}\n  }\n}`;
  return out;
}
