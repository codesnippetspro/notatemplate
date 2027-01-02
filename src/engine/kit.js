// A whole brand from one design: logos, icons, social sizes, print, sheets, a guide and an email signature. Letters are outlines, so files open anywhere.
import { inks } from "./page.js";
import { art, esc } from "../client/specimen.js";
import FONTS from "../site/fonts.json" with { type: "json" };

// id: [name, width, height, group]
export const ASSETS = {
  logo: ["Logo", 1200, 300, "logos"], "logo-dark": ["Logo, on dark", 1200, 300, "logos"], "logo-black": ["Logo, black", 1200, 300, "logos"], "logo-white": ["Logo, white", 1200, 300, "logos"],
  stacked: ["Stacked logo", 800, 800, "logos"], "stacked-dark": ["Stacked, on dark", 800, 800, "logos"], words: ["Words only", 1200, 300, "logos"], "words-dark": ["Words, on dark", 1200, 300, "logos"],
  mark: ["Mark", 600, 600, "logos"], "mark-black": ["Mark, black", 600, 600, "logos"], "mark-white": ["Mark, white", 600, 600, "logos"],
  icon: ["App icon", 1024, 1024, "icons"], "icon-dark": ["App icon, dark", 1024, 1024, "icons"], maskable: ["Android icon", 512, 512, "icons"], favicon: ["Browser tab", 64, 64, "icons"], profile: ["Profile picture", 800, 800, "icons"],
  share: ["Link preview", 1200, 630, "social"], post: ["Square post", 1080, 1080, "social"], portrait: ["Portrait post", 1080, 1350, "social"], story: ["Story", 1080, 1920, "social"], banner: ["X header", 1500, 500, "social"], linkedin: ["LinkedIn banner", 1128, 191, "social"], facebook: ["Facebook cover", 1640, 624, "social"], youtube: ["YouTube banner", 2560, 1440, "social"], quote: ["Quote", 1080, 1080, "social"],
  card: ["Business card, front", 1050, 600, "print"], "card-back": ["Business card, back", 1050, 600, "print"], letter: ["Letterhead", 1240, 1754, "print"], envelope: ["Envelope", 1100, 550, "print"], slip: ["Thank-you card", 1050, 744, "print"], badge: ["Name badge", 860, 540, "print"], sticker: ["Sticker", 800, 800, "print"], poster: ["Poster", 1240, 1754, "print"],
  palette: ["Color sheet", 1600, 900, "sheets"], type: ["Type sheet", 1600, 900, "sheets"], pattern: ["Pattern", 1200, 1200, "sheets"], space: ["Space around the logo", 1600, 900, "sheets"],
};
export const ASSET_GROUPS = [...new Set(Object.values(ASSETS).map((a) => a[3]))];
export const MARKS = { letter: "First letter", initials: "Initials", petals: "Petals", arcs: "Arcs", steps: "Steps", halves: "Halves", rings: "Rings", wave: "Waves", sun: "Sun", fold: "Fold", window: "Window", beads: "Beads", leaf: "Leaf", bridge: "Bridge", spark: "Spark", tiles: "Tiles", drawing: "A little drawing" };
export const CASES = { typed: "As you typed it", lower: "lowercase", upper: "CAPITALS" }, TRACKS = { tight: "Close together", normal: "Normal", wide: "Far apart" }, FRAMES = { none: "Nothing around it", shape: "On a shape" };
export const PEOPLE = ["person", "role", "phone", "email", "site", "address"];

const slug = (f) => f.toLowerCase().replaceAll(" ", "-"), rnd = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** The outline files a design needs: the display face, and the text face in regular and bold. */
export const kitFonts = (d) => [`${slug(d.pairing.d)}-700`, `${slug(d.pairing.b)}-400`, `${slug(d.pairing.b)}-700`];
export const kitFont = (d) => (FONTS[d.pairing.d] || []).at(-1)?.file;

