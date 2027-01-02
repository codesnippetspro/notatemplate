import "./prefs.js";
import { createPad } from "./pad.js";
import { specimen, usual, place, copyFor, esc } from "./specimen.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const say = (el, t) => { if (el) el.textContent = t; };

for (const b of $$("[data-hex]")) b.addEventListener("click", async () => { const t = $("span", b); try { await navigator.clipboard.writeText(b.dataset.hex); say(t, "Copied"); } catch { say(t, "Select to copy"); } setTimeout(() => say(t, b.dataset.hex), 1500); });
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

// The pad. Sheet 0 is the page everyone gets, sheet 1 and on are seeds for the brief.
const padEl = $("#pad");
if (padEl) {
  const form = $("#brief-form"), brief = $("#brief"), temp = $("#temperament"), color = $("#brand"), base = padEl.dataset.base, back = $("#back"), over = $("#over"), tearBtn = $("#tear");
  let job = { brief: brief.value.trim(), temperament: "", brand_color: "" }, n = 0, dark = false, turned = false, run = 0;
  const cast = $("#nat"), nat = (p) => { const u = `/brand/nat-${p}-360.webp`; if (cast.getAttribute("src") === u) return; cast.srcset = `${u} 360w, /brand/nat-${p}.webp 720w`; cast.src = u; cast.classList.remove("hop"); void cast.offsetWidth; cast.classList.add("hop"); };
  const cache = new Map(), params = (i) => ({ ...job, seed: String(i) }), key = (i) => JSON.stringify(params(i));
  const get = (i) => { const k = key(i); if (!cache.has(k)) cache.set(k, theme(params(i)).catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
  const draw = async (el, i) => place(el, i ? specimen(await get(i), copyFor(job.brief), dark) : usual(copyFor(job.brief)));
  const link = () => { const q = new URLSearchParams(Object.entries(params(n)).filter(([, v]) => v)); return `${base}/direction.md?${q}`; };
  async function label() {
    back.disabled = !n; padEl.dataset.n = n; $("#take").hidden = !n;
    nat(n ? "sketch" : "hello");
    if (!n) { say($("#caption"), "The usual"); say($("#detail"), "This is what you get if you don’t ask for anything. Pull the corner, and I’ll have a go at a better one."); $("#verso").textContent = "The back is empty. Nobody decided anything, which is rather the trouble with the front."; return; }
    const t = await get(n), f = t.fonts.display.family === t.fonts.body.family ? t.fonts.body.family : `${t.fonts.display.family} and ${t.fonts.body.family}`;
    say($("#caption"), `Sheet ${n}: ${t.temperament}`); say($("#detail"), `${t.layout}, with ${t.signature.toLowerCase()}${t.groundId === "light" ? "" : t.groundId === "dark" ? ", dark first" : ", in full color"}. Set in ${f}.`);
    say($("#line"), `Read ${link()} and build my site from it.`); $("#to-studio").href = "/studio?" + new URLSearchParams(Object.entries(params(n)).filter(([, v]) => v)); say($("#verso"), t.markdown.replace(/^---\n[\s\S]*?\n---\n+/, ""));
  }
  const trouble = (e) => { nat("lost"); say($("#pad-status"), e?.known ? e.message : "We couldn't load the next sheet. Check your connection and try again."); };
  const pad = createPad(padEl, { still, async onTear() { n++; await draw(pad.flat, n); await label(); say($("#pad-status"), ""); draw(pad.under, n + 1).catch(() => {}); } });
  const flip = (on) => { turned = on; pad.turn(on); nat(on ? "check" : n ? "sketch" : "hello"); over.setAttribute("aria-pressed", on); say(over, on ? "Turn it back" : "Read the back"); $("#verso-box").inert = !on; if (on) $("#verso-box").focus({ preventScroll: true }); };
  async function tear() { if (pad.busy) return; if (turned) flip(false); try { await draw(pad.under, n + 1); nat("tear"); await pad.tear(); } catch (e) { trouble(e); } }
  async function start(tearFirst) { const mine = ++run; if (turned) flip(false); n = 0; await draw(pad.flat, 0); await label(); try { await draw(pad.under, 1); if (mine !== run) return; if (tearFirst) { await new Promise((r) => setTimeout(r, still ? 0 : 650)); if (mine === run) await tear(); } } catch (e) { trouble(e); } }
  async function open(i) { ++run; if (turned) flip(false); try { await get(i); n = i; await draw(pad.flat, i); await label(); await pad.land(); draw(pad.under, i + 1).catch(() => {}); } catch (e) { trouble(e); } }
  // The corner goes through the pad itself, so make sure something is underneath first.
  tearBtn.addEventListener("click", tear);
  back.addEventListener("click", () => !pad.busy && n && open(n - 1).then(() => n || back.blur()));
  over.addEventListener("click", () => flip(!turned));
  $("#night").addEventListener("click", async (e) => { dark = !dark; e.currentTarget.setAttribute("aria-pressed", dark); await draw(pad.flat, n); draw(pad.under, n + 1).catch(() => {}); });
  const submit = () => { const b = brief.value.trim(), hex = color.value.trim(); if (!b) { say($("#pad-status"), "We need something to go on. A few words will do."); return brief.focus(); } if (pad.busy) return; say($("#pad-status"), ""); job = { brief: b, temperament: temp.value, brand_color: hex && !hex.startsWith("#") ? "#" + hex : hex }; start(true); if (innerWidth < 960) padEl.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); };
  form.addEventListener("submit", (e) => { e.preventDefault(); submit(); });
  $$("[data-brief]").forEach((b) => b.addEventListener("click", () => { brief.value = b.dataset.brief; submit(); }));
  $("#take .btn").addEventListener("click", () => nat("done"));
  start(false).then(() => { const kept = ["tear", "sketch", "check", "lost", "done"].map((p) => { const i = new Image(); i.src = `/brand/nat-${p}.webp`; return i; }); cast.kept = kept; if (scrollY < 200) setTimeout(() => pad.hint(), 700); });

  const near = (el, f) => new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: "300px" }).observe(el);
  // The wall: nine sheets at a time, for as long as anyone keeps asking.
  const floor = $("#wall .floor"), wallFor = $("#wall-for"), style = $("#wall-style"), moreBtn = $("#more"); let wallPage = 0, wallRun = 0;
  const hang = (b) => { const p = JSON.parse(b.dataset.pick); near(b, async () => { try { place($(".frame", b), specimen(await theme(p), copyFor(p.brief), false)); } catch {} });
    b.addEventListener("click", () => { job = { brief: p.brief, temperament: p.temperament || "", brand_color: "" }; brief.value = p.brief; temp.value = job.temperament; color.value = ""; open(Number(p.seed)); $("#main").scrollIntoView({ behavior: still ? "auto" : "smooth" }); }); };
  $$("[data-pick]").forEach(hang);
  const card = (d) => { const b = document.createElement("button"); b.type = "button"; b.dataset.pick = JSON.stringify({ brief: d.brief, seed: d.seed, temperament: d.temperament }); b.innerHTML = `<span class="frame" style="background:${esc(d.background)}"></span><span class="t">${esc(d.style)}<span>${esc(d.layout)}</span></span><span class="b">${esc(d.brief)}</span>`; return b; };
  async function fetchWall(page, fresh) {
    const mine = wallFor.value ? brief.value.trim() : "", id = ++wallRun; if (wallFor.value && !mine) { say($("#wall-status"), "Tell us what you're making first, at the top of the page."); return; }
    moreBtn.disabled = true; say($("#wall-status"), "Drawing...");
    try {
      const r = await fetch("/api/sheets?" + new URLSearchParams({ page: String(page), brief: mine, temperament: style.value })), j = await r.json(); if (id !== wallRun) return; if (!r.ok) throw new Error(j.error);
      const cards = j.sheets.map(card); if (fresh) floor.replaceChildren(...cards); else floor.append(...cards); cards.forEach(hang); wallPage = page;
      say($("#wall-status"), fresh ? "Nine fresh ones." : `${floor.children.length} sheets so far. The pad looks about the same.`);
    } catch { if (id === wallRun) say($("#wall-status"), "We couldn't load more sheets. Check your connection and try again."); }
    if (id === wallRun) moreBtn.disabled = false;
  }
  moreBtn.addEventListener("click", () => fetchWall(wallPage + 1));
  for (const x of [wallFor, style]) x.addEventListener("change", () => fetchWall(0, true));
  near($("#proof"), () => place($("#proof .frame"), usual({ name: "Workflow" })));
}
// The ruler tells the truth about the mat.
const ruler = $("#ruler"); if (ruler) { const ink = () => { const w = Math.round(ruler.parentElement.clientWidth); ruler.innerHTML = Array.from({ length: Math.floor(w / 100) }, (_, i) => `<b style="left:${(i + 1) * 100}px">${(i + 1) * 100}</b>`).join(""); say($("#width"), `${w} px`); }; ink(); addEventListener("resize", ink); }

