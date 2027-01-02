// The brand kit builder. Everything is drawn here, in the browser, so names and phone numbers stay on the device.
import { $, $$, say, copyText, tabs, PROJECTS } from "./theme.js";
import { copyFor } from "./specimen.js";
import { svgToPng, save, zip, slug } from "./pack.js";
import { direction, kitSvg, kitFonts, signature, buildGuide, buildPage, FORMATS, directionMarkdown, ASSETS } from "./engine.js";
const form = $("#kit"), f = form.elements, status = $("#k-status"), KEYS = ["name", "brief", "line", "style", "brand_color", "case", "track", "frame", "person", "role", "phone", "email", "site", "address"], from = new URLSearchParams(location.search), DEFAULTS = { case: "typed", track: "normal", frame: "none" };
let seed = from.get("seed") || "4", mark = from.get("mark") || "", again = +from.get("again") || 0, view = "logos";
mark ||= (() => { const all = $$("[data-mark]").slice(2, -1), n = [...(from.get("name") || f.name.value) + seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); return all[n % all.length].dataset.mark; })();
for (const k of KEYS) if (from.get(k)) f[k].value = from.get(k); for (const k of ["layout", "type_pairing", "background", "signature"]) if (from.get(k)) form.dataset[k] = from.get(k);
const look = (more = {}) => { const o = { ...form.dataset }; for (const k of KEYS) { let v = f[k].value.trim(); if (k === "brand_color" && v) { if (!v.startsWith("#")) v = "#" + v; if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(v)) continue; } if (v && v !== DEFAULTS[k]) o[k] = v; } if (!o.style) o.seed = seed; if (mark) o.mark = mark; if (again) o.again = again; o.name ||= "Untitled"; o.brief ||= o.name; return { ...o, ...more }; };
const OPEN = ["name", "brief", "line", "style", "brand_color", "case", "track", "frame", "mark", "again", "seed", "layout", "type_pairing", "background", "signature"];
// Only the brand goes in the address. Somebody's phone number has no business there.
const address = () => "/brand-kit?" + new URLSearchParams(Object.entries(look()).filter(([k]) => OPEN.includes(k)));
const uri = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), shapes = new Map(), outline = (n) => { if (!shapes.has(n)) shapes.set(n, fetch(`/outlines/${n}.json`).then((r) => (r.ok ? r.json() : null), () => null)); return shapes.get(n); };
let d, sets, run = 0; const draw = (asset, more) => kitSvg(asset, d, look(more), sets), markPng = async () => { const r = new FileReader(), b = await svgToPng(draw("mark"), 128, 128); return new Promise((q) => { r.onload = () => q(r.result); r.readAsDataURL(b); }); };
async function show() {
  const id = ++run, o = look(), made = direction(Object.fromEntries(Object.entries(o).filter(([k]) => ["brief", "style", "seed", "brand_color", "layout", "type_pairing", "background", "signature"].includes(k)))); if (made.error) return say(status, made.error);
  const got = await Promise.all(kitFonts(made).map(outline)); if (id !== run) return; d = made; sets = got;
  $("#k-big").src = uri(draw("logo")); $("#k-dark").src = uri(draw("logo-dark"));
  $$("[data-mark]").forEach((b) => { $("img", b).src = uri(draw("mark", { mark: b.dataset.mark })); b.setAttribute("aria-pressed", b.dataset.mark === mark); });
  fill(); history.replaceState(null, "", address());
}
async function fill() {
  if (view === "guide") $("#k-guide").srcdoc = buildGuide(d, look(), location.origin, (a) => uri(draw(a)));
  else if (view === "sign") { const at = await markPng(); $("#k-sign").innerHTML = signature(d, look(), at); }
  else for (const g of $$(`#kv-${view} [data-asset]`)) $("img", g).src = uri(draw(g.dataset.asset));
}
let wait; form.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(show, 350); });
form.addEventListener("submit", (e) => { e.preventDefault(); const o = [...f.style.options].filter((x) => x.value); if (f.style.value || f.brief.value.trim()) f.style.value = o[Math.floor(Math.random() * o.length)].value; else { seed = String(Math.floor(Math.random() * 1e6)); f.brief.placeholder = PROJECTS[seed % PROJECTS.length]; } show(); say(status, f.style.value ? `${f.style.selectedOptions[0].textContent}.` : "A new one."); });
$$("[data-mark]").forEach((b) => b.addEventListener("click", () => { mark = b.dataset.mark; again = 0; show(); say(status, `${b.title}.`); }));
$("#k-again").addEventListener("click", () => { again++; show(); say(status, ["letter", "initials"].includes(mark) ? "A letter is a letter. Try another kind of mark, or another style." : `Version ${again + 1}.`); });
tabs($(".easel"), (t) => { view = t.id.slice(3); fill(); });
const file = (g, type) => `${slug(look().name)}-${g.dataset.asset}.${type}`, as = (t, type) => new Blob([t], { type });
$$("[data-png]").forEach((b) => b.addEventListener("click", async () => { const g = b.closest("figure"), [, w, h] = ASSETS[g.dataset.asset]; try { save(await svgToPng(draw(g.dataset.asset), w, h), file(g, "png")); } catch { say(status, "That picture wouldn't convert. The SVG works everywhere too."); } }));
$$("[data-svg]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const g = a.closest("figure"); save(as(draw(g.dataset.asset), "image/svg+xml"), file(g, "svg")); }));
$("#k-guide-link").addEventListener("click", () => save(as(buildGuide(d, look(), location.origin, (a) => uri(draw(a))), "text/html"), `${slug(look().name)}-brand-guide.html`));
$("#k-sign-copy").addEventListener("click", async (e) => { const h = $("#k-sign").innerHTML; try { await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([h], { type: "text/html" }), "text/plain": new Blob([$("#k-sign").innerText], { type: "text/plain" }) })]); const b = e.target, old = b.textContent; say(b, "Copied"); setTimeout(() => say(b, old), 1600); } catch { copyText(h, e.target); } });
$("#k-zip").addEventListener("click", async (e) => {
  const b = e.currentTarget, old = b.textContent, files = [], bytes = async (x) => new Uint8Array(await x.arrayBuffer()), enc = new TextEncoder(); b.disabled = true;
  try {
    const where = Object.fromEntries(Object.entries(ASSETS).map(([id, a]) => [id, a[3]])); let n = 0;
    for (const [id, [, w, h, dir]] of Object.entries(ASSETS)) { const svg = draw(id); files.push([`${dir}/${id}.svg`, enc.encode(svg)], [`${dir}/${id}.png`, await bytes(await svgToPng(svg, w, h))]); say(b, `Packing, ${++n} of ${Object.keys(ASSETS).length}`); }
    for (const s of [16, 32, 180, 192, 512]) files.push([`icons/icon-${s}.png`, await bytes(await svgToPng(draw(s < 64 ? "favicon" : "icon"), s, s))]);
    files.push(["mark.png", await bytes(await svgToPng(draw("mark"), 128, 128))], ["brand-guide.html", enc.encode(buildGuide(d, look(), location.origin, (a) => `${where[a]}/${a}.svg`))], ["signature.html", enc.encode(`<!doctype html><meta charset="utf-8"><title>Email signature</title>${signature(d, look(), "mark.png")}`)], ["DESIGN.md", enc.encode(directionMarkdown(d))], ["tokens.css", enc.encode(FORMATS.css.make(d))], ["page.html", enc.encode(buildPage({ ...Object.fromEntries(Object.entries(look()).filter(([k]) => ["brief", "style", "seed", "brand_color", "layout", "type_pairing", "background", "signature"].includes(k))), content: { name: look().name } }, location.origin).html)]);
    save(zip(files.sort((a, c) => a[0].localeCompare(c[0]))), `${slug(look().name)}-brand-kit.zip`); say(status, "Packed. It's in your downloads.");
  } catch { say(status, "Something went missing while packing. Try again, or download them one by one."); }
  b.disabled = false; say(b, old);
});
show();
