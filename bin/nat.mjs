#!/usr/bin/env node
// Not A Template on your own machine. Works without a connection, except for reading web addresses.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { callTool, TOOLS, AWAY } from "../src/tools.js";
import { audit } from "../src/engine/audit.js";
import { fetchPage } from "../src/fetch.js";
const [, , cmd, ...rest] = process.argv, flags = {}, words = [];
for (let i = 0; i < rest.length; i++) { const m = rest[i].match(/^--([\w-]+)(?:=(.*))?$/); if (m) flags[m[1]] = m[2] ?? (rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true); else words.push(rest[i]); }
const ctx = { base: "https://notatemplate.dev", fetchPage: (u) => fetchPage(u, ""), ai: AWAY.ai }, look = () => Object.fromEntries(["seed", "style", "temperament", "kind", "brand_color", "layout", "signature", "background", "type_pairing"].map((k) => [k, flags[k.replace("_", "-")] ?? flags[k]]).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]));
const fail = (m) => { console.error(m); process.exit(2); }, use = async (n, a) => { const r = await callTool(n, a, ctx); if (!r || r.error) fail(r?.error || "Unknown tool."); return r; };
const save = (file, text) => { if (existsSync(file) && !flags.force) fail(`${file} is already there. Add --force to replace it, or --out to name another.`); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); console.log(`Wrote ${file}`); };
const files = (p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => !/^(node_modules|\.)/.test(f)).flatMap((f) => files(join(p, f))) : [p]).filter((f) => /\.(html?|css)$/i.test(f) || !statSync(p).isDirectory());
const HELP = `Not A Template

  new "a bakery at five in the morning"   writes DESIGN.md
  page "a bakery"                         writes index.html, a working page
  screen checkout "a bakery"              writes checkout.html. Without a name it lists all of them
  live http://localhost:3000              your own site, with an editor on top that saves in your code
  notes                                   what people wrote on the page, for your agent. Waits for the next one with --wait
  slides "a bakery"                       writes slides.html
  compare "a bakery"                      six designs to choose from
  styles [word]                           the named ones
  tokens tailwind "a bakery"              css, tailwind, shadcn, scss, json, swiftui, compose, react-native, flutter
  check <file, folder or address>         finds problems. Exits with 1 when there are serious ones
  fix <file>                              repairs what can be repaired
  read <address>                          writes down the design a site already has

  --seed 4  --style wool-socks  --brand-color "#0f766e"  --layout index  --background dark
  --out name   --force   --json   --sarif   --strict (medium problems count too)
`;
const brief = words.join(" ");
switch (cmd) {
  case "new": if (!brief && !flags.style) fail("What are you making?"); save(flags.out || "DESIGN.md", (await use("get_direction", { brief: brief || "Something new", ...look() })).text); break;
  case "page": case "slides": if (!brief) fail("What are you making?"); save(flags.out || (cmd === "page" ? "index.html" : "slides.html"), (await use(`build_${cmd}`, { brief, ...look() })).data.html); break;
  case "screen": { if (!words[0]) { console.log((await use("build_screen", {})).text); break; } const b = words.slice(1).join(" "); save(flags.out || `${words[0]}.html`, (await use("build_screen", { screen: words[0], ...(b ? { brief: b } : {}), ...look() })).data.html); break; }
  case "live": { const { live } = await import("./live.mjs"); try { const r = await live({ target: words[0], port: Number(flags.port) || 4870, home: join(dirname(fileURLToPath(import.meta.url)), "..") }); console.log(`\n  Open ${r.url}\n\n  Point at something, change it, press Save. It goes into the code in this folder.\n  Stop with Ctrl C.\n`); } catch (x) { fail(x.code === "EADDRINUSE" ? "Something is already running there. Add --port 4871." : x.message); } break; }
  case "notes": { try { const r = await (await fetch(`http://127.0.0.1:${Number(flags.port) || 4870}/__nat/notes${flags.wait ? "?wait" : ""}`)).json(); console.log(flags.json ? JSON.stringify(r.notes, null, 2) : r.notes.map((n) => `${n.id}. ${n.says}\n   ${n.page}  ${n.where}\n   ${n.html.slice(0, 300)}`).join("\n\n") || "No notes."); } catch { fail("Start nat live first."); } break; }
  case "compare": if (!brief) fail("What are you making?"); console.log((await use("compare_directions", { brief, count: Math.max(2, Math.min(12, Number(flags.count) || 6)) })).text); break;
  case "styles": console.log((await use("browse_styles", brief ? { search: brief } : {})).text); break;
  case "tokens": { const r = await use("export_tokens", { format: words[0] || "css", brief: words.slice(1).join(" ") || "Something new", ...look() }); save(flags.out || r.data.file, r.data.code); break; }
  case "fix": { if (!words[0] || !existsSync(words[0])) fail("Which file?"); const r = await use("fix_page", { source: readFileSync(words[0], "utf8"), ...look() }); writeFileSync(flags.out || words[0], r.data.source); console.log(r.text.split("```")[0].trim()); break; }
  case "read": { const r = await use("read_site", /^https?:|^[\w-]+\.[a-z]{2,}/i.test(words[0] || "") && !existsSync(words[0]) ? { url: words[0] } : { source: readFileSync(words[0] || fail("Which address?"), "utf8") }); flags.json ? console.log(JSON.stringify(r.data, null, 2)) : save(flags.out || "DESIGN.md", r.text); break; }
  case "check": {
    const target = words[0] || fail("Check what?"), all = []; if (existsSync(target)) for (const f of files(target)) { const r = audit(readFileSync(f, "utf8")); if (!r.error) all.push([f, r]); } else { const r = await use("audit_page", { url: target }); all.push([target, r.data]); }
    const list = all.flatMap(([file, r]) => r.findings.map((f) => ({ file, ...f }))), bad = list.filter((f) => f.severity === "high" || (flags.strict && f.severity === "medium"));
    if (flags.sarif) { const s = JSON.stringify({ $schema: "https://json.schemastore.org/sarif-2.1.0.json", version: "2.1.0", runs: [{ tool: { driver: { name: "Not A Template", informationUri: "https://notatemplate.dev", rules: [...new Set(list.map((f) => f.id))].map((id) => ({ id })) } }, results: list.map((f) => ({ ruleId: f.id, level: { high: "error", medium: "warning", low: "note" }[f.severity], message: { text: `${f.message} ${f.fix}` }, locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line || 1 } } }] })) }] }, null, 2); typeof flags.sarif === "string" ? writeFileSync(flags.sarif, s) : console.log(s); }
    else if (flags.json) console.log(JSON.stringify(list, null, 2)); else { for (const f of list) console.log(`${f.file}${f.line ? `:${f.line}` : ""}  ${f.severity}  ${f.message} ${f.fix}`); console.log(list.length ? `\n${list.length} ${list.length === 1 ? "problem" : "problems"}, ${bad.length} serious enough to stop for.` : `Nothing found in ${all.length} ${all.length === 1 ? "file" : "files"}.`); }
    process.exit(bad.length ? 1 : 0);
  }
  case undefined: case "help": console.log(HELP); break;
  default: { const t = TOOLS.find((x) => x.name === cmd); if (!t) fail(`There's no command called ${cmd}.\n\n${HELP}`); console.log((await use(cmd, JSON.parse(words[0] || "{}"))).text); }
}
