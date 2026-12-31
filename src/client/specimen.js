// Draws a small but real homepage from a direction. Every layout is its own composition.
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rnd = (seed) => { let a = 2166136261; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export const COPY = {
  "A repair shop for old synthesizers": { name: "Slow Attack", head: "Old synths, made loud again", text: "We fix keyboards that other shops have politely given up on. Bring it in and do an impression of the noise.", cta: "Book a repair", list: [["Dead keys", "Usually a day"], ["Crackly sliders", "While you wait"], ["Smoke", "Let's talk"]] },
  "A bakery that opens at five in the morning": { name: "Crumb & Early", head: "Bread before anyone's awake", text: "Sourdough, rye and something with butter in it. The door opens at five. Conversation starts around seven.", cta: "See today's bread", list: [["Country loaf", "05:00"], ["Dark rye", "05:30"], ["Cardamom knots", "Until gone"]] },
  "Server monitoring for tired people": { name: "Nightlight", head: "Sleep. We'll watch the servers", text: "One quiet page that tells you what broke, when, and whether it can wait until breakfast. It usually can.", cta: "Add a server", list: [["Checks", "Every 30 s"], ["Regions", "12"], ["Alerts at 3 am", "Only real ones"]] },
  "A small museum of lighthouses": { name: "The Lamp Room", head: "Every light had a keeper", text: "Forty lamps, nine logbooks and one very patient seagull. Open whenever the tide lets you reach us.", cta: "Plan a visit", list: [["The lens hall", "Floor 1"], ["Keepers' letters", "Floor 2"], ["The stairs", "All 199"]] },
};
const STOP = new Set("a an the of for to and or with in on at that which who is are my our your new small old website site app page landing homepage about from by it this made make making".split(" "));
export function copyFor(brief) {
  if (COPY[brief]) return COPY[brief];
  const clean = brief.trim().replace(/\s+/g, " "), first = clean.split(/(?<=[.!?])\s/)[0], lead = first.length > 44 ? first.split(/,|;|:|\s(?=(?:who|that|which|based|with|where|for people|made for)\s)/i)[0] : first, cut = lead.length > 60 ? lead.slice(0, 60).replace(/\s\S*$/, "").replace(/\s(?:a|an|the|of|for|and|to|in|with)$/i, "") : lead;
  const words = clean.split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w.toLowerCase())).slice(0, 8), cap = (w) => w[0].toUpperCase() + w.slice(1);
  return { name: words.slice(-2).map(cap).join(" ").slice(0, 22) || "Untitled", head: cap(cut.replace(/[.]$/, "")), text: "This is your brief, dressed up. Your agent writes the real words, ideally with more to go on than we had.", cta: "Have a look", list: [["The first thing", "Your best one"], ["The second thing", "Also good"], ["The third thing", "We ran out"]] };
}

