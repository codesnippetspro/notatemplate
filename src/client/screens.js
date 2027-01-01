// The Screens page: look through the ready ones, or stack your own out of blocks.
import { $, $$, say, copyText, tabs } from "./theme.js";
const form = $("#scr"), f = form.elements, box = $("#stage"), frame = $("#s-view"), status = $("#scr-status"), HOST = location.origin, from = new URLSearchParams(location.search);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
let data, at = from.get("screen") || "overview", blocks = null, device = "desktop", width = 1280, run = 0, html = "";
const look = () => Object.fromEntries([["brief", f.brief.value.trim()], ["style", f.style.value]].filter(([, v]) => v)), ready = () => data.screens.find((s) => s.id === at) || data.screens[0];
const args = () => (blocks ? { ...look(), device, name: f.brief.value.trim() ? undefined : ready().name, nav: ready().nav, at: ready().at, blocks } : { ...look(), screen: at });
const fit = () => { const W = box.clientWidth; if (!W) return; const k = Math.min(1, W / width), h = width < 500 ? 780 : Math.max(620, Math.min(innerHeight * .78, 820)) / k; frame.style.cssText = `width:${width}px;height:${h}px;transform:scale(${k});left:${Math.max(0, (W - width * k) / 2)}px`; box.style.height = h * k + "px"; };
async function show() {
  const id = ++run, a = args(); for (const k in a) if (a[k] === undefined) delete a[k]; fit();
  try { const r = await fetch("/api/build_screen", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(a) }), j = await r.json(); if (id !== run) return; if (!r.ok) return say(status, j.error); html = j.data.html; frame.srcdoc = html; frame.title = `${ready().name}, in this design`; say(status, ""); } catch { return say(status, "We couldn't fetch that one. Check your connection and try again."); }
  if (!blocks) history.replaceState(null, "", "/screens?" + new URLSearchParams(a));
  say($("#why"), blocks ? "Your own mix. We take no credit, and no blame." : ready().why); $$("[data-screen]").forEach((b) => b.setAttribute("aria-pressed", !blocks && b.dataset.screen === at));
}
const setWidth = (w) => { width = w; $$("[data-sw]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.sw === w)); };
const open = (id) => { const picked = !!data.seen; data.seen = 1; at = id; blocks = null; device = ready().device; setWidth(device === "phone" ? 390 : innerWidth < 700 ? 390 : 1280); stack(); show(); if (picked && innerWidth < 960) $(".easel").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

// A list of [a, b, c] becomes lines with bars between them, so nobody has to type brackets.
const flat = (v) => Array.isArray(v) && v.every((x) => typeof x !== "object" || (Array.isArray(x) && x.every((y) => typeof y !== "object" || Array.isArray(y) && y.every((z) => typeof z !== "object")))), toText = (v) => v.map((x) => (Array.isArray(x) ? x.map((y) => (Array.isArray(y) ? y.map((z) => (Array.isArray(z) ? z.join(": ") : z)).join(", ") : y)).join(" | ") : x)).join("\n");
const toValue = (t, was) => t.split("\n").filter((l) => l.trim()).map((l) => { const c = l.split("|").map((x) => x.trim()), deep = was.find((x) => Array.isArray(x) && x.some(Array.isArray)); if (typeof was[0] === "number") return Number(l) || 0; if (!Array.isArray(was[0])) return l.trim(); return deep ? c.map((x, i) => (Array.isArray(deep[i]) ? x.split(",").map((y) => (Array.isArray(deep[i][0]) ? y.split(":").map((z) => z.trim()) : y.trim())).filter((y) => y.length) : x)) : c; });
const LABEL = { text: "Words", sub: "Line underneath", action: "Button", quiet: "Second button", items: "One per line, with | in between", fields: "One field per line: label | kind | hint", columns: "One per line", rows: "One row per line, with | in between", title: "Title", label: "Label", values: "Numbers, one per line", labels: "Labels, one per line", name: "Name", value: "Value", tone: "info, success, warning or danger" };
let wait; const soon = () => { clearTimeout(wait); wait = setTimeout(show, 450); };
function stack() {
  const ul = $("#stack"), list = blocks || ready().blocks, own = () => (blocks ||= structuredClone(ready().blocks));
  ul.replaceChildren(...list.map((b, i) => {
    const info = data.blocks[b.block], move = (to) => { own(); const [x] = blocks.splice(i, 1); blocks.splice(to, 0, x); stack(); show(); $$("#stack > li")[to]?.querySelector("summary").focus(); };
    const btn = (t, l, go, off) => { const x = make("button", { type: "button", textContent: t, disabled: !!off }); x.setAttribute("aria-label", `${l}: ${info[0]}`); x.addEventListener("click", go); return x; };
    const fields = Object.entries(b).filter(([k, v]) => k !== "block" && (typeof v === "string" || flat(v))).map(([k, v], n) => { const id = `b${i}-${n}`, many = Array.isArray(v), el = make(many ? "textarea" : "input", { id, value: many ? toText(v) : v, ...(many ? { rows: Math.min(7, v.length + 1) } : {}) }); el.addEventListener("input", () => { own()[i][k] = many ? toValue(el.value, v) : el.value; soon(); }); return make("div", {}, make("label", { htmlFor: id, textContent: LABEL[k] || k[0].toUpperCase() + k.slice(1) }), el); });
    return make("li", {}, make("details", {}, make("summary", { textContent: b.block[0].toUpperCase() + b.block.slice(1) }), make("p", { textContent: info[0] + "." }), ...(fields.length ? fields : [make("p", { textContent: "This one holds other blocks. Change those through your agent." })])), make("div", { className: "nudge" }, btn("\u2191", "Move up", () => move(i - 1), !i), btn("\u2193", "Move down", () => move(i + 1), i === list.length - 1), btn("\u00d7", "Take out", () => { own().splice(i, 1); if (!blocks.length) { blocks = null; say(status, "An empty screen is very calm, but we've put the old one back."); } stack(); show(); })));
  }));
}
$("#add").addEventListener("click", () => { const k = $("#kind2").value; if ((blocks || ready().blocks).length >= 30) return say(status, "Thirty is the most we'll stack. That's a tall screen already."); blocks ||= structuredClone(ready().blocks); blocks.push(structuredClone(data.samples[k])); stack(); show(); });
$$("[data-sw]").forEach((b) => b.addEventListener("click", () => { setWidth(+b.dataset.sw); fit(); }));
$$("[data-screen]").forEach((b) => b.addEventListener("click", () => open(b.dataset.screen)));
form.addEventListener("submit", (e) => { e.preventDefault(); const o = [...f.style.options].filter((x) => x.value); f.style.value = o[Math.floor(Math.random() * o.length)].value; show().then(() => say(status, `${f.style.selectedOptions[0].textContent}.`)); });
f.style.addEventListener("change", show); f.brief.addEventListener("input", soon); addEventListener("resize", fit);
$("#scr-save").addEventListener("click", () => { const a = make("a", { href: URL.createObjectURL(new Blob([html], { type: "text/html" })), download: `${blocks ? "screen" : at}.html` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
$("#scr-copy").addEventListener("click", (e) => { const a = args(); for (const k in a) if (a[k] === undefined) delete a[k]; copyText(blocks ? `POST this to ${HOST}/api/build_screen and build my screen from the HTML you get back:\n${JSON.stringify(a)}` : `Build this screen from ${HOST}/screen.html?${new URLSearchParams(a)} and replace the sample words with mine.`, e.currentTarget); });
tabs($("#by"));
fetch("/api/screens").then((r) => r.json()).then((d) => { data = d; if (from.get("style")) f.style.value = from.get("style"); if (from.get("brief")) f.brief.value = from.get("brief"); open(at); }, () => say(status, "We couldn't fetch the screens. Try again in a moment."));
