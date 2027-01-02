// nat live: shows your own site with an editor on top, and saves changes in your code. Listens on this computer only.
import http from "node:http"; import net from "node:net"; import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { join, relative, resolve, extname, sep } from "node:path";
import { SOURCES, editText, editStyle } from "../src/engine/writeback.js";
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const SKIP = /^(node_modules|vendor|dist|build|out|coverage|target|\..*)$/, MAX = 400_000;
/** All the code in a folder that could hold what's on the page. */
export function sources(root) { const out = {}; let n = 0; const walk = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { if (SKIP.test(f.name) || f.isSymbolicLink()) continue; const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (SOURCES.test(f.name) && !/\.min\.|lock\.|\.d\.ts$/.test(f.name) && statSync(p).size < MAX && ++n < 6000) out[relative(root, p).split(sep).join("/")] = readFileSync(p, "utf8"); } }; walk(root); return out; }
export function live({ target, root = process.cwd(), port = 4870, home, log = console.log }) {
  root = realpathSync(root); const token = randomBytes(18).toString("hex"), undo = [], notes = [], waiting = new Set(), to = target && /^https?:/.test(target) ? new URL(target) : null, folder = to ? null : resolve(root, target || ".");
  if (to && !/^(localhost|127\.0\.0\.1|\[::1\]|.*\.(localhost|test|local))$/.test(to.hostname)) throw new Error("This works with a site running on your own computer, such as http://localhost:3000.");
  const TAG = () => `<script type="module" src="/__nat/live.js" data-token="${token}"></script>`, inject = (h) => (/<\/body>/i.test(h) ? h.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${TAG()}</body>`) : h + TAG());
  const send = (res, code, body, type = "application/json") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" }); res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
  const body = (req) => new Promise((ok, no) => { let s = "", n = 0; req.on("data", (c) => { n += c.length; if (n > 200_000) { no(new Error("too much")); req.destroy(); } else s += c; }); req.on("end", () => { try { ok(JSON.parse(s || "{}")); } catch (e) { no(e); } }); });
  const ours = (req) => /^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(req.headers.host || "");
  async function api(req, res, path) {
    if (path === "live.js" || path === "check.js") return send(res, 200, readFileSync(join(home, "src/client", path)), "text/javascript");
    if (path === "notes") { const give = () => send(res, 200, { notes: notes.filter((n) => !n.done) }); if (/wait/.test(req.url) && !notes.some((n) => !n.done)) { const t = setTimeout(() => { waiting.delete(f); give(); }, 50_000), f = () => { clearTimeout(t); give(); }; waiting.add(f); return; } return give(); }
    if (req.method !== "POST" || req.headers["x-nat"] !== token || (req.headers.origin && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(req.headers.origin))) return send(res, 403, { error: "Not allowed." });
    const a = await body(req);
    if (path === "done") { const n = notes.find((x) => x.id === a.id); if (n) n.done = true; return send(res, 200, { ok: !!n }); }
    if (path === "note") { const n = { id: notes.length + 1, page: String(a.page || "").slice(0, 300), where: String(a.where || "").slice(0, 300), html: String(a.html || "").slice(0, 1500), says: String(a.says || "").slice(0, 2000) }; notes.push(n); log(`  Note ${n.id}: ${n.says}  (${n.where})`); waiting.forEach((f) => f()); waiting.clear(); return send(res, 200, { id: n.id }); }
    if (path === "undo") { const u = undo.pop(); if (!u) return send(res, 200, { error: "There's nothing left to undo." }); if (readFileSync(join(root, u.file), "utf8") !== u.after) return send(res, 200, { error: `${u.file} has changed since. We've left it alone.` }); writeFileSync(join(root, u.file), u.before); log(`  Undone in ${u.file}`); return send(res, 200, { file: u.file, line: u.line, left: undo.length }); }
    if (path === "text" || path === "style") {
      const files = sources(root), r = path === "text" ? editText(files, a) : editStyle(files, a); if (r.error || r.choose) return send(res, 200, r); if (r.before === r.after) return send(res, 200, { error: "It already says that." });
      const change = { file: r.file, line: r.line, how: r.how || "text", old: r.old.trim().slice(0, 900), new: r.new.trim().slice(0, 900) }; if (a.preview) return send(res, 200, { ...change, preview: true });
      const at = join(root, r.file); if (!realpathSync(at).startsWith(root + sep)) return send(res, 403, { error: "That file is somewhere else." }); writeFileSync(at, r.after); undo.push(r); log(`  Saved in ${r.file}, line ${r.line}`); return send(res, 200, change);
    }
    send(res, 404, { error: "No such thing." });
  }
  const server = http.createServer((req, res) => {
    if (!ours(req)) return send(res, 403, "Open this on your own computer.", "text/plain"); const path = req.url.split("?")[0];
    if (path.startsWith("/__nat/")) return api(req, res, path.slice(7)).catch((e) => send(res, 400, { error: e.message }));
    if (!to) { let f = resolve(folder, "." + decodeURIComponent(path)); if (f !== folder && !f.startsWith(folder + sep)) return send(res, 404, "Not found", "text/plain"); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html"); if (!existsSync(f) && existsSync(f + ".html")) f += ".html"; if (!existsSync(f) || /(^|[\\/])\./.test(relative(folder, f))) return send(res, 404, "Not found", "text/plain"); const t = TYPES[extname(f).toLowerCase()] || "application/octet-stream"; return send(res, 200, /html/.test(t) ? inject(readFileSync(f, "utf8")) : readFileSync(f), t); }
    const h = { ...req.headers, host: to.host }; delete h["accept-encoding"]; if (h.origin) h.origin = to.origin; if (h.referer) h.referer = h.referer.replace(/^https?:\/\/[^/]+/, to.origin); delete h["if-none-match"];
    const up = http.request({ host: to.hostname.replace(/[[\]]/g, ""), port: to.port || 80, path: req.url, method: req.method, headers: h }, (r) => { const head = { ...r.headers }; if (head.location) head.location = head.location.replace(to.origin, ""); if (!/text\/html/.test(head["content-type"] || "")) { res.writeHead(r.statusCode, head); return r.pipe(res); } const parts = []; r.on("data", (c) => parts.push(c)); r.on("end", () => { for (const k of ["content-length", "content-security-policy", "content-security-policy-report-only", "transfer-encoding", "etag"]) delete head[k]; res.writeHead(r.statusCode, head); res.end(inject(Buffer.concat(parts).toString("utf8"))); }); });
    up.on("error", () => send(res, 502, `<!doctype html><title>Nothing there yet</title><p style="font:18px/1.5 system-ui;margin:3rem">We can't reach ${to.origin.replace(/</g, "")}. Start your site first, then reload this page.</p>`, "text/html; charset=utf-8")); req.pipe(up);
  });
  // Hot reload goes over a socket. Pass it through untouched.
  server.on("upgrade", (req, sock, head) => { if (!to || !ours(req)) return sock.destroy(); const up = net.connect(+to.port || 80, to.hostname.replace(/[[\]]/g, ""), () => { up.write(`${req.method} ${req.url} HTTP/1.1\r\n${Object.entries({ ...req.headers, host: to.host, origin: to.origin }).map(([k, v]) => `${k}: ${v}`).join("\r\n")}\r\n\r\n`); if (head.length) up.write(head); sock.pipe(up).pipe(sock); }); up.on("error", () => sock.destroy()); sock.on("error", () => up.destroy()); });
  return new Promise((ok, no) => { server.on("error", no); server.listen(port, "127.0.0.1", () => ok({ server, url: `http://127.0.0.1:${server.address().port}`, token })); });
}
