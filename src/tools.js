// One list of tools, used by both the MCP server and the HTTP API.
import { direction, directionMarkdown } from "./engine/generate.js";
import { makePalette, paletteCss, checkContrast, hexToOklch } from "./engine/color.js";
import { audit, MAX_AUDIT_CHARS } from "./engine/audit.js";
import * as D from "./engine/data.js";

const str = (description, extra = {}) => ({ type: "string", description, ...extra });
const temperament = str("Force a temperament. Leave out to let the brief decide.", { enum: Object.keys(D.TEMPERAMENTS) });
const kind = str("What is being built. Leave out to infer it from the brief.", { enum: Object.keys(D.KINDS) });
const brand = str("Existing brand color as hex, e.g. #0f766e.", { pattern: "^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$" });
const pins = {
  layout: str("Keep this layout. The rest of the seed stays as it was.", { enum: D.LAYOUTS.map((x) => x.id) }),
  signature: str("Keep this signature device.", { enum: D.SIGNATURES.map((x) => x.id) }),
  background: str("Light, dark first, or full brand color.", { enum: D.GROUNDS.map((x) => x.id) }),
  type_pairing: str("Keep this type pairing.", { enum: D.PAIRINGS.map((x) => x.id) }),
};
const summary = (d) => ({ seed: d.seed, temperament: d.temperament, kind: d.kind, layout: d.layout.name, signature: d.signature.name, ground: d.ground.name, shape: d.shape.name, surface: d.surface.name, fonts: `${d.pairing.d} / ${d.pairing.b}`, brand: d.palette.light.brand, background: d.palette.light.bg, gist: D.TEMPERAMENTS[d.temperament].gist });

export const TOOLS = [
  {
    name: "get_direction", title: "Get a design direction",
    description: "Start here before designing or building any interface. Turns a brief into one complete design direction: layout, type pairing, contrast-checked light and dark colors, section plan, a signature device, CSS tokens and a finishing checklist. The same input always returns the same result, and there is a new one for every seed. To change one thing, repeat the call with the same seed and pin layout, signature, background or type_pairing. Save the result as DESIGN.md in the project.",
    inputSchema: { type: "object", properties: { brief: str("What it is, who it is for, and any mood or constraint, in a sentence or two.", { maxLength: 2000 }), seed: str("Any text or number. Change it for a different direction.", { maxLength: 100 }), temperament, kind, brand_color: brand, avoid_fonts: { type: "array", items: { type: "string", maxLength: 60 }, maxItems: 20, description: "Font names not to use." }, ...pins }, required: ["brief"] },
    run: (a) => { const d = direction(a); return d.error ? d : { text: directionMarkdown(d), data: { ...summary(d), tokens: { light: d.palette.light, dark: d.palette.dark }, contrast: d.palette.contrast } }; },
  },
  {
    name: "compare_directions", title: "Compare several directions",
    description: "Returns 2 to 12 clearly different directions for one brief as short summaries, each with a seed. Show them to the user, then call get_direction with the chosen seed. None of them right? Call again with from_seed set to the next_seed you got back, as often as you like.",
    inputSchema: { type: "object", properties: { brief: str("What it is, who it is for, and any mood.", { maxLength: 2000 }), count: { type: "integer", minimum: 2, maximum: 12, description: "How many. Default 3." }, from_seed: { type: "integer", minimum: 1, maximum: 1e9, description: "Where to start looking. Use next_seed from the previous answer to get a fresh set." }, temperament, kind, brand_color: brand }, required: ["brief"] },
    run: ({ brief, count = 3, from_seed = 1, temperament, kind, brand_color }) => {
      const out = [], used = new Set(), hues = [], apart = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)), wide = count > 6 ? 18 : 38;
      let i = from_seed;
      for (; out.length < count && i < from_seed + 900; i++) {
        const d = direction({ brief, seed: String(i), temperament, kind, brand_color }), late = i - from_seed;
        if (d.error) return d;
        if (used.has(d.layout.id) || (late < 600 && used.has(d.pairing.d)) || (!temperament && used.has(d.temperament))) continue;
        // Early on, insist on clearly different colors too.
        const hue = d.palette.input.hue;
        if (!brand_color && late < 200 && hues.some((h) => apart(h, hue) < wide)) continue;
        hues.push(hue);
        used.add(d.temperament).add(d.layout.id).add(d.pairing.d);
        out.push(summary(d));
      }
      return { text: out.map((o) => `## Seed ${o.seed}: ${o.temperament}, ${o.layout.toLowerCase()}\n${o.gist}\nFonts: ${o.fonts}. Brand ${o.brand} on ${o.background}, ${o.ground.toLowerCase()}. Signature: ${o.signature}.`).join("\n\n") + `\n\nCall get_direction with the same brief, seed and options for the full version. For a fresh set, call this again with from_seed ${i}.`, data: { directions: out, next_seed: i } };
    },
  },
  {
    name: "audit_page", title: "Audit HTML or CSS",
    description: "Checks HTML or CSS source for generated-design cliches, accessibility faults and performance problems, with line numbers and fixes. Call it after building a page and again after fixing. It reads source only, so also take screenshots.",
    inputSchema: { type: "object", properties: { source: str("The HTML (with its style tags) or CSS.", { maxLength: MAX_AUDIT_CHARS }) }, required: ["source"] },
    run: ({ source }) => { const r = audit(source); return r.error ? r : { text: `Originality ${r.scores.originality}, accessibility ${r.scores.accessibility}, performance ${r.scores.performance}.\n\n${r.findings.map((f) => `- [${f.severity}] ${f.line ? `Line ${f.line}: ` : ""}${f.message} ${f.fix}`).join("\n") || "No known problems found."}\n\n${r.limits}\n${r.next}`, data: r }; },
  },
  {
    name: "make_palette", title: "Make a palette",
    description: "Builds light and dark color tokens and 11 step ramps from a hue or brand color, with every text pair checked against WCAG AA.",
    inputSchema: { type: "object", properties: { brand_color: brand, hue: { type: "number", minimum: 0, maximum: 360, description: "OKLCH hue, used when there is no brand color." }, intensity: str("Color strength.", { enum: ["muted", "balanced", "vivid"] }), scheme: str("Where the accent sits.", { enum: ["analogous", "split", "complement", "triad", "mono"] }), neutral: str("Temperature of the grays.", { enum: ["tinted", "warm", "cool", "pure"] }) } },
    run: ({ brand_color, hue, ...rest }) => { const c = brand_color ? hexToOklch(brand_color) : null; if (brand_color && !c) return { error: "brand_color must be a hex color." }; const p = makePalette({ ...rest, hue: c ? c[2] : hue }); return { text: "```css\n" + paletteCss(p) + "\n```\n" + (p.allPass ? "All text pairs pass WCAG AA." : "Some pairs fail, see contrast.") + (p.note ? " " + p.note : ""), data: { light: p.light, dark: p.dark, contrast: p.contrast } }; },
  },
  {
    name: "check_contrast", title: "Check contrast",
    description: "WCAG contrast ratio for two hex colors, with the nearest passing color if it fails.",
    inputSchema: { type: "object", properties: { foreground: str("Text color as hex."), background: str("Background color as hex.") }, required: ["foreground", "background"] },
    run: ({ foreground, background }) => { const r = checkContrast(foreground, background); return r.error ? r : { text: `${r.ratio}:1. AA text ${r.aa_text ? "passes" : "fails"}, large text and controls ${r.aa_large_text ? "pass" : "fail"}.${r.suggestion ? ` Try ${r.suggestion.fg} (${r.suggestion.ratio}:1).` : ""}`, data: r }; },
  },
  {
    name: "get_pattern", title: "Get a section pattern",
    description: "Guidance and distinct variants for one interface section, such as a hero, pricing, data table, form or empty state.",
    inputSchema: { type: "object", properties: { section: str("Which section.", { enum: Object.keys(D.PATTERNS) }) }, required: ["section"] },
    run: ({ section }) => { const p = D.PATTERNS[section]; return { text: `# ${p.name}\n${p.note}\n\n${p.v.map(([n, h]) => `- **${n}:** ${h}`).join("\n")}\n\nAvoid: ${p.avoid}`, data: { section, name: p.name, note: p.note, avoid: p.avoid, variants: p.v.map(([name, how]) => ({ name, how })) } }; },
  },
];

