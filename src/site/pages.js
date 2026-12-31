import { SITE } from "../config.js";
import { CONTENT } from "./content.js";
import { CSS } from "./style.js";
import { TOOLS, callTool } from "../tools.js";
import { direction } from "../engine/generate.js";
import * as D from "../engine/data.js";

// Curly apostrophes in prose. Leaves tags, code and form fields alone.
const curly = (html) => html.split(/(<(?:pre|code|textarea|style)\b[\s\S]*?<\/(?:pre|code|textarea|style)>|<[^>]*>)/).map((x) => (x.startsWith("<") ? x : x.replace(/'(\w[^']*)'(?!\w)/g, "\u2018$1\u2019").replace(/'/g, "\u2019"))).join("");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inline = (s) => esc(s).split(/(`[^`]+`)/).map((p) => p.startsWith("`") ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(((?:https:\/|\/)[^)\s]+)\)/g, '<a href="$2">$1</a>')).join("");
const anchor = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Just enough markdown for our own pages. Input is ours, never a visitor's. */
export function markdown(src) {
  const out = [], L = src.split("\n"); let under = "Details";
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; let m;
    if (!l.trim()) continue;
    if (l.startsWith("```")) { const b = []; while (++i < L.length && !L[i].startsWith("```")) b.push(L[i]); out.push(`<pre tabindex="0"><code>${esc(b.join("\n"))}</code></pre>`); }
    else if ((m = l.match(/^(#{1,3}) (.+)/))) { under = m[2]; out.push(`<h${m[1].length} id="${anchor(m[2])}">${inline(m[2])}</h${m[1].length}>`); }
    else if (l.startsWith("|")) {
      const r = []; for (; i < L.length && L[i].startsWith("|"); i++) r.push(L[i].slice(1, -1).split("|").map((c) => c.trim())); i--;
      const head = r[0].some(Boolean) ? `<thead><tr>${r[0].map((c) => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead>` : "";
      out.push(`<div class="tw" tabindex="0" role="region" aria-label="${esc(under)} table"><table>${head}<tbody>${r.slice(2).map((x) => `<tr>${x.map((c, n) => !head && n === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    }
    else if (l.startsWith("- ")) { const b = []; for (; i < L.length && L[i].startsWith("- "); i++) b.push(`<li>${inline(L[i].slice(2))}</li>`); i--; out.push(`<ul>${b.join("")}</ul>`); }
    else out.push(`<p>${inline(l)}</p>`);
  }
  return out.join("\n");
}

export const PAGES = [{ path: "/", title: SITE.tagline, description: "Give your AI agent a design direction before it starts. Free, open source, by MCP or HTTP, with no account." }, ...CONTENT];
const RANGE_BRIEF = "A small museum of lighthouses";
const range = callTool("compare_directions", { brief: RANGE_BRIEF, count: 6 }).data.directions;
const PRESETS = ["A repair shop for old synthesizers", "A bakery that opens at five in the morning", "Server monitoring for tired people", RANGE_BRIEF];

export const SKILL = (base) => `---
name: ${SITE.slug}
description: Get a specific, original design direction before building any website, app screen or landing page, then audit the result. Use whenever the user asks to design, build, restyle or improve a user interface.
license: MIT
---

# Design with ${SITE.name}

Free, no key. Use the MCP server at ${base}/mcp if it is connected. Otherwise use the web addresses below.

1. **Check first.** If the project already has a design system or a DESIGN.md, follow that. Use only steps 4 and 5.
2. **Get a direction.** Write a brief of one or two sentences: what it is, who it is for, the mood, any fixed brand color. Call \`get_direction\`, or fetch \`${base}/direction.md?brief=URL_ENCODED_BRIEF&seed=1\` (optional: \`&brand_color=%23e8431f\`, \`&kind=landing\`, \`&temperament=warm\`). If the user wants to choose, get three with different seeds and describe each in one sentence.
3. **Save it as DESIGN.md and commit to it.** Follow the layout and signature rules literally. They are what stops the page looking like every other one. Do not average them with your usual habits. Write real copy for the real subject, and never invent testimonials, customers or numbers.
4. **Audit.** Send the page source to \`audit_page\`, or POST \`{"source":"..."}\` to \`${base}/api/audit_page\`. Fix what it finds.
5. **Look.** Take screenshots at 390px and 1440px wide, in light and dark. Ask: could this belong to a different company if the logo changed? If so, push the layout and the signature further. Repeat steps 4 and 5 once.

Do not send secrets or personal data in briefs. Keep keys out of any source you submit for audit.
`;

const FAQ = [
  ["Is it really free?", "Yes. There's no AI running on our side, so it costs us very little. No account, no trial, and no email in three days asking if you've had a chance to look."],
  ["Will my site look like everyone else's?", "Not if your agent follows the direction. We do ban the usual suspects by name. If two people use the same brief and the same seed they'll get the same answer, which is a feature until you meet them."],
  ["I already have a brand.", "Good. Pass your brand color and it builds around that. If you have a whole design system, keep it and just use the audit."],
  ["Does the audit replace a designer?", "No. It catches things like missing labels, unreadable gray text and copy that could belong to absolutely anyone. It has never once asked us that. A designer would catch those too, and then ask what the page is for."],
  ["What happens to what I send?", "It's worked out in memory and forgotten. The privacy page has the details, and is shorter than you'd fear."],
];
const HOW = [
  ["Your agent sends a brief", "One or two sentences about what you're making. It does this for you. You were going to describe it anyway."],
  ["We send back decisions", `A layout, a type pairing, colors for light and dark, and one signature device, as a file it can follow. Picked from ${D.PAIRINGS.length} pairings, ${D.LAYOUTS.length} layouts and ${D.SIGNATURES.length} signatures that suit each other.`],
  ["It builds", "This is the part your agent was already good at. We stay out of the way."],
  ["It gets checked", "The audit reads the page for clichés, access problems and slow bits, with line numbers. Then your agent fixes them, ideally without a speech about it."],
];
const SAMPLE = `<h1>Supercharge your workflow 🚀</h1>\n<h3>Seamless. Powerful. Effortless.</h3>\n<img src="hero.png">\n<style>\n  body { font-family: Inter; color: #9ca3af;\n         background: #ffffff }\n  h1 { background: linear-gradient(90deg,\n         #7c3aed, #ec4899);\n       background-clip: text }\n</style>`;

const CONNECT = (base) => [
  ["Claude Code", `claude mcp add --transport http ${SITE.slug} ${base}/mcp`, "Run it once in a terminal. That's the whole setup."],
  ["Codex", `codex mcp add ${SITE.slug} --url ${base}/mcp`, "Also once, also in a terminal."],
  ["Cursor", `{ "mcpServers": { "${SITE.slug}": { "url": "${base}/mcp" } } }`, "Put this in .cursor/mcp.json."],
  ["Anything else", `${base}/mcp`, "The address for any tool that speaks MCP. There's no key and no login, so there's nothing to forget."],
];
const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="var(--c)" d="M1 31V17a9 9 0 0 1 18 0v14h-5V17a4 4 0 0 0-8 0v14z"/><circle cx="25" cy="25" r="6" fill="var(--a)"/><path fill="var(--b)" d="M19 1h12v12A12 12 0 0 1 19 1z"/></svg>';
const SHAPES = [
  '<path fill="var(--c)" d="M0 100V50a50 50 0 0 1 100 0v50H70V50a20 20 0 0 0-40 0v50z"/>',
  '<path fill="var(--a)" d="M0 100V67h33V33h34V0h33v100z"/>',
  '<rect width="46" height="100" fill="var(--d)"/><path fill="var(--c)" d="M54 0h46v46A46 46 0 0 1 54 0z"/><circle cx="77" cy="77" r="23" fill="var(--a)"/>',
  '<circle cx="50" cy="50" r="50" fill="var(--a)"/><path d="M27 51l16 17 31-35" fill="none" stroke="var(--b)" stroke-width="12"/>',
];
const landing = (base) => `<section class="hero f-hero"><div class="wrap"><h1><span>Your agent can build.</span> <span>Now it can design.</span></h1></div>
<div class="stage"><canvas id="kit" aria-hidden="true"></canvas></div>
<div class="wrap"><div class="play"><button class="btn" type="button" data-shuffle>Shuffle everything</button><button class="btn w" type="button" id="tidy">Make it a template</button><span>Wearing: <span id="outfit" role="status"></span></span></div>
<div class="under"><p class="lede">${SITE.name} gives your AI agent a design direction before it writes any CSS. Layout, type, color, and one odd idea that makes the page yours. It's free, which saves us both a meeting.</p>
<div class="paste" role="group" aria-label="Paste this to your agent"><pre id="sentence">Read ${base}/skill.md and follow it to design my site.</pre><button class="btn sm" data-copy="sentence"><span>Copy</span></button></div></div></div></section>

<section class="s" id="studio"><div class="wrap"><div class="head"><h2>Say what you're making</h2><p>You'll get a sketch of a homepage, drawn live from the same decisions your agent gets. The words are ours, so please don't hold them against the design.</p></div>
<div class="studio"><div class="right"><div class="tabbar" role="tablist" aria-label="Result"><button role="tab" type="button" id="t1" aria-controls="v1" aria-selected="true">Preview</button><button role="tab" type="button" id="t2" aria-controls="v2" aria-selected="false" tabindex="-1">DESIGN.md</button><button role="tab" type="button" id="t3" aria-controls="v3" aria-selected="false" tabindex="-1">Colors</button></div>
<div id="v1" role="tabpanel" aria-labelledby="t1"><div class="frame" id="frame" role="img" aria-label="A sample homepage in the chosen direction"></div></div><div id="v2" class="paper" role="tabpanel" aria-labelledby="t2" tabindex="0" hidden><pre id="md"></pre></div><div id="v3" class="paper" role="tabpanel" aria-labelledby="t3" tabindex="0" hidden><div id="swatches"></div></div>
<div class="strip" id="strip" aria-hidden="true"></div><dl class="facts" id="facts"></dl><div class="row"><button class="btn sm" type="button" id="mode" aria-pressed="false">Try it in the dark</button><button class="btn sm" type="button" data-copy="md"><span>Copy DESIGN.md</span></button><span>Seed <span id="seed">1</span></span></div></div>
<form class="box f-b" id="studio-form"><div><label for="brief">Your brief</label><textarea id="brief" rows="3" maxlength="300">${PRESETS[0]}</textarea></div>
<div><span class="lab" id="chips">Or borrow one of ours</span><div class="chips" role="group" aria-labelledby="chips">${PRESETS.map((p) => `<button type="button" data-brief="${esc(p)}">${esc(p.replace(/^A (small )?/, "").replace(/^./, (c) => c.toUpperCase()))}</button>`).join("")}</div></div>
<div><label for="temperament">Temperament</label><select id="temperament"><option value="">Let the brief decide</option>${Object.entries(D.TEMPERAMENTS).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("")}</select></div>
<div><label for="brand">Brand color <span class="hint">if you have one</span></label><input id="brand" maxlength="7" placeholder="#0f766e" autocomplete="off" spellcheck="false"></div>
<div class="row"><button class="btn">Design it</button><button class="btn w" type="button" id="another">Another one</button></div><p class="status" id="studio-status" role="status"></p></form></div></div></section>

<section class="s f-a"><div class="wrap"><div class="head"><h2>One brief, six answers</h2><div class="txt"><p>All for the same small museum of lighthouses, which doesn't exist but really should. Pick one to open it in the studio.</p><div class="row"><button class="btn w sm" type="button" data-slide="-1">Back</button><button class="btn w sm" type="button" data-slide="1">Next</button></div></div></div></div>
<div class="rail" id="rail" role="group" aria-label="Six designs">${range.map((d) => `<button type="button" data-pick="${esc(JSON.stringify({ brief: RANGE_BRIEF, seed: d.seed, temperament: "" }))}"><span class="frame" style="display:block;background:${d.background}"></span><span class="t">${D.TEMPERAMENTS[d.temperament].name}<span>${d.layout}</span></span></button>`).join("")}</div></section>

<section class="s f-b"><div class="wrap"><div class="head"><h2>What actually happens</h2></div><ol class="steps">${HOW.map(([t, p], i) => `<li><svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[i]}</svg><h3>${t}</h3><p>${p}</p></li>`).join("")}</ol></div></section>

<section class="s f-c"><div class="wrap two"><h2>Rule one: no purple gradients</h2><div class="txt"><p class="lede">We had one here. It was lovely. It also made this page look exactly like a page we'd already made, which was awkward, given the name.</p><p>Left alone, AI makes the same page every time. So we ban the usual suspects by name. If your brand really is purple, it wins, and we'll keep our opinions to ourselves.</p><ul class="bans" aria-label="Also banned"><li>Three identical cards</li><li>Emoji as icons</li><li>Glass panels</li><li>Floating blobs</li><li>Invented testimonials</li><li>Centered everything</li></ul></div></div></section>

<section class="s"><div class="wrap"><div class="head"><h2>Have a page checked</h2><p>We've left you an example. It's made up, though we suspect we've all met it.</p></div><div class="audit"><form class="box f-hero" id="audit-form"><label for="source">HTML or CSS</label><textarea id="source" rows="13" spellcheck="false">${esc(SAMPLE)}</textarea><button class="btn">Check it</button></form><div class="box white" id="audit-out" role="status"><h3>The verdict goes here</h3><p>Three scores, then a list of what's wrong and how to fix it. We're thorough, but we try to be nice about it.</p></div></div></div></section>

<section class="s f-d" id="connect"><div class="wrap two"><div class="txt"><h2>Connect it once</h2><p class="lede">Pasting the sentence is enough for one site. If you do this for a living, add the MCP server and your agent will have it to hand every time.</p><p><a href="/docs">Read the docs</a></p></div>
<div class="con tabs"><div class="tabbar" role="tablist" aria-label="Your tool">${CONNECT(base).map(([n], i) => `<button role="tab" type="button" id="c${i}" aria-controls="p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""}>${n}</button>`).join("")}</div>${CONNECT(base).map(([n, c, p], i) => `<div id="p${i}" role="tabpanel" aria-labelledby="c${i}"${i ? " hidden" : ""}><p>${p}</p><pre id="k${i}">${esc(c)}</pre><button class="btn w sm" type="button" data-copy="k${i}"><span>Copy</span></button></div>`).join("")}</div></div></section>

<section class="s f-hero"><div class="wrap two"><h2>Reasonable questions</h2><div>${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>`;
const landingMd = (base) => `# ${SITE.name}: ${SITE.tagline}\n\n${SITE.name} gives an AI agent a design direction before it writes any CSS: layout, type, color and one signature idea. Free, open source, no account.\n\nStart: read ${base}/skill.md, or connect the MCP server at ${base}/mcp\n\n## What happens\n${HOW.map(([t, p], i) => `${i + 1}. **${t}.** ${p}`).join("\n")}\n\n## Tools\n${TOOLS.map((t) => `- \`${t.name}\`: ${t.title}`).join("\n")}\n\n## Questions\n${FAQ.map(([q, a]) => `### ${q}\n${a}`).join("\n\n")}\n`;

export const pageMarkdown = (p, base) => p.md ? p.md.replaceAll("{{base}}", base) : landingMd(base);
const FORM = `<form id="contact-form" class="edge" novalidate><div class="f"><label for="name">Name</label><input id="name" name="name" autocomplete="name" maxlength="100" required></div><div class="f"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" maxlength="200" required></div><div class="f"><label for="message">Message</label><textarea id="message" name="message" rows="7" maxlength="5000" required></textarea></div><div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div><button class="btn">Send</button><p class="status" id="contact-status" role="status"></p><noscript><p>This form needs JavaScript. Sorry about that.</p></noscript></form><p>We use what you send to reply, and for nothing else. More on the <a href="/privacy">privacy page</a>.</p>`;

export function renderPage(page, base) {
  const p = page || { path: "", title: "Page not found", description: "There's nothing at this address.", md: "# Nothing here\n\nThis page has either moved or never existed. The [front page](/) definitely does." };
  const home = p.path === "/", title = home ? `${SITE.name}: ${SITE.tagline}` : `${p.title} | ${SITE.name}`;
  const src = home ? "" : pageMarkdown(p, base), toc = [...src.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  const body = home ? landing(base) : `<div class="wrap doc">${toc.length > 3 ? `<aside><nav aria-label="On this page"><p class="eye">On this page</p>${toc.map((t) => `<a href="#${anchor(t)}">${esc(t)}</a>`).join("")}</nav></aside>` : "<div></div>"}<article>${markdown(src)}${p.form ? FORM : ""}</article></div>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(p.description)}">
${page ? `<link rel="canonical" href="${base}${p.path}"><link rel="alternate" type="text/markdown" href="${base}${home ? "/index" : p.path}.md">` : '<meta name="robots" content="noindex">'}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:type" content="website"><meta name="theme-color" content="#f7b5d0">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/unbounded.woff2" as="font" type="font/woff2" crossorigin><style>${CSS}</style><script type="module" src="/app.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap"><a class="brand" href="/">${MARK}not a template</a><nav aria-label="Main" style="display:contents"><a class="opt" href="/#studio">Studio</a><a class="opt" href="/docs">Docs</a><a class="opt" href="/about">About</a><a class="btn sm" href="/#connect">Connect</a></nav></div></header>
<main id="main">${curly(body)}</main>
<footer><div class="wrap"><p class="lede">Made by the people at mostly human. It's software for software, which we realize is getting out of hand.</p><ul>${CONTENT.map((c) => `<li><a href="${c.path}">${c.title}</a></li>`).join("")}<li><a href="${SITE.repo}">Source code</a></li><li><a href="/llms.txt">llms.txt</a></li></ul><div class="row"><button class="btn w sm" type="button" data-shuffle>Change our outfit</button><small>${SITE.company.name}, KvK ${SITE.company.kvk}</small></div></div><p class="big" aria-hidden="true">not a template</p></footer></body></html>`;
}
