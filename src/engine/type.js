// Fluid type scales. Output is clamp() so text scales between two viewports
// without breakpoints and still respects user zoom (rem based).
const r3 = (n) => Math.round(n * 1000) / 1000;
export const RATIOS = { "minor-second": 1.067, "major-second": 1.125, "minor-third": 1.2, "major-third": 1.25, "perfect-fourth": 1.333, "augmented-fourth": 1.414, "perfect-fifth": 1.5, golden: 1.618 };
const NAMES = ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"];

export function typeScale({ base = 17, ratio = 1.25, minRatio, steps = 8, minViewport = 360, maxViewport = 1280, baseMin } = {}) {
  ratio = typeof ratio === "string" ? RATIOS[ratio] || parseFloat(ratio) || 1.25 : ratio;
  ratio = Math.min(1.7, Math.max(1.05, ratio));
  base = Math.min(22, Math.max(14, base));
  const rMin = minRatio || Math.max(1.067, 1 + (ratio - 1) * 0.62);
  const bMin = baseMin || Math.max(15, base - 1);
  steps = Math.min(10, Math.max(4, steps));
  const out = [];
  for (let i = 0; i < steps; i++) {
    const p = i - 2;
    // Steps below body text use fixed, readable sizes: a steep ratio must not shrink them.
    const small = { "-1": 0.875, "-2": 0.78 }[p];
    const min = small ? Math.max(12, bMin * small) / 16 : (bMin * Math.pow(rMin, p)) / 16;
    const max = small ? Math.max(12, base * small) / 16 : (base * Math.pow(ratio, p)) / 16;
    const slope = (max - min) / ((maxViewport - minViewport) / 16);
    const inter = min - slope * (minViewport / 16);
    const lh = p <= 0 ? (p < 0 ? 1.5 : 1.6) : max >= 3 ? 1.02 : max >= 2 ? 1.1 : max >= 1.4 ? 1.2 : max >= 1.1 ? 1.4 : 1.6;
    const track = max >= 3 ? "-0.03em" : max >= 2 ? "-0.02em" : max >= 1.4 ? "-0.01em" : p < 0 ? "0.01em" : "0";
    out.push({
      name: NAMES[i], minPx: r3(min * 16), maxPx: r3(max * 16), lineHeight: lh, tracking: track,
      clamp: Math.abs(max - min) < 0.01 ? `${r3(max)}rem` : `clamp(${r3(min)}rem, ${r3(inter)}rem + ${r3(slope * 100)}vw, ${r3(max)}rem)`,
    });
  }
  return { input: { base, ratio, minRatio: r3(rMin), minViewport, maxViewport }, steps: out };
}
export const typeCss = (s) => s.steps.map((x) => `  --text-${x.name}: ${x.clamp};`).join("\n");

export function spaceScale(unit = 4, density = "regular") {
  const mult = { compact: 0.85, regular: 1, airy: 1.25 }[density] || 1;
  const stepsBase = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32];
  return stepsBase.map((s, i) => ({ name: String(i + 1), rem: r3((s * unit * mult) / 16) }));
}