export function art(seed, c, kind) {
  const r = rnd(seed), P = [c.brand, c.accent, c.text, c["on-brand"]], k = kind ?? Math.floor(r() * 6); let s = "";
  const W = 600, H = 600, rect = (f) => `<rect width="${W}" height="${H}" fill="${f}"/>`;
  if (k === 0) { s = rect(P[0]); for (let i = 9; i > 0; i--) s += `<circle cx="300" cy="600" r="${i * 62}" fill="${[P[1], P[0], P[3]][i % 3]}"/>`; }
  else if (k === 1) { s = rect(c.surface); const cx = 180 + r() * 240, cy = 200 + r() * 160; for (let i = 0; i < 28; i++) if (i % 2) { const a = i / 28 * 6.283, b = (i + 1) / 28 * 6.283; s += `<path d="M${cx} ${cy}L${cx + 900 * Math.cos(a)} ${cy + 900 * Math.sin(a)}L${cx + 900 * Math.cos(b)} ${cy + 900 * Math.sin(b)}Z" fill="${P[0]}"/>`; } s += `<circle cx="${cx}" cy="${cy}" r="118" fill="${P[1]}"/><circle cx="${cx}" cy="${cy}" r="62" fill="${c.bg}"/>`; }
  else if (k === 2) { s = rect(P[1]); for (let i = 0; i < 9; i++) { const y = 90 + i * 62, a = 34 + r() * 22; s += `<path d="M-20 ${y}C100 ${y - a} 200 ${y + a} 300 ${y}S500 ${y - a} 620 ${y}V620H-20Z" fill="${[P[0], c.surface, P[2]][i % 3]}"/>`; } s += `<circle cx="440" cy="66" r="44" fill="${P[3]}"/>`; }
  else if (k === 3) { s = rect(c.surface); const n = 4, q = W / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = P[Math.floor(r() * 3)], t = Math.floor(r() * 5), X = x * q, Y = y * q; s += t === 4 ? `<circle cx="${X + q / 2}" cy="${Y + q / 2}" r="${q / 2}" fill="${f}"/>` : `<path transform="translate(${X} ${Y}) rotate(${t * 90} ${q / 2} ${q / 2})" d="M0 0H${q}A${q} ${q} 0 0 1 0 ${q}Z" fill="${f}"/>`; } }
  else if (k === 4) { s = rect(P[2]); for (let i = 0; i < 12; i++) s += `<rect x="${i * 50}" y="${600 - 90 - r() * 430}" width="${50}" height="600" fill="${[P[0], P[1], c.surface][Math.floor(r() * 3)]}"/>`; }
  else { s = rect(P[0]); s += `<rect x="70" y="${120 + r() * 80}" width="330" height="330" fill="${P[1]}"/><circle cx="380" cy="${200 + r() * 90}" r="165" fill="${P[3]}"/><path d="M0 600L300 ${300 + r() * 80}L600 600Z" fill="${P[2]}"/>`; }
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}
const NARROW = /Anton|Condensed|Shoulders/, BROAD = /Unbounded|Syne|Martian|Space Mono|JetBrains|Abril|Epilogue/;
const SIZE = { ledger: 104, column: 84, poster: 190, index: 120, bento: 84, rail: 92, bands: 118, offset: 110, console: 112, gallery: 60 };

