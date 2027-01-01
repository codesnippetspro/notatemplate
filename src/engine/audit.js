// Static audit of HTML and CSS. It reads source only: it cannot see the rendered
// page, so it says so and tells the agent to take screenshots as well.
import { contrast, parseHex, checkContrast, hexToOklch } from "./color.js";
import { DEFAULT_FONTS } from "./data.js";

export const MAX_AUDIT_CHARS = 250_000;
const CLICHES = ["elevate your", "unlock the", "unlock your", "seamless", "supercharge", "revolutionize", "revolutionise", "game changer", "game-changer", "next level", "next-level", "cutting-edge", "ready to get started", "trusted by teams", "effortlessly"];
const line = (src, i) => src.slice(0, i).split("\n").length;
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+))?(?=[\\s/>])`, "i")); return m ? (m[1] || "").replace(/^["']|["']$/g, "") : null; };
const isPurple = (hex) => { const c = parseHex(hex) && hexToOklch(hex); return !!c && c[1] > 0.08 && c[2] >= 275 && c[2] <= 325; };

export function audit(source) {
  const src = String(source || "");
  if (!src.trim()) return { error: "Send the HTML or CSS source as text." };
  if (src.length > MAX_AUDIT_CHARS) return { error: `Source is over ${MAX_AUDIT_CHARS} characters. Send one page at a time.` };
  const found = [];
  // Repeated findings are capped: ten examples of one mistake make the point.
  const seen = {};
  const add = (area, severity, id, message, fix, at) => (seen[id] = (seen[id] || 0) + 1) <= 10 && found.push({ area, severity, id, message, fix, ...(at >= 0 ? { line: line(src, at) } : {}) });
  const isHtml = /<(?:!doctype|[a-z][a-z0-9-]*)[\s>]/i.test(src);
  // One linear pass splits style and script bodies from the markup, keeping line numbers.
  let css = isHtml ? "" : src, markup = "";
  if (isHtml) {
    const low = src.toLowerCase(), open = /<(style|script)\b/g;
    let pos = 0, m;
    while ((m = open.exec(low))) {
      const start = low.indexOf(">", m.index) + 1, close = `</${m[1]}>`, end = start ? low.indexOf(close, start) : -1;
      if (end < 0) break;
      if (m[1] === "style") css += src.slice(start, end) + "\n";
      markup += src.slice(pos, m.index) + src.slice(m.index, end + close.length).replace(/[^\n]/g, " ");
      pos = open.lastIndex = end + close.length;
    }
    markup += src.slice(pos);
  }
  const text = markup.replace(/<[^>]{0,1500}>/g, " ");

  // Originality
  for (const m of src.matchAll(/(?:linear|radial|conic)-gradient\(([^;{}]{0,400})/gi)) {
    if ((m[1].match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).some(isPurple)) { add("originality", "high", "purple-gradient", "Purple gradient, the most recognizable sign of a generated page.", "Use a flat brand color.", m.index); break; }
  }
  if (/\bfrom-(purple|violet|indigo|fuchsia)-\d/.test(src)) add("originality", "high", "purple-gradient", "Tailwind purple or indigo gradient.", "Use a flat brand color.", src.search(/\bfrom-(purple|violet|indigo|fuchsia)-\d/));
  let i = src.search(/background-clip\s*:\s*text|\bbg-clip-text\b/i);
  if (i >= 0) add("originality", "medium", "gradient-text", "Gradient text.", "Use size, weight or the brand color for emphasis.", i);
  i = src.search(/backdrop-filter\s*:\s*blur|\bbackdrop-blur/i);
  if (i >= 0) add("originality", "low", "glass", "Glass panel (backdrop blur).", "Use a solid surface unless the brief asks for glass.", i);
  i = markup.search(/\p{Extended_Pictographic}\uFE0F?/u);
  if (i >= 0 && !/[©®™]/.test(markup[i])) add("originality", "medium", "emoji-icon", "Emoji in the interface.", "Use SVG icons from one set, or no icons.", i);
  const fam = css.match(/font-family\s*:\s*["']?([A-Za-z ]+)/i) || css.match(/--font-(?:body|sans|display)\s*:\s*["']?([A-Za-z ]+)/i);
  if (fam && DEFAULT_FONTS.includes(fam[1].trim())) add("originality", "medium", "default-font", `${fam[1].trim()} is what most generated pages use.`, "Choose a pairing on purpose; get_direction suggests one.", src.indexOf(fam[0]));
  const low = text.toLowerCase(), hits = CLICHES.filter((c) => low.includes(c));
  if (hits.length) add("originality", "medium", "cliche-copy", `Stock phrases: ${hits.join(", ")}.`, "Say what the product does, with a number or a name.", markup.toLowerCase().indexOf(hits[0]));
  i = low.indexOf("lorem ipsum");
  if (i >= 0) add("originality", "high", "lorem", "Placeholder text left in.", "Write the real copy.", i < markup.length ? markup.toLowerCase().indexOf("lorem ipsum") : -1);

  // Tells that several other tools agree on. Each needs to happen more than once before it counts.
  const kickers = [...markup.matchAll(/<(?:p|span|div)\b[^>]{0,300}>([^<]{2,40})<\/(?:p|span|div)>\s{0,20}<h[1-3]\b/gi)];
  if (kickers.length >= 3) add("originality", "medium", "kickers", `${kickers.length} headings have a small label on top.`, "Keep the label only where it says something the heading doesn't.", kickers[0].index);
  const odd = markup.match(/<h1\b[^>]{0,300}>[^<]{2,120}<(?:em|i|span|mark)\b[^>]{0,300}>[^<\s]{2,30}<\/(?:em|i|span|mark)>/i);
  if (odd) add("originality", "low", "accent-word", "One word of the headline is styled differently.", "Let the whole sentence do the work, or change the sentence.", odd.index);
  const counted = [...markup.matchAll(/>\s{0,10}0([1-9])\s{0,3}[./]?\s{0,10}</g)].map((m) => +m[1]);
  if ([1, 2, 3].every((x) => counted.includes(x)) && !/<ol\b/i.test(markup)) add("originality", "low", "numbered", "Items are numbered 01, 02, 03 but are not an ordered list.", "Number things only if the order matters, and use an ol when it does.", markup.search(/>\s{0,10}01\s{0,3}[./]?\s{0,10}</));
  const hexes = [...new Set((css.match(/#[0-9a-f]{6}\b/gi) || []).map((x) => x.toLowerCase()))].slice(0, 200).map(hexToOklch), cream = hexes.some(([l, c, h]) => l > .94 && l < .985 && c > .008 && c < .03 && h > 70 && h < 110), clay = hexes.some(([l, c, h]) => l > .58 && l < .74 && c > .09 && c < .16 && h > 32 && h < 52);
  if (cream && clay) add("originality", "medium", "cream-and-clay", "Cream background with a clay accent, a common default palette.", "Take the colors from the subject; make_palette suggests a set.", src.search(/#[0-9a-f]{6}\b/i));
  const nested = markup.match(/<div\b[^>]{0,200}class\s*=\s*["'][^"']{0,80}\bcard\b[^>]{0,200}>(?:(?!<\/div>)[\s\S]){0,400}<div\b[^>]{0,200}class\s*=\s*["'][^"']{0,80}\bcard\b/i);
  if (nested) add("originality", "medium", "nested-card", "A card inside a card.", "Use spacing or a line to group things inside a card.", nested.index);

  // Accessibility
  if (isHtml) {
    const full = /<html\b/i.test(src);
    if (full && !/<html[^>]{0,1500}\slang\s*=/i.test(src)) add("accessibility", "high", "lang", "The html element has no lang attribute.", 'Add lang="en" (or the real language).', src.search(/<html\b/i));
    if (full && !/<meta[^>]{1,1500}name\s*=\s*["']?viewport/i.test(src)) add("accessibility", "high", "viewport", "No viewport meta tag.", '<meta name="viewport" content="width=device-width, initial-scale=1">');
    if (full && !/<title>\s*\S/i.test(src)) add("accessibility", "high", "title", "The page has no title.", "Add a specific title element.");
    if (full && !/<main\b/i.test(src)) add("accessibility", "medium", "main", "No main landmark.", "Wrap the page content in main.");
    i = src.search(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/i);
    if (i >= 0) add("accessibility", "high", "zoom", "Zooming is blocked.", "Remove user-scalable and maximum-scale.", i);
    const heads = [...markup.matchAll(/<h([1-6])\b/gi)];
    const h1 = heads.filter((h) => h[1] === "1").length;
    if (full && h1 !== 1) add("accessibility", "medium", "h1", `Found ${h1} h1 elements.`, "Use exactly one.");
    for (let n = 1; n < heads.length; n++) if (+heads[n][1] > +heads[n - 1][1] + 1) { add("accessibility", "medium", "heading-skip", `Heading jumps from h${heads[n - 1][1]} to h${heads[n][1]}.`, "Do not skip levels.", heads[n].index); break; }
    const labels = new Set([...markup.matchAll(/<label\b[^>]{0,1500}\sfor\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1]));
    let fields = 0;
    for (const m of markup.matchAll(/<(input|select|textarea)\b[^>]{0,1500}>/gi)) {
      if (++fields > 300) break;
      if (/^(hidden|submit|button|reset|image)$/i.test(attr(m[0], "type") || "")) continue;
      const before = markup.slice(0, m.index), wrapped = before.lastIndexOf("<label") > before.lastIndexOf("</label");
      if (!wrapped && !attr(m[0], "aria-label") && !attr(m[0], "aria-labelledby") && !labels.has(attr(m[0], "id"))) add("accessibility", "high", "label", "Form field without a label.", "Add a visible label linked with for and id.", m.index);
    }
    let n = 0;
    for (const m of markup.matchAll(/<img\b[^>]{0,1500}>/gi)) {
      n++;
      if (attr(m[0], "alt") === null) add("accessibility", "high", "alt", "Image without alt.", 'Describe it, or alt="" if decorative.', m.index);
      if ((attr(m[0], "width") === null || attr(m[0], "height") === null) && !/aspect-ratio/.test(m[0])) add("performance", "medium", "img-size", "Image without width and height, which causes layout shift.", "Set both attributes to the intrinsic size.", m.index);
      if (n === 1 && /lazy/i.test(attr(m[0], "loading") || "")) add("performance", "medium", "lazy-first", "The first image is lazy loaded, which delays it if it is in the first screen.", "Remove loading=lazy from it.", m.index);
    }
    const head = (src.match(/<head\b[^>]{0,1500}>([\s\S]*?)<\/head>/i) || ["", ""])[1];
    for (const m of head.matchAll(/<script\b[^>]{0,1500}\ssrc\s*=[^>]{0,1500}>/gi)) if (!/\s(defer|async)\b|type\s*=\s*["']?module/i.test(m[0])) add("performance", "high", "blocking-script", "Render blocking script in head.", "Add defer or type=module.", src.indexOf(m[0]));
    if (/fonts\.googleapis\.com/i.test(head)) add("performance", "low", "remote-fonts", "Fonts load from Google, which costs an extra connection and shares visitor IP addresses with a third party.", "Self host the WOFF2 files.", src.indexOf("fonts.googleapis.com"));
    if (/cdn\.tailwindcss\.com|@tailwindcss\/browser/.test(src)) add("performance", "high", "tailwind-cdn", "Tailwind compiles in the browser.", "Build the CSS ahead of time.", src.search(/cdn\.tailwindcss\.com|@tailwindcss\/browser/));
  }
  // CSS
  const at = (re) => src.search(re);
  if (/outline\s*:\s*(none|0)\b/i.test(css) && !/:focus-visible/i.test(css)) add("accessibility", "high", "focus", "Outline removed with no :focus-visible replacement.", "Add a 2px outline on :focus-visible.", at(/outline\s*:\s*(none|0)\b/i));
  if (/@keyframes|animation\s*:|transition\s*:/i.test(css) && !/prefers-reduced-motion/i.test(css)) add("accessibility", "medium", "reduced-motion", "Motion without a prefers-reduced-motion rule.", "Wrap motion in @media (prefers-reduced-motion: no-preference).", at(/@keyframes|animation\s*:|transition\s*:/i));
  if (/transition\s*:\s*all\b/i.test(css)) add("performance", "low", "transition-all", "transition: all animates properties you did not intend.", "List the properties.", at(/transition\s*:\s*all\b/i));
  const tiny = css.match(/font-size\s*:\s*(?:([0-9]|1[01])(?:\.\d+)?px|0?\.(?:[0-5]\d*|6[0-7]\d*)rem)/i);
  if (tiny) add("accessibility", "medium", "tiny-text", `Very small text (${tiny[0].split(":")[1].trim()}).`, "Use at least 12px, and 16px for anything people have to read.", src.indexOf(tiny[0]));
  if (/@font-face/i.test(css) && !/font-display/i.test(css)) add("performance", "medium", "font-display", "@font-face without font-display.", "Add font-display: swap.", at(/@font-face/i));
  const vars = {};
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3,6})\s*[;}]/gi)) vars[m[1]] ??= m[2];
  const val = (v) => { v = v.trim(); const m = v.match(/^var\((--[\w-]+)\)$/); if (m) v = vars[m[1]] || ""; return parseHex(v) ? v : null; };
  let checked = 0;
  for (const m of css.matchAll(/([^{}]{1,200})\{([^{}]{1,2000})\}/g)) {
    const fg = m[2].match(/(?:^|[;\s])color\s*:\s*([^;}]+)/i), bg = m[2].match(/background(?:-color)?\s*:\s*([^;}]+)/i);
    const f = fg && val(fg[1]), b = bg && val(bg[1]);
    if (!f || !b) continue;
    checked++;
    const ratio = contrast(f, b);
    if (ratio < 4.5) add("accessibility", ratio < 3 ? "high" : "medium", "contrast", `${m[1].trim().slice(-60)}: ${f} on ${b} is ${ratio.toFixed(2)}:1.`, `Use ${checkContrast(f, b).suggestion.fg} for text under 24px.`, src.indexOf(m[0].trim()));
  }

  const cost = { high: 25, medium: 12, low: 4 }, scores = {};
  for (const a of ["originality", "accessibility", "performance"]) scores[a] = Math.max(0, 100 - found.filter((x) => x.area === a).reduce((s, x) => s + cost[x.severity], 0));
  const rank = { high: 0, medium: 1, low: 2 };
  return {
    scores, contrastPairsChecked: checked, findings: found.sort((a, b) => rank[a.severity] - rank[b.severity]),
    limits: "This reads source code only. It cannot see layout, images, external stylesheets or real load times, and a score of 100 means no known problems were found, not that the page is good.",
    next: "Render the page at 390px and 1440px, look at the screenshots, and compare them with the direction's layout and signature rules.",
  };
}

/** How many different things audit() looks for. */
export const AUDIT_CHECKS = new Set([...audit.toString().matchAll(/add\("\w+", [^,]+, "([\w-]+)"/g)].map((m) => m[1])).size;