// Sets words as outlines. Without the outlines (a test, a missing letter) it falls back on ordinary text.
function setter(d, outlines) {
  const [D, B, H] = outlines || [], face = { d: [D, d.pairing.d, 700], b: [B, d.pairing.b, 400], h: [H, d.pairing.b, 700] }, GUESS = 560;
  const ok = (F, t) => F && [...t].every((c) => F.g[c]);
  const width = (t, size, f = "d", track = 0) => { const [F] = face[f], L = [...t]; let w = 0; L.forEach((c, i) => { w += (F?.g[c]?.[0] ?? GUESS) + (i ? (F?.k[L[i - 1] + c] || 0) + track : 0); }); return w * size / 1000; };
  const put = (t, x, y, size, fill, { f = "d", anchor = "start", track = 0 } = {}) => {
    const [F, family, weight] = face[f], w = width(t, size, f, track), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    if (!ok(F, t)) return `<text x="${x0.toFixed(1)}" y="${y.toFixed(1)}" font-family="'${family}',sans-serif" font-weight="${weight}" font-size="${size.toFixed(1)}" letter-spacing="${track / 1000}em" fill="${fill}">${esc(t)}</text>`;
    let at = 0, prev = ""; const s = [...t].map((c) => { at += prev ? (F.k[prev + c] || 0) + track : 0; const o = F.g[c][1] ? `<path transform="translate(${Math.round(at)})" d="${F.g[c][1]}"/>` : ""; at += F.g[c][0]; prev = c; return o; }).join("");
    return `<g fill="${fill}" transform="translate(${x0.toFixed(2)} ${y.toFixed(2)}) scale(${(size / 1000).toFixed(5)})">${s}</g>`;
  };
  const fit = (t, max, top, f = "d", track = 0) => Math.min(top, max / Math.max(.01, width(t, 1, f, track)));
  const wrap = (t, size, max, f = "d") => { const out = [""]; for (const x of t.split(/\s+/)) { const s = out.at(-1) ? `${out.at(-1)} ${x}` : x; if (out.at(-1) && width(s, size, f) > max) out.push(x); else out[out.length - 1] = s; } return out; };
  const cap = (f = "d") => (face[f][0]?.cap ?? 700) / 1000;
  return { put, width, fit, wrap, cap };
}