/** t is the /api/theme answer. Returns markup for a 1200 x 750 page. */
export function specimen(t, copy, dark) {
  const c = dark ? t.tokens.dark : t.tokens.light, f = t.fonts, L = t.layoutId, sg = t.signatureId, caps = (t.temperament === "brutal" || t.temperament === "industrial") && !/Mono/.test(f.display.family);
  const size = SIZE[L] * (NARROW.test(f.display.family) ? 1.28 : BROAD.test(f.display.family) ? .72 : 1), vars = Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(";");
  const pic = (n = 0) => `<div class="art${sg === "halftone" ? " dots" : ""}">${art([t.seed, t.temperament, L, copy.name, n].join(), c, L === "gallery" ? n : undefined)}</div>${sg === "caption" && !n ? '<i class="cap">Fig. 1</i>' : ""}`;
  const head = `<div class="h"><b style="font-size:${size}px">${esc(copy.head)}${sg === "cursor" ? "<u></u>" : ""}</b></div>`;
  const list = `<div class="list">${copy.list.map(([a, b], i) => `<div>${sg === "numerals" || L === "index" ? `<em>0${i + 1}</em>` : ""}<strong>${esc(a)}</strong><span>${esc(b)}</span></div>`).join("")}</div>`;
  const cta = `<span class="cta">${esc(copy.cta)}</span>`, words = `<div class="p"><span>${esc(copy.text)}</span>${cta}</div>`;
  const nav = `<div class="nav"><strong>${esc(copy.name)}</strong><span>Work</span><span>Prices</span><span>Visit</span></div>`;
  const body = { bento: `<div class="hero">${pic()}${head}</div>${words}${list}`, gallery: `<div class="walls">${[0, 1, 2, 3, 5].map(pic).join("")}<div class="note">${head}${words}</div></div>`, console: `<div class="box">${head}</div><div class="box">${words}</div>${list}${pic()}` }[L] || `${head}${words}${pic()}${list}`;
  return `<div class="sp L-${L} G-${sg} F-${t.surfaceId}${caps ? " caps" : ""}" style="${vars};--fd:'${f.display.family}';--fb:'${f.body.family}';--fm:'${f.mono.family}';--r1:${t.radius[0]};--r2:${t.radius[1]};--r3:${t.radius[2]}">${nav}${body}${sg === "stamp" || sg === "sticker" ? `<div class="stamp">${esc(copy.list[0][1])}</div>` : ""}${sg === "rotated" ? `<div class="rot">${esc(copy.name)}</div>` : ""}</div>`;
}
/** Shrinks the headline until it fits its box, then scales the page to its frame. */
export function place(frame, html) {
  frame.innerHTML = html; const sp = frame.firstElementChild, box = sp.querySelector(".h"), b = box?.firstElementChild;
  const cs = box && getComputedStyle(box), pad = !box ? 0 : parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) - 6; const fit = () => { let n = parseFloat(b.style.fontSize); for (let i = 0; i < 24 && (b.offsetHeight > box.clientHeight - pad + 2 || b.scrollWidth > box.clientWidth + 2); i++) b.style.fontSize = (n *= .94) + "px"; };
  const scale = () => { sp.style.transform = `scale(${frame.clientWidth / 1200})`; };
  if (box) fit(); scale(); frame._ro?.disconnect(); (frame._ro = new ResizeObserver(scale)).observe(frame);
}

/** The page everybody gets. Drawn with some affection. */
export function usual(copy) {
  const card = (e, t) => `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:26px;box-shadow:0 10px 24px rgba(80,60,160,.1)"><div style="font-size:32px;line-height:1">${e}</div><div style="font-weight:700;font-size:21px;margin:14px 0 6px">${t}</div><div style="height:9px;border-radius:9px;background:#e5e7eb;margin:12px 0 9px"></div><div style="height:9px;border-radius:9px;background:#e5e7eb;width:66%"></div></div>`;
  return `<div class="sp" style="display:block;background:linear-gradient(160deg,#eef2ff,#faf5ff 60%,#fdf2f8);color:#111827;font-family:Inter,system-ui,sans-serif;text-align:center;padding:0 90px"><div style="display:flex;align-items:center;height:92px;font-size:18px;color:#6b7280;gap:30px"><b style="font-size:23px;color:#111827;margin-right:auto">${esc(copy.name)}AI</b><span>Features</span><span>Pricing</span><span style="background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff;padding:11px 20px;border-radius:99px;font-weight:600">Get Started</span></div><div style="display:inline-block;border:1px solid #ddd6fe;background:#fff;color:#7c3aed;border-radius:99px;padding:7px 18px;font-size:16px;margin:20px 0 20px">\u2728 Introducing ${esc(copy.name)} 2.0</div><div style="font-size:78px;line-height:1.06;font-weight:800;letter-spacing:-.035em">Supercharge your<br><span style="background:linear-gradient(90deg,#7c3aed,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent">workflow</span> \u{1F680}</div><div style="color:#9ca3af;font-size:22px;margin:20px 0 26px">Seamless. Powerful. Effortless.</div><div style="display:flex;gap:16px;justify-content:center;font-weight:600;font-size:19px"><span style="background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff;padding:15px 30px;border-radius:12px">Get Started</span><span style="background:#fff;border:1px solid #d1d5db;padding:15px 30px;border-radius:12px">Learn More</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:42px;text-align:left">${card("\u26A1", "Lightning Fast")}${card("\u{1F512}", "Secure")}${card("\u{1F3AF}", "Easy to Use")}</div></div>`;
}
