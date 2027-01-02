// One list of tools, used by both the MCP server and the HTTP API.
import { direction, directionMarkdown } from "./engine/generate.js";
import { makePalette, paletteCss, checkContrast, hexToOklch } from "./engine/color.js";
import { audit, MAX_AUDIT_CHARS } from "./engine/audit.js";
import * as D from "./engine/data.js";
import { STYLES, STYLE } from "./engine/styles.js";
import { buildPage, buildSlides } from "./engine/page.js";
import { FORMATS } from "./engine/export.js";
import { ASSETS, MARKS, CASES, TRACKS, FRAMES, PEOPLE } from "./engine/kit.js";
import { MOVES, MOVE_GROUPS, MOTION_RULES } from "./engine/motion.js";
import { FLOWS, flowText } from "./engine/flows.js";
import { EXAMPLES, EXAMPLE_KINDS, KIND_NAMES, example } from "./engine/examples.js";
import { findPictures, PICTURES, PICTURE_KINDS, credit, link as artLink } from "./engine/pictures.js";
import { RULES, RULE_COUNT, ruleText } from "./engine/rules.js";
import { SCREENS, SCREEN_GROUPS, BLOCKS, buildScreen } from "./engine/screens.js";
import { nativeScreen } from "./engine/native.js";
import { STACKS, stackText, reviewMotion, reasons } from "./engine/know.js";
import { fixPage } from "./engine/fix.js";
import { readDesign, readMarkdown } from "./engine/read.js";

