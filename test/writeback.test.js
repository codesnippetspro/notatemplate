import { test } from "node:test";
import assert from "node:assert/strict";
import { editText, editStyle, tailwind, isTailwind } from "../src/engine/writeback.js";
const HTML = '<header><h1 class="title">Bread &amp; butter</h1>\n<a class="btn">Order</a></header><p>Order</p>', CSS = ".title { font-size: 2rem; color: #222 }\n.btn {\n  padding: 1rem;\n  color: red;\n}\n@media (max-width: 40rem) { .btn { padding: .5rem; } }\n.nav .btn:hover { color: blue; }";
test("words go back where they came from, escaped for that place", () => {
  assert.ok(editText({ "a.html": HTML }, { from: "Bread & butter", to: "Salt < pepper" }).after.includes(">Salt &lt; pepper</h1>"));
  assert.ok(editText({ "a.jsx": 'const t = "Say hi";' }, { from: "Say hi", to: 'Say "hi"' }).after.includes('"Say \\"hi\\""'));
  assert.ok(editText({ "a.tsx": "<p>\n  Long words\n  here\n</p>" }, { from: "Long words here", to: "{short}" }).after.includes("&#123;short&#125;"));
  assert.equal(JSON.parse(editText({ "en.json": '{"a":"Old one"}' }, { from: "Old one", to: 'New "one"' }).after).a, 'New "one"');
  assert.ok(editText({ "a.html": HTML }, { from: "Order", to: "Buy", hint: { tag: "a", classes: "btn" } }).after.includes('class="btn">Buy<')); assert.equal(editText({ "a.html": "<p>Same</p><p>Same</p>" }, { from: "Same", to: "x", hint: { tag: "p" } }).choose.length, 2);
  assert.ok(editText({ "a.html": "<p>Same</p>\n<p>Same</p>" }, { from: "Same", to: "Other", pick: { file: "a.html", at: 15 } }).after.endsWith("<p>Other</p>")); assert.ok(editText({ "a.html": HTML }, { from: "nowhere", to: "x" }).error);
});
test("styles land in the right rule, and leave the small screen alone", () => {
  const r = editStyle({ "a.html": HTML, "s.css": CSS }, { css: { padding: "2rem", "border-radius": "9px" }, hint: { tag: "a", classes: "btn", text: "Order" }, selector: ".btn" });
  assert.equal(r.how, "rule"); assert.ok(r.after.includes(".btn {\n  padding: 2rem;\n  color: red;\n  border-radius: 9px;\n}")); assert.ok(r.after.includes("40rem) { .btn { padding: .5rem; } }"));
  assert.ok(editStyle({ "s.css": CSS }, { css: { "font-size": "3rem", "font-weight": "800" }, selector: ".title" }).after.startsWith(".title { font-size: 3rem; color: #222; font-weight: 800; }"));
});
test("only this one: a style on the element itself", () => {
  const r = editStyle({ "a.html": HTML, "s.css": CSS }, { css: { color: "#111" }, hint: { tag: "a", classes: "btn", text: "Order" }, selector: ".btn", everywhere: false }); assert.ok(r.after.includes('<a class="btn" style="color: #111">'));
  assert.ok(editStyle({ "a.jsx": '<Card className="box" onClick={() => go()}>Hi</Card>' }, { css: { "font-size": "2rem" }, hint: { tag: "div", classes: "box" } }).after.includes('onClick={() => go()} style={{ fontSize: "2rem" }}>'));
  assert.ok(editStyle({ "a.html": '<p class="x" style="color: red; margin: 0">a</p>' }, { css: { color: "blue" }, hint: { tag: "p", classes: "x" } }).after.includes('style="margin: 0; color: blue"'));
});
test("Tailwind stays Tailwind", () => {
  assert.ok(isTailwind("px-4 py-2 bg-blue-500 hover:bg-blue-700")); assert.ok(!isTailwind("btn btn-primary"));
  assert.equal(tailwind("px-4 text-sm text-gray-700 md:text-lg font-bold", { "font-size": "1.25rem", color: "#123456" }), "px-4 md:text-lg font-bold text-[1.25rem] text-[#123456]");
  const r = editStyle({ "B.tsx": '<button className="px-4 py-2 rounded-lg bg-blue-500">Go</button>' }, { css: { "border-radius": "0", "background-color": "#0f766e" }, hint: { tag: "button", classes: "px-4 py-2 rounded-lg bg-blue-500" } }); assert.ok(r.after.includes('className="px-4 py-2 rounded-[0] bg-[#0f766e]"')); assert.equal(r.how, "classes");
});
test("nothing nasty gets written", () => { for (const v of ["red}body{display:none", "url(https://x)", "red;--a:b", "</style>"]) assert.ok(editStyle({ "s.css": CSS }, { css: { color: v }, selector: ".btn" }).error, v); });
test("background: red is replaced, a gradient is left alone", () => {
  assert.ok(editStyle({ "s.css": ".a { background: red; }" }, { css: { "background-color": "#111" }, selector: ".a" }).after === ".a { background: #111; }");
  assert.ok(editStyle({ "s.css": ".a { background: linear-gradient(red, blue); }" }, { css: { "background-color": "#111" }, selector: ".a" }).after.includes("background-color: #111;"));
});
test("nat live serves this computer, asks for its key, and stays in its folder", async () => {
  const { live } = await import("../bin/live.mjs"), fs = await import("node:fs"), os = await import("node:os"), path = await import("node:path"), http = await import("node:http"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nat-")); fs.writeFileSync(path.join(dir, "index.html"), "<body><p class='x'>Hello there</p></body>"); fs.writeFileSync(path.join(dir, ".env"), "KEY=1");
  const { server, url, token } = await live({ target: ".", root: dir, port: 0, home: path.resolve(import.meta.dirname, ".."), log() {} }), post = (p, b, h = {}) => fetch(`${url}/__nat/${p}`, { method: "POST", headers: { "x-nat": token, ...h }, body: JSON.stringify(b) });
  try {
    assert.ok((await (await fetch(url)).text()).includes("/__nat/live.js")); assert.equal((await fetch(`${url}/.env`)).status, 404); assert.equal((await post("text", {}, { "x-nat": "wrong" })).status, 403); assert.equal((await post("text", {}, { origin: "https://evil.test" })).status, 403);
    const raw = (o) => new Promise((ok) => http.get({ host: "127.0.0.1", port: server.address().port, ...o }, (r) => { r.resume(); ok(r.statusCode); })); assert.equal(await raw({ path: "/", headers: { host: "evil.test" } }), 403); assert.equal(await raw({ path: "/../../../etc/passwd" }), 404);
    assert.equal((await (await post("text", { from: "Hello there", to: "Bye" })).json()).line, 1); assert.ok(fs.readFileSync(path.join(dir, "index.html"), "utf8").includes(">Bye</p>")); await post("undo", {}); assert.ok(fs.readFileSync(path.join(dir, "index.html"), "utf8").includes("Hello there"));
    await post("note", { says: "Less blue" }); assert.equal((await (await fetch(`${url}/__nat/notes`)).json()).notes[0].says, "Less blue"); await assert.rejects(async () => live({ target: "https://example.com", root: dir }));
  } finally { server.close(); server.closeAllConnections(); fs.rmSync(dir, { recursive: true }); }
});
