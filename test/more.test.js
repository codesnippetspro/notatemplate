import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { audit, AUDIT_CHECKS } from "../src/engine/audit.js";
import { SCREENS, BLOCKS, SAMPLES, buildScreen } from "../src/engine/screens.js";
import { STYLES } from "../src/engine/styles.js";
import { RULES, RULE_COUNT } from "../src/engine/rules.js";
import { STACKS, reasons, reviewMotion } from "../src/engine/know.js";
import { MOVES } from "../src/engine/motion.js";
import { direction } from "../src/engine/generate.js";
import * as D from "../src/engine/data.js";
import { callTool } from "../src/tools.js";
const get = (p) => worker.fetch(new Request("https://q.test" + p), {});
const page = (body, css = "", head = '<title>Crumb</title><meta name="description" content="x">') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${head}<style>${css}</style></head><body><main><h1>Bread</h1>${body}</main></body></html>`;
// One bad example for every check in the two tables and the loose ones. The good page below sets none of them off.
const BAD = {
  "fake-button": page('<div class="a" onclick="go()">Go</div>'), "dead-link": page('<a href="#">Prices</a>'), tabindex: page('<p tabindex="3">x</p>'), paste: page('<input aria-label="a" onpaste="return false">'), autofocus: page('<input aria-label="a" autofocus>'), refresh: page("", "", '<meta http-equiv="refresh" content="5">'), "hidden-focus": page('<button aria-hidden="true">x</button>'), "redundant-role": page('<button role="button">x</button>'), "empty-heading": page("<h2></h2>"), "moving-tags": page("<marquee>hi</marquee>"), "bad-alt": page('<img src="a.webp" alt="image" width="1" height="1">'), "br-layout": page("a<br><br><br>b"), nameless: page('<button><svg viewBox="0 0 1 1"></svg></button>'), "vague-link": page('<a href="/x">Read more</a>'), "duplicate-id": page('<p id="a"></p><p id="a"></p>'), "input-type": page('<label for="e">Email</label><input id="e" name="email">'), autocomplete: page('<input aria-label="e" type="email">'), "iframe-title": page('<iframe src="/x"></iframe>'), autoplay: page('<video autoplay src="a.mp4"></video>'), "table-headers": page("<table><tr><td>a</td></tr></table>"),
  "document-write": page("<script>document.write('x')</script>"), jquery: page('<script defer src="/jquery-1.12.4.min.js"></script>'), hotlinked: page('<img src="https://picsum.photos/200" alt="A loaf" width="1" height="1">'), stars: page("<p>★★★★★</p>"), "round-numbers": page("<b>10,000+</b><b>99.9%</b>"), "twin-buttons": page("<a href='/a'>Get started</a> <a href='/b'>Learn more</a>"), "dead-social": page('<a href="https://twitter.com/">Us</a>'), "placeholder-copy": page("<p>[Your company] makes bread</p>"), "made-up-people": page("<p>Great, says John Doe</p>"), "default-title": page("", "", "<title>Vite App</title>"), "old-year": page("<p>© 2019 Crumb</p>"), charset: page("").replace('<meta charset="utf-8">', ""), description: page("", "", "<title>Crumb</title>"), "color-scheme": page("", "@media (prefers-color-scheme:dark){body{background:#111;color:#eee}}"), announcement: page("").replace("<h1>", "<span>Introducing bread 2</span><h1>"),
  "field-text": page("", "input{font-size:14px}"), "tight-lines": page("", "p{line-height:1.1}"), justified: page("", "p{text-align:justify}"), shouting: page("", "p{text-transform:uppercase}"), "fixed-type": page("", "body{font-size:16px}"), "hover-only": page("", ".a:hover .b{display:block}"), "no-select": page("", "body{user-select:none}"), "layout-motion": page("", ".a{transition:height .2s}"), "slow-motion": page("", ".a{transition:opacity 1.5s}"), "ease-in": page("", ".a{transition:opacity .2s ease-in}"), "from-nothing": page("", "@keyframes x{from{transform:scale(0)}}"), "fixed-background": page("", ".a{background-attachment:fixed}"), import: page("", '@import url("https://x.com/a.css");'), "z-index": page("", ".a{z-index:9999}"), "screen-height": page("", ".a{height:100vh}"), glow: page("", ".a{box-shadow:0 0 40px rgba(124,58,237,.5)}"), "side-stripe": page("", ".a{border-left:4px solid red}.b{border-left:4px solid red}.c{border-left:4px solid red}"),
};
test("every new check finds its own mistake, and a decent page sets none of them off", () => {
  for (const [id, html] of Object.entries(BAD)) assert.ok(audit(html).findings.some((f) => f.id === id), `missed ${id}`);
  const fine = page('<p>Every morning.</p><a href="/prices">See the prices</a><form><label for="e">Email</label><input id="e" type="email" name="email" autocomplete="email"><button>Send it</button></form><table><tr><th scope="col">Loaf</th></tr><tr><td>Rye</td></tr></table>', "body{font-size:100%;line-height:1.5}.a{transition:opacity .2s ease-out}.b{min-height:100dvh}@media(prefers-reduced-motion:reduce){*{transition:none}}");
  assert.deepEqual(audit(fine).findings.map((f) => f.id), []); assert.ok(AUDIT_CHECKS > 90);
});
test("the checks stay quick on hostile input", () => { for (const x of ["<div ", "<a href='", "a:hover{", "transition:", "<table>", "<!--", "{", "@keyframes x{", "<h3><p ", " id='a'"]) { const t = Date.now(); audit(x.repeat(Math.floor(190000 / x.length))); assert.ok(Date.now() - t < 1200, `${x} took ${Date.now() - t}ms`); } });
test("every screen is clean in every style group, and blocks survive nonsense", () => {
  assert.equal(new Set(SCREENS.map((s) => s.id)).size, SCREENS.length); assert.deepEqual(Object.keys(BLOCKS).filter((k) => !SAMPLES[k]), []);
  SCREENS.forEach((s, i) => { for (const n of [0, 1, 2, 3]) { const st = STYLES[(i * 13 + n * 29) % 96].slug, r = buildScreen({ screen: s.id, style: st }); assert.deepEqual(audit(r.html).findings.map((f) => `${f.id} ${f.message}`), [], `${s.id} ${st}`); assert.equal((r.html.match(/<h1/g) || []).length, 1, s.id); assert.ok(!/undefined|NaN|\[object/.test(r.html), s.id); } });
  const x = '"><script>alert(1)</script>';
  for (const k of Object.keys(BLOCKS)) for (const v of [null, 7, x, [], {}, [null, [x, [x, { a: x }]]]]) { const r = buildScreen({ brief: "x", blocks: [{ block: k, text: v, title: v, items: v, fields: v, columns: v, rows: v, left: v, right: v, values: v, labels: v, action: v, name: v, label: v, value: v, busy: v }] }); assert.ok(!r.error && !r.html.includes("<script>alert"), k); }
  assert.ok(callTool("build_screen", { blocks: [{ block: "constructor" }] }).error); assert.ok(callTool("build_screen", { blocks: ["x"] }).error);
});
test("screens have an address, locked down", async () => {
  const r = await get(`/screen.html?blocks=${encodeURIComponent('[{"block":"heading","text":"<img onerror=x>"}]')}&style=wool-socks`); assert.equal(r.status, 200); assert.ok(!(await r.text()).includes("<img onerror")); assert.match(r.headers.get("content-security-policy"), /^sandbox;/);
  for (const q of ["screen=nope", "blocks=nope", "blocks=[]"]) assert.equal((await get("/screen.html?" + q)).status, 400, q); assert.equal((await (await get("/api/screens")).json()).screens.length, SCREENS.length);
});
test("everything has a reason, and no rule is said twice", () => {
  for (const s of STYLES) { const r = reasons(direction({ brief: "A bakery", style: s.slug })); assert.equal(r.length, 9); assert.ok(r.every((x) => x.choice && x.why.length > 20 && !/undefined/.test(x.why)), s.slug); }
  for (const l of D.LAYOUTS) for (const g of D.SIGNATURES) assert.ok(!/undefined/.test(JSON.stringify(reasons(direction({ brief: "x", layout: l.id, signature: g.id })))));
  const all = [...Object.values(RULES).flat(), ...Object.values(STACKS).flatMap((x) => x[1])]; assert.equal(new Set(all).size, all.length); assert.ok(RULE_COUNT > 150); assert.ok(!all.some((x) => x.includes("—")));
});
test("our own animations get past our own motion review", () => {
  for (const m of MOVES) assert.notEqual(reviewMotion(m.full).verdict, "Not yet", m.id);
  assert.equal(reviewMotion(".a{transition:all 1s ease-in}").verdict, "Not yet"); assert.equal(reviewMotion("p{color:red}").verdict, "Nothing moves");
});