$("#audit-form")?.addEventListener("submit", async (e) => {
  e.preventDefault(); const out = $("#audit-out"); out.innerHTML = "<p>Reading it, pencil in hand...</p>";
  try {
    const r = await fetch("/api/audit_page", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ source: $("#source").value }) }), j = await r.json();
    if (!r.ok) return say(out, j.error);
    const { scores, findings } = j.data;
    out.innerHTML = `<div class="scores">${Object.entries(scores).map(([k, v]) => `<div><b>${v}</b><span>${k}</span><i style="--v:${v}%"></i></div>`).join("")}</div>${findings.length ? `<ul tabindex="0" aria-label="What we found">${findings.map((f) => `<li class="${f.severity}"><strong>${esc(f.message)}</strong> ${esc(f.fix)}${f.line ? ` <code>line ${f.line}</code>` : ""}</li>`).join("")}</ul>` : "<p>Nothing. We looked quite hard, too, and are trying to be pleased for you.</p>"}`;
  } catch { say(out, "We couldn't check that. Your code is still here, so try again in a moment."); }
});

$$(".tabs").forEach((g) => { const t = $$("[role=tab]", g), pick = (x) => t.forEach((y) => { const on = x === y; y.setAttribute("aria-selected", on); y.tabIndex = on ? 0 : -1; document.getElementById(y.getAttribute("aria-controls")).hidden = !on; }); t.forEach((x, i) => { x.addEventListener("click", () => pick(x)); x.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = t[(i + d + t.length) % t.length]; pick(n); n.focus(); } }); }); });

