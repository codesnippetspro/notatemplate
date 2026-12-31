import { test } from "node:test";
import assert from "node:assert/strict";
import { TOOLS, callTool } from "../src/tools.js";

test("every tool runs", () => {
  const args = { get_direction: { brief: "Docs for a CLI", seed: 3 }, compare_directions: { brief: "Portfolio for a photographer", count: 4 }, audit_page: { source: "a{color:#999;background:#fff}" }, make_palette: { brand_color: "#ff6b57" }, check_contrast: { foreground: "#999", background: "#fff" }, get_pattern: { section: "hero" } };
  for (const t of TOOLS) { const r = callTool(t.name, args[t.name]); assert.ok(r.text && r.data, `${t.name}: ${r.error}`); }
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
