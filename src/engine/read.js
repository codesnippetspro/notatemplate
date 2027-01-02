// Works out the design of a page that already exists, from its HTML and CSS.
import { parseHex, hexToOklch, contrast } from "./color.js";
const NAMED = { white: "#ffffff", black: "#000000" };
const hex = (v) => { v = v.trim().toLowerCase(); if (NAMED[v]) return NAMED[v]; let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/); if (m) return m[1].length === 3 ? "#" + [...m[1]].map((c) => c + c).join("") : v; m = v.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+([\d.]+)(%?))?\s*\)$/); if (m && (m[4] === undefined || +m[4] / (m[5] ? 100 : 1) > .9)) return "#" + [1, 2, 3].map((i) => Math.min(255, +m[i]).toString(16).padStart(2, "0")).join(""); return null; };
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
export function readDesign(html, css = "") {
  const inline = [...html.matchAll(/<style\b[^>]{0,500}>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n"), all = (inline + "\n" + css + "\n" + [...html.matchAll(/\sstyle\s*=\s*"([^"]{1,1000})"/gi)].slice(0, 500).map((m) => `x{${m[1]}}`).join("\n")).replace(/\/\*[\s\S]*?\*\//g, ""), vars = {};
  for (const m of all.matchAll(/(--[\w-]{1,80})\s*:\s*([^;{}]{1,200})/g)) vars[m[1]] ??= m[2].trim();
  const val = (v, n = 0) => { const m = v.trim().match(/^var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)$/); return m && n < 5 ? val(vars[m[1]] ?? m[2] ?? "", n + 1) : v.trim(); };
  const bg = {}, fg = {}, line = {}, fonts = {}, heads = {}, sizes = {}, radii = {}, bump = (o, k, n = 1) => k && (o[k] = (o[k] || 0) + n); let bodyBg, bodyFg, bodyFont;
  let seen = 0; for (const m of all.matchAll(/([^{}]{1,500})\{([^{}]{1,4000})\}/g)) {
    if (++seen > 20000) break; const sel = m[1].trim(), root = /(^|,)\s*(body|html|:root)\s*(,|$)/i.test(sel), head = /(^|[\s,])h[1-3]\b/i.test(sel), btn = /\bbtn|button|\bcta\b/i.test(sel);
    for (const d of m[2].split(";")) { const i = d.indexOf(":"); if (i < 0) continue; const p = d.slice(0, i).trim().toLowerCase(), v = val(d.slice(i + 1).replace(/!important/i, ""));
      if (p === "background" || p === "background-color") { const c = hex(v); bump(bg, c, root ? 20 : btn ? 6 : 1); if (root && c) bodyBg = c; } else if (p === "color") { const c = hex(v); bump(fg, c, root ? 20 : 1); if (root && c) bodyFg = c; } else if (/^border(-color|-top|-bottom)?$/.test(p)) bump(line, hex(v.split(/\s+/).at(-1)));
      else if (p === "font-family") { const f = val(v.split(",")[0]).split(",")[0].replace(/["']/g, "").trim(); if (/^(inherit|initial|unset|revert|revert-layer|var\(.*)$/i.test(f)) continue; bump(fonts, f, root ? 20 : 1); if (root) bodyFont = f; if (head) bump(heads, f); } else if (p === "font-size" && /^[\d.]+(px|rem)$/.test(v)) bump(sizes, Math.round(parseFloat(v) * (v.endsWith("rem") ? 16 : 1))); else if (p === "border-radius" && /^[\d.]+(px|rem)$/.test(v)) bump(radii, Math.round(parseFloat(v) * (v.endsWith("rem") ? 16 : 1))); } }
  const strong = top(Object.fromEntries(Object.entries({ ...fg, ...bg }).map(([k]) => [k, (bg[k] || 0) + (fg[k] || 0) + (line[k] || 0)])), 60).filter(([c]) => parseHex(c) && hexToOklch(c)[1] > .05), ground = bodyBg || top(bg, 1)[0]?.[0] || "#ffffff", text = bodyFg || top(fg, 8).map((x) => x[0]).sort((a, b) => contrast(b, ground) - contrast(a, ground))[0] || "#111111";
  const theme = hex((html.match(/<meta[^>]{0,300}name\s*=\s*["']?theme-color[^>]{0,300}/i)?.[0].match(/content\s*=\s*["']([^"']{1,40})/i) || [])[1] || ""), brand = strong[0]?.[0] || (theme && hexToOklch(theme)[1] > .05 ? theme : null), size = Object.keys(sizes).map(Number).sort((a, b) => a - b);
  const title = (html.match(/<title[^>]{0,200}>([^<]{1,200})/i) || [])[1]?.trim() || "", body = bodyFont || top(fonts, 1)[0]?.[0] || null, display = top(heads, 1)[0]?.[0] || body, px = top(radii, 3).map(([k]) => +k).filter((x) => x < 100).sort((a, b) => a - b);
  return { title, colors: { background: ground, text, brand, accents: strong.slice(1, 5).map((x) => x[0]) }, contrast: +contrast(text, ground).toFixed(2), fonts: { display, body, all: top(fonts, 6).map((x) => x[0]) }, sizes: size.length > 9 ? size.filter((_, i) => i % Math.ceil(size.length / 9) === 0 || i === size.length - 1) : size, radius: px, found: seen };
}
export const readMarkdown = (r, url = "") => { const c = { primary: r.colors.brand, background: r.colors.background, "on-surface": r.colors.text, ...Object.fromEntries(r.colors.accents.map((x, i) => [`accent-${i + 1}`, x])) }; return `---
version: alpha
name: ${JSON.stringify(r.title || url || "Existing design")}
description: ${JSON.stringify(`Read from ${url || "the source"}. Check it before you rely on it.`)}
colors:
${Object.entries(c).filter(([, v]) => v).map(([k, v]) => `  ${k}: "${v}"`).join("\n")}
typography:
${[["headline", r.fonts.display, r.sizes.at(-1) || 40], ["body", r.fonts.body, 16]].filter((x) => x[1]).map(([k, f, s]) => `  ${k}:\n    fontFamily: ${JSON.stringify(f)}\n    fontSize: ${s}px`).join("\n")}
${r.radius.length ? `rounded:\n${r.radius.map((x, i) => `  ${["sm", "md", "lg"][i]}: ${x}px`).join("\n")}\n` : ""}---

# The design this site already has

- **Text** ${r.colors.text} on ${r.colors.background}, which is ${r.contrast}:1.${r.contrast < 4.5 ? " That's below 4.5:1, so darken or lighten the text." : ""}
- **Main color** ${r.colors.brand || "not found, the page is mostly neutral"}.${r.colors.accents.length ? ` Also in use: ${r.colors.accents.join(", ")}.` : ""}
- **Fonts** ${r.fonts.all.join(", ") || "not found"}.
- **Sizes in use** ${r.sizes.length ? `${r.sizes.join(", ")}px` : "not found"}.

Keep to these when adding pages. New colors need a reason, and so does a third font.
`; };
