import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { TOOLS, COMPARE, rows } from "../src/site/compare.js";
import { audit } from "../src/engine/audit.js";
const get = async (p, h = {}) => { const r = await worker.fetch(new Request("https://notatemplate.dev" + p, { headers: h }), {}); return [r.status, await r.text()]; };

test("every comparison has the facts, the sources and the words", () => {
  for (const t of TOOLS) {
    const r = rows(t); assert.ok(r.length >= 14 && r.every((x) => x[0] && x[1] && x[2] && ["", "us", "them"].includes(x[3])), t.slug);
    assert.ok(r.some((x) => x[3] === "them"), `${t.slug}: nobody loses every row`); assert.ok(t.sources.length && t.sources.every(([, u]) => u.startsWith("https://")));
    assert.equal(t.diffs.length, 3); assert.ok(t.faq.length >= 2 && t.answer.split(" ").length <= 65, t.slug);
  }
  assert.doesNotMatch(JSON.stringify(TOOLS), /[\u2013\u2014]/);
});
test("comparison pages render for people, search engines and agents", async () => {
  for (const p of COMPARE) {
    const [s, h] = await get(p.path), [, md] = await get(p.path + ".md"), ld = JSON.parse(h.match(/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"].map((x) => x["@type"]);
    assert.equal(s, 200); assert.equal((h.match(/<h1/g) || []).length, 1); assert.ok(ld.includes("BreadcrumbList") && ld.includes(p.compare === "index" ? "ItemList" : "FAQPage"));
    assert.ok(h.includes("https://mostlyhuman.ai/services") && md.includes("https://mostlyhuman.ai/services") && md.startsWith("# ")); assert.ok(p.title.length <= 70 && p.description.length <= 200, p.path);
    assert.deepEqual(audit(h).findings.filter((f) => f.severity === "high"), [], p.path);
  }
  const [, map] = await get("/sitemap.xml"); for (const p of COMPARE) assert.ok(map.includes(p.path + "<"));
});
