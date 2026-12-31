import { test } from "node:test";
import assert from "node:assert/strict";
import { contrast, hexToOklch, oklchToHex, makePalette } from "../src/engine/color.js";
import { direction, directionMarkdown } from "../src/engine/generate.js";
import * as D from "../src/engine/data.js";

test("contrast matches known WCAG values", () => {
  assert.equal(Math.round(contrast("#000", "#fff")), 21);
  assert.equal(contrast("#767676", "#ffffff").toFixed(2), "4.54");
});
test("hex survives a round trip through OKLCH", () => {
  for (const h of ["#0f766e", "#ff6b57", "#1b1f3b", "#fdc800"]) assert.equal(oklchToHex(...hexToOklch(h)), h);
});
test("every palette passes contrast at every hue", () => {
  const bad = [];
  for (let hue = 0; hue < 360; hue += 3) for (const intensity of ["muted", "balanced", "vivid"]) for (const scheme of ["analogous", "split", "complement", "triad", "mono"]) for (const neutral of ["tinted", "warm", "cool", "pure"]) {
    const p = makePalette({ hue, intensity, scheme, neutral });
    if (!p.allPass) for (const m of ["light", "dark"]) for (const c of p.contrast[m]) if (!c.pass) bad.push(`${hue} ${intensity} ${m} ${c.pair} ${c.ratio}`);
  }
  assert.equal(bad.length, 0, `${bad.length} failures, e.g. ${bad.slice(0, 8).join("; ")}`);
});
test("every temperament has options in every category", () => {
  for (const t of Object.keys(D.TEMPERAMENTS)) for (const k of ["PAIRINGS", "LAYOUTS", "SHAPES", "SURFACES", "MOTIONS", "DENSITIES", "SIGNATURES"]) assert.ok(D[k].some((x) => x.t.includes(t)), `${t} has no ${k}`);
});
test("same seed repeats, different seeds vary", () => {
  const brief = "Landing page for a small bakery in Breda";
  assert.equal(directionMarkdown(direction({ brief, seed: 4 })), directionMarkdown(direction({ brief, seed: 4 })));
  const set = new Set();
  for (let i = 0; i < 200; i++) { const d = direction({ brief, seed: i }); set.add([d.pairing.id, d.layout.id, d.signature.id, Math.round(d.palette.input.hue)].join()); }
  assert.ok(set.size > 180, `only ${set.size} distinct of 200`);
});
test("brand color is respected and bad input is refused", () => {
  assert.ok(Math.abs(direction({ brand_color: "#0f766e" }).palette.input.hue - hexToOklch("#0f766e")[2]) < 0.01);
  assert.ok(direction({ brand_color: "teal-ish" }).error);
});