// Marks live in a square of 100. a is the main color, b the second one. They also have to work when both are black.
function shape(kind, r, a, b) {
  const turn = Math.floor(r() * 4) * 90, rot = (s, deg = turn) => `<g transform="rotate(${deg} 50 50)">${s}</g>`, pick = (...l) => l[Math.floor(r() * l.length)], P = (p, c = a) => `<path d="${p}" fill="${c}"/>`, C = (x, y, q, c = a) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}"/>`;
  switch (kind) {
    case "petals": { const n = pick(4, 5, 6, 8), w = { 4: 21, 5: 17, 6: 14.5, 8: 10.5 }[n]; return [...Array(n)].map((_, i) => `<ellipse cx="50" cy="${n > 5 ? 23 : 25}" rx="${w}" ry="${n > 5 ? 21 : 23}" fill="${i % 2 && n % 2 === 0 ? b : a}" transform="rotate(${i * 360 / n + (n === 4 ? 45 : 0)} 50 50)"/>`).join(""); }
    case "arcs": { const n = pick(2, 3), g = 100 / (n + .5) / 2; return rot([...Array(n)].map((_, i) => { const o = 96 - i * 2 * g, q = o - g; return P(`M2 98V${98 - o}A${o} ${o} 0 0 1 ${2 + o} 98H${2 + q}A${q} ${q} 0 0 0 2 ${98 - q}z`, i % 2 ? b : a); }).join("")); }
    case "steps": { const n = pick(3, 4), s = 96 / n; return rot([...Array(n)].map((_, i) => `<rect x="${2 + i * s}" y="${98 - (i + 1) * s}" width="${s - 3}" height="${(i + 1) * s}" fill="${i === n - 1 ? b : a}"/>`).join(""), pick(0, 90)); }
    case "halves": return rot(pick(P("M48 2A48 48 0 0 0 48 98z") + P("M52 2H98V98H52z", b), P("M2 48A48 48 0 0 1 98 48z") + P("M2 52A48 48 0 0 0 98 52z", b), P("M48 2A48 48 0 0 0 48 98z") + P("M52 26A24 24 0 0 1 52 74z", b), P("M2 2H48V98A46 46 0 0 1 2 52z") + P("M52 2H98V52A46 46 0 0 1 52 98z", b)));
    case "rings": { const v = pick(0, 1, 2); return v === 0 ? `<g fill="none" stroke-width="12"><circle cx="34" cy="50" r="26" stroke="${a}"/><path d="M62 29.5A26 26 0 1 1 62 70.5" stroke="${b}" transform="translate(-2 0)"/></g>` : v === 1 ? `<circle cx="50" cy="50" r="41" fill="none" stroke="${a}" stroke-width="14"/>` + C(50, 50, 20, b) : rot(`<path d="M50 9A41 41 0 1 1 9 50" fill="none" stroke="${a}" stroke-width="14"/>` + C(21, 21, 11, b)); }
    case "wave": { const n = pick(3, 4), h = 96 / n; return rot([...Array(n)].map((_, i) => `<path d="M2 ${(i + .5) * h + 2}c16-${h * .7} 32-${h * .7} 48 0s32 ${h * .7} 48 0" fill="none" stroke="${i === n - 2 ? b : a}" stroke-width="${h * .48}"/>`).join(""), pick(0, 0, 90)); }
    case "sun": { const n = pick(8, 10, 12); return pick(0, 1) ? C(50, 50, 22, b) + [...Array(n)].map((_, i) => `<rect x="46" y="2" width="8" height="18" rx="${pick(0, 4)}" fill="${a}" transform="rotate(${i * 360 / n} 50 50)"/>`).join("") : P("M14 62A36 36 0 0 1 86 62z", b) + P("M2 68H98V76H2zM14 82H86V90H14z"); }
    case "fold": return rot(pick(P("M2 2H98L50 50z") + P("M98 2V98L54 54z", b) + P("M2 6V98H46L46 54z"), P("M2 98L50 2V98z") + P("M54 2L98 98H54z", b), P("M2 2H64L98 36V98H2z").replace("/>", ' fill-rule="evenodd"/>') + P("M68 2L98 32H68z", b)));
    case "window": return rot(pick(P("M2 50A48 48 0 0 1 48 2V48H2z") + P("M52 2A48 48 0 0 1 98 48H52z") + P("M2 52H48V98H2z") + P("M52 52H98V98H52z", b), P("M2 2H48V48H2z") + C(75, 25, 23, b) + C(25, 75, 23, a) + P("M52 52H98V98H52z")));
    case "beads": { const n = pick(3, 4), s = 96 / n, hole = Math.floor(r() * n * n); return [...Array(n * n)].map((_, i) => C(2 + s * (i % n + .5), 2 + s * (Math.floor(i / n) + .5), s * (i === hole ? .46 : pick(.3, .38, .46)), i === hole ? b : a)).join(""); }
    case "leaf": return rot(pick(P("M4 96V50A46 46 0 0 1 50 4H96V50A46 46 0 0 1 50 96z") + `<path d="M14 86L66 34" stroke="${a === b ? "none" : b}" stroke-width="7" fill="none"/>`, P("M48 98C4 84 2 40 2 2C40 2 48 40 48 98z") + P("M52 98C52 62 62 34 98 34C98 70 84 90 52 98z", b)));
    case "bridge": return pick(P("M2 30H98V46H2z") + P("M2 50H20A30 30 0 0 1 20 98H2zM98 50H80A30 30 0 0 0 80 98H98z") + P("M36 98A14 20 0 0 1 64 98z", b), P("M2 98V52A48 48 0 0 1 98 52V98H76V52A26 26 0 0 0 24 52V98z") + C(50, 84, 13, b));
    case "spark": { const k = pick(8, 14, 20); return P(`M50 2C${50 + k} 38 ${62} ${50 - k} 98 50C62 ${50 + k} ${50 + k} 62 50 98C${50 - k} 62 38 ${50 + k} 2 50C38 ${50 - k} ${50 - k} 38 50 2z`) + (pick(0, 1) ? C(84, 16, 10, b) : ""); }
    case "tiles": { const s = 32; return [...Array(9)].map((_, i) => { const x = 2 + (i % 3) * s, y = 2 + Math.floor(i / 3) * s, t = Math.floor(r() * 4) * 90, v = r(), c = r() < .3 ? b : a; if (v < .12 && i !== 4) return ""; return `<g transform="translate(${x} ${y}) rotate(${t} 16 16)">${v < .55 ? `<path d="M0 0H31A31 31 0 0 1 0 31z" fill="${c}"/>` : v < .8 ? `<path d="M0 0H31L0 31z" fill="${c}"/>` : `<rect width="31" height="31" fill="${c}"/>`}</g>`; }).join(""); }
  }
  return "";
}

