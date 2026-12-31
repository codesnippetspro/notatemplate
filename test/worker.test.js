import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { PAGES } from "../src/site/pages.js";
import { audit } from "../src/engine/audit.js";
const get = (p, h = {}, env = {}) => worker.fetch(new Request("https://q.test" + p, { headers: h }), env);
const post = (p, b, env) => worker.fetch(new Request("https://q.test" + p, { method: "POST", body: JSON.stringify(b) }), env);

test("our own pages pass our own audit", async () => {
  for (const p of PAGES) { const r = audit((await (await get(p.path)).text()).replace(/<textarea id="source"[\s\S]*?<\/textarea>/, '<textarea id="source" aria-label="x"></textarea>').replace(/<ol class="notes">[\s\S]*?<\/ol>/, "")); assert.deepEqual(r.findings.map((f) => `${f.id}: ${f.message}`), [], p.path); }
});
test("internal links resolve", async () => {
  for (const p of PAGES) for (const [, href] of (await (await get(p.path)).text()).matchAll(/href="(\/[^"#?]*)/g)) if (!/^\/(fonts|icon|brand\/)/.test(href)) assert.equal((await get(href)).status, href === "/direction.md" ? 400 : 200, `${p.path} -> ${href}`);
});
test("contact form only reports success when mail was sent", async () => {
  const m = { name: "Ann\r\nBcc: x", email: "a@b.co", message: "Hello there friend" }, sent = [];
  assert.equal((await post("/api/contact", m, {})).status, 503);
  const env = { CONTACT_TO: "t@x.co", CONTACT_FROM: "f@x.co", EMAIL: { send: async (e) => sent.push(e) } };
  assert.equal((await post("/api/contact", m, env)).status, 200); assert.equal(sent[0].replyTo, "a@b.co"); assert.ok(!/[\r\n]/.test(sent[0].subject));
  await post("/api/contact", { ...m, topic: "bug" }, env); assert.match(sent[1].subject, /a bug/); await post("/api/contact", { ...m, topic: "<x>" }, env); assert.ok(!/<x>/.test(sent[2].subject + sent[2].text));
  assert.equal((await post("/api/contact", m, { ...env, EMAIL: { send: async () => { throw new Error("no"); } } })).status, 502);
});
test("the desk's ink is readable", async () => {
  const { INKS: k } = await import("../src/site/style.js"), { contrast } = await import("../src/engine/color.js");
  for (const [a, b] of [["pale", "mat"], ["ink", "paper"], ["ink", "yellow"], ["ink", "page"], ["soft", "page"], ["soft", "mist"], ["red", "page"], ["pale", "deep"], ["paper", "mat"]]) assert.ok(contrast(k[a], k[b]) >= 4.5, `${a} on ${b}`);
});
test("the marked page really earns every mark", async () => { assert.equal(((await (await get("/")).text()).match(/<ol class="notes">.*?<\/ol>/s)[0].match(/<li>/g) || []).length, 5); });
test("every page says who made it", async () => {
  for (const p of PAGES) { const h = await (await get(p.path)).text(); assert.ok(/class="by"[^>]*>By mostly human/.test(h) && /<footer>[\s\S]*mostly human/.test(h), p.path); }
  for (const p of ["/privacy", "/terms", "/legal"]) { const a = (await (await get(p)).text()).match(/<article>[\s\S]*<\/article>/)[0]; assert.match(a, /mostly human\./); assert.match(a, /Code Snippets B\.V\./); }
});
test("the footer has the version, and no email address", async () => {
  const v = JSON.parse(await (await import("node:fs/promises")).readFile(new URL("../package.json", import.meta.url), "utf8")).version;
  for (const p of PAGES) { const f = (await (await get(p.path)).text()).match(/<footer>[\s\S]*<\/footer>/)[0]; assert.ok(f.includes(`Version ${v}`) && !f.includes("@") && f.includes("© 2026 by"), p.path); }
});
test("plain http goes to https, but not in local development", async () => {
  const r = await worker.fetch(new Request("http://notatemplate.dev/docs?a=1", { headers: { "cf-visitor": '{"scheme":"http"}' } }), {}); assert.equal(r.status, 308); assert.equal(r.headers.get("location"), "https://notatemplate.dev/docs?a=1");
  assert.equal((await worker.fetch(new Request("http://notatemplate.dev/docs"), {})).status, 200);
});