const form = $("#contact-form");
if (form) {
  const f = form.elements, out = $("#contact-status"), btn = $("button", form), stand = $(".stand"), says = $("#nat-says"), hint = $("#message-hint");
  const mail = () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()), have = () => [!!f.name.value.trim(), mail(), f.message.value.trim().length >= 10], picked = () => $("[name=topic]:checked", form);
  let nat = null, was = "";
  const speak = (t) => { if (says.textContent !== t) say(says, t); };
  const list = (force) => { const h = have(), t = picked(), n = { title: t ? t.nextElementSibling.textContent : "Notes", items: [["Name", h[0]], ["Email", h[1]], ["Message", h[2]]], length: Math.min(200, f.message.value.length) }, k = JSON.stringify([n.title, h, n.length >> 3]); if (force || k !== was) { was = k; nat?.note(n); } return h.every(Boolean); };
  const SAY = { name: "Whatever you'd like us to call you is fine.", email: "Only so we can write back. There's no newsletter to end up on.", message: "Go ahead. I'll keep the notes." };
  form.addEventListener("focusin", (e) => { nat?.look(e.target); const n = e.target.name; if (n === "message" ? !picked() : SAY[n]) speak(SAY[n].replace(/'/g, "\u2019")); });
  form.addEventListener("focusout", (e) => { if (e.target === f.email && f.email.value.trim() && !mail()) speak("That email address looks unfinished. Without it we can\u2019t reply."); setTimeout(() => { if (!form.contains(document.activeElement)) nat?.look(null); }); });
  form.addEventListener("change", (e) => { if (e.target.name === "topic") { say(hint, e.target.dataset.hint); speak(e.target.dataset.nat); nat?.nod(); list(); } });
  let ready = false;
  form.addEventListener("input", (e) => {
    if (e.target.name === "topic") return; nat?.typing(); const all = list();
    if (all && !ready) { nat?.nod(); speak(picked()?.value === "sheet" && !/\d/.test(f.message.value) ? "I don\u2019t see a sheet number in there yet. It\u2019s under the pad, next to the word Sheet." : "That\u2019s everything we need. Send it whenever you\u2019re ready."); } ready = all;
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid")); btn.disabled = true; say(out, "Sending..."); nat?.pleased(false);
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }), j = await r.json();
      if (r.ok) { form.reset(); ready = false; say(hint, "Say what you need. A few sentences is plenty."); list(true); say(out, "Sent. Thank you."); speak("Your message is on its way to a person. They\u2019ll reply by email."); nat?.pleased(true); if (!nat) $("#nat-still").src = $("#nat-still").src.replace("sketch", "done"); }
      else { say(out, j.error); speak(j.field ? "Almost. One thing needs another look." : "That didn\u2019t go through. Your message is still in the form."); if (j.field) { f[j.field].setAttribute("aria-invalid", "true"); f[j.field].focus(); speak("Almost. One thing needs another look."); } }
    } catch { say(out, "Your message wasn\u2019t sent. It\u2019s still here, so you can try again."); speak("We couldn\u2019t reach the server. Check your connection and try again."); }
    btn.disabled = false;
  });
  // The still picture is there from the start. The 3D version takes over once it's ready, if it can.
  const live = async () => { try { const { mount } = await import("./nat3d.js"); nat = await mount($("#nat3d"), { still }); $("#nat3d").addEventListener("gone", () => { stand.classList.remove("live"); nat = null; }); list(true); stand.classList.add("live"); } catch { nat = null; } };
  new IntersectionObserver((es, o) => { if (es.some((x) => x.isIntersecting)) { o.disconnect(); (window.requestIdleCallback || setTimeout)(live); } }).observe(stand);
}
