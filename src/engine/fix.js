// Repairs what can be repaired without guessing. Everything else goes on a list for somebody with eyes.
import { audit } from "./audit.js";
import { contrast, parseHex, checkContrast, hexToOklch } from "./color.js";
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+))?(?=[\\s/>])`, "i")); return m ? (m[1] || "").replace(/^["']|["']$/g, "") : null; };
const purple = (h) => { const c = parseHex(h) && hexToOklch(h); return c && c[1] > .08 && c[2] >= 275 && c[2] <= 325; };
/** look is a direction, when the page should also take on a design. */
export function fixPage(source, look) {
  const before = audit(source); if (before.error) return before;
  let s = String(source); const done = [], did = (what, n = 1) => n && done.push(n > 1 ? `${what} (${n} times)` : what), full = /<html\b/i.test(s), had = new Set(before.findings.map((f) => f.id));
  const swap = (re, to, what) => { let n = 0; s = s.replace(re, (...a) => { const r = typeof to === "function" ? to(...a) : to; if (r !== a[0]) n++; return r; }); did(what, n); };
  const addCss = (css) => { if (/<\/style>/i.test(s)) { const i = s.toLowerCase().lastIndexOf("</style>"); s = `${s.slice(0, i)}\n${css}\n${s.slice(i)}`; } else if (/<\/head>/i.test(s)) s = s.replace(/<\/head>/i, `<style>\n${css}\n</style>\n</head>`); else if (/<[a-z]/i.test(s)) s = `<style>\n${css}\n</style>\n${s}`; else s += `\n${css}\n`; };
  if (full && !/<head\b/i.test(s)) s = s.replace(/<html\b[^>]{0,500}>/i, (m) => `${m}\n<head></head>`);
  if (full) {
    if (had.has("lang")) swap(/<html\b/i, '<html lang="en"', "Set the language of the page to English. Change it if it isn't");
    if (had.has("viewport")) swap(/<head\b[^>]{0,300}>/i, (m) => `${m}\n<meta name="viewport" content="width=device-width, initial-scale=1">`, "Made it fit on phones");
    if (had.has("title")) { const h = s.match(/<h1\b[^>]{0,500}>([\s\S]{1,300}?)<\/h1>/i)?.[1].replace(/<[^>]{0,300}>/g, "").trim(); if (h) { s = s.replace(/<title>\s*<\/title>/i, "").replace(/<\/head>/i, `<title>${h}</title>\n</head>`); did("Used the main heading as the page title"); } }
    if (had.has("blocking-script")) { const i = s.search(/<\/head>/i); let n = 0; s = s.slice(0, i).replace(/<script\b(?=[^>]{0,1500}\ssrc\s*=)(?![^>]{0,1500}\s(?:defer|async|type\s*=\s*["']?module))/gi, () => (n++, "<script defer")) + s.slice(i); did("Stopped a script from holding up the page", n); }
  }
  swap(/(<meta[^>]{0,500}name\s*=\s*["']?viewport[^>]{0,500}?),?\s*(?:user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?)/gi, "$1", "Let people zoom in again");
  if (had.has("label")) { const ids = new Set([...s.matchAll(/<label\b[^>]{0,500}\sfor\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1])); swap(/<(input|select|textarea)\b([^>]{0,1500})>/gi, (m, t, rest, at) => { if (/^(hidden|submit|button|reset|image)$/i.test(attr(m, "type") || "") || attr(m, "aria-label") || attr(m, "aria-labelledby") || ids.has(attr(m, "id"))) return m; const b = s.slice(0, at); if (b.lastIndexOf("<label") > b.lastIndexOf("</label")) return m; const say = attr(m, "placeholder") || attr(m, "name") || attr(m, "type"); return say ? `<${t} aria-label="${esc(say.replace(/[-_]/g, " "))}"${rest}>` : m; }, "Gave a form field a name for screen readers. A visible label is still better"); }
  if (had.has("lazy-first")) { let first = true; swap(/<img\b[^>]{0,1500}>/gi, (m) => { if (!first) return m; first = false; return m.replace(/\sloading\s*=\s*["']?lazy["']?/i, ""); }, "Loads the first picture right away"); }
  swap(/transition\s*:\s*all\b/gi, "transition: color, background-color, border-color, opacity, transform", "Only animates what should move");
  if (had.has("tiny-text")) swap(/font-size\s*:\s*(?:(?:[0-9]|1[01])(?:\.\d+)?px|0?\.(?:[0-5]\d*|6[0-7]\d*)rem)/gi, "font-size: .8125rem", "Made the smallest text readable");
  if (had.has("font-display")) swap(/@font-face\s*\{(?![^}]{0,2000}font-display)/gi, "@font-face { font-display: swap;", "Shows text while the font loads");
  if (had.has("gradient-text")) swap(/(-webkit-)?background-clip\s*:\s*text\s*;?/gi, "", "Took the gradient out of the letters");
  if (had.has("gradient-text")) { swap(/(-webkit-text-fill-color|(?<![-\w])color)\s*:\s*transparent\s*;?/gi, "", "Made those letters visible again"); swap(/(h[1-6][^{}]{0,120}\{[^{}]{0,800}?)background(?:-image)?\s*:\s*(?:linear|radial|conic)-gradient\((?:[^()]|\([^()]{0,100}\)){0,500}\)\s*;?/gi, "$1", "Removed the gradient behind a heading"); }
  const brand = look?.palette.light.brand;
  if (brand) {
    swap(/(?:linear|radial|conic)-gradient\((?:[^()]|\([^()]{0,100}\)){0,500}\)/gi, (m) => ((m.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).some(purple) ? `linear-gradient(${brand}, ${brand})` : m), "Swapped a purple gradient for your color");
    if (had.has("default-font")) swap(/(font-family\s*:\s*)["']?(?:Inter|Roboto|Poppins|Montserrat|Open Sans|Space Grotesk|Arial|Helvetica)["']?/gi, `$1"${look.pairing.b}"`, `Changed the default font to ${look.pairing.b}`);
  }
  if (had.has("contrast")) { const vars = {}; for (const m of s.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3,6})\s*[;}]/gi)) vars[m[1]] ??= m[2]; const val = (v) => { v = v.trim(); const m = v.match(/^var\((--[\w-]+)\)$/); if (m) v = vars[m[1]] || ""; return parseHex(v) ? v : null; }; swap(/\{([^{}]{1,2000})\}/g, (m, body) => { const fg = body.match(/(^|[;\s])color\s*:\s*([^;}]+)/i), bg = body.match(/background(?:-color)?\s*:\s*([^;}]+)/i), f = fg && val(fg[2]), b = bg && val(bg[1]); if (!f || !b || contrast(f, b) >= 4.5) return m; const to = checkContrast(f, b).suggestion?.fg; return to ? m.replace(fg[0], `${fg[1]}color: ${to}`) : m; }, "Changed a text color that was too hard to read"); }
  if (had.has("focus")) { addCss(":focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }"); did("Shows where you are when using the keyboard"); }
  if (had.has("reduced-motion")) { addCss("@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }\n}"); did("Keeps still for people who asked for that"); }
  const after = audit(s);
  return { source: s, changes: done, before: before.scores, after: after.scores, left: after.findings };
}
