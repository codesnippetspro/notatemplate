// Stateless MCP over HTTP. Speaks the 2026-07-28 revision (no handshake) and the
// older initialize-based revisions, because clients upgrade at their own pace.
import { SITE } from "./config.js";
import { TOOLS, callTool, validate } from "./tools.js";
import { PROJECTS_TOOL } from "./account.js";

const MODERN = "2026-07-28";
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
const INFO = { name: SITE.slug, title: SITE.name, version: SITE.version };
const ASKS = new Set(["read_sketch", "write_copy", "second_opinion"]);
const INSTRUCTIONS = "Design direction for interfaces. Before building UI, call get_direction with a short brief and save the result as DESIGN.md. If the user wants options, call compare_directions or browse_styles first and let them choose. build_page gives a working start, export_tokens speaks the language of the project. For an existing site, call read_site first and match it. After building, call audit_page or fix_page, then take screenshots and check them against the direction. If the project already has a design system, follow that and use only audit_page and check_contrast.";
const listed = TOOLS.map(({ name, title, description, inputSchema }) => ({ name, title, description, inputSchema: { ...inputSchema, additionalProperties: false }, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: !ASKS.has(name), openWorldHint: false } }));

const mine = { name: PROJECTS_TOOL.name, title: PROJECTS_TOOL.title, description: PROJECTS_TOOL.description, inputSchema: { ...PROJECTS_TOOL.inputSchema, additionalProperties: false }, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } };
const HEADERS = { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*" };
const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });
const fail = (id, code, message, status = 400, data) => send({ jsonrpc: "2.0", id: id ?? null, error: { code, message, ...(data ? { data } : {}) } }, status);
function decodeName(v) {
  const m = v?.match(/^=\?base64\?(.*)\?=$/);
  if (!m) return v;
  try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))); } catch { return null; }
}

export async function handleMcp(request, readBody, ctx) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id, last-event-id", "access-control-max-age": "86400" } });
  if (request.method !== "POST") return new Response("This is an MCP endpoint. Add its URL to your AI tool, or read /docs.\n", { status: 405, headers: { allow: "POST, OPTIONS", "content-type": "text/plain; charset=utf-8" } });

  const raw = await readBody(request);
  if (raw === null) return fail(null, -32600, "Request body is too large.", 413);
  let msg;
  try { msg = JSON.parse(raw); } catch { return fail(null, -32700, "Body is not valid JSON."); }
  if (Array.isArray(msg)) return fail(null, -32600, "Batching is not supported. Send one message per request.");
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return fail(msg?.id, -32600, "Not a JSON-RPC 2.0 request.");
  if (msg.id === undefined) return new Response(null, { status: 202, headers: { "access-control-allow-origin": "*" } });

  const { id, method } = msg, params = msg.params || {};
  const header = request.headers.get("mcp-protocol-version");
  const meta = params._meta?.["io.modelcontextprotocol/protocolVersion"];
  const version = meta || header;
  if (version && version !== MODERN && !LEGACY.includes(version) && method !== "initialize") return fail(id, -32022, "Unsupported protocol version", 400, { supported: [MODERN, ...LEGACY], requested: version });
  const modern = version === MODERN && method !== "initialize";
  if (modern) {
    const wrong = header !== meta ? "MCP-Protocol-Version" : request.headers.get("mcp-method") !== method ? "Mcp-Method" : method === "tools/call" && decodeName(request.headers.get("mcp-name")) !== params.name ? "Mcp-Name" : null;
    if (wrong) return fail(id, -32020, `Header mismatch: ${wrong} is missing or does not match the request body.`);
  }
  const ok = (result, cache) => send({ jsonrpc: "2.0", id, result: modern ? { resultType: "complete", ...result, ...(cache ? { ttlMs: 3600000, cacheScope: "public" } : {}), _meta: { "io.modelcontextprotocol/serverInfo": INFO } } : result });

  switch (method) {
    case "server/discover": return ok({ supportedVersions: [MODERN, ...LEGACY], capabilities: { tools: {} }, instructions: INSTRUCTIONS }, true);
    case "initialize": return ok({ protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0], capabilities: { tools: {} }, serverInfo: INFO, instructions: INSTRUCTIONS });
    case "ping": return ok({});
    case "tools/list": return ctx?.me ? ok({ tools: [...listed, mine] }) : ok({ tools: listed }, true);
    case "tools/call": {
      let r; if (params.name === PROJECTS_TOOL.name && ctx?.me) { const bad = validate(PROJECTS_TOOL.inputSchema, params.arguments || {}); r = bad ? { error: bad } : await PROJECTS_TOOL.run(params.arguments, ctx); } else r = await callTool(params.name, params.arguments, ctx);
      if (!r) return fail(id, -32602, `Unknown tool: ${String(params.name).slice(0, 80)}`, modern ? 400 : 200);
      if (r.error) return ok({ content: [{ type: "text", text: r.error }], isError: true });
      return ok({ content: [{ type: "text", text: r.text }], structuredContent: r.data, isError: false });
    }
    default: return fail(id, -32601, `Method not found: ${method.slice(0, 80)}`, modern ? 404 : 200);
  }
}
