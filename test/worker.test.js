import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { PAGES } from "../src/site/pages.js";
import { audit } from "../src/engine/audit.js";
const get = (p, h = {}, env = {}) => worker.fetch(new Request("https://q.test" + p, { headers: h }), env);
const post = (p, b, env) => worker.fetch(new Request("https://q.test" + p, { method: "POST", body: JSON.stringify(b) }), env);

test("our own pages pass our own audit", async () => {
  for (const p of PAGES) { const r = audit((await (await get(p.path)).text()).replace(/<textarea id="source"[\s\S]*?<\/textarea>/, '<textarea id="source" aria-label="x"></textarea>')); assert.deepEqual(r.findings.map((f) => `${f.id}: ${f.message}`), [], p.path); }
});
test("internal links resolve", async () => {
  for (const p of PAGES) for (const [, href] of (await (await get(p.path)).text()).matchAll(/href="(\/[^"#?]*)/g)) if (!/^\/(fonts|icon)/.test(href)) assert.equal((await get(href)).status, href === "/direction.md" ? 400 : 200, `${p.path} -> ${href}`);
});
test("contact form only reports success when mail was sent", async () => {
  const m = { name: "Ann\r\nBcc: x", email: "a@b.co", message: "Hello there friend" }, sent = [];
  assert.equal((await post("/api/contact", m, {})).status, 503);
  const env = { CONTACT_TO: "t@x.co", CONTACT_FROM: "f@x.co", EMAIL: { send: async (e) => sent.push(e) } };
  assert.equal((await post("/api/contact", m, env)).status, 200); assert.equal(sent[0].replyTo, "a@b.co"); assert.ok(!/[\r\n]/.test(sent[0].subject));
  assert.equal((await post("/api/contact", m, { ...env, EMAIL: { send: async () => { throw new Error("no"); } } })).status, 502);
});
test("every outfit has readable text on every field", async () => {
  const { OUTFITS, ratio, on } = await import("../src/client/outfits.js");
  for (const o of OUTFITS) for (const k of ["hero", "a", "b", "c", "d"]) assert.ok(ratio(o[k], on(o[k])) >= 4.5, `${o.name} ${k} ${ratio(o[k], on(o[k])).toFixed(2)}`);
});