const str = (description, extra = {}) => ({ type: "string", description, ...extra });
const temperament = str("Force a temperament. Leave out to let the brief decide.", { enum: Object.keys(D.TEMPERAMENTS) });
const kind = str("What is being built. Leave out to infer it from the brief.", { enum: Object.keys(D.KINDS) });
const brand = str("Existing brand color as hex, e.g. #0f766e.", { pattern: "^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$" });
const pins = {
  pictures: str("museum puts public domain paintings and photographs on the page instead of drawn shapes.", { enum: ["drawn", "museum"] }),
  layout: str("Keep this layout. The rest of the seed stays as it was.", { enum: D.LAYOUTS.map((x) => x.id) }),
  signature: str("Keep this signature device.", { enum: D.SIGNATURES.map((x) => x.id) }),
  background: str("Light, dark first, or full brand color.", { enum: D.GROUNDS.map((x) => x.id) }),
  type_pairing: str("Keep this type pairing.", { enum: D.PAIRINGS.map((x) => x.id) }),
};
const style = str("Use one of the 96 named styles from browse_styles. Overrides seed and temperament.", { enum: STYLES.map((s) => s.slug) });
const look = { brief: str("What it is and who it is for.", { maxLength: 2000 }), seed: str("The seed of the design you chose.", { maxLength: 100 }), style, temperament, kind, brand_color: brand, ...pins };
/** The same choice as a web address, so it can be opened, shared or fetched. */
export const lookQuery = (a) => new URLSearchParams(Object.entries(a).filter(([k, v]) => k in look && v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();
const link = (ctx, path, a, more = {}) => `${ctx.base}${path}?${lookQuery(a)}${Object.entries(more).filter(([, v]) => v).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join("")}`;
const content = { type: "object", description: "Your own words: name, headline, text and button as text, items as a list of [title, line] pairs, questions as a list of [question, answer] pairs. Anything you leave out is filled with an obvious placeholder." };
const summary = (d) => ({ seed: d.seed, temperament: d.temperament, kind: d.kind, layout: d.layout.name, signature: d.signature.name, ground: d.ground.name, shape: d.shape.name, surface: d.surface.name, fonts: `${d.pairing.d} / ${d.pairing.b}`, brand: d.palette.light.brand, background: d.palette.light.bg, gist: D.TEMPERAMENTS[d.temperament].gist });

export const TOOLS = [
  {
    name: "get_direction", title: "Get a design direction",
    description: "Start here before designing or building any interface. Turns a brief into one complete design direction: layout, type pairing, contrast-checked light and dark colors, section plan, a signature device, CSS tokens and a finishing checklist. The same input always returns the same result, and there is a new one for every seed. Pass style to use a named one from browse_styles. To change one thing, repeat the call with the same seed and pin layout, signature, background or type_pairing. Save the result as DESIGN.md in the project.",
    inputSchema: { type: "object", properties: { brief: str("What it is, who it is for, and any mood or constraint, in a sentence or two.", { maxLength: 2000 }), seed: str("Any text or number. Change it for a different direction.", { maxLength: 100 }), temperament, kind, brand_color: brand, style, avoid_fonts: { type: "array", items: { type: "string", maxLength: 60 }, maxItems: 20, description: "Font names not to use." }, ...pins }, required: ["brief"] },
    run: (a) => { const d = direction(a); return d.error ? d : { text: directionMarkdown(d), data: { ...summary(d), reasons: reasons(d), tokens: { light: d.palette.light, dark: d.palette.dark }, contrast: d.palette.contrast } }; },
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
    name: "browse_styles", title: "Browse named styles",
    description: "96 ready-made designs with a name, in 16 groups, each with its layout, fonts, colors and background. Use it when somebody wants to pick a look instead of getting a fresh one. Pass the slug as style to any other tool.",
    inputSchema: { type: "object", properties: { temperament, background: pins.background, search: str("A word in the name, layout, font or signature.", { maxLength: 60 }) } },
    run: ({ temperament: t, background, search }) => {
      const q = (search || "").toLowerCase(), list = allStyles().filter((s) => (!t || s.temperament === t) && (!background || s.background === background) && (!q || JSON.stringify(s).toLowerCase().includes(q)));
      return { text: list.map((s) => `- **${s.name}** (\`${s.slug}\`): ${s.temperament}, ${s.layout.toLowerCase()}, ${s.fonts}, ${s.brand} on ${s.background}, ${s.signature.toLowerCase()}.`).join("\n") || "Nothing matches. Leave out a filter, or use get_direction for a fresh design.", data: { styles: list } };
    },
  },
  {
    name: "build_page", title: "Build a working page",
    description: "Returns a complete, responsive HTML file in the chosen design: light and dark, accessible, no dependencies, with original artwork. Use it as the starting point, then replace every placeholder with real words. Give it content to fill in your own. kind decides the structure: landing, app, portfolio, shop, docs or blog.",
    inputSchema: { type: "object", properties: { ...look, content }, required: ["brief"] },
    run: (a, ctx) => { const r = buildPage(a, ctx.base); return r.error ? r : { text: `${audit(r.html).scores.accessibility} out of 100 for accessibility in our own check. Preview: ${link(ctx, "/page.html", a, { name: a.content?.name })}\n\nReplace everything that says "Write this part yourself.", copy the fonts next to the page, and take screenshots before you call it finished. Need photographs? Search openly licensed ones at https://openverse.org/search/image?q=${encodeURIComponent(r.copy.name)}&license_type=commercial and credit them.\n\n\`\`\`html\n${r.html}\`\`\``, data: { ...summary(r.d), html: r.html, preview: link(ctx, "/page.html", a, { name: a.content?.name }) } }; },
  },
  {
    name: "build_screen", title: "Build any screen",
    description: `For everything that isn't a front page: dashboards, settings, sign up, checkout, bookings, phone apps. Describe the screen as a list of blocks and get working HTML in the chosen design, or start from one of ${SCREENS.length} ready screens. Call it without screen or blocks for both lists. Blocks: ${Object.entries(BLOCKS).map(([k, b]) => `${k} (${b[1]})`).join("; ")}.`,
    inputSchema: { type: "object", properties: { screen: str("A ready screen.", { enum: SCREENS.map((s) => s.id) }), blocks: { type: "array", items: { type: "object", properties: { block: { type: "string", enum: Object.keys(BLOCKS) } }, required: ["block"] }, maxItems: 30, description: 'What is on it, from top to bottom, with your own words: [{"block":"heading","text":"Orders","action":"New order"},{"block":"table","columns":["Order","Total"],"rows":[["1042","$18"]]}].' }, name: str("The name of the product.", { maxLength: 60 }), nav: { type: "array", items: { type: "string", maxLength: 40 }, maxItems: 8, description: "The main menu." }, at: { type: "integer", minimum: 0, maximum: 7, description: "Which menu item is the current one, from 0." }, device: str("desktop has a menu on the side, phone has it at the bottom, plain has none.", { enum: ["desktop", "phone", "plain"] }), ...look } },
    run: (a, ctx) => { if (!a.screen && !a.blocks) return { text: `${SCREEN_GROUPS.map((g) => `## ${g[0].toUpperCase() + g.slice(1)}\n${SCREENS.filter((s) => s.group === g).map((s) => `- \`${s.id}\` ${s.name}: ${s.why}`).join("\n")}`).join("\n\n")}\n\n## Blocks\n${Object.entries(BLOCKS).map(([k, b]) => `- \`${k}\` ${b[0]}. ${b[1]}`).join("\n")}`, data: { screens: SCREENS.map(({ id, name, group, why, device }) => ({ id, name, group, why, device })), blocks: Object.fromEntries(Object.entries(BLOCKS).map(([k, b]) => [k, { what: b[0], fields: b[1] }])) } }; const r = buildScreen(a, ctx.base); if (r.error) return r; const own = a.blocks && JSON.stringify(a.blocks), preview = own && own.length > 6000 ? "" : link(ctx, "/screen.html", a, { screen: a.blocks ? "" : a.screen, blocks: own, device: a.device, name: a.name }); return { text: `${a.blocks ? "Your screen." : "The words and numbers are samples. Replace every one of them."}${preview ? ` Preview: ${preview}` : ""}\n\nThe buttons don't do anything yet. Connect them, and add what happens while it's loading, when it's empty and when it fails.\n\n\`\`\`html\n${r.html}\`\`\``, data: { ...summary(r.d), html: r.html, preview } }; },
  },
  {
    name: "build_app_screen", title: "Build a screen for a phone app",
    description: `The same blocks and ready screens as build_screen, but as code for a real app: one App.tsx for Expo and React Native, for iPhone and Android. Typed, light and dark, with labels for screen readers and touch targets of at least 44 points. Ready ones made for phones: ${SCREENS.filter((s) => s.device === "phone").map((s) => s.id).join(", ")}.`,
    inputSchema: { type: "object", properties: { screen: str("A ready screen.", { enum: SCREENS.map((s) => s.id) }), blocks: { type: "array", items: { type: "object", properties: { block: { type: "string", enum: Object.keys(BLOCKS) } }, required: ["block"] }, maxItems: 30, description: 'What is on it, from top to bottom, with your own words: [{"block":"heading","text":"Orders","action":"New order"},{"block":"table","columns":["Order","Total"],"rows":[["1042","$18"]]}].' }, name: str("The name of the product.", { maxLength: 60 }), nav: { type: "array", items: { type: "string", maxLength: 40 }, maxItems: 8, description: "The main menu." }, at: { type: "integer", minimum: 0, maximum: 7, description: "Which menu item is the current one, from 0." }, ...look } },
    run: (a, ctx) => { if (!a.screen && !a.blocks) return { error: 'Send a "screen" or "blocks". build_screen without either lists them.' }; const r = nativeScreen(a, ctx.base); return r.error ? r : { text: `${a.blocks ? "Your screen." : "The words and numbers are samples. Replace every one of them."} Put it in App.tsx of an Expo project and run \`npx expo install expo-font react-native-safe-area-context\`. Split it into files the way the project does.\n\n\`\`\`tsx\n${r.code}\`\`\``, data: { ...summary(r.d), file: r.file, code: r.code } }; },
  },
  {
    name: "build_slides", title: "Build a slide deck",
    description: "Returns a presentation as one HTML file in the chosen design. Arrow keys move through it, and printing gives a PDF with one slide per page. Give it content with items for the slides.",
    inputSchema: { type: "object", properties: { ...look, content }, required: ["brief"] },
    run: (a, ctx) => { const r = buildSlides(a, ctx.base); return r.error ? r : { text: `${r.slides} slides. Preview: ${link(ctx, "/slides.html", a, { name: a.content?.name })}\n\n\`\`\`html\n${r.html}\`\`\``, data: { ...summary(r.d), slides: r.slides, html: r.html } }; },
  },
  {
    name: "export_tokens", title: "Export for your stack",
    description: "The chosen design as code for the project you're in: CSS variables, Tailwind CSS 4, shadcn/ui, Sass, design tokens as JSON (Figma, Style Dictionary), SwiftUI, Jetpack Compose, React Native or Flutter.",
    inputSchema: { type: "object", properties: { format: str("Which one.", { enum: Object.keys(FORMATS) }), ...look }, required: ["format"] },
    run: (a, ctx) => { const d = direction(a); if (d.error) return d; const f = FORMATS[a.format], code = f.make(d); return { text: `Save as ${f.file}.\n\n\`\`\`${f.lang}\n${code}\n\`\`\`\n\nDirect address: ${link(ctx, `/tokens/${a.format}`, a)}`, data: { format: a.format, file: f.file, code } }; },
  },
  {
    name: "make_brand_kit", title: "Make a brand kit",
    description: `A whole brand for a name: ${Object.keys(ASSETS).length} SVG files with logos, icons, social sizes, print and sheets, plus a brand guide and an email signature. Letters are outlines, so files open anywhere. Returns addresses you can download. Check yourself that the name and logo are free to use.`,
    inputSchema: { type: "object", properties: { name: str("The name on the logo.", { maxLength: 40 }), line: str("One sentence for posters and posts.", { maxLength: 120 }), mark: str("What kind of mark goes with it.", { enum: Object.keys(MARKS) }), again: str("A number, for another version of the same kind of mark.", { maxLength: 3 }), case: str("Capitals.", { enum: Object.keys(CASES) }), track: str("Space between the letters.", { enum: Object.keys(TRACKS) }), frame: str("Put the mark on a shape.", { enum: Object.keys(FRAMES) }), ...Object.fromEntries(PEOPLE.map((k) => [k, str(`For the card, the letter and the signature: ${k === "person" ? "the name of a person" : k}.`, { maxLength: 80 })])), ...look }, required: ["name"] },
    run: (a, ctx) => { const d = direction(a); if (d.error) return d; const o = { name: a.name, line: a.line, mark: a.mark, again: a.again, case: a.case, track: a.track, frame: a.frame, ...Object.fromEntries(PEOPLE.map((k) => [k, a[k]])) }, files = Object.entries(ASSETS).map(([id, [name, w, h, group]]) => ({ id, name, group, width: w, height: h, url: link(ctx, `/kit/${id}.svg`, a, o) })), guide = link(ctx, "/kit/guide.html", a, o), edit = link(ctx, "/brand-kit", a, o); return { text: `# Brand kit for ${a.name}\nEverything in one place, to change it or download it as a zip: ${edit}\nBrand guide: ${guide}\nEmail signature: ${link(ctx, "/kit/signature.html", a, o)}\nDesign file: ${link(ctx, "/direction.md", { brief: a.name, ...a })}\n\n${files.map((f) => `- ${f.name}, ${f.width} by ${f.height}: ${f.url}`).join("\n")}\n\nFonts: ${d.pairing.d} and ${d.pairing.b}. Main color ${d.palette.light.brand}.`, data: { ...summary(d), guide, edit, files } }; },
  },
  {
    name: "get_motion", title: "Get animations",
    description: `${MOVES.length} small animations as plain CSS, with when to use each one: buttons, links, entrances, panels, controls, waiting, delight and navigation. All of them keep still for people who asked for less motion. Call without an id for the list.`,
    inputSchema: { type: "object", properties: { id: str("Which one.", { enum: MOVES.map((m) => m.id) }), group: str("Only this group.", { enum: MOVE_GROUPS }) } },
    run: ({ id, group }) => { if (id) { const m = MOVES.find((x) => x.id === id); return { text: `# ${m.name}\n${m.use}\n\n\`\`\`html\n${m.html}\n\`\`\`\n\n\`\`\`css\n${m.full}\n\`\`\``, data: m }; } const list = MOVES.filter((m) => !group || m.group === group); return { text: `${list.map((m) => `- \`${m.id}\` ${m.name}, ${m.group}: ${m.use}`).join("\n")}\n\nRules:\n${MOTION_RULES.map((r) => `- ${r}`).join("\n")}`, data: { motions: list.map(({ id, name, group, use }) => ({ id, name, group, use })), rules: MOTION_RULES } }; },
  },
  {
    name: "review_motion", title: "Review the movement",
    description: "Reads HTML or CSS and gives a verdict on everything that moves: approved, fine with notes, or not yet. Looks at timing, easing, what gets animated, endless loops and reduced motion, and ends with five questions a script can't answer.",
    inputSchema: { type: "object", properties: { source: str("The HTML or CSS.", { maxLength: MAX_AUDIT_CHARS }) }, required: ["source"] },
    run: ({ source }) => { const r = reviewMotion(source); return r.error ? r : { text: `# ${r.verdict}\n${r.animations} animations, ${r.transitions} transitions.\n\n${r.findings.map((f) => `- ${f.line ? `Line ${f.line}: ` : ""}${f.message} ${f.fix}`).join("\n") || "- Nothing wrong that we can see."}\n\nNow look at it yourself:\n${r.ask.map((q, i) => `${i + 1}. ${q}`).join("\n")}`, data: r }; },
  },
  {
    name: "get_flow", title: "Get a user journey",
    description: "The screens of a common journey in order, what goes on each, and what to avoid: signing up, checkout, booking, settings, cancelling and more.",
    inputSchema: { type: "object", properties: { flow: str("Which one.", { enum: FLOWS.map((f) => f.id) }) }, required: ["flow"] },
    run: ({ flow }) => { const f = FLOWS.find((x) => x.id === flow); return { text: flowText(f), data: f }; },
  },
  {
    name: "get_rules", title: "Get interface rules",
    description: `${RULE_COUNT} short rules for how an interface should behave, in ${Object.keys(RULES).length} subjects, from keyboards to shops. Add a framework for what usually goes wrong in that one. Use them while building or to review what exists.`,
    inputSchema: { type: "object", properties: { topic: str("Which subject. Leave out for all of them.", { enum: Object.keys(RULES) }), framework: str("Advice for what you're building with.", { enum: Object.keys(STACKS) }) } },
    run: ({ topic, framework: k }) => { const t = topic ? [topic] : k ? [] : Object.keys(RULES); return { text: [...(k ? [stackText(k)] : []), ...t.map(ruleText)].join("\n\n"), data: { ...Object.fromEntries(t.map((x) => [x, RULES[x]])), ...(k ? { [k]: STACKS[k][1] } : {}) } }; },
  },
  {
    name: "fix_page", title: "Fix a page",
    description: "Repairs what can be fixed without guessing in HTML or CSS: missing language and viewport, blocked zooming, unreadable colors, missing focus styles, motion settings, tiny text, blocking scripts, gradient text. Returns the repaired source, what changed and what still needs a person. Add a style, or a brief and seed, to also swap purple gradients and default fonts for a real design.",
    inputSchema: { type: "object", properties: { source: str("The HTML or CSS.", { maxLength: MAX_AUDIT_CHARS }), ...look }, required: ["source"] },
    run: ({ source, ...a }) => { const d = a.style || a.brief || a.brand_color ? direction(a) : null; if (d?.error) return d; const r = fixPage(source, d); return r.error ? r : { text: `Changed:\n${r.changes.map((c) => `- ${c}.`).join("\n") || "- Nothing. It didn't need us."}\n\nAccessibility went from ${r.before.accessibility} to ${r.after.accessibility}, originality from ${r.before.originality} to ${r.after.originality}, performance from ${r.before.performance} to ${r.after.performance}.\n\nStill for you:\n${r.left.map((f) => `- ${f.line ? `Line ${f.line}: ` : ""}${f.message} ${f.fix}`).join("\n") || "- Nothing we can see from here. Do look at it."}\n\n\`\`\`html\n${r.source}\n\`\`\``, data: r }; },
  },
  {
    name: "read_site", title: "Read an existing design",
    description: "Opens a public web page and writes down the design it already has as a DESIGN.md: colors, fonts, sizes and corners. Use it before adding to an existing site, so new pages match. Only use it for sites you're allowed to work on. You can also send the HTML yourself.",
    inputSchema: { type: "object", properties: { url: str("A public web address.", { maxLength: 500 }), source: str("Or the HTML and CSS, for anything that isn't online.", { maxLength: MAX_AUDIT_CHARS }) } },
    run: async ({ url, source }, ctx) => { if (!url && !source) return { error: 'Send a "url" or a "source".' }; let p = { html: source, css: "", url: "" }; if (!source) { p = await ctx.fetchPage(url); if (p.error) return p; } const r = readDesign(p.html, p.css); return { text: readMarkdown(r, p.url), data: { ...r, url: p.url } }; },
  },
  {
    name: "get_example", title: "See a real page",
    description: "Real pages from products we make ourselves, with a picture, what works and where to be careful. Ask for a kind of page to see how somebody solved it. Use them to think, not to copy: the brands on them are taken.",
    inputSchema: { type: "object", properties: { kind: str(`What kind of page: ${EXAMPLE_KINDS.join(", ")}.`, { enum: EXAMPLE_KINDS }), id: str("Or one of them by name.", { enum: EXAMPLES.map((x) => x.id) }) } },
    run: ({ kind, id }, { base }) => { const list = id ? [example(id)] : EXAMPLES.filter((x) => !kind || x.kind === kind); return { text: list.map((x) => `# ${KIND_NAMES[x.kind]}: ${x.product}\n\n${x.what} ${x.url}\n\nPicture: ${base}/examples/${x.id}.webp (phone: ${base}/examples/${x.id}-phone.webp)\n\n${x.works.map((w) => `- ${w}`).join("\n")}\n\nBe careful: ${x.careful}`).join("\n\n"), data: { examples: list.map((x) => ({ ...x, picture: `${base}/examples/${x.id}.webp`, phone: `${base}/examples/${x.id}-phone.webp` })) } }; },
  },
  {
    name: "find_picture", title: "Find a picture",
    description: `Searches ${PICTURES.length} paintings, prints, photographs and patterns from the Art Institute of Chicago, chosen by hand. All public domain, so they're free for any use. Say what the page is about and give the brand color, and the ones that suit both come first. Use them instead of stock photos. Show one large before you show five small.`,
    inputSchema: { type: "object", properties: { about: str("What it's about, in a few words or the whole brief.", { maxLength: 300 }), brand_color: brand, kind: str("Only one kind.", { enum: PICTURE_KINDS }), seed: str("Another number, another order.", { maxLength: 100 }), count: { type: "integer", minimum: 1, maximum: 24, description: "How many. Six if you don't say." } } },
    run: ({ about = "", brand_color: color = "", kind: k = "", seed = "1", count = 6 }, { base }) => { const list = findPictures({ about, color, kind: k, seed, count }).map((p) => ({ title: p.title, maker: p.maker, year: p.year, kind: p.kind, ratio: p.ratio, credit: credit(p), url: artLink(p, base), large: artLink(p, base, 1686), color: `hsl(${p.h} ${p.s}% ${p.l}%)` })); return { text: list.map((p) => `- ${p.credit} (${p.kind}, ${p.ratio > 1.1 ? "wide" : p.ratio < .9 ? "tall" : "square"}): ${p.url}`).join("\n") + `\n\nAdd ?w=400 or ?w=1686 for other sizes. Use the credit as the alt text if you have nothing better. Download the files for a real site.`, data: { pictures: list } }; },
  },
  {
    name: "read_sketch", title: "Turn a sketch into a screen",
    description: "Send a photo of a drawing, or a screenshot, as a data address. A model reads it, lists the blocks on it and returns the working screen in the design you ask for. Ten AI turns a day per visitor, shared with write_copy and second_opinion. If you can see images yourself, look at it and call build_screen instead. That's free and has no limit.",
    inputSchema: { type: "object", properties: { image: str("data:image/jpeg;base64,... of about 1,000 pixels wide.", { maxLength: 2000000 }), ...look }, required: ["image"] },
    run: async (a, ctx) => { const r = await ctx.ai("sketch", a); return r.error ? r : { text: `We read ${r.blocks.length} parts.${r.unsure.length ? ` We weren't sure about: ${r.unsure.join("; ")}.` : ""} ${r.left} turns left today.\n\nThe blocks, to change and send to build_screen:\n\`\`\`json\n${JSON.stringify(r.blocks)}\n\`\`\`\n\n\`\`\`html\n${r.html}\`\`\``, data: r }; },
  },
  {
    name: "write_copy", title: "Write the words",
    description: "Writes a headline, text, button, three points and three questions in the voice that goes with a design. Uses only the facts you give, and says which ones are missing. Ten AI turns a day per visitor. If you write well yourself, take the voice from get_direction and do it yourself.",
    inputSchema: { type: "object", properties: { facts: str("What's true: opening hours, prices, names, what makes it different.", { maxLength: 1500 }), name: str("The name.", { maxLength: 40 }), ...look }, required: ["brief", "facts"] },
    run: async (a, ctx) => { const r = await ctx.ai("words", a); return r.error ? r : { text: `# ${r.headline}\n${r.text}\n\nButton: ${r.button}\n\n${r.items.map(([t, x]) => `## ${t}\n${x}`).join("\n\n")}\n\n${r.questions.map(([q, x]) => `**${q}**\n${x}`).join("\n\n")}\n\nFor search engines: ${r.description}${r.missing.length ? `\n\nAsk the owner about: ${r.missing.join("; ")}` : ""}`, data: r }; },
  },
  {
    name: "second_opinion", title: "Get a second opinion",
    description: "A model that hasn't seen your work looks at the page the way a design director would: what's first, what's forgettable, the words, the order. Ends in ship it, nearly or not yet. Send HTML or the address of a public page. Ten AI turns a day per visitor. Use audit_page first, which is free and catches the measurable things.",
    inputSchema: { type: "object", properties: { source: str("The HTML.", { maxLength: MAX_AUDIT_CHARS }), url: str("Or the address of a public page.", { maxLength: 500 }), brief: str("What the page is for.", { maxLength: 300 }) } },
    run: async ({ source, url, brief }, ctx) => { if (!source && url) { const p = await ctx.fetchPage(url); if (p.error) return p; source = `${p.html}${p.css ? `\n<style>${p.css}</style>` : ""}`.slice(0, MAX_AUDIT_CHARS); } if (!source) return { error: 'Send a "source" or a "url".' }; const r = await ctx.ai("opinion", { source, brief }); return r.error ? r : { text: `# ${r.verdict[0].toUpperCase() + r.verdict.slice(1)}\n${r.why}\n\n## Keep\n${r.keep.map((k) => `- ${k}`).join("\n")}\n\n## Change\n${r.change.map((c, i) => `${i + 1}. **${c.where}** ${c.what} ${c.how}`).join("\n")}${r.forgettable ? `\n\n## Seen before\n${r.forgettable}` : ""}`, data: r }; },
  },
  {
    name: "audit_page", title: "Audit HTML or CSS",
    description: "Checks HTML or CSS source for generated-design cliches, accessibility faults and performance problems, with line numbers and fixes. Send the source, or the address of a public page. Call it after building a page and again after fixing. It reads source only. To check the finished page in a browser, run import('https://notatemplate.dev/check.js') in its console.",
    inputSchema: { type: "object", properties: { source: str("The HTML (with its style tags) or CSS.", { maxLength: MAX_AUDIT_CHARS }), url: str("Or the address of a public page.", { maxLength: 500 }) } },
    run: ({ source, url }, ctx) => { if (!source && url) return ctx.fetchPage(url).then((p) => (p.error ? p : callTool("audit_page", { source: `${p.html}${p.css ? `\n<style>${p.css}</style>` : ""}`.slice(0, MAX_AUDIT_CHARS) }, ctx))); if (!source) return { error: 'Send a "source" or a "url".' }; const r = audit(source); return r.error ? r : { text: `Originality ${r.scores.originality}, accessibility ${r.scores.accessibility}, performance ${r.scores.performance}.\n\n${r.findings.map((f) => `- [${f.severity}] ${f.line ? `Line ${f.line}: ` : ""}${f.message} ${f.fix}`).join("\n") || "No known problems found."}\n\n${r.limits}\n${r.next}`, data: r }; },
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

export function validate(schema, a) {
  if (!a || typeof a !== "object" || Array.isArray(a)) return "Arguments must be an object.";
  for (const k of schema.required || []) if (a[k] === undefined || a[k] === "") return `Missing "${k}".`;
  for (const [k, v] of Object.entries(a)) {
    const p = Object.hasOwn(schema.properties, k) ? schema.properties[k] : null;
    if (!p) return `Unknown argument "${k}". Allowed: ${Object.keys(schema.properties).join(", ")}.`;
    if (p.type === "object" && (!v || typeof v !== "object" || Array.isArray(v) || JSON.stringify(v).length > 20000)) return `"${k}" must be an object of up to 20,000 characters.`;
    if (p.type === "string" && typeof v !== "string") return `"${k}" must be text.`;
    if ((p.type === "number" || p.type === "integer") && (!Number.isFinite(v) || (p.type === "integer" && !Number.isInteger(v)))) return `"${k}" must be ${p.type === "integer" ? "a whole number" : "a number"}.`;
    if (p.type === "array" && (!Array.isArray(v) || v.length > p.maxItems || v.some((x) => (p.items.type === "object" ? !x || typeof x !== "object" || Array.isArray(x) : typeof x !== "string")) || JSON.stringify(v).length > 60000)) return `"${k}" must be a list of up to ${p.maxItems} ${p.items.type === "object" ? "objects" : "texts"}.`;
    if (p.maxLength && v.length > p.maxLength) return `"${k}" is longer than ${p.maxLength} characters.`;
    if (p.enum && !p.enum.includes(v)) return `"${k}" must be one of: ${p.enum.join(", ")}.`;
    if (p.minimum !== undefined && v < p.minimum) return `"${k}" must be at least ${p.minimum}.`;
    if (p.maximum !== undefined && v > p.maximum) return `"${k}" must be at most ${p.maximum}.`;
    if (p.pattern && !new RegExp(p.pattern).test(v)) return `"${k}" has the wrong format. ${p.description}`;
  }
  return null;
}
/** Returns null for an unknown tool, { error } for bad input, or { text, data }. */
export const AWAY = { base: "https://notatemplate.dev", fetchPage: async () => ({ error: "Opening web pages isn't possible here. Send the source instead." }), ai: async (job, args) => { try { const r = await fetch(`https://notatemplate.dev/api/${{ sketch: "read_sketch", words: "write_copy", opinion: "second_opinion" }[job]}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(args) }), j = await r.json(); return r.ok ? j.data : { error: j.error }; } catch { return { error: "This one needs a connection." }; } } };
export function callTool(name, args, ctx = AWAY) {
  const t = TOOLS.find((x) => x.name === name);
  if (!t) return null;
  const a = { ...(args || {}) };
  if (typeof a.seed === "number") a.seed = String(a.seed); // models often send numbers
  const bad = validate(t.inputSchema, a);
  return bad ? { error: bad } : t.run(a, ctx);
}

let cached; const NAMES = { light: "light", dark: "dark", color: "color" };
/** Every named style with what it looks like. Worked out once. */
export const allStyles = () => (cached ??= STYLES.map((s) => { const d = direction({ style: s.slug }); return { slug: s.slug, name: s.name, temperament: s.temperament, layout: d.layout.name, layoutId: d.layout.id, signature: d.signature.name, fonts: d.pairing.d === d.pairing.b ? d.pairing.d : `${d.pairing.d} and ${d.pairing.b}`, background: NAMES[d.ground.id], brand: d.palette.light.brand, ground: d.ground.id === "color" ? d.palette.light.brand : d.palette[d.ground.id].bg }; }));
export { STYLE };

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
