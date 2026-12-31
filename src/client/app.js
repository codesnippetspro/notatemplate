import { createKit } from "./kit.js";
import { OUTFITS, vars } from "./outfits.js";
import { specimen, place, copyFor, esc } from "./specimen.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, idle = (f) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 500 }) : setTimeout(f, 80));
const say = (el, t) => { if (el) el.textContent = t; };
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

for (const b of $$("[data-copy]")) b.addEventListener("click", async () => {
  const src = document.getElementById(b.dataset.copy), label = $("span", b) || b, old = label.textContent;
  try { await navigator.clipboard.writeText(src.textContent.trim()); say(label, "Copied"); } catch { getSelection().selectAllChildren(src); say(label, "Press copy"); }
  setTimeout(() => say(label, old), 1800);
});

// Fonts, only when a design needs them.
const loaded = new Map();
const fonts = (set) => Promise.race([Promise.all(Object.values(set).flatMap((f) => f.files.map((x) => {
  if (!loaded.has(x.file)) loaded.set(x.file, new FontFace(f.family, `url(/fonts/${x.file})`, { weight: x.weight, display: "swap", ...(x.stretch ? { stretch: x.stretch } : {}) }).load().then((face) => document.fonts.add(face)).catch(() => loaded.delete(x.file)));
  return loaded.get(x.file);
}))), new Promise((r) => setTimeout(r, 3000))]);
async function theme(params) {
  const q = Object.fromEntries(Object.entries(params).filter(([, v]) => v)), r = await fetch("/api/theme?" + new URLSearchParams(q)), t = await r.json();
  if (!r.ok) throw Object.assign(new Error(t.error), { known: true });
  await fonts(t.fonts); return t;
}

// The box of shapes, and the outfit it comes with.
let kit = null, look = Number(store.get("outfit")) || 0, flat = false;
const GRAY = Array(6).fill("#8d9199"), dressed = () => OUTFITS[look % OUTFITS.length];
const manifest = { Unbounded: [["unbounded.woff2", "200 900"]], "Young Serif": [["young-serif-400.woff2", "400"]], Archivo: [["archivo.woff2", "100 900", "62% 125%"]], Syne: [["syne.woff2", "400 800"]] };
const face = (name) => fonts({ x: { family: name, files: manifest[name].map(([file, weight, stretch]) => ({ file, weight, stretch })) } });
async function dress(n, first) {
  look = n % OUTFITS.length; const o = dressed(); flat = false; say($("#tidy"), "Make it a template");
  await face(o.font); root.setAttribute("style", vars(o)); store.set("outfit", look); say($("#outfit"), o.name);
  kit?.colors(o.pieces, o.hero); if (!first) kit?.pose(look);
}
$$("[data-shuffle]").forEach((b) => b.addEventListener("click", () => { dress(look + 1); if (scrollY > innerHeight) return; }));
if (look) dress(look, true); else say($("#outfit"), dressed().name);
idle(() => {
  const canvas = $("#kit"); if (!canvas || navigator.connection?.saveData) return;
  try { kit = createKit(canvas, { still }); } catch (e) { console.warn("3D unavailable:", e.message); }
  if (!kit) return canvas.closest(".stage").classList.add("none");
  canvas.addEventListener("webglcontextlost", () => { kit = null; canvas.closest(".stage").classList.add("none"); });
  kit.colors(dressed().pieces, dressed().hero); kit.pose(look, false);
  $("#tidy").addEventListener("click", (e) => { flat = !flat; kit.colors(flat ? GRAY : dressed().pieces, dressed().hero); kit.pose(flat ? -1 : look); say(e.currentTarget, flat ? "Please put it back" : "Make it a template"); });
  if (still) return;
  const zone = $(".hero"); zone.addEventListener("pointermove", (e) => e.pointerType !== "touch" && kit?.pointer(e.clientX, e.clientY), { passive: true }); zone.addEventListener("pointerleave", () => kit?.leave());
  canvas.addEventListener("click", (e) => kit?.poke(e.clientX, e.clientY));
});

