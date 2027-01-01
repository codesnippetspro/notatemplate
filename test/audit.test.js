import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "../src/engine/audit.js";
import { direction, directionCss } from "../src/engine/generate.js";
import { typeScale } from "../src/engine/type.js";
const ids = (s) => audit(s).findings.map((f) => f.id);

test("catches a typical generated page", () => {
  const got = ids(`<!doctype html><html><head><script src="a.js"></script><style>body{font-family:Inter;color:#999;background:#fff}h1{background:linear-gradient(90deg,#7c3aed,#ec4899);background-clip:text}a{outline:none;transition:all .2s}</style></head><body><h1>Supercharge your work 🚀</h1><h3>Fast</h3><img src="a.png"><input placeholder="Email"></body></html>`);
  for (const id of ["purple-gradient", "gradient-text", "emoji-icon", "default-font", "cliche-copy", "lang", "viewport", "title", "main", "heading-skip", "label", "alt", "img-size", "blocking-script", "focus", "reduced-motion", "contrast"]) assert.ok(got.includes(id), `missed ${id}`);
});
test("a clean page has no findings", () => {
  const css = directionCss(direction({ brief: "bakery", seed: 4 }));
  assert.deepEqual(audit(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bread</title><meta name="description" content="Bread"><meta name="viewport" content="width=device-width"><style>${css} body{color:var(--text);background:var(--bg);font-family:var(--font-body)}</style></head><body><main><h1>Bread, daily from six</h1><label for="e">Email</label><input id="e" type="email" autocomplete="email"><img src="b.avif" alt="Loaves" width="10" height="10"></main></body></html>`).findings, []);
});
test("refuses empty and oversized input, survives junk", () => {
  assert.ok(audit("").error); assert.ok(audit("a".repeat(250001)).error);
  const fill = (x) => x.repeat(Math.floor(250000 / x.length));
  for (const junk of ["<div ", "<", "{", "a{color:", "<style>", "<script ", "<html ", "<html><head><script src=", "<label for=", "<img ", "<input ", "<title> ", "linear-gradient(", "a{color:#999;background:#fff}", "<html><input>"]) {
    const t = Date.now(); audit(fill(junk));
    assert.ok(Date.now() - t < 1000, `slow: ${JSON.stringify(junk)} ${Date.now() - t}ms`);
  }
});
test("small text never drops below 12px", () => {
  for (const ratio of [1.2, 1.414, 1.618]) for (const base of [16, 17, 18]) for (const s of typeScale({ base, ratio }).steps) assert.ok(s.minPx >= 12 && s.maxPx >= 12, `${s.name} ${s.minPx}/${s.maxPx}`);
});
test("a bare snippet is treated as HTML and scores badly when it should", () => {
  const r = audit(`<h1>Supercharge your workflow</h1>\n<h3>Seamless</h3>\n<img src="a.png">\n<style>body{font-family:Inter;color:#9ca3af;background:#ffffff}h1{background:linear-gradient(90deg,#7c3aed,#ec4899)}</style>`);
  for (const id of ["alt", "img-size", "heading-skip", "contrast", "cliche-copy"]) assert.ok(r.findings.some((f) => f.id === id), id);
  assert.ok(r.scores.originality <= 55 && r.scores.accessibility <= 50, JSON.stringify(r.scores));
});