export function kitSvg(asset, d, o = {}, outlines) {
  const A = Object.hasOwn(ASSETS, asset) && ASSETS[asset]; if (!A) return null;
  const [, W, H] = A, T = setter(d, outlines), { put, width, fit, wrap, cap } = T, k = inks(d), L = d.palette.light, K = d.palette.dark, lead = k.lead;
  const typed = (o.name || "Untitled").trim(), loud = !o.case && ["brutal", "industrial", "civic"].includes(d.temperament) && !/Mono/.test(d.pairing.d), name = o.case === "lower" ? typed.toLowerCase() : o.case === "upper" || loud ? typed.toUpperCase() : typed, track = { tight: -35, normal: -12, wide: 90 }[o.track] ?? (loud || o.case === "upper" ? 5 : -18), N = { track };
  const kind = Object.hasOwn(MARKS, o.mark || "") ? o.mark : Object.keys(MARKS)[2 + Math.floor(rnd(`${d.seed}|${d.temperament}|${typed}|kind`)() * 14)], rad = d.shape.id === "round" || d.shape.id === "mixed" ? 50 : Math.min(parseFloat(d.shape.radius[1]) || 0, 24) * 1.1;
  const initials = (typed.split(/[\s-]+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)).length ? typed.split(/[\s-]+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)) : [typed]).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase(), line = (o.line || "").trim(), said = line || name;
  /** The mark, s wide, in two colors. on is what lies behind it, for letters in a shape. */
  const mark = (x, y, s, a, b, on) => {
    const framed = o.frame === "shape" && kind !== "drawing", base = `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" viewBox="0 0 100 100">`, lettered = kind === "letter" || kind === "initials", plate = `<rect width="100" height="100" rx="${rad}" fill="${a}"/>`;
    if (kind === "drawing") return `${base}<clipPath id="mk"><rect width="100" height="100" rx="${rad}"/></clipPath><g clip-path="url(#mk)"><g transform="scale(.16667)">${art([d.seed, d.temperament, typed, "mark", o.again || ""].join(), a === b ? { brand: a, accent: on, text: a, "on-brand": on } : L).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></g></svg>`;
    if (lettered) { const t = kind === "letter" ? [...name][0] || "?" : initials, size = fit(t, framed || kind === "initials" ? 62 : 74, framed ? 74 : 100); return `${base}${framed || kind === "initials" ? plate : ""}${put(t, 50, 50 + size * cap() / 2, framed || kind === "initials" ? size : Math.min(fit(t, 92, 125), 84 / cap()), framed || kind === "initials" ? on : a, { anchor: "middle", track: -20 })}</svg>`; }
    const body = (p, q) => shape(kind, rnd(`${d.seed}|${typed}|${kind}|${o.again || ""}`), p, q);
    return `${base}${framed ? `${plate}<g transform="translate(21 21) scale(.58)">${body(on, a === b ? on : d.palette.light["on-brand"])}</g>` : body(a, b)}</svg>`;
  };
  const MODE = { light: [L.bg, L.text, L.brand, L.accent, L.bg], dark: [K.bg, K.text, K.brand, K.accent, K.bg], black: ["", "#000", "#000", "#000", "#fff"], white: ["#111", "#fff", "#fff", "#fff", "#111"], lead: [lead.bg, lead.text, lead.brand, lead.accent, lead.bg] };
  const bg = (c) => (c ? `<rect width="${W}" height="${H}" fill="${c}"/>` : ""), part = asset.split("-"), mode = MODE[part[1]] || MODE.light, clear = (m) => (m === MODE.light || m === MODE.black ? "" : bg(m[0]));
  const row = (x, cy, h, m, max) => { let s = h / cap() * .74, gap = h * .28; const w = width(name, s, "d", track), room = max - h - gap; if (w > room) s *= room / w; return mark(x, cy - h / 2, h, m[2], m[3], m[4]) + put(name, x + h + gap, cy + s * cap() / 2, s, m[1], N); }, rowWidth = (h, max) => { const s = h / cap() * .74; return Math.min(max, h * 1.28 + width(name, s, "d", track)); };
  const scene = (x, y, w, h, n = 0) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">${art([d.seed, d.temperament, d.layout.id, typed, n].join(), k.paint).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  const para = (t, x, y, size, max, fill, f = "d", lh = 1.08, n = 6) => { let s = size, l = wrap(t, s, max, f); while ((l.length > n || l.some((q) => width(q, s, f) > max)) && s > 12) { s *= .92; l = wrap(t, s, max, f); } return [l.map((q, i) => put(q, x, y + s * cap(f) + i * s * lh, s, fill, { f, track: f === "d" ? -12 : 0 })).join(""), s * cap(f) + (l.length - 1) * s * lh, s]; };
  const p = { person: o.person || "Your name", role: o.role || "What you do", phone: o.phone || "", email: o.email || "", site: o.site || "", address: o.address || "" }, facts = [p.phone, p.email, p.site].filter(Boolean), c = lead, social = (small = 44) => row(0, 0, small, MODE.lead, W * .6);
  const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
  const poster = (pad, size, n) => { const split = H * .56, [t, h] = para(said, pad, split + pad, size, W - pad * 2, c.text, "d", 1.04, n); return bg(c.bg) + scene(0, 0, W, split) + t + at(pad, H - pad - 26, social(Math.max(44, W / 20))); };
  const wide = (from, size, pad) => { const [t, h] = para(said, pad, 0, size, from - pad * 2, c.text, "d", 1.05, 3); return bg(c.bg) + scene(from, 0, W - from, H) + at(0, (H - h) / 2, t); };
  const make = {
    logo: () => clear(mode) + row(mode === MODE.light || mode === MODE.black ? 20 : 60, 150, 170, mode, mode === MODE.light || mode === MODE.black ? 1160 : 1080),
    words: () => { const s = fit(name, 1100, 190, "d", track); return clear(mode) + put(name, mode === MODE.light ? 20 : 50, 150 + s * cap() / 2, s, mode[1], N); },
    stacked: () => { const s = fit(name, 680, 120, "d", track); return clear(mode) + mark(250, 150, 300, mode[2], mode[3], mode[4]) + put(name, 400, 560 + s * cap(), s, mode[1], { ...N, anchor: "middle" }); },
    mark: () => clear(mode) + mark(60, 60, 480, mode[2], mode[3], mode[4]),
    icon: () => { const m = part[1] ? K : L, lone = { ...o }; return `<rect width="1024" height="1024" fill="${part[1] ? K.bg : L.brand}"/>` + (kind === "drawing" || o.frame === "shape" || kind === "initials" ? `<svg viewBox="0 0 100 100" width="1024" height="1024">${glyph(m, part[1])}</svg>` : mark(232, 232, 560, part[1] ? K.brand : L["on-brand"], part[1] ? K.accent : L["on-brand"], part[1] ? K.bg : L.brand)); },
    maskable: () => `<rect width="512" height="512" fill="${L.brand}"/>` + `<svg viewBox="0 0 100 100" x="56" y="56" width="400" height="400">${glyph(L)}</svg>`,
    favicon: () => `<rect width="64" height="64" rx="${rad * .5}" fill="${L.brand}"/>` + put([...typed][0].toUpperCase(), 32, 32 + 46 * cap() / 2, fit([...typed][0].toUpperCase(), 48, 46), L["on-brand"], { anchor: "middle" }),
    profile: () => bg(c.bg) + mark(210, 210, 380, c.brand, c.accent, c.bg),
    share: () => { const [t, h] = para(said, 64, 64, 92, 620, c.text, "d", 1.05, 4); return bg(c.bg) + scene(740, 0, 460, 630) + t + at(64, 540, social(52)); },
    post: () => poster(70, 112, 3), portrait: () => poster(76, 124, 4), story: () => poster(90, 150, 5),
    banner: () => wide(920, 120, 70), facebook: () => wide(1000, 130, 90),
    linkedin: () => bg(c.bg) + scene(760, 0, 368, 191) + at(300, 96, row(0, 0, 64, MODE.lead, 440)),
    youtube: () => bg(c.bg) + scene(0, 0, W, H) + `<rect x="507" y="509" width="1546" height="423" fill="${c.bg}"/>` + at(1280 - rowWidth(190, 1380) / 2, 720, row(0, 0, 190, MODE.lead, 1380)),
    quote: () => bg(L.brand) + put("\u201C", 70, 330, 420, L["on-brand"]) + para(said, 76, 370, 104, 920, L["on-brand"], "d", 1.1, 5)[0] + put(p.person, 76, 990, 38, L["on-brand"], { f: "h" }),
    card: () => bg(c.bg) + at(70, 120, row(0, 0, 92, MODE.lead, 900)) + put(p.person, 70, 390, fit(p.person, 900, 54, "h"), c.text, { f: "h" }) + put(p.role, 70, 438, fit(p.role, 900, 34, "b"), c.muted, { f: "b" }) + facts.map((t, i) => put(t, 70 + (facts.length > 2 && i === 2 ? 480 : 0), 500 + (i === 2 ? 0 : i * 44), fit(t, 440, 30, "b"), c.text, { f: "b" })).join(""),
    "card-back": () => bg(L.brand) + (kind === "drawing" ? scene(0, 0, W, H) : mark(375, 150, 300, L["on-brand"], L["on-brand"], L.brand)),
    letter: () => bg("#fff") + at(110, 150, row(0, 0, 84, MODE.light, 620)) + [p.address, p.phone, p.email, p.site].filter(Boolean).map((t, i) => put(t, 1130, 126 + i * 30, 20, L.muted, { f: "b", anchor: "end" })).join("") + put("Dear neighbor,", 110, 470, 25, "#222", { f: "b" }) + [1020, 980, 1010, 720, 0, 1000, 960, 430].map((w, i) => (w ? `<rect x="110" y="${520 + i * 42}" width="${w}" height="9" rx="4" fill="#e6e6e3"/>` : "")).join("") + put(p.person, 110, 960, 25, "#222", { f: "h" }) + `<rect x="110" y="1660" width="1020" height="6" fill="${L.brand}"/>`,
    envelope: () => bg(c.bg) + at(60, 90, row(0, 0, 62, MODE.lead, 560)) + (p.address ? put(p.address, 60, 160, 20, c.muted, { f: "b" }) : "") + [300, 260, 330].map((w, i) => `<rect x="600" y="${300 + i * 46}" width="${w}" height="10" rx="5" fill="${c.line || c.muted}"/>`).join("") + `<rect x="950" y="50" width="100" height="120" fill="${c.brand}"/>` + mark(970, 80, 60, c["on-brand"], c["on-brand"], c.brand),
    slip: () => bg(c.bg) + scene(630, 0, 420, 744) + para(line || "Thank you", 64, 130, 92, 500, c.text, "d", 1.05, 4)[0] + at(64, 650, social(54)),
    badge: () => bg(c.bg) + `<rect width="860" height="120" fill="${L.brand}"/>` + at(44, 60, row(0, 0, 58, [L.brand, L["on-brand"], L["on-brand"], L["on-brand"], L.brand], 770)) + (() => { const [t, h] = para(p.person, 44, 190, 118, 770, c.text, "d", 1, 2); return t + put(p.role, 44, 190 + h + 70, fit(p.role, 770, 40, "b"), c.muted, { f: "b" }); })(),
    sticker: () => `<circle cx="400" cy="400" r="380" fill="${L.brand}" stroke="#fff" stroke-width="24"/>` + mark(270, 150, 260, L["on-brand"], L["on-brand"], L.brand) + (() => { const s = fit(name, 520, 92, "d", track); return put(name, 400, 500 + s * cap(), s, L["on-brand"], { ...N, anchor: "middle" }); })(),
    poster: () => poster(96, 170, 5),
    palette: () => { const list = ["brand", "accent", "text", "muted", "surface", "bg"].filter((x) => L[x]), w = W / list.length; return list.map((n, i) => { const on = ["brand", "text", "muted"].includes(n) ? (n === "brand" ? L["on-brand"] : L.bg) : n === "accent" ? L["on-accent"] || L.text : L.text; return [["light", L, 0, 560], ["dark", K, 560, 340]].map(([m, P, y, h]) => { const f = m === "light" ? on : ["brand"].includes(n) ? K["on-brand"] : ["text", "muted"].includes(n) ? K.bg : n === "accent" ? K["on-accent"] || K.bg : K.text; return `<rect x="${i * w}" y="${y}" width="${w + 1}" height="${h}" fill="${P[n]}"/>` + put(n === "bg" ? "Background" : n[0].toUpperCase() + n.slice(1), i * w + 28, y + h - 74, 28, f, { f: "h" }) + put(P[n].toUpperCase(), i * w + 28, y + h - 36, 24, f, { f: "b" }); }).join(""); }).join("") + put("Light", 28, 60, 28, L["on-brand"], { f: "h" }) + put("Dark", 28, 620, 28, K["on-brand"], { f: "h" }); },
    type: () => bg(L.bg) + put("Aa", 70, 70 + 330 * cap(), 330, L.brand) + put(d.pairing.d, 70, 470, 40, L.text, { f: "h" }) + put("Headlines and large numbers", 70, 515, 28, L.muted, { f: "b" }) + put("Aa", 860, 70 + 330 * cap("b"), 330, L.text, { f: "b" }) + put(d.pairing.b, 860, 470, 40, L.text, { f: "h" }) + put("Everything else", 860, 515, 28, L.muted, { f: "b" }) + (() => { const s = fit("ABCDEFGHIJKLMNOPQRSTUVWXYZ", 1460, 80); return put("ABCDEFGHIJKLMNOPQRSTUVWXYZ", 70, 680, s, L.text) + put("0123456789 &?!", 70, 800, Math.min(80, s * 1.3), L.text); })() + put("The five boxing wizards jump quickly.", 860, 800, 34, L.text, { f: "b" }),
    pattern: () => { const s = 150, r = rnd(`${d.seed}|${typed}|pattern`); return bg(L.brand) + [...Array(64)].map((_, i) => { const x = (i % 8) * s, y = Math.floor(i / 8) * s, t = Math.floor(r() * 4) * 90; return kind === "letter" || kind === "initials" ? put([...name][0], x + 75, y + 75 + 90 * cap() / 2, 90, L["on-brand"], { anchor: "middle" }) : `<g transform="rotate(${kind === "drawing" ? 0 : t} ${x + 75} ${y + 75})">${mark(x + 25, y + 25, 100, L["on-brand"], L["on-brand"], L.brand).replaceAll('"mk"', `"mk${i}"`).replaceAll("#mk)", `#mk${i})`)}</g>`; }).join(""); },
    space: () => { const h = 210, w = rowWidth(h, 1100) + 16, x = (W - w) / 2, u = h / 2, y = 390; return bg(L.bg) + `<g fill="none" stroke="${L.brand}" stroke-width="2" stroke-dasharray="10 8"><rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}"/><rect x="${x - u}" y="${y - h / 2 - u}" width="${w + u * 2}" height="${h + u * 2}"/></g>` + row(x, y, h, MODE.light, 1100) + put("Keep half the height of the mark free on all sides.", 800, 760, 34, L.text, { f: "h", anchor: "middle" }) + put("Never smaller than 24 pixels on a screen, or 8 millimeters on paper.", 800, 812, 30, L.muted, { f: "b", anchor: "middle" }); },
  };
  function glyph(m, dark) { const on = dark ? m.bg : m.brand, ink = dark ? m.brand : m["on-brand"]; if (kind === "drawing") return mark(0, 0, 100, L.brand, L.accent, L.bg).replace(/rx="[\d.]+"/, 'rx="0"'); const t = kind === "initials" ? initials : kind === "letter" ? [...name][0] : ""; return t ? put(t, 50, 50 + fit(t, 58, 66) * cap() / 2, fit(t, 58, 66), ink, { anchor: "middle", track: -20 }) : `<g transform="translate(23 23) scale(.54)">${shape(kind, rnd(`${d.seed}|${typed}|${kind}|${o.again || ""}`), ink, dark ? m.accent : ink)}</g>`; }
  const body = (make[asset] || make[part[0]])();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${typed}, ${A[0].toLowerCase()}`)}">${body}</svg>`;
}

/** An email signature that survives Outlook: a table, inline styles, and one linked picture. */
export function signature(d, o, url) {
  const L = d.palette.light, t = (x) => esc(x || ""), row = (x, s) => (x ? `<div style="${s}">${x}</div>` : ""), href = (o.site || "").replace(/^https?:\/\//, "");
  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.45;color:#222222"><tr><td style="padding:0 18px 0 0;vertical-align:top"><img src="${esc(url)}" width="64" height="64" alt="${t(o.name)}" style="display:block;border:0"></td><td style="border-left:3px solid ${L.brand};padding:0 0 0 18px;vertical-align:top">${row(`<strong>${t(o.person || "Your name")}</strong>`, "font-size:16px")}${row([o.role, o.name].filter(Boolean).map(t).join(", "), "color:#555555")}${row(o.phone ? `<a href="tel:${t(o.phone.replace(/[^+\d]/g, ""))}" style="color:#222222;text-decoration:none">${t(o.phone)}</a>` : "", "padding-top:6px")}${row(o.email ? `<a href="mailto:${t(o.email)}" style="color:#222222;text-decoration:none">${t(o.email)}</a>` : "", "")}${row(href ? `<a href="https://${t(href)}" style="color:${L.brand}">${t(href)}</a>` : "", "")}</td></tr></table>`;
}
