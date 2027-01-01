// Static audit of HTML and CSS. It reads source only: it cannot see the rendered
// page, so it says so and tells the agent to take screenshots as well.
import { contrast, parseHex, checkContrast, hexToOklch } from "./color.js";
import { DEFAULT_FONTS } from "./data.js";

export const MAX_AUDIT_CHARS = 250_000;
const CLICHES = ["elevate your", "unlock the", "unlock your", "seamless", "supercharge", "revolutionize", "revolutionise", "game changer", "game-changer", "next level", "next-level", "cutting-edge", "ready to get started", "trusted by teams", "effortlessly"];
const line = (src, i) => src.slice(0, i).split("\n").length;
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+))?(?=[\\s/>])`, "i")); return m ? (m[1] || "").replace(/^["']|["']$/g, "") : null; };
const isPurple = (hex) => { const c = parseHex(hex) && hexToOklch(hex); return !!c && c[1] > 0.08 && c[2] >= 275 && c[2] <= 325; };

const MARKUP = [
  ["accessibility", "high", "fake-button", /<(?:div|span|li|p|img)\b(?![^<>]{0,800}\brole\s*=)[^<>]{0,800}\sonclick\s*=/gi, "Something clickable that isn't a button.", "Use a button. Keyboards and screen readers can't find this one."],
  ["accessibility", "medium", "dead-link", /<a\b[^<>]{0,800}\shref\s*=\s*["'](?:#|javascript:\s*(?:void\(?\s*0\)?|)\s*;?|)["'][^<>]{0,800}>/gi, "# links that go nowhere.", "Give them an address, or make them buttons."],
  ["accessibility", "medium", "tabindex", /\stabindex\s*=\s*["']?[1-9]\d*/gi, "A tabindex above zero, which shuffles the order for keyboard users.", "Use 0, and put things in the right order in the HTML."],
  ["accessibility", "high", "paste", /\sonpaste\s*=\s*["'][^"']{0,80}(?:return false|preventDefault)/gi, "Pasting is blocked.", "Let people paste. It's how password managers work."],
  ["accessibility", "medium", "autofocus", /<(?:input|textarea|select)\b[^<>]{0,800}\sautofocus\b/gi, "A field grabs the focus when the page opens.", "Let people arrive first. It's fine inside a dialog."],
  ["accessibility", "high", "refresh", /<meta\b[^<>]{0,300}http-equiv\s*=\s*["']?refresh/gi, "The page reloads or moves by itself.", "Let people decide, or redirect on the server."],
  ["accessibility", "high", "hidden-focus", /<(?:a|button|input|select|textarea)\b[^<>]{0,800}\saria-hidden\s*=\s*["']?true/gi, "Hidden for screen readers, but the keyboard still lands on it.", "Remove aria-hidden, or add inert to the whole part."],
  ["accessibility", "low", "redundant-role", /<(?:button\b[^<>]{0,500}\srole\s*=\s*["']?button|nav\b[^<>]{0,500}\srole\s*=\s*["']?navigation|main\b[^<>]{0,500}\srole\s*=\s*["']?main|ul\b[^<>]{0,500}\srole\s*=\s*["']?list\b)/gi, "A role that says what the element already is.", "Leave it out."],
  ["accessibility", "medium", "empty-heading", /<h([1-6])\b[^<>]{0,500}>\s{0,200}<\/h\1>/gi, "A heading with nothing in it.", "Fill it or remove it."],
  ["accessibility", "medium", "moving-tags", /<(?:marquee|blink)\b/gi, "A marquee or blink element.", "It's a charming idea. Use CSS, with a way to stop it."],
  ["accessibility", "low", "title-only", /<(?:input|select|textarea)\b(?![^<>]{0,800}\saria-label)(?![^<>]{0,800}\sid\s*=)[^<>]{0,800}\stitle\s*=/gi, "A field explained only by a tooltip.", "Phones don't have tooltips. Use a label."],
  ["accessibility", "medium", "bad-alt", /\salt\s*=\s*["'](?:image|photo|picture|img|icon|[^"']{0,80}\.(?:png|jpe?g|webp|gif|svg))["']/gi, "Alt text that says image, or a file name.", "Say what's in it, or leave it empty for decoration."],
  ["accessibility", "low", "br-layout", /(?:<br\s*\/?>\s{0,20}){3,}/gi, "Line breaks used for spacing.", "Use margin or gap."],
  ["performance", "high", "document-write", /document\.write\s*\(/g, "document.write blocks the page.", "Add elements another way."],
  ["performance", "medium", "inline-data", /src\s*=\s*["']data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]{20000,}/gi, "A large picture baked into the HTML.", "Link to a file, so it can be cached."],
  ["performance", "low", "old-formats", /<img\b[^<>]{0,800}\ssrc\s*=\s*["'][^"']{1,300}\.(?:png|jpe?g)(?:\?[^"']{0,100})?["']/gi, "# pictures as PNG or JPG.", "WebP or AVIF is usually half the size.", 4],
  ["performance", "low", "no-srcset", /<img\b(?![^<>]{0,1400}\ssrcset)(?=[^<>]{0,1400}\ssrc\s*=\s*["'][^"']{1,400}\.(?:png|jpe?g|webp|avif)\b)[^<>]{0,800}\swidth\s*=\s*["']?(?:1[2-9]\d\d|[2-9]\d{3})/gi, "A very wide picture, the same one for every screen.", "Add srcset with a smaller version for phones."],
  ["performance", "medium", "many-scripts", /<script\b[^<>]{0,800}\ssrc\s*=/gi, "# separate scripts.", "Combine them, or ask which ones anybody would miss.", 12],
  ["performance", "medium", "jquery", /jquery[.-](?:1|2)\.[\d.]+/gi, "An old version of jQuery.", "Browsers can do most of this by themselves now."],
  ["performance", "low", "inline-styles", /\sstyle\s*=\s*["'](?!\s*(?:--|background:))[^"']{10,}/gi, "# inline styles.", "Move them to a class, so they can be changed in one place.", 40],
  ["originality", "medium", "hotlinked", /(?:images\.unsplash\.com|source\.unsplash\.com|picsum\.photos|placehold\.co|via\.placeholder\.com|placekitten\.com|i\.pravatar\.cc|randomuser\.me)/gi, "A placeholder or stock picture, loaded from somebody else's server.", "Use your own pictures, from your own server."],
  ["originality", "medium", "announcement", /<(?:span|div|a|p)\b[^<>]{0,400}>\s{0,40}(?:<[^<>]{1,200}>\s{0,40}){0,3}(?:\u2728|\u{1F389}|\u{1F680})?\s{0,10}(?:Introducing|Announcing|Now in beta|New:|What's new)\b[^<]{0,60}<\/(?:span|div|a|p)>[\s\S]{0,400}?<h1\b/giu, "A little announcement pill above the headline.", "If it's news, put it in the headline. If it isn't, leave it out."],
  ["originality", "medium", "stars", /(?:\u2605|\u2B50\uFE0F?){5}/gu, "Five stars, from nobody in particular.", "Link to where they came from, or leave them out."],
  ["originality", "medium", "round-numbers", />\s{0,20}(?:10,?000\+|100,?000\+|10K\+|50K\+|100K\+|1M\+|10M\+|99\.9+\s?%|24\/7)\s{0,20}</gi, "# suspiciously round numbers.", "Use the real ones. 8,214 is more convincing than 10,000+.", 2],
  ["originality", "low", "twin-buttons", />\s{0,20}Get started\s{0,20}(?:<[^<>]{1,200}>\s{0,20}){1,6}(?:Learn more|Watch demo|Book a demo|View demo)\s{0,20}</gi, "Get started, next to Learn more.", "Say what happens: Book a table, See the prices."],
  ["originality", "low", "dead-social", /href\s*=\s*["']https?:\/\/(?:www\.)?(?:twitter|x|facebook|instagram|linkedin|github|youtube)\.com\/?["']/gi, "Social links that go to a homepage instead of an account.", "Link to yours, or leave them out."],
  ["originality", "high", "placeholder-copy", /(?:\[(?:your|insert) [^\]]{1,40}\]|your (?:company|tagline|headline) here|insert (?:text|copy|image) here|hello@example\.com|123 main st)/gi, "Placeholder text left in.", "Write the real thing."],
];
const STYLE_RULES = [
  ["accessibility", "medium", "field-text", /(?:^|[},\s])(?:input|textarea|select)(?![\w-])[^{}]{0,200}\{[^{}]{0,800}font-size\s*:\s*(?:0?\.\d+rem|(?:[0-9]|1[0-5])(?:\.\d+)?px)/gi, "Text in fields is smaller than 16px, so iPhones zoom in.", "Use 1rem or more."],
  ["accessibility", "medium", "tight-lines", /(?:^|[},\s])(?:body|p|article|li)\s*\{[^{}]{0,800}line-height\s*:\s*(?:1(?:\.[0-2]\d*)?|0?\.\d+|1[0-9]px)\s*[;}]/gi, "Lines of running text sit very close together.", "Use about 1.5."],
  ["accessibility", "medium", "justified", /text-align\s*:\s*justify/gi, "Justified text, which leaves rivers of white between words.", "Align it left."],
  ["accessibility", "medium", "shouting", /(?:^|[},\s])(?:body|p|li|article)\s*\{[^{}]{0,800}text-transform\s*:\s*uppercase/gi, "Whole paragraphs in capitals.", "Keep capitals for short labels."],
  ["accessibility", "low", "spaced-body", /(?:^|[},\s])(?:body|p|li)\s*\{[^{}]{0,800}letter-spacing\s*:\s*0?\.(?:0[5-9]|[1-9])\d*em/gi, "Running text with a lot of space between the letters.", "Leave it at zero. Small capitals can have some."],
  ["accessibility", "medium", "fixed-type", /(?:^|[},\s])(?:html|body)\s*\{[^{}]{0,800}font-size\s*:\s*\d+(?:\.\d+)?px/gi, "The base size is in px, so a larger text setting does nothing.", "Use rem or a percentage."],
  ["accessibility", "medium", "hover-only", /:hover[^{},]{0,120}\{[^{}]{0,400}(?:display\s*:\s*(?:block|flex|grid)|visibility\s*:\s*visible|opacity\s*:\s*1\s*[;}])/gi, "Something that only shows on hover.", "Show it on focus too, and give phones another way."],
  ["accessibility", "low", "no-select", /(?:^|[},\s])(?:body|\*|p|main)\s*\{[^{}]{0,600}user-select\s*:\s*none/gi, "People can't select the text.", "Let them. Some are translating it."],
  ["accessibility", "low", "no-cursor", /cursor\s*:\s*none/gi, "The cursor is hidden.", "Leave it. People look for it."],
  ["accessibility", "low", "scrollbar", /::-webkit-scrollbar\s*\{[^{}]{0,200}(?:display\s*:\s*none|width\s*:\s*0)/gi, "The scrollbar is hidden.", "It tells people there's more. Leave it visible."],
  ["performance", "medium", "layout-motion", /transition(?:-property)?\s*:\s*[^;{}]{0,200}\b(?:width|height|top|left|right|bottom|margin|padding)\b/gi, "Animates size or position, which makes cheap phones stutter.", "Use transform and opacity."],
  ["accessibility", "low", "slow-motion", /transition\s*:\s*(?!\s*(?:stroke|offset))[^;{}]{0,200}?\s(?:(?:[89]\d\d|[1-9]\d{3,})ms|(?:[1-9]\d*(?:\.\d+)?|0?\.[89]\d*)s)\b/gi, "A transition of most of a second or longer.", "200 to 400ms is plenty. People are waiting for it."],
  ["originality", "low", "ease-in", /transition\s*:\s*[^;{}]{0,200}\bease-in\b(?!-)/gi, "ease-in on something a person started, so it feels late.", "Use ease-out."],
  ["originality", "low", "from-nothing", /@keyframes[^{]{1,80}\{\s*(?:from|0%)\s*\{[^{}]{0,200}scale\(\s*0\s*\)/gi, "Something grows from nothing.", "Start at scale(.95). Nothing real arrives out of a single point."],
  ["originality", "low", "hover-grow", /:hover[^{},]{0,80}\{[^{}]{0,300}scale\(\s*1\.(?:0[3-9]|[1-9])/gi, "# things grow when you point at them.", "Move one thing, slightly. Not every card.", 3],
  ["accessibility", "medium", "endless", /animation\s*:\s*[^;{}]{0,200}\binfinite\b/gi, "# animations that never stop.", "One is a detail, this is traffic. Let them end, or add a pause button.", 4],
  ["performance", "medium", "fixed-background", /background-attachment\s*:\s*fixed/gi, "A background that stays put while the page scrolls.", "It stutters on phones, and iPhones ignore it."],
  ["performance", "low", "will-change", /will-change\s*:/gi, "# uses of will-change.", "Only for something that's about to move. Otherwise it costs memory.", 5],
  ["performance", "low", "import", /@import\s+(?:url\()?["']?https?:/gi, "A stylesheet that loads another one.", "Link it in head, or put it in the same file."],
  ["performance", "low", "important", /!important/gi, "# uses of !important.", "Something upstairs is too specific. Fix it there.", 20],
  ["performance", "low", "z-index", /z-index\s*:\s*\d{4,}/gi, "A z-index in the thousands.", "Small numbers and isolation: isolate. It's not an auction."],
  ["accessibility", "medium", "screen-height", /(?:^|[;{\s])height\s*:\s*100vh/gi, "Exactly as high as the screen, so content gets cut off on phones.", "Use min-height: 100dvh."],
  ["originality", "medium", "glow", /box-shadow\s*:\s*[^;{}]{0,120}(?:rgba?\(\s*(?:1[0-6]\d|[6-9]\d)\s*,\s*(?:[3-9]\d|1[0-2]\d)\s*,\s*2[2-5]\d|#(?:7c3aed|8b5cf6|a855f7|6366f1|4f46e5|9333ea))/gi, "A purple glow.", "Use a shadow in the color of the text, or a line."],
  ["originality", "low", "side-stripe", /border-left\s*:\s*[3-6]px\s+solid/gi, "# boxes with a colored stripe on the left.", "Fine for one quote. Use space or a heading for the rest.", 3],
  ["originality", "low", "pill-everything", /border-radius\s*:\s*(?:9{3,4}px|[5-9]\d\dpx)/gi, "# kinds of pill.", "Choose one thing to be round.", 6],
  ["originality", "low", "same-radius", /border-radius\s*:\s*(?:12px|16px|0?\.75rem|1rem)/gi, "The same rounded corner # times.", "Let corners differ by size, or go square somewhere.", 10],
  ["originality", "medium", "many-gradients", /(?:linear|radial|conic)-gradient\((?![^;{}]{0,300}(?:transparent|\bvar\(|\d(?:px|%) 0))/gi, "# gradients.", "Flat color reads faster, and dates slower.", 8],
  ["originality", "low", "gray-on-color", /background(?:-color)?\s*:\s*(?:#(?:1[0-9a-f]|2[0-9a-f])[0-9a-f]{4}|var\(--brand\))[^{}]{0,300}[;\s]color\s*:\s*#(?:9ca3af|94a3b8|a1a1aa|6b7280)/gi, "Gray text on a dark or colored background.", "Use a lighter version of that background's own color."],
];

/** What's between the head tags. Plain lookups, so a page full of unclosed heads costs nothing extra. */
const headOf = (x) => { const to = x.search(/<\/head>/i), from = to < 0 ? -1 : x.search(/<head\b/i); return from < 0 || from > to ? "" : x.slice(x.indexOf(">", from) + 1, to); };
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
  const text = markup.replace(/<[^<>]{0,1500}>/g, " ");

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
  const kickers = [...markup.matchAll(/<(?:p|span|div)\b[^<>]{0,300}>([^<]{2,40})<\/(?:p|span|div)>\s{0,20}<h[1-3]\b/gi)];
  if (kickers.length >= 3) add("originality", "medium", "kickers", `${kickers.length} headings have a small label on top.`, "Keep the label only where it says something the heading doesn't.", kickers[0].index);
  const odd = markup.match(/<h1\b[^<>]{0,300}>[^<]{2,120}<(?:em|i|span|mark)\b[^<>]{0,300}>[^<\s]{2,30}<\/(?:em|i|span|mark)>/i);
  if (odd) add("originality", "low", "accent-word", "One word of the headline is styled differently.", "Let the whole sentence do the work, or change the sentence.", odd.index);
  const counted = [...markup.matchAll(/>\s{0,10}0([1-9])\s{0,3}[./]?\s{0,10}</g)].map((m) => +m[1]);
  if ([1, 2, 3].every((x) => counted.includes(x)) && !/<ol\b/i.test(markup)) add("originality", "low", "numbered", "Items are numbered 01, 02, 03 but are not an ordered list.", "Number things only if the order matters, and use an ol when it does.", markup.search(/>\s{0,10}01\s{0,3}[./]?\s{0,10}</));
  const hexes = [...new Set((css.match(/#[0-9a-f]{6}\b/gi) || []).map((x) => x.toLowerCase()))].slice(0, 200).map(hexToOklch), cream = hexes.some(([l, c, h]) => l > .94 && l < .985 && c > .008 && c < .03 && h > 70 && h < 110), clay = hexes.some(([l, c, h]) => l > .58 && l < .74 && c > .09 && c < .16 && h > 32 && h < 52);
  if (cream && clay) add("originality", "medium", "cream-and-clay", "Cream background with a clay accent, a common default palette.", "Take the colors from the subject; make_palette suggests a set.", src.search(/#[0-9a-f]{6}\b/i));
  const nested = markup.match(/<div\b[^<>]{0,200}class\s*=\s*["'][^"']{0,80}\bcard\b[^<>]{0,200}>(?:(?!<\/div>)[\s\S]){0,400}<div\b[^<>]{0,200}class\s*=\s*["'][^"']{0,80}\bcard\b/i);
  if (nested) add("originality", "medium", "nested-card", "A card inside a card.", "Use spacing or a line to group things inside a card.", nested.index);

  // Accessibility
  if (isHtml) {
    const full = /<html\b/i.test(src);
    if (full && !/<html[^<>]{0,1500}\slang\s*=/i.test(src)) add("accessibility", "high", "lang", "The html element has no lang attribute.", 'Add lang="en" (or the real language).', src.search(/<html\b/i));
    if (full && !/<meta[^<>]{1,1500}name\s*=\s*["']?viewport/i.test(src)) add("accessibility", "high", "viewport", "No viewport meta tag.", '<meta name="viewport" content="width=device-width, initial-scale=1">');
    if (full && !/<title>\s*\S/i.test(src)) add("accessibility", "high", "title", "The page has no title.", "Add a specific title element.");
    if (full && !/<main\b/i.test(src)) add("accessibility", "medium", "main", "No main landmark.", "Wrap the page content in main.");
    i = src.search(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/i);
    if (i >= 0) add("accessibility", "high", "zoom", "Zooming is blocked.", "Remove user-scalable and maximum-scale.", i);
    const heads = [...markup.matchAll(/<h([1-6])\b/gi)];
    const h1 = heads.filter((h) => h[1] === "1").length;
    if (full && h1 !== 1) add("accessibility", "medium", "h1", `Found ${h1} h1 elements.`, "Use exactly one.");
    for (let n = 1; n < heads.length; n++) if (+heads[n][1] > +heads[n - 1][1] + 1) { add("accessibility", "medium", "heading-skip", `Heading jumps from h${heads[n - 1][1]} to h${heads[n][1]}.`, "Do not skip levels.", heads[n].index); break; }
    const labels = new Set([...markup.matchAll(/<label\b[^<>]{0,1500}\sfor\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1]));
    let fields = 0;
    for (const m of markup.matchAll(/<(input|select|textarea)\b[^<>]{0,1500}>/gi)) {
      if (++fields > 300) break;
      if (/^(hidden|submit|button|reset|image)$/i.test(attr(m[0], "type") || "")) continue;
      const before = markup.slice(0, m.index), wrapped = before.lastIndexOf("<label") > before.lastIndexOf("</label");
      if (!wrapped && !attr(m[0], "aria-label") && !attr(m[0], "aria-labelledby") && !labels.has(attr(m[0], "id"))) add("accessibility", "high", "label", "Form field without a label.", "Add a visible label linked with for and id.", m.index);
    }
    let n = 0;
    for (const m of markup.matchAll(/<img\b[^<>]{0,1500}>/gi)) {
      n++;
      if (attr(m[0], "alt") === null) add("accessibility", "high", "alt", "Image without alt.", 'Describe it, or alt="" if decorative.', m.index);
      if ((attr(m[0], "width") === null || attr(m[0], "height") === null) && !/aspect-ratio/.test(m[0])) add("performance", "medium", "img-size", "Image without width and height, which causes layout shift.", "Set both attributes to the intrinsic size.", m.index);
      if (n === 1 && /lazy/i.test(attr(m[0], "loading") || "")) add("performance", "medium", "lazy-first", "The first image is lazy loaded, which delays it if it is in the first screen.", "Remove loading=lazy from it.", m.index);
    }
    const head = headOf(src);
    for (const m of head.matchAll(/<script\b[^<>]{0,1500}\ssrc\s*=[^<>]{0,1500}>/gi)) if (!/\s(defer|async)\b|type\s*=\s*["']?module/i.test(m[0])) add("performance", "high", "blocking-script", "Render blocking script in head.", "Add defer or type=module.", src.indexOf(m[0]));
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


  // More of the same, one line each. [area, severity, id, where to look, pattern, what, fix, how often it takes]
  const body = markup.slice(Math.max(0, markup.search(/<body\b/i))), full = isHtml && /<html\b/i.test(src), tags = (n) => [...markup.matchAll(new RegExp(`<${n}\\b[^<>]{0,1500}>`, "gi"))].slice(0, 400);
  if (isHtml) for (const [area, sev, id, re, what, fix, times = 1] of MARKUP) { const m = [...(/^(document-write|jquery)$/.test(id) ? src : markup).matchAll(re)].slice(0, 200); if (m.length >= times) add(area, sev, id, what.replace("#", m.length), fix, m[0].index); }
  for (const [area, sev, id, re, what, fix, times = 1] of STYLE_RULES) { const m = [...css.matchAll(re)].slice(0, 400); if (m.length >= times) add(area, sev, id, what.replace("#", m.length), fix, src.indexOf(m[0][0].trim().slice(0, 120))); }
  if (isHtml) {
    for (const m of markup.matchAll(/<(button|a)\b([^<>]{0,1000})>([\s\S]{0,600}?)<\/\1>/gi)) { const bare = m[3].replace(/<svg[\s\S]*?<\/svg>/gi, (x) => (x.match(/<title>([^<]+)/i) || ["", ""])[1]).replace(/<img\b[^<>]*alt\s*=\s*["']([^"']+)["'][^<>]*>/gi, "$1").replace(/<[^<>]+>/g, "").trim(), named = attr(m[0], "aria-label") || attr(m[0], "aria-labelledby") || attr(m[0], "title"); if (!bare && !named) add("accessibility", "high", "nameless", `A ${m[1].toLowerCase() === "a" ? "link" : "button"} without a name.`, "Add text, or an aria-label when it is only an icon.", m.index); else if (m[1].toLowerCase() === "a" && /^(click here|here|read more|learn more|more|link|this)$/i.test(bare) && !named) add("accessibility", "low", "vague-link", `A link that only says "${bare}".`, "Say where it goes.", m.index); }
    const ids = {}; for (const m of markup.matchAll(/\sid\s*=\s*["']([^"']{1,120})["']/gi)) { ids[m[1]] = (ids[m[1]] || 0) + 1; if (ids[m[1]] === 2) add("accessibility", "medium", "duplicate-id", `The id "${m[1].slice(0, 40)}" is used twice.`, "Labels and links only find the first one. Make it unique.", m.index); }
    for (const [m] of tags("input").map((x) => [x])) { const n = `${attr(m[0], "name") || ""} ${attr(m[0], "id") || ""}`, t = (attr(m[0], "type") || "text").toLowerCase(); if (t === "text" && /e-?mail/i.test(n)) add("accessibility", "medium", "input-type", "An email field that isn't of type email.", 'Use type="email", so phones show the right keyboard.', m.index); else if (t === "text" && /\b(phone|tel|mobile)\b/i.test(n)) add("accessibility", "medium", "input-type", "A phone field that isn't of type tel.", 'Use type="tel".', m.index); if ((t === "email" || t === "password" || t === "tel") && attr(m[0], "autocomplete") === null) add("accessibility", "low", "autocomplete", `A ${t} field without autocomplete.`, "Say what it is, so browsers and password managers can fill it in.", m.index); if (/off/i.test(attr(m[0], "autocomplete") || "") && /password|e-?mail/i.test(n + t)) add("accessibility", "medium", "autocomplete-off", "Autocomplete is switched off on a field people fill in everywhere.", "Let their browser help.", m.index); }
    for (const m of tags("iframe")) if (!attr(m[0], "title")) add("accessibility", "medium", "iframe-title", "An embedded page without a title.", "Add a title that says what it is.", m.index);
    for (const m of tags("(?:video|audio)")) { if (/\sautoplay\b/i.test(m[0]) && !/\smuted\b/i.test(m[0])) add("accessibility", "high", "autoplay", "Something plays sound by itself.", "Let people press play.", m.index); }
    for (const m of markup.matchAll(/<table\b[\s\S]{0,4000}?<\/table>/gi)) if (!/<th\b/i.test(m[0]) && !/role\s*=\s*["']?(presentation|none)/i.test(m[0])) add("accessibility", "medium", "table-headers", "A table without header cells.", "Use th with a scope.", m.index);
    if (full) {
      const headTags = headOf(src), title = (headTags.match(/<title[^<>]*>([^<]*)/i) || ["", ""])[1].trim();
      if (!/name\s*=\s*["']?description/i.test(headTags)) add("performance", "low", "description", "No description for search engines.", "One sentence on what people find here.");
      if (!/<meta[^<>]{0,200}charset/i.test(headTags)) add("accessibility", "medium", "charset", "No character set.", '<meta charset="utf-8"> as the first thing in head.');
      if (/^(vite( \+ \w+)?( app)?|react app|document|untitled( document)?|create next app|home|index|website|my (app|site|website))$/i.test(title)) add("originality", "high", "default-title", `The page is called "${title}".`, "Give it its own name.", src.indexOf(title));
      if (/prefers-color-scheme\s*:\s*dark/i.test(css) && !/color-scheme\s*:/i.test(css.replace(/prefers-color-scheme\s*:/gi, "")) && !/name\s*=\s*["']?color-scheme/i.test(headTags)) add("accessibility", "low", "color-scheme", "There's a dark version, but form controls and scrollbars stay light.", "Set color-scheme: light dark on :root.");
      const count = (markup.match(/<[a-z]/gi) || []).length; if (count > 1800) add("performance", "medium", "big-page", `${count} elements on one page.`, "Show less at once, or load the rest later.");
      const faces = new Set([...css.matchAll(/@font-face\s*\{[^}]{0,800}?font-family\s*:\s*["']?([^"';}]+)/gi)].map((m) => m[1].trim())); if (faces.size > 3) add("performance", "medium", "many-fonts", `${faces.size} font families.`, "Two will do, three if one is for code.");
      const y = text.match(/(?:©|&copy;|copyright)\s{0,3}(20[0-2]\d)\b(?!\s{0,2}[-\u2013])/i); if (y && +y[1] < new Date().getFullYear() - 1) add("originality", "low", "old-year", `The footer says ${y[1]}.`, "Somebody will conclude the lights are off. Update it, or leave the year out.", markup.indexOf(y[1]));
      const same = [...markup.matchAll(/<(div|article|li)\b[^<>]{0,300}class\s*=\s*["']([^"']{1,200})["'][^<>]{0,300}>\s{0,200}<(?:div|span|i|svg)\b[\s\S]{0,700}?<h3\b[\s\S]{0,200}?<\/h3>\s{0,200}<p\b/gi)].map((m) => m[2]), trio = same.find((c) => same.filter((x) => x === c).length === 3); if (trio) add("originality", "medium", "three-boxes", "Three boxes with an icon, a heading and a line each.", "Make one of them bigger, or show the thing itself.", markup.indexOf(trio));
    }
    const centered = (css.match(/text-align\s*:\s*center/gi) || []).length + (markup.match(/\btext-center\b/g) || []).length; if (centered >= 6) add("originality", "medium", "centered", `${centered} things are centered.`, "Pick a side. Center one thing, if you must.");
    const made = low.match(/\b(john doe|jane doe|sarah johnson|michael chen|emily rodriguez|sarah chen|acme (?:corp|inc))\b/); if (made) add("originality", "high", "made-up-people", `"${made[0]}" has a testimonial on half the internet.`, "Use a real person who really said it, or leave it out.", markup.toLowerCase().indexOf(made[0]));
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
export const AUDIT_CHECKS = new Set([...audit.toString().matchAll(/add\("\w+", [^,]+, "([\w-]+)"/g)].map((m) => m[1]).concat([...MARKUP, ...STYLE_RULES].map((r) => r[2]))).size;

/** Everything that says something about movement, for a verdict on motion alone. */
export const MOTION_IDS = ["reduced-motion", "transition-all", "layout-motion", "slow-motion", "ease-in", "from-nothing", "hover-grow", "endless", "fixed-background", "moving-tags", "will-change", "autoplay"];
