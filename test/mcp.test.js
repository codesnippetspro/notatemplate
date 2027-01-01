import { test } from "node:test";
import assert from "node:assert/strict";
import { handleMcp } from "../src/mcp.js";
import { TOOLS } from "../src/tools.js";
const body = (r) => r.text();
const V = "io.modelcontextprotocol/protocolVersion";
const post = (msg, headers = {}) => handleMcp(new Request("https://x.test/mcp", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof msg === "string" ? msg : JSON.stringify({ jsonrpc: "2.0", id: 1, ...msg }) }), body);
const modern = (method, params = {}, h = {}) => post({ method, params: { ...params, _meta: { [V]: "2026-07-28" } } }, { "mcp-protocol-version": "2026-07-28", "mcp-method": method, ...(params.name ? { "mcp-name": params.name } : {}), ...h });

test("2026 clients: discover, list and call without a handshake", async () => {
  const d = (await (await modern("server/discover")).json()).result;
  assert.equal(d.resultType, "complete"); assert.ok(d.supportedVersions.includes("2026-07-28"));
  const l = (await (await modern("tools/list")).json()).result;
  assert.equal(l.tools.length, TOOLS.length); assert.equal(l.cacheScope, "public");
  const c = (await (await modern("tools/call", { name: "check_contrast", arguments: { foreground: "#000", background: "#fff" } })).json()).result;
  assert.match(c.content[0].text, /^21:1/); assert.equal(c.isError, false);
});
test("2026 header rules are enforced", async () => {
  for (const h of [{ "mcp-method": "ping" }, { "mcp-name": "other" }, { "mcp-protocol-version": "2025-11-25" }]) {
    const r = await modern("tools/call", { name: "get_pattern", arguments: { section: "hero" } }, h);
    assert.equal(r.status, 400); assert.equal((await r.json()).error.code, -32020);
  }
  const old = await post({ method: "tools/list" }, { "mcp-protocol-version": "1900-01-01" });
  assert.equal((await old.json()).error.code, -32022);
  assert.equal((await modern("nope")).status, 404);
});
test("older clients: initialize, notify, list, call", async () => {
  const i = (await (await post({ method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: {} } })).json()).result;
  assert.equal(i.protocolVersion, "2025-06-18"); assert.equal(i.resultType, undefined);
  assert.equal((await post(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }))).status, 202);
  const c = await (await post({ method: "tools/call", params: { name: "get_direction", arguments: { brief: "A bakery" } } }, { "mcp-protocol-version": "2025-06-18" })).json();
  assert.match(c.result.content[0].text, /^---\n[\s\S]*?\n---\n\n# Design direction/);
});
test("bad requests are answered, not thrown", async () => {
  for (const b of ["{", "[]", "null", "5", '{"jsonrpc":"2.0","id":1}']) assert.equal((await post(b)).status, 400);
  assert.equal((await (await post({ method: "tools/call", params: { name: "get_direction", arguments: {} } })).json()).result.isError, true);
  assert.equal((await handleMcp(new Request("https://x.test/mcp"), body)).status, 405);
});
