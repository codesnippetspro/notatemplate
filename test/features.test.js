import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import worker from "../src/worker.js";
import { callTool, allStyles } from "../src/tools.js";
import { buildPage, buildSlides } from "../src/engine/page.js";
import { audit } from "../src/engine/audit.js";
import { publicUrl } from "../src/fetch.js";
import { FORMATS } from "../src/engine/export.js";
import { ASSETS } from "../src/engine/kit.js";
import * as D from "../src/engine/data.js";
const get = async (p) => { const r = await worker.fetch(new Request("https://notatemplate.dev" + p), {}); return [r.status, await r.text(), r.headers]; };

test("96 named styles, and the six in each group look apart", () => {
  const all = allStyles(); assert.equal(all.length, 96); assert.equal(new Set(all.map((s) => s.slug)).size, 96);
  for (const t of Object.keys(D.TEMPERAMENTS)) assert.equal(new Set(all.filter((s) => s.temperament === t).map((s) => s.layout)).size, 6, t);
  assert.equal(callTool("get_direction", { brief: "A bakery", style: "wool-socks" }).data.brand, callTool("get_direction", { brief: "A bank", style: "wool-socks" }).data.brand);
});
test("every layout and kind gives a page that passes our own check", () => {
  for (const l of D.LAYOUTS) for (const kind of Object.keys(D.KINDS)) { const r = buildPage({ brief: "A ferry with four stops", layout: l.id, kind, seed: "3" }), a = audit(r.html); assert.deepEqual(a.findings.filter((f) => f.severity !== "low"), [], `${l.id} ${kind}`); assert.equal((r.html.match(/<h1/g) || []).length, 1); }
  assert.ok(buildSlides({ brief: "x" }).slides >= 5);
});
test("words from outside are escaped everywhere", async () => {
  const x = '"><script>alert(1)</script>'; for (const p of ["/page.html", "/slides.html", "/kit/logo.svg"]) { const [s, b] = await get(`${p}?brief=${encodeURIComponent(x)}&name=${encodeURIComponent(x)}&headline=${encodeURIComponent(x)}&item=${encodeURIComponent(x)}`); assert.equal(s, 200); assert.ok(!b.includes("<script>alert"), p); }
  const [, , h] = await get("/page.html?brief=x"); assert.match(h.get("content-security-policy"), /sandbox/); assert.match(h.get("content-security-policy"), /script-src 'none'/); assert.equal(h.get("x-robots-tag"), "noindex");
});
test("exports and kit files answer at their own address", async () => {
  for (const f of Object.keys(FORMATS)) { const [s, b] = await get(`/tokens/${f}?brief=x&seed=2`); assert.equal(s, 200); assert.ok(b.length > 200 && !/undefined|NaN/.test(b), f); } JSON.parse((await get("/tokens/json?brief=x"))[1]);
  for (const a of Object.keys(ASSETS)) { const [s, b] = await get(`/kit/${a}.svg?name=Tea`); assert.equal(s, 200); assert.ok(b.startsWith("<svg") && !/undefined|NaN/.test(b), a); }
  assert.equal((await get("/tokens/constructor?brief=x"))[0], 400); assert.equal((await get("/kit/toString.svg"))[0], 404 === (await get("/kit/toString.svg"))[0] ? 404 : 400);
});
test("only public web pages are opened", () => {
  for (const u of ["http://localhost/", "http://127.0.0.1", "http://2130706433/", "http://0x7f.1/", "http://[::1]/", "http://10.0.0.1/", "http://a.internal/", "file:///etc/passwd", "ftp://a.com", "http://user:pw@a.com", "http://a.com:8080", "http://localhost./", "javascript:alert(1)", "metadata"]) assert.equal(publicUrl(u), null, u);
  assert.equal(publicUrl("Example.nl/x#y").href, "https://example.nl/x");
});
test("fixing makes a page better and never breaks a good one", () => {
  const bad = "<html><body><h1>Hi there</h1><input placeholder='Email'><style>p{color:#bbb;background:#fff;transition:all 1s}button{outline:none}</style></body></html>", r = callTool("fix_page", { source: bad }).data;
  assert.ok(r.after.accessibility > r.before.accessibility); assert.equal(callTool("fix_page", { source: r.source }).data.changes.length, 0); const good = buildPage({ brief: "x" }).html; assert.equal(callTool("fix_page", { source: good }).data.source, good);
});
test("reading a site finds its colors and fonts", () => { const d = callTool("read_site", { source: "<title>Tea</title><style>:root{--b:#0a7a5c}body{background:#fffdf5;color:#222;font-family:'Lora',serif}a{color:var(--b)}h1{font-family:Anton}</style>" }); return d.then((r) => { assert.equal(r.data.colors.brand, "#0a7a5c"); assert.equal(r.data.colors.background, "#fffdf5"); assert.equal(r.data.fonts.body, "Lora"); assert.equal(r.data.fonts.display, "Anton"); }); });
test("the command line works without a connection", () => {
  const dir = mkdtempSync(join(tmpdir(), "nat-")), bin = new URL("../bin/nat.mjs", import.meta.url).pathname, run = (...a) => execFileSync("node", [bin, ...a], { cwd: dir, encoding: "utf8" });
  run("new", "a tea shop", "--seed", "4"); assert.match(readFileSync(join(dir, "DESIGN.md"), "utf8"), /^---\nversion/); run("page", "a tea shop"); assert.match(run("check", "index.html"), /Nothing found/);
  writeFileSync(join(dir, "bad.html"), "<html><body><img src=a.png></body></html>"); assert.equal(spawnSync("node", [bin, "check", "bad.html"], { cwd: dir }).status, 1); assert.ok(JSON.parse(run("check", "index.html", "--sarif")).runs);
});
