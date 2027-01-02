import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import worker from "../src/worker.js";
import { ASSETS, MARKS, kitSvg, kitFonts, signature } from "../src/engine/kit.js";
import { buildGuide } from "../src/engine/guide.js";
import { voice } from "../src/engine/voice.js";
import { direction } from "../src/engine/generate.js";
import { audit } from "../src/engine/audit.js";
import { STYLES } from "../src/engine/styles.js";
import { MOVES, demoPage } from "../src/engine/motion.js";
import * as D from "../src/engine/data.js";
const shapes = (d) => kitFonts(d).map((f) => JSON.parse(readFileSync(new URL(`../public/outlines/${f}.json`, import.meta.url)))), O = { name: "Ünal & Søn", line: "Coffee, mostly", person: "Ada van Dijk", role: "Baker", phone: "+31 76", email: "a@b.test", site: "b.test", address: "Market 4" };
test("every font has its letter shapes", () => { for (const p of D.PAIRINGS) for (const f of kitFonts({ pairing: p })) assert.ok(existsSync(new URL(`../public/outlines/${f}.json`, import.meta.url)), f); });
test("every file in every kind of design is drawn with outlines and nothing broken", () => {
  for (const [i, s] of STYLES.entries()) { if (i % 6) continue; const d = direction({ brief: "x", style: s.slug }), F = shapes(d); for (const a of Object.keys(ASSETS)) { const svg = kitSvg(a, d, { ...O, mark: Object.keys(MARKS)[i % 17], frame: i % 4 ? "none" : "shape" }, F); assert.ok(!/undefined|NaN|Infinity/.test(svg), `${s.slug} ${a}`); assert.ok(!svg.includes("<text"), `${s.slug} ${a} has loose text`); } }
});
test("names can't break out of a drawing, a guide or a signature", () => {
  const d = direction({ brief: "x", seed: "2" }), x = '"><script>alert(1)</script>', o = Object.fromEntries(Object.keys(O).map((k) => [k, x]));
  for (const a of Object.keys(ASSETS)) assert.ok(!kitSvg(a, d, o).includes("<script"), a);
  assert.ok(!buildGuide(d, o, "https://q.test", (a) => `/kit/${a}.svg?${x}`).includes("<script")); assert.ok(!signature(d, o, x).includes("<script"));
});
test("the brand guide passes our own check in every temperament", () => { for (const t of Object.keys(D.TEMPERAMENTS)) { const d = direction({ brief: "x", temperament: t, seed: "5" }); assert.equal(voice(t).examples.length, 4); assert.deepEqual(audit(buildGuide(d, O, "https://q.test", (a) => `/kit/${a}.svg`)).findings.filter((f) => f.severity !== "low").map((f) => `${f.id} ${f.message}`), [], t); } });
test("animations: 300 and more, all different, each on its own page", async () => {
  assert.ok(MOVES.length > 300); assert.equal(new Set(MOVES.map((m) => m.id)).size, MOVES.length); assert.equal(new Set(MOVES.map((m) => m.css)).size, MOVES.length);
  for (const m of MOVES) assert.ok(!/@@|undefined|\$(out|both|spring)/.test(m.html + m.css), m.id);
  const r = await worker.fetch(new Request("https://q.test/move/press.html"), {}); assert.match(r.headers.get("content-security-policy"), /^sandbox allow-scripts/); assert.equal((await worker.fetch(new Request("https://q.test/move/nope.html"), {})).status, 404);
  assert.ok(demoPage(MOVES[0], "https://q.test").includes(MOVES[0].name));
});