// The studio
const form = $("#studio-form");
if (form) {
  const status = $("#studio-status"), frame = $("#frame"), brief = $("#brief"), temp = $("#temperament"), color = $("#brand");
  let seed = 1, cur = null, dark = false, turn = 0;
  const paint = () => {
    if (!cur) return; const c = dark ? cur.tokens.dark : cur.tokens.light;
    place(frame, specimen(cur, copyFor(cur.brief), dark));
    $("#strip").innerHTML = ["brand", "accent", "text", "surface", "bg"].map((k) => `<i style="background:${c[k]}"></i>`).join("");
  };
  const run = async (quiet) => {
    const text = brief.value.trim(); if (!text) { say(status, "Give it something to go on. Three words will do."); return brief.focus(); }
    const hex = color.value.trim(), mine = ++turn; form.classList.add("busy"); if (!quiet) say(status, "Choosing. We're quicker than this looks.");
    try {
      const t = await theme({ brief: text, seed: String(seed), temperament: temp.value, brand_color: hex && !hex.startsWith("#") ? "#" + hex : hex });
      if (mine !== turn) return; cur = { ...t, brief: text }; paint();
      $("#facts").innerHTML = [["Temperament", t.temperament], ["Layout", t.layout], ["Signature", t.signature], ["Type", t.fonts.display.family === t.fonts.body.family ? t.fonts.body.family : `${t.fonts.display.family} + ${t.fonts.body.family}`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
      $("#md").textContent = t.markdown; $("#swatches").innerHTML = ["light", "dark"].map((m) => `<h4>${m === "light" ? "Light" : "Dark"}</h4><div class="sw">${Object.entries(t.tokens[m]).map(([k, v]) => `<div><i style="background:${v}"></i><span>${k}</span><code>${v}</code></div>`).join("")}</div>`).join("");
      $("#seed").textContent = seed; say(status, quiet ? "" : `Seed ${seed}. Same brief, same seed, same design.`);
    } catch (e) { if (mine === turn) say(status, e.known ? e.message : "We couldn't reach our own server. Slightly embarrassing. Please try again."); }
    if (mine === turn) form.classList.remove("busy");
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); seed = 1; run(); });
  $("#another").addEventListener("click", () => { seed++; run(); });
  temp.addEventListener("change", () => run());
  $$("[data-brief]").forEach((b) => b.addEventListener("click", () => { brief.value = b.dataset.brief; seed = 1; run(); }));
  $("#mode").addEventListener("click", (e) => { dark = !dark; e.currentTarget.setAttribute("aria-pressed", dark); paint(); });
  const tabs = $$("#studio [role=tab]"), pick = (t) => tabs.forEach((x) => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
  tabs.forEach((t, i) => { t.addEventListener("click", () => { pick(t); if (!i) paint(); }); t.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); } }); });
  const near = (el, f) => new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: "400px" }).observe(el);
  near(form, async () => { await run(true); });

  $$("[data-pick]").forEach((b) => {
    const p = JSON.parse(b.dataset.pick); let t = null;
    near(b, async () => { try { t = await theme(p); place($(".frame", b), specimen(t, copyFor(p.brief), false)); b.classList.add("on"); } catch {} });
    b.addEventListener("click", () => { brief.value = p.brief; temp.value = p.temperament; color.value = ""; seed = Number(p.seed); run(); $("#studio").scrollIntoView({ behavior: still ? "auto" : "smooth" }); });
  });
}

const rail = $("#rail"); $$("[data-slide]").forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: Number(b.dataset.slide) * rail.firstElementChild.offsetWidth, behavior: still ? "auto" : "smooth" })));

$("#audit-form")?.addEventListener("submit", async (e) => {
  e.preventDefault(); const out = $("#audit-out"); out.innerHTML = "<p>Reading it...</p>";
  try {
    const r = await fetch("/api/audit_page", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ source: $("#source").value }) }), j = await r.json();
    if (!r.ok) return say(out, j.error);
    const { scores, findings } = j.data;
    out.innerHTML = `<div class="scores">${Object.entries(scores).map(([k, v]) => `<div><b>${v}</b><span>${k}</span><i style="--v:${v}%"></i></div>`).join("")}</div>${findings.length ? `<ul tabindex="0" aria-label="What we found">${findings.map((f) => `<li class="${f.severity}"><strong>${esc(f.message)}</strong> ${esc(f.fix)}${f.line ? ` <code>line ${f.line}</code>` : ""}</li>`).join("")}</ul>` : "<p>Nothing obvious. We looked quite hard, too.</p>"}`;
  } catch { say(out, "That didn't get through. Please try again."); }
});

$$(".tabs").forEach((g) => { const t = $$("[role=tab]", g), pick = (x) => t.forEach((y) => { const on = x === y; y.setAttribute("aria-selected", on); y.tabIndex = on ? 0 : -1; document.getElementById(y.getAttribute("aria-controls")).hidden = !on; }); t.forEach((x, i) => { x.addEventListener("click", () => pick(x)); x.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = t[(i + d + t.length) % t.length]; pick(n); n.focus(); } }); }); });

$("#contact-form")?.addEventListener("submit", async (e) => {
  e.preventDefault(); const f = e.target, out = $("#contact-status"), btn = $("button", f);
  $$("[aria-invalid]", f).forEach((x) => x.removeAttribute("aria-invalid")); btn.disabled = true; say(out, "Sending...");
  try {
    const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(f))) }), j = await r.json();
    if (r.ok) { f.reset(); say(out, "Got it, thank you. A person will reply, once they've found their glasses."); }
    else { say(out, j.error); if (j.field) { f.elements[j.field].setAttribute("aria-invalid", "true"); f.elements[j.field].focus(); } }
  } catch { say(out, "That didn't send. Your message is still here, so nothing is lost."); }
  btn.disabled = false;
});
