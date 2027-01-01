// The comparison pages. The tables and filters work without this; it only adds the live sheets and the picker.
import "./prefs.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], say = (el, t) => { if (el) el.textContent = t; };
const near = (el, f, m = "200px") => el && new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: m }).observe(el);
const idle = (f) => (window.requestIdleCallback || setTimeout)(f);
const loaded = new Map();
const fonts = (set) => Promise.race([Promise.all(Object.values(set).flatMap((f) => f.files.map((x) => {
  if (!loaded.has(x.file)) loaded.set(x.file, new FontFace(f.family, `url(/fonts/${x.file})`, { weight: x.weight, ...(x.stretch ? { stretch: x.stretch } : {}) }).load().then((face) => document.fonts.add(face)).catch(() => loaded.delete(x.file)));
  return loaded.get(x.file);
}))), new Promise((r) => setTimeout(r, 3000))]);
async function draw(frame, brief, seed) {
  const [{ specimen, place, copyFor }, r] = await Promise.all([import("./specimen.js"), fetch("/api/theme?" + new URLSearchParams({ brief, seed }))]), t = await r.json();
  if (!r.ok) throw new Error(t.error);
  await fonts(t.fonts); place(frame, specimen(t, copyFor(brief), false)); frame.setAttribute("role", "img"); frame.setAttribute("aria-label", `A sketch of a homepage: ${t.layout}, ${t.temperament}`); return t;
}
const live = $("#live");
if (live) addEventListener("load", () => near(live, () => idle(() => draw(live, live.dataset.brief, "12").catch(() => {})), "0px"));

const form = $("#try-form");
if (form) {
  const brief = $("#try-brief"), frame = $("#sheet"), status = $("#try-status"), take = $("#try-take"); let seed = 1, run = 0;
  const go = async (quiet) => {
    const b = brief.value.trim(), id = ++run; if (!b) { say(status, "We need a few words first. Anything will do."); brief.focus(); return; }
    if (!quiet) say(status, "Drawing...");
    try { const t = await draw(frame, b, String(seed)); if (id !== run) return; say(status, quiet ? "" : `Sheet ${seed}: ${t.layout.toLowerCase()}, ${t.temperament}.`); take.hidden = false; { const q = new URLSearchParams({ brief: b, seed }); $("#try-link").href = "/direction.md?" + q; $("#try-studio").href = "/studio?" + q; } }
    catch { if (id === run) say(status, "We couldn't draw that one. Check your connection and try again."); }
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); seed = 1; go(); });
  $("#again").addEventListener("click", () => { seed++; go(); });
  near(frame, () => { if (!run) go(true); }, "300px");
}

const picker = $("#picker-form");
if (picker) picker.addEventListener("change", () => {
  const on = $$("input:checked", picker), out = $("#verdict"), judge = $("#judge"), pose = (p) => { const u = `/brand/nat-${p}`; if (judge.getAttribute("src") !== u + "-360.webp") { judge.srcset = `${u}-360.webp 360w, ${u}.webp 720w`; judge.src = u + "-360.webp"; } };
  if (on.length < 3) { say(out, on.length === 1 ? "Noted. Two to go." : "One more, and I'll commit to something."); pose("sketch"); return; }
  const sum = {}; for (const x of on) for (const [k, v] of Object.entries(JSON.parse(x.dataset.points))) sum[k] = (sum[k] || 0) + v;
  const names = Object.fromEntries($$(".tool[href]").map((a) => [a.getAttribute("href").split("/").pop(), [$("strong", a).textContent.replace("NaT vs ", ""), a.getAttribute("href")]]));
  const [a, b] = Object.keys(sum).sort((x, y) => sum[y] - sum[x]), link = (k) => { const e = document.createElement("a"); [e.textContent, e.href] = k === "nat" ? ["NaT", "/#connect"] : names[k]; return e; };
  out.replaceChildren("I'd start with ", link(a), a === "nat" ? ". Yes, that's me. I checked. " : ". Not me, this time. I'm fine. ", "After that, have a look at ", link(b), "."); pose(a === "nat" ? "done" : "check");
});