function validate(schema, a) {
  if (!a || typeof a !== "object" || Array.isArray(a)) return "Arguments must be an object.";
  for (const k of schema.required || []) if (a[k] === undefined || a[k] === "") return `Missing "${k}".`;
  for (const [k, v] of Object.entries(a)) {
    const p = Object.hasOwn(schema.properties, k) ? schema.properties[k] : null;
    if (!p) return `Unknown argument "${k}". Allowed: ${Object.keys(schema.properties).join(", ")}.`;
    if (p.type === "string" && typeof v !== "string") return `"${k}" must be text.`;
    if ((p.type === "number" || p.type === "integer") && (!Number.isFinite(v) || (p.type === "integer" && !Number.isInteger(v)))) return `"${k}" must be ${p.type === "integer" ? "a whole number" : "a number"}.`;
    if (p.type === "array" && (!Array.isArray(v) || v.length > p.maxItems || v.some((x) => typeof x !== "string"))) return `"${k}" must be a list of up to ${p.maxItems} texts.`;
    if (p.maxLength && v.length > p.maxLength) return `"${k}" is longer than ${p.maxLength} characters.`;
    if (p.enum && !p.enum.includes(v)) return `"${k}" must be one of: ${p.enum.join(", ")}.`;
    if (p.minimum !== undefined && v < p.minimum) return `"${k}" must be at least ${p.minimum}.`;
    if (p.maximum !== undefined && v > p.maximum) return `"${k}" must be at most ${p.maximum}.`;
    if (p.pattern && !new RegExp(p.pattern).test(v)) return `"${k}" has the wrong format. ${p.description}`;
  }
  return null;
}
/** Returns null for an unknown tool, { error } for bad input, or { text, data }. */
export function callTool(name, args) {
  const t = TOOLS.find((x) => x.name === name);
  if (!t) return null;
  const a = { ...(args || {}) };
  if (typeof a.seed === "number") a.seed = String(a.seed); // models often send numbers
  const bad = validate(t.inputSchema, a);
  return bad ? { error: bad } : t.run(a);
}

/** Sheets for the wall on the front page, nine to a page, no two layouts alike. page 0, 1, 2 and so on, without an end in sight. */
export function wall({ page = 0, brief, temperament } = {}) {
  const size = 9, out = [], used = new Set(); let seed = page * 60;
  for (let tries = 0; out.length < size && tries < 60; tries++) {
    const project = brief || D.PROJECTS[(page * size + out.length) % D.PROJECTS.length], d = direction({ brief: project, seed: String(++seed), temperament });
    if (tries < 50 && (used.has(d.layout.id) || (!temperament && used.has(d.temperament)))) continue;
    used.add(d.layout.id).add(d.temperament);
    out.push({ brief: project, seed: d.seed, temperament: temperament || "", style: D.TEMPERAMENTS[d.temperament].name, layout: d.layout.name, background: d.ground.id === "color" ? d.palette.light.brand : d.palette[d.ground.id].bg });
  }
  return out;
}
