import { $, say, copyText } from "./theme.js";
const form = $("#pics"), wall = $("#wallp"), q = new URLSearchParams(location.search); let seed = Math.floor(Math.random() * 1e5), run = 0, now = null;
if (q.get("about")) $("#pi-about").value = q.get("about").slice(0, 300);
const open = (p) => { now = p; const i = $("#pi-big"); i.src = p.url; i.width = 843; i.height = Math.round(843 / p.ratio); i.alt = p.credit; $("#pi-title").textContent = p.title; $("#pi-by").textContent = [p.maker, p.year].filter(Boolean).join(", "); $("#pi-get").href = p.large + "&download=1"; $("#pi-use").href = `/studio?${new URLSearchParams({ brief: $("#pi-about").value.trim() || p.title, pictures: "museum" })}`; say($("#pi-said"), ""); $("#pi-box").showModal(); };
async function show() {
  const id = ++run, body = { seed: String(seed), count: 24 }, about = $("#pi-about").value.trim(), kind = $("#pi-kind").value; if (about) body.about = about; if (kind) body.kind = kind; if ($("#pi-on").checked) body.brand_color = $("#pi-color").value;
  try {
    const r = await fetch("/api/find_picture", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), d = await r.json(); if (id !== run) return; if (!r.ok) throw new Error(d.error);
    wall.replaceChildren(...d.data.pictures.map((p) => { const b = document.createElement("button"), i = document.createElement("img"); b.type = "button"; b.style.setProperty("--c", p.color); b.setAttribute("aria-label", `Look at ${p.credit}`); i.src = p.url.replace(/$/, "?w=400"); i.srcset = `${p.url}?w=400 400w, ${p.url} 843w`; i.sizes = "(min-width:1180px) 22vw, (min-width:760px) 30vw, 46vw"; i.width = 400; i.height = Math.round(400 / p.ratio); i.alt = ""; i.loading = "lazy"; b.append(i); b.addEventListener("click", () => open(p)); return b; }));
    say($("#pi-status"), about ? `The first few should suit ${about.length > 40 ? "that" : `"${about}"`} best.` : "");
  } catch (e) { say($("#pi-status"), e.message || "That didn't work. Try again in a minute."); }
}
let wait; form.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(show, 350); }); form.addEventListener("submit", (e) => { e.preventDefault(); show(); }); $("#pi-color").addEventListener("input", () => { $("#pi-on").checked = true; });
$("#pi-more").addEventListener("click", () => { seed += 1; show(); wall.scrollIntoView({ block: "start" }); });
$("#pi-copy").addEventListener("click", async (ev) => { await copyText(now.url, ev.currentTarget); say($("#pi-said"), "For a real site, download it and keep it next to your page."); });
show();
