// Brief in, complete design direction out. Same brief + seed = same result.
import { makePalette, hexToOklch, paletteCss } from "./color.js";
import { typeScale, typeCss, spaceScale } from "./type.js";
import * as D from "./data.js";
import { reasons } from "./know.js";
import { voiceText } from "./voice.js";
import { STYLE } from "./styles.js";

export function hash(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const suited = (list, temperament) => list.filter((x) => D.suits(x, temperament));
const hasWord = (text, w) => new RegExp(`(^|[^a-z])${w.replace(/[^a-z0-9]+/g, "[^a-z0-9]+")}(s|es)?($|[^a-z])`, "i").test(text);
const score = (text, words) => words.reduce((n, w) => n + (hasWord(text, w) ? 1 + w.length / 20 : 0), 0);

function best(text, table) {
  return Object.entries(table).map(([id, v]) => [id, score(text, v.words)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
}

export function direction({ brief = "", seed = "1", temperament, kind, hue, brand_color, avoid_fonts = [], layout, signature, background, type_pairing, style } = {}) {
  brief = String(brief).slice(0, 2000);
  // A named style is a design somebody already looked at. It ignores the brief, except to decide what kind of page it is.
  const named = style ? STYLE[style] : null; if (style && !named) return { error: "There is no style with that name. browse_styles lists them." };
  if (named) { temperament = named.temperament; seed = named.slug; }
  const r = rng(named ? `style|${named.slug}|${named.salt}` : `${brief.trim().toLowerCase()}|${seed}`);
  const kinds = best(brief, D.KINDS);
  const k = D.KINDS[kind] ? kind : kinds[0]?.[0] || "landing";

  let temp = D.TEMPERAMENTS[temperament] ? temperament : null;
  if (!temp) {
    const ranked = best(brief, D.TEMPERAMENTS).slice(0, 3).map((x) => x[0]);
    // Mostly follow the brief, but one time in four take a less obvious route.
    temp = ranked.length && r() < 0.75 ? pick(r, ranked) : pick(r, Object.keys(D.TEMPERAMENTS));
  }

  let H = null, hueFrom = "seed", fixedChroma = null;
  const own = brand_color ? hexToOklch(brand_color) : null;
  if (brand_color && !own) return { error: "brand_color must be a hex color such as #0f766e." };
  if (own) { H = own[2]; fixedChroma = own[1]; hueFrom = "brand_color"; }
  else if (Number.isFinite(hue)) { H = hue; hueFrom = "hue"; }
  else {
    const word = named ? null : Object.entries(D.HUE_WORDS).find(([w]) => hasWord(brief, w));
    if (word) { H = word[1]; hueFrom = `the word "${word[0]}" in the brief`; }
    else H = pick(r, D.OPEN_HUES) + Math.round(r() * 12 - 6);
  }
  const intensity = fixedChroma !== null ? (fixedChroma < 0.08 ? "muted" : fixedChroma < 0.15 ? "balanced" : "vivid")
    : pick(r, { luxe: ["muted", "balanced"], carnival: ["vivid"], scholarly: ["muted", "balanced"], quiet: ["muted", "balanced"], brutal: ["vivid"], playful: ["vivid"], industrial: ["vivid", "balanced"] }[temp] || ["balanced", "vivid", "muted"]);
  const palette = makePalette({ hue: H, intensity, scheme: pick(r, ["analogous", "split", "complement", "triad", "mono"]), neutral: pick(r, ["tinted", "warm", "cool", "pure"]) });

  const banned = new Set(avoid_fonts.map((f) => String(f).toLowerCase()));
  const fonts = suited(D.PAIRINGS, temp).filter((p) => !banned.has(p.d.toLowerCase()) && !banned.has(p.b.toLowerCase()));
  let pairing = pick(r, fonts.length ? fonts : suited(D.PAIRINGS, temp));
  const density = pick(r, suited(D.DENSITIES, temp)).id;
  const ratio = pick(r, { luxe: [1.414, 1.5], brutal: [1.5, 1.618], quiet: [1.2, 1.25], technical: [1.2, 1.25] }[temp] || [1.25, 1.333, 1.414]);
  const chosen = {
    layout: pick(r, suited(D.LAYOUTS, temp)), shape: pick(r, suited(D.SHAPES, temp)), surface: pick(r, suited(D.SURFACES, temp)),
    motion: pick(r, suited(D.MOTIONS, temp)), signature: pick(r, suited(D.SIGNATURES, temp)),
  };
  const odds = r(), dark = D.GROUNDS[1].odds[temp] || 0, full = D.GROUNDS[2].odds[temp] || 0;
  let ground = D.GROUNDS[odds < dark ? 1 : odds < dark + full ? 2 : 0];
  // Pins replace one choice and leave the rest of the seed alone.
  const pin = (list, id, was) => list.find((x) => x.id === id) || was;
  chosen.layout = pin(D.LAYOUTS, layout, chosen.layout); chosen.signature = pin(D.SIGNATURES, signature, chosen.signature); ground = pin(D.GROUNDS, background, ground); pairing = pin(D.PAIRINGS, type_pairing, pairing);
  const sections = D.KINDS[k].sections.map((id) => {
    const p = D.PATTERNS[id], [variant, how] = pick(r, p.v);
    return { id, name: p.name, variant, how, note: p.note, avoid: p.avoid };
  });
  return {
    seed: String(seed), style: named?.slug, styleName: named?.name, brief, kind: k, temperament: temp, hueFrom, pairing, density, ground, ...chosen, sections, palette,
    type: typeScale({ base: density === "compact" ? 16 : density === "airy" ? 18 : 17, ratio }), space: spaceScale(4, density),
    brandColorNote: own ? `The supplied ${brand_color} set the hue and strength. The brand token is ${palette.light.brand}, adjusted so text on it passes AA.` : undefined,
  };
}

const slug = (f) => f.toLowerCase().replace(/ /g, "-");
export function directionCss(d) {
  const [sm, md, lg] = d.shape.radius;
  const serif = /serif|garamond|fraunces|newsreader|gloock|bodoni|literata|slab|abril/i;
  const fb = (f) => (serif.test(f) && !/sans/i.test(f) ? "Georgia, serif" : "system-ui, sans-serif");
  return `${paletteCss(d.palette)}\n:root {\n  --font-display: "${d.pairing.d}", ${fb(d.pairing.d)};\n  --font-body: "${d.pairing.b}", ${fb(d.pairing.b)};\n  --font-mono: "${d.pairing.m}", ui-monospace, monospace;\n${typeCss(d.type)}\n${d.space.map((s) => `  --space-${s.name}: ${s.rem}rem;`).join("\n")}\n  --radius-sm: ${sm};\n  --radius-md: ${md};\n  --radius-lg: ${lg};\n}`;
}

/** Front matter in the open DESIGN.md format, so other tools can read the tokens. https://github.com/google-labs-code/design.md */
function frontMatter(d) {
  const lead = d.palette[d.ground.id === "dark" ? "dark" : "light"], other = d.palette[d.ground.id === "dark" ? "light" : "dark"], full = d.ground.id === "color";
  const steps = Object.fromEntries(d.type.steps.map((s) => [s.name, s])), face = (f) => `"${f}"`, px = (n) => `${Math.round(n * 100) / 100}px`;
  const type = (name, font, step, weight) => `  ${name}:\n    fontFamily: ${face(font)}\n    fontSize: ${px(steps[step].maxPx)}\n    fontWeight: ${weight}\n    lineHeight: ${steps[step].lineHeight}\n    letterSpacing: ${steps[step].tracking === "0" || steps[step].tracking === 0 ? "0em" : steps[step].tracking}`;
  const color = (k, v) => `  ${k}: "${v}"`, c = { primary: lead.brand, "on-primary": lead["on-brand"], background: lead.bg, surface: lead.surface, "on-surface": lead.text, muted: lead.muted, link: lead.link, accent: lead.accent, outline: lead["border-strong"], divider: lead.border, success: lead.success, warning: lead.warning, error: lead.danger, info: lead.info };
  const part = (name, o) => `  ${name}:\n${Object.entries(o).map(([k, v]) => `    ${k}: "${v}"`).join("\n")}`, r = d.shape.radius.map((x) => (parseFloat(x) ? x : "0px"));
  return `---
version: alpha
name: ${JSON.stringify(`${D.TEMPERAMENTS[d.temperament].name}, ${d.layout.name}, seed ${d.seed}`)}
description: ${JSON.stringify(D.TEMPERAMENTS[d.temperament].gist)}
colors:
${Object.entries(c).map(([k, v]) => color(k, v)).join("\n")}
typography:
${[type("display", d.pairing.d, "3xl", 700), type("headline", d.pairing.d, "xl", 700), type("body", d.pairing.b, "base", 400), type("label", d.pairing.m, "sm", 500)].join("\n")}
rounded:
  sm: ${r[0]}
  md: ${r[1]}
  lg: ${r[2]}
spacing:
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px
components:
${[part("page", full ? { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}" } : { backgroundColor: "{colors.background}", textColor: "{colors.on-surface}", typography: "{typography.body}" }), part("panel", { backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", rounded: "{rounded.md}", padding: "{spacing.lg}" }), part("button-primary", full ? { backgroundColor: "{colors.on-primary}", textColor: "{colors.primary}", rounded: "{rounded.sm}", padding: "{spacing.md}" } : { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.sm}", padding: "{spacing.md}" }), part("caption", { backgroundColor: "{colors.background}", textColor: "{colors.muted}", typography: "{typography.label}" }), part("text-link", { backgroundColor: "{colors.background}", textColor: "{colors.link}" }), part("highlight", { backgroundColor: "{colors.background}", textColor: "{colors.accent}" }), part("rule", { backgroundColor: "{colors.divider}" }), part("field-outline", { backgroundColor: "{colors.outline}" }), ...["success", "warning", "error", "info"].map((k) => part(`message-${k}`, { backgroundColor: "{colors.background}", textColor: `{colors.${k}}` }))].join("\n")}
---

`;
}

export function directionMarkdown(d) {
  const T = D.TEMPERAMENTS[d.temperament], list = (a) => a.map((x) => `- ${x}`).join("\n");
  const worst = [...d.palette.contrast.light, ...d.palette.contrast.dark].sort((a, b) => a.ratio / a.needs - b.ratio / b.needs)[0];
  return `${frontMatter(d)}# Design direction: ${T.name}, ${d.layout.name.toLowerCase()}, ${d.signature.name.toLowerCase()}

Seed \`${d.seed}\`. ${D.KINDS[d.kind].name}. ${T.gist}
${d.brief ? `\nBrief: ${d.brief}\n` : ""}
## How it talks
${voiceText(d.temperament)}

## Why it looks like this
${reasons(d).map((r) => `- **${r.part}, ${r.choice}:** ${r.why}`).join("\n")}

## Commit to these
- **Layout, ${d.layout.name}:** ${d.layout.rules.join(" ")}
- **Signature, ${d.signature.name}:** ${d.signature.rule}
- **Background, ${d.ground.name.toLowerCase()}:** ${d.ground.rule}
- **Shape, ${d.shape.name}:** ${d.shape.rule}
- **Surface, ${d.surface.name}:** ${d.surface.rule}
- **Motion, ${d.motion.name}:** ${d.motion.rule}
- **Copy:** ${D.VOICES[d.temperament]}

## Colors
Hue ${Math.round(d.palette.input.hue)}, ${d.palette.input.intensity}, chosen from ${d.hueFrom}. ${d.palette.contrast.light.length + d.palette.contrast.dark.length} pairs computed, ${d.palette.allPass ? "all pass" : "NOT all passing"}. Tightest: ${worst.pair} at ${worst.ratio}:1 (needs ${worst.needs}).${d.palette.note ? ` ${d.palette.note}` : ""}${d.brandColorNote ? ` ${d.brandColorNote}` : ""}

## Typography
${d.pairing.d} for display, ${d.pairing.b} for body, ${d.pairing.m} for labels and code. ${d.pairing.why}
Fontsource packages: ${[...new Set([d.pairing.d, d.pairing.b, d.pairing.m])].map((f) => `\`${slug(f)}\``).join(", ")}.

| Token | Size | Line height | Tracking |
| --- | --- | --- | --- |
${d.type.steps.map((s) => `| --text-${s.name} | ${s.minPx} to ${s.maxPx}px | ${s.lineHeight} | ${s.tracking} |`).join("\n")}

## Sections
${d.sections.map((s, i) => `${i + 1}. **${s.name}, ${s.variant}.** ${s.how} ${s.note} Avoid: ${s.avoid}`).join("\n")}

## Tokens
\`\`\`css
${directionCss(d)}
\`\`\`

## Never
${list(D.SLOP)}

## Performance budget
${list(D.PERF)}

## Accessibility
${list(D.A11Y)}

## Before you call it done
1. Build the first screen by itself, render it and look at it before you build the rest. It sets everything that follows.
2. Then render the whole page at 320px, 390px, 768px and 1440px wide, in light and dark. Look at the pictures, not the code.
3. Could this page belong to a different company if you swapped the logo? If yes, push the layout and the signature further.
4. Check for horizontal scroll, clipped text, and focus outlines by tabbing through the page.
5. Fix what you find, then look again. Two rounds is normal.
`;
}

/** How many different designs there are before color, counting only combinations the picker can really make. */
export function countDesigns() {
  const lists = [D.PAIRINGS, D.LAYOUTS, D.SIGNATURES, D.SHAPES, D.SURFACES], total = lists.reduce((n, l) => n * l.length, D.GROUNDS.length), seen = new Uint8Array(total); let n = 0;
  for (const t of Object.keys(D.TEMPERAMENTS)) {
    const own = lists.map((l) => l.map((x, i) => (D.suits(x, t) ? i : -1)).filter((i) => i >= 0)), g = D.GROUNDS.map((x, i) => (!i || x.odds[t] ? i : -1)).filter((i) => i >= 0);
    let keys = g; own.forEach((o, i) => { keys = keys.flatMap((k) => o.map((x) => k * lists[i].length + x)); });
    for (const k of keys) if (!seen[k]) { seen[k] = 1; n++; }
  }
  return n;
}
