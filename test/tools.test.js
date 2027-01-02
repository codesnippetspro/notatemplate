import { test } from "node:test";
import assert from "node:assert/strict";
import { TOOLS, callTool, wall } from "../src/tools.js";

test("every tool runs", async () => {
  const args = { build_app_screen: { screen: "order" }, get_direction: { brief: "Docs for a CLI", seed: 3 }, compare_directions: { brief: "Portfolio for a photographer", count: 4 }, audit_page: { source: "a{color:#999;background:#fff}" }, make_palette: { brand_color: "#ff6b57" }, check_contrast: { foreground: "#999", background: "#fff" }, get_pattern: { section: "hero" }, browse_styles: {}, build_page: { brief: "A tea shop" }, build_slides: { brief: "A tea shop" }, export_tokens: { format: "swiftui" }, make_brand_kit: { name: "Tea & Co" }, get_motion: { id: "press" }, get_flow: { flow: "checkout" }, get_rules: {}, build_screen: { screen: "overview" }, review_motion: { source: "a{transition:all 1s}" }, fix_page: { source: "<html><head></head><body><h1>x</h1><input placeholder=\"Email\"></body></html>" }, read_site: { source: "<style>body{background:#fff;color:#222;font-family:Lora}a{color:#0a7}</style>" } };
  const ctx = { base: "https://q.test", fetchPage: async () => ({ error: "no" }), ai: async (job) => ({ sketch: { blocks: [], unsure: [], left: 1, html: "x" }, words: { headline: "a", text: "b", button: "c", items: [], questions: [], description: "", missing: [], left: 1 }, opinion: { verdict: "nearly", why: "", keep: [], change: [], forgettable: "", left: 1 } })[job] }; Object.assign(args, { read_sketch: { image: "x" }, write_copy: { brief: "x", facts: "Open at five" }, second_opinion: { source: "<p>x</p>" } });
  for (const t of TOOLS) { const r = await callTool(t.name, args[t.name], ctx); assert.ok(r.text && r.data, `${t.name}: ${r.error}`); }
});
test("compare returns distinct directions whose seeds reproduce", () => {
  const brief = "Booking app for a gym", { directions } = callTool("compare_directions", { brief, count: 6 }).data;
  assert.equal(directions.length, 6);
  assert.equal(new Set(directions.map((d) => d.temperament)).size, 6);
  for (const d of directions) assert.equal(callTool("get_direction", { brief, seed: d.seed }).data.layout, d.layout);
});
test("bad input gives a readable error", () => {
  assert.equal(callTool("nope", {}), null);
  for (const [n, a] of [["get_direction", {}], ["get_direction", { brief: "x", temperament: "sexy" }], ["get_direction", { brief: "x", constructor: "y" }], ["get_direction", { brief: "x", brand_color: "red" }], ["compare_directions", { brief: "x", count: 99 }], ["get_pattern", { section: "toString" }], ["check_contrast", { foreground: "red", background: "#fff" }], ["get_direction", []]]) assert.ok(callTool(n, a).error, `${n} ${JSON.stringify(a)}`);
});
test("compare can keep going", () => {
  const brief = "Booking app for a gym", one = callTool("compare_directions", { brief, count: 12 }).data, two = callTool("compare_directions", { brief, count: 12, from_seed: one.next_seed }).data;
  assert.equal(one.directions.length, 12); assert.equal(two.directions.length, 12);
  assert.equal(new Set([...one.directions, ...two.directions].map((d) => d.seed)).size, 24);
});
test("the wall gives nine unlike sheets on every page, and each one reproduces", async () => {
  const { COPY } = await import("../src/client/specimen.js"), { PROJECTS } = await import("../src/engine/data.js"); assert.deepEqual([...PROJECTS].sort(), Object.keys(COPY).sort());
  for (const q of [{}, { brief: "A tea shop" }, { temperament: "luxe" }, { brief: "A tea shop", temperament: "future" }]) for (const page of [0, 1, 7, 1000]) {
    const w = wall({ page, ...q }); assert.equal(w.length, 9); assert.ok(new Set(w.map((x) => x.layout)).size >= 7, JSON.stringify([q, page]));
    for (const x of w) assert.equal(callTool("get_direction", { brief: x.brief, seed: x.seed, ...(x.temperament ? { temperament: x.temperament } : {}) }).data.layout, x.layout);
  }
});
