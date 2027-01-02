import { comparePage, compareIndex, compareLd } from "./compare-pages.js";
import { tool } from "./compare.js";
import { WIDGETS, nat as small } from "./tool-pages.js";
import { SITE, BIN } from "../config.js";
import { CONTENT } from "./content.js";
import { CSS, INKS, VS, LAB } from "./style.js";
import { TOOLS, wall } from "../tools.js";
import { audit } from "../engine/audit.js";
import { PLAN_PAGES } from "./plan.js";
import { MOVES } from "../engine/motion.js";
import { direction, countDesigns } from "../engine/generate.js";
import * as D from "../engine/data.js";

// Curly apostrophes in prose. Leaves tags, code and form fields alone.
const curly = (html) => html.split(/(<(?:pre|code|textarea|style)\b[\s\S]*?<\/(?:pre|code|textarea|style)>|<[^>]*>)/).map((x) => (x.startsWith("<") ? x : x.replace(/'(\w[^']*)'(?!\w)/g, "\u2018$1\u2019").replace(/'/g, "\u2019"))).join("");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inline = (s) => esc(s).split(/(`[^`]+`)/).map((p) => p.startsWith("`") ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(((?:https:\/|\/|mailto:)[^)\s]+)\)/g, '<a href="$2">$1</a>')).join("");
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

export { PLAN_PAGES };
export const PAGES = [{ path: "/", title: SITE.tagline, description: "Your AI builds the same page as everyone else's. Give it a design of its own first. Free, open source, no account." }, ...CONTENT];
const WALL = wall(), DESIGNS = countDesigns(), many = DESIGNS.toLocaleString("en-US");
const PRESETS = ["A repair shop for old synthesizers", "A bakery that opens at five in the morning", "Server monitoring for tired people", "A small museum of lighthouses"];

export const SKILL = (base) => `---
name: ${SITE.slug}
description: Get a specific, original design direction before building any website, app screen or landing page, then audit the result. Use whenever the user asks to design, build, restyle or improve a user interface.
license: MIT
---

# Design with ${SITE.name}

Free, no key. Use the MCP server at ${base}/mcp if it is connected. Otherwise use the web addresses below.

1. **Check first.** If the project already has a design system or a DESIGN.md, follow that. Use only steps 4 and 5.
2. **Get a direction.** Write a brief of one or two sentences: what it is, who it is for, the mood, any fixed brand color. Call \`get_direction\`, or fetch \`${base}/direction.md?brief=URL_ENCODED_BRIEF&seed=1\` (optional: \`&brand_color=%23e8431f\`, \`&kind=landing\`, \`&temperament=warm\`). Every seed is a new design, so there is always another one. If the user wants to choose, call \`compare_directions\` or get three to six with different seeds, and describe each in one sentence. If they would rather point at something, \`browse_styles\` has 96 named designs, and \`style\` works anywhere a seed does. If they like everything but one part, keep the seed and pin that part with \`layout\`, \`signature\`, \`background\` or \`type_pairing\`.
3. **Save it as DESIGN.md and commit to it.** Follow the layout and signature rules literally. They are what stops the page looking like every other one. Do not average them with your usual habits. Write real copy for the real subject, and never invent testimonials, customers or numbers.
   - Want a head start? \`build_page\` returns a working page in that design, \`build_slides\` a deck, \`make_brand_kit\` a logo and share images, and \`export_tokens\` the colors and type for Tailwind, shadcn/ui, SwiftUI, Compose, React Native, Flutter and more. Without MCP: \`${base}/page.html\`, \`/slides.html\`, \`/kit/logo.svg?name=\` and \`/tokens/tailwind\` with the same brief and seed. Replace every placeholder.
   - Anything that isn't a front page, such as a dashboard, settings, a checkout or a phone app: call \`build_screen\`. Describe it in blocks, or start from a ready one. Without MCP: \`${base}/screen.html?screen=overview&seed=SAME_SEED\`, or POST to \`${base}/api/build_screen\`. \`${base}/screens.md\` lists them all.
   - Need pictures? \`find_picture\` has public domain paintings that suit the subject and the color, or add \`pictures: "museum"\` to \`build_page\`. Don't use stock photos of strangers smiling at laptops.
   - Want to see how somebody solved it? \`get_example\` has real pages with notes.
   - The user has a drawing? If you can see images, describe it in blocks and call \`build_screen\`. If you can't, \`read_sketch\` can.
   - The user wants to choose by hand, or tweak a running site? Send them to ${base}/board, or run \`npx ${BIN} live http://localhost:3000\` in the project. \`npx ${BIN} notes --wait\` then tells you what they asked for.
   - Making an app for phones? \`build_app_screen\` returns React Native code for Expo.
   - Adding to an existing site? Call \`read_site\` with its address first, and match what is there.
   - \`get_flow\`, \`get_motion\`, \`get_rules\` and \`get_pattern\` help with journeys, animation, behavior and sections. Pass \`framework\` to \`get_rules\` for what usually goes wrong in the one you're using.
4. **Audit.** Send the page source to \`audit_page\`, or POST \`{"source":"..."}\` to \`${base}/api/audit_page\`. \`fix_page\` repairs the simple things. Fix the rest yourself. If anything moves, \`review_motion\` gives a verdict.
5. **Look.** With a browser at hand, run \`(await import("${base}/check.js")).check()\` on the finished page: it measures contrast, overflow, overlap and touch targets at eight widths, from a small phone to a large screen. If you can't judge the result yourself, \`second_opinion\` will. Then take screenshots at 390px and 1440px wide, in light and dark. Ask: could this belong to a different company if the logo changed? If so, push the layout and the signature further. Repeat steps 4 and 5 once.

Do not send secrets or personal data in briefs. Keep keys out of any source you submit for audit.
`;

const FAQ = [
  ["Is it really free?", "Yes. A design is mostly arithmetic, so it costs us very little. Four extras do use AI, and you get ten turns of those a day. You won't need an account, and nobody will write to you in three days to ask if you've had a chance to look."],
  ["Will my site look like everyone else's?", "Only if your agent ignores us, which does happen. We ban the usual suspects by name. Two people with the same brief and the same number do get the same design. Lovely feature, right up to the moment they meet."],
  ["How many designs are there?", `${many}, going by layout, type, background and signature, and then the colors start. We don't keep them in a drawer. Yours is worked out when you ask, from your sentence and a number. Another number, another design.`],
  ["Can I point at one instead?", "You can. There are [96 with a name](/styles), for people who'd like to see the menu before they order."],
  ["Do I get a design or a website?", "Both, if you like. [The Studio](/studio) gives you a working page, slides, a logo and the code for your project. The words are missing, on purpose. You know what you do. We're guessing."],
  ["Can I keep one part and change the rest?", "Yes. Hold on to the layout, the type, the background or the odd detail, and let everything around it change. It's the one relationship where that works."],
  ["I already have a brand.", "Then hand us the color and we'll build around it. Or give us the address of your site, and we'll write down the design it already has, so your agent stops improvising."],
  ["Is there something better?", `For some jobs, yes. We put ourselves next to ${CONTENT.filter((c) => c.compare && c.compare !== "index").length} other tools, and [the tables](/compare) say so whenever one of them wins. That was a long afternoon.`],
  ["Does the checker replace a designer?", "No. It spots missing labels, gray text on gray, and sentences that could be about absolutely anyone. A designer spots those too, and then asks what the page is for. It has never once asked us that."],
  ["What happens to what I send?", "It gets worked out in memory and forgotten. The [privacy page](/privacy) has the details, along with a small demonstration."],
];
const HOW = [
  ["It turns the sheet over", "On the back is a design file: the layout, the type, colors for light and dark, and the one odd thing people will remember. Have a look yourself. It's quite readable, for instructions."],
  ["It keeps that file", `So your agent can't quietly change its mind halfway. Behind it are ${D.LAYOUTS.length} layouts, ${D.PAIRINGS.length} type pairings and ${D.SIGNATURES.length} signatures that we've introduced to each other in advance.`],
  ["It builds the page", "Your agent was always good at this bit. We stay out of the way and try not to hum."],
  ["It hands it in", "We go over the page for clichés, things people can't read and things people can't reach. Some of it we fix. The rest comes back with line numbers."],
];
const SAMPLE = `<h1>Supercharge your workflow 🚀</h1>\n<h3>Seamless. Powerful. Effortless.</h3>\n<img src="hero.png">\n<style>\n  body { font-family: Inter; color: #9ca3af;\n         background: #ffffff }\n  h1 { background: linear-gradient(90deg,\n         #7c3aed, #ec4899);\n       background-clip: text }\n</style>`;

const CONNECT = (base) => [
  ["Claude Code", `claude mcp add --transport http ${SITE.slug} ${base}/mcp`, "Once, in a terminal. That was the setup. We had more planned, but there wasn't any need."],
  ["Codex", `codex mcp add ${SITE.slug} --url ${base}/mcp`, "Also once, also in a terminal."],
  ["Cursor", `{ "mcpServers": { "${SITE.slug}": { "url": "${base}/mcp" } } }`, "Put this in .cursor/mcp.json."],
  ["Anything else", `${base}/mcp`, "For any tool that speaks MCP. No key and no login, so there's nothing to forget."],
];
// Red pencil marks over the usual page, in its own 1200 x 750 space. The notes come from the real audit.
// Not quite closed, because nobody circles things properly in a hurry.
const loop = (x, y, w, h) => `M${x + w * .7} ${y - h * .85}C${x + w * .1} ${y - h * 1.3} ${x - w * 1.1} ${y - h * 1.05} ${x - w} ${y + h * .05}S${x - w * .2} ${y + h * 1.15} ${x + w * .45} ${y + h}S${x + w * 1.2} ${y - h * .35} ${x + w * .55} ${y - h * 1.02}`;
const MARKS = {
  "purple-gradient": [loop(509, 448, 112, 42), 352, 466],
  "cliche-copy": ["M262 222c130-14 260 8 398-6M284 236c110-8 200 4 352-8", 214, 238],
  "gradient-text": [loop(546, 302, 190, 50), 318, 318],
  "contrast": ["M434 396c110 9 220-6 334 2M452 406l298-4", 788, 404],
  "emoji-icon": [loop(772, 296, 66, 56), 856, 310],
};
const findings = audit(SAMPLE).findings;
const proof = Object.keys(MARKS).map((id) => findings.find((f) => f.id === id)).filter(Boolean);
const NAT = (pose, alt = "", cls = "", eager = false) => `<img${cls ? ` ${cls}` : ""} src="/brand/nat-${pose}-360.webp" srcset="/brand/nat-${pose}-360.webp 360w, /brand/nat-${pose}.webp 720w" sizes="(min-width:960px) 300px, 190px" width="720" height="720" alt="${alt}"${eager ? "" : ' loading="lazy"'}>`;
const sheet = (d) => `<button type="button" data-pick="${esc(JSON.stringify({ brief: d.brief, seed: d.seed, temperament: d.temperament }))}"><span class="frame" style="background:${d.background}"></span><span class="t">${d.style}<span>${d.layout}</span></span><span class="b">${esc(d.brief)}</span></button>`;
const landing = (base) => `<section class="desk"><div class="wrap">
<div class="ask"><h1>Everyone's AI builds this page. Tear it off.</h1><p class="lede">It's a perfectly nice page. It's just that everybody has it. Say what you're making and we'll draw something of your own, for your AI to follow. It's free, and the pad is very thick.</p>
<form class="bring" id="brief-form"><div><label for="brief">What are you making?</label><input id="brief" maxlength="300" autocomplete="off" value="${PRESETS[0]}"></div><div class="row"><button class="btn">Put it on the pad</button></div>
<p class="status" id="pad-status" role="status"></p><details class="fuss"><summary>I'm fussier than that</summary><div><div><label for="temperament">Temperament</label><select id="temperament"><option value="">Let the brief decide</option>${Object.entries(D.TEMPERAMENTS).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("")}</select></div><div><label for="brand">Your brand color, as a hex code</label><input id="brand" maxlength="7" placeholder="#0f766e" autocomplete="off" spellcheck="false"></div><div><button class="btn line" type="button" id="night" aria-pressed="false">Show sheets in dark mode</button></div></div></details></form>
<div><span class="lab" id="chips">Nothing in mind? Take one of ours.</span><div class="borrow" role="group" aria-labelledby="chips">${PRESETS.slice(1).map((p) => `<button type="button" data-brief="${esc(p)}">${esc(p)}</button>`).join("")}</div></div><noscript><p>The pad needs JavaScript. Your agent doesn't: point it at <a href="/skill.md">skill.md</a>.</p></noscript></div>
<div class="mat"><div class="ruler" aria-hidden="true"><span id="ruler"></span><em id="width"></em></div><div class="table"><div class="pad" id="pad" data-base="${base}"><div class="size"><div class="under" aria-hidden="true"></div><div class="cast" aria-hidden="true"></div><div class="sheet"><div class="flat" role="img" aria-label="A sketch of a homepage. Its description is below the pad."></div><div class="verso" id="verso-box" tabindex="0" role="region" aria-label="The design file on the back" inert><pre id="verso"></pre></div><button class="corner" type="button" aria-label="Tear off this sheet"></button></div><div class="bind" aria-hidden="true"><div class="stubs"></div></div></div></div>
<div class="crew">${NAT("hello", "NaT, a yellow robot with odd eyes, odd shoes and a pencil for an antenna", 'id="nat"', true)}<div class="says"><div class="what" role="status"><h2 id="caption">The usual</h2><p id="detail">This is what you get if you don't ask for anything. Pull the corner, and I'll have a go at a better one.</p></div>
<div class="row"><button class="btn" type="button" id="tear">Tear it off</button><button class="btn line" type="button" id="back" disabled>Put it back</button><button class="btn line" type="button" id="over" aria-pressed="false">Read the back</button></div></div></div>
<div class="hand" id="take" hidden><div><strong>That one? Give this line to your agent.</strong><pre id="line"></pre></div><div class="row"><button class="btn" type="button" data-copy="line"><span>Copy</span></button><a class="btn line" id="to-studio" href="/studio">Open it in the Studio</a></div></div></div></div></div></section>

<section class="s" id="wall"><div class="wrap"><div class="head"><h2>The pad doesn't run out</h2><p>Everything goes together in ${many} ways, and then there's color. Here are nine to be getting on with. You can keep asking. It doesn't sigh.</p></div>
<div class="sift"><div><label for="wall-for">Show sheets for</label><select id="wall-for"><option value="">All sorts of projects</option><option value="mine">What I'm making</option></select></div><div><label for="wall-style">Temperament</label><select id="wall-style"><option value="">A bit of everything</option>${Object.entries(D.TEMPERAMENTS).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("")}</select></div></div>
<div class="floor">${WALL.map(sheet).join("")}</div><div class="more"><button class="btn" type="button" id="more">Show me nine more</button><p class="status" id="wall-status" role="status"></p></div></div></section>

<section class="s mist" id="proof"><div class="wrap"><div class="with"><div class="head"><h2>We also mark homework</h2><p>Once your agent is done, it can send the page back. This is what happened to the usual one. Those notes are real, and nobody was in a mood.</p></div>${NAT("check")}</div>
<div class="proof"><figure><div class="frame" role="img" aria-label="The usual AI page, with five problems circled in red pencil"></div><svg viewBox="0 0 1200 750" aria-hidden="true">${proof.map((f, i) => `<path d="${MARKS[f.id][0]}"/><text x="${MARKS[f.id][1]}" y="${MARKS[f.id][2]}">${i + 1}</text>`).join("")}</svg></figure><ol class="notes">${proof.map((f) => `<li><div><strong>${esc(f.message)}</strong> ${esc(f.fix)}</div></li>`).join("")}</ol></div>
<div class="own"><form id="audit-form"><h3>Now yours</h3><p>Paste the code and brace yourself. Is the page online already, or open in your browser? Then <a href="/check">hand it in over here</a>.</p><br><label for="source">Paste your HTML or CSS</label><textarea id="source" rows="11" spellcheck="false">${esc(SAMPLE)}</textarea><button class="btn">Check this page</button></form><div id="audit-out" role="status"><h3>Your marks go here</h3><p>Three scores and a list, with line numbers. We're strict, but we don't hold a grudge.</p></div></div></div></section>

<section class="s"><div class="wrap two"><div class="sun"><h2>And then your agent takes over</h2>${NAT("sketch")}</div><ol class="steps">${HOW.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join("")}</ol></div></section>

<section class="s" id="more-things"><div class="wrap"><div class="head"><h2>It got a bit out of hand</h2><p>We set out to make design files. Then people would need a page to go with one. And a logo, obviously. Here's what's in the building by now, all of it free.</p></div><div class="doors">${[["/studio", "sketch", "Studio", "A page, slides, a logo and the code, from one sentence. That's the house, really. This is the porch."], ["/brand-kit", "tear", "Brand kit", "A logo in every size, business cards, a brand guide. It asks for a name and not for a deposit."], ["/board", "compare", "Board", "Lay designs side by side and branch off the good ones. The table has no edge."], ["/live", "check", "Edit your site", "Point at a button, change it, and it's saved in your own code. No, we didn't quite believe it either."], ["/styles", "compare", "Styles", "Ninety-six designs with names like Wool Socks and Form 12B. Point at one."], ["/screens", "hello", "Screens", "Dashboards, settings, checkouts. The fifty-eight pages nobody puts in a portfolio."], ["/check", "check", "Check", "Hand in an address and get it back with red pencil on it. We'll mend what we can."], ["/pictures", "lost", "Pictures", "Paintings from a museum instead of a handshake from a stock library."], ["/motion", "done", "Motion", `${MOVES.length} animations to paste. Most of them know when to stop.`], ["/journeys", "lost", "Journeys", "Signing up, paying, leaving, and the exact spot where people give up."]].map(([h, p, t, d]) => `<a href="${h}">${small(p)}<strong>${t}</strong><span>${d}</span></a>`).join("")}</div></div></section>

<section id="connect"><div class="wrap"><div class="mat plug two"><div class="txt"><h2>Leave the pad on its desk</h2><p class="lede">Copying a line is fine for one site. Do you make them for a living? Then connect us once, and your agent can tear off its own sheets while you get coffee.</p><p><a href="/docs">Read the docs</a></p></div>
<div class="con tabs"><div class="tabbar" role="tablist" aria-label="Your tool">${CONNECT(base).map(([n], i) => `<button role="tab" type="button" id="c${i}" aria-controls="p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""}>${n}</button>`).join("")}</div>${CONNECT(base).map(([n, c, p], i) => `<div id="p${i}" role="tabpanel" aria-labelledby="c${i}"${i ? " hidden" : ""}><p>${p}</p><pre id="k${i}">${esc(c)}</pre><button class="btn" type="button" data-copy="k${i}"><span>Copy</span></button></div>`).join("")}</div></div></div></section>

<section class="s"><div class="wrap two"><h2>Go on, ask</h2><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${inline(a)}</p></details>`).join("")}</div></div></section>`;
const POSES = [["hello", "Hello", "Waving, unprompted."], ["sketch", "Drawing", "Working on a sheet."], ["tear", "Tearing", "Holding the usual page, at a distance."], ["compare", "Comparing", "Two sheets, no favorites."], ["check", "Marking", "Red pencil out."], ["lost", "No idea", "For errors and empty pages."], ["done", "Approved", "One thumb up."]];
const COLORS = [["Mat green", INKS.mat], ["Ruler yellow", INKS.yellow], ["Pencil red", INKS.red], ["Ink", INKS.ink], ["Deep green", INKS.deep], ["Mist", INKS.mist], ["Paper", INKS.paper]];
const links = (f, types) => types.map((t) => `<a href="/brand/${f}.${t}" download aria-label="Download ${f} as ${t.toUpperCase()}">${t.toUpperCase()}</a>`).join("");
const brand = () => `<div class="wrap kit"><div class="intro"><div class="txt"><h1>Brand assets</h1><p class="lede">Writing about ${SITE.name}? How kind. Take the logo and the colors, and do take the robot. It's called NaT, which is short for exactly what you think.</p><div class="row"><a class="btn" href="/brand/not-a-template-brand-kit.zip" download>Download everything</a></div></div><div class="mat">${NAT("hello", "NaT waving", "", true)}</div></div>
<section><h2>Logos</h2><p>The full logo where there's room, the face where there isn't. Give it some air, about the width of one of NaT's eyes. And please don't repair the line through "template". It's meant to be there.</p><div class="cards">${[["logo-light", "Logo, on light", "var(--paper)"], ["logo-dark", "Logo, on dark", "var(--mat)"], ["mark", "Mark", "var(--mist)"]].map(([f, n, bg]) => `<div class="card"><div class="pic" style="--bg:${bg}"><img src="/brand/${f}.svg" width="${f === "mark" ? 110 : 260}" height="${f === "mark" ? 110 : 52}" alt="${n}"></div><div class="cap"><strong>${n}</strong><span>${links(f, ["svg", "png"])}</span></div></div>`).join("")}</div></section>
<section><h2>NaT</h2><p>Seven poses, no backgrounds. NaT was made from things on the desk, mostly a ruler and a red pencil. Its eyes and shoes don't match, on purpose, so please don't order it a second left one.</p><div class="cards">${POSES.map(([f, n, d], i) => `<div class="card"><div class="pic" style="--bg:${["var(--mist)", "#ffeecb", "#d9e8df", "#f8ddd6", "var(--mist)", "#ffeecb"][i]}">${NAT(f, `NaT: ${d}`, 'class="nat"')}</div><div class="cap"><strong>${n}</strong><span>${links("nat-" + f, ["png", "webp"])}</span></div></div>`).join("")}</div></section>
<section><h2>Colors</h2><p>Click one and it's on your clipboard. It won't match your curtains, but it'll match us.</p><div class="swatches">${COLORS.map(([n, c]) => `<button class="sw" type="button" data-hex="${c}" style="--c:${c}"><i></i><b>${n}</b><span>${c}</span></button>`).join("")}</div></section>
<section><h2>Type</h2><p>Two families, both open source. They see each other at work.</p><div class="type"><div><p class="a">Familjen Grotesk</p><p>Names, headlines, and whatever you're reading at the moment.</p></div><div><p class="m">Martian Mono</p><p>Code, rulers, and anything else that gets upset when it doesn't line up.</p></div></div></section>
<section class="mat strike"><div><h2>Make your own</h2><p>What else are you not? Type a word and we'll cross it out for you. It has no practical use whatsoever.</p><label for="not">Not a</label><input id="not" maxlength="18" value="template" autocomplete="off" spellcheck="false"></div><div class="result"><p class="brand" id="not-out">not a <s>template</s></p><button class="btn" type="button" id="not-get">Save the picture</button></div></section>
<section><h2>In a sentence</h2><p>${SITE.name} is a free, open source tool by mostly human. that gives AI agents a design of their own to follow before they build a website, and goes over the result with a red pencil.</p><p>Need something else? <a href="/contact">Ask us</a>. Just don't use the logo or NaT to suggest we've endorsed something. NaT would find out, and it doesn't hide its feelings well.</p></section></div>`;
const landingMd = (base) => `# ${SITE.name}: ${SITE.tagline}\n\n${SITE.name} gives an AI agent a design direction before it writes any CSS: layout, type, color and one signature idea. Free, open source, no account.\n\nStart: read ${base}/skill.md, or connect the MCP server at ${base}/mcp\n\n## What happens\n${HOW.map(([t, p], i) => `${i + 1}. **${t}.** ${p}`).join("\n")}\n\n## Tools\n${TOOLS.map((t) => `- \`${t.name}\`: ${t.title}`).join("\n")}\n\n## Questions\n${FAQ.map(([q, a]) => `### ${q}\n${a}`).join("\n\n")}\n`;

// Some sentences are only true with the plan switched on, and some only without.
const gate = (s) => s.replace(/\{\{(plan|free)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, k, t) => ((k === "plan") === !!SITE.plan ? t.replaceAll("{{price}}", SITE.plan) : ""));
export const pageMarkdown = (p, base) => p.md ? gate(typeof p.md === "function" ? p.md() : p.md).replaceAll("{{base}}", base) : landingMd(base);
/** What people write about. hint goes under the message field, nat is what the robot says. */
export const TOPICS = [
  { id: "bug", name: "A bug", hint: "What you did, what happened, and what you expected instead.", nat: "A bug. I'd rather know. Tell us which page and which browser, and we'll go and look." },
  { id: "sheet", name: "A sheet", hint: "Paste the brief and the sheet number.", nat: "Give us the brief and the number and we can pull the very same sheet. It comes out identical every time. Even the bad ones." },
  { id: "idea", name: "An idea", hint: "Start with the problem. The solution can come second.", nat: "An idea. Do go on. Even if it's the one that replaces me." },
  { id: "work", name: "Working together", hint: "Who you are, what you have in mind, and any deadline.", nat: "Tell us what you're after. If it's only the logo or a picture of me, the brand page is full of them." },
  { id: "else", name: "Something else", hint: "If there's a question in it, put that first.", nat: "Something else. My favorite drawer. It keeps the others tidy." },
];
const contact = () => `<div class="wrap talk"><div class="hi"><h1>Talk to a person</h1><p class="lede">Found a bug, had an idea, or got a sheet so ugly it deserves an audience? We'd love to hear it. NaT takes the notes. A human being does the answering, since NaT mostly says hello.</p></div>
<div class="mat desk3d"><div class="what" id="bubble" role="status"><p id="nat-says">Hello. What's it about? Pick one and I'll tell you what to put in.</p></div><div class="stand"><canvas id="nat3d" width="720" height="720" aria-hidden="true"></canvas>${NAT("sketch", "NaT the robot, holding a pencil and a sheet of notes", 'id="nat-still"', true)}</div></div>
<form id="contact-form" novalidate><fieldset><legend>What's it about?</legend><div class="picks">${TOPICS.map((t) => `<label><input type="radio" name="topic" value="${t.id}" data-hint="${esc(t.hint)}" data-nat="${esc(t.nat)}"><span>${t.name}</span></label>`).join("")}</div></fieldset>
<div class="pair"><div class="f"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" maxlength="100" required></div><div class="f"><label for="email">Your email</label><input id="email" name="email" type="email" autocomplete="email" maxlength="200" required></div></div>
<div class="f"><label for="message">Message</label><p class="hint" id="message-hint">Say what you need. A few sentences is plenty.</p><textarea id="message" name="message" rows="8" maxlength="5000" aria-describedby="message-hint" required></textarea></div>
<div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="row"><button class="btn">Send it</button><p class="status" id="contact-status" role="status"></p></div><p class="small">We use this to write back and for nothing else. The <a href="/privacy">privacy page</a> has it in full.</p><noscript><p>This form needs JavaScript. Email works without it: <a href="mailto:${SITE.company.email}">${SITE.company.email}</a>.</p></noscript></form>
<section class="ways" aria-labelledby="ways"><h2 id="ways">Other ways in</h2><ul><li><h3>By email</h3><p><a href="mailto:${SITE.company.email}">${SITE.company.email}</a> ends up with the same people as the form.</p></li><li><h3>On GitHub</h3><p>Report a bug <a href="${SITE.repo}/issues">in the open</a>, where somebody else may well fix it before we do.</p></li><li><h3>On paper</h3><p>Stamps still work. The address is in the <a href="/legal">legal notice</a>.</p></li></ul></section></div>`;

const ld = (p, base) => JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "Organization", "@id": `${base}/#org`, name: SITE.company.name, legalName: SITE.company.legal, url: SITE.company.url, email: SITE.company.email }, { "@type": "WebSite", "@id": `${base}/#site`, name: SITE.name, alternateName: "NaT", url: base + "/", publisher: { "@id": `${base}/#org` } },
  ...(p.compare ? compareLd(p, base) : p.path === "/" ? [{ "@type": "SoftwareApplication", "@id": `${base}/#app`, name: SITE.name, description: p.description, url: base + "/", applicationCategory: "DesignApplication", operatingSystem: "Any", softwareVersion: SITE.version, isAccessibleForFree: true, license: "https://opensource.org/license/mit", codeRepository: SITE.repo, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }] : [])] }).replace(/</g, "\\u003c");
const FOOT = [
  ["Make", [["/studio", "Studio"], ["/brand-kit", "Brand kit"], ["/screens", "Screens"], ["/board", "Board"], ["/plan", "The plan"], ["/account", "Your projects"]]],
  ["Look around", [["/styles", "Styles"], ["/motion", "Motion"], ["/journeys", "Journeys"], ["/examples", "Real examples"], ["/pictures", "Pictures"]]],
  ["Help", [["/check", "Check a page"], ["/live", "Edit your site"], ["/docs", "Docs"], ["/compare", "Compare"], [SITE.repo, "Source code"], ["/llms.txt", "llms.txt"]]],
  ["Us", [["/about", "About"], ["/contact", "Contact"], ["/brand", "Brand assets"], ["/privacy", "Privacy"], ["/terms", "Terms"], ["/legal", "Legal notice"], ["/accessibility", "Accessibility"]]],
];
const NAV = [["/studio", "Studio"], ["/screens", "Screens"], ["/styles", "Styles"], ["/check", "Check"], ["/compare", "Compare"], ["/docs", "Docs"]];
export function renderPage(page, base) {
  const p = page || { path: "", title: "Page not found", description: "There's nothing at this address.", md: "# Nothing here\n\nWe couldn't find this page. It may have moved, or the address has a typo in it. The [front page](/) is still here, and so is [the Studio](/studio)." };
  const home = p.path === "/", title = home ? `${SITE.name}: ${SITE.tagline}` : `${p.title} | ${SITE.name}`;
  const src = home ? "" : pageMarkdown(p, base), toc = [...src.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  const written = home || p.html ? "" : markdown(src), cut = written.indexOf("<h2"), words = p.widget ? written.slice(0, cut) + WIDGETS[p.widget]() + written.slice(cut) : written;
  const body = home ? landing(base) : p.html ? p.html(base) : p.path === "/brand" ? brand() : p.form ? contact() : p.compare === "index" ? compareIndex() : p.compare ? comparePage(tool(p.compare)) : `<div class="wrap doc">${toc.length > 3 && page ? `<aside><nav aria-label="On this page"><p class="eye">On this page</p>${toc.map((t) => `<a href="#${anchor(t)}">${esc(t)}</a>`).join("")}</nav></aside>` : `<aside>${small(page ? "sketch" : "lost", "", 'id="helper"', true)}</aside>`}<article>${words}</article></div>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(p.description)}">
${page ? `<link rel="canonical" href="${base}${p.path}"><link rel="alternate" type="text/markdown" href="${base}${home ? "/index" : p.path}.md">` : '<meta name="robots" content="noindex">'}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:type" content="website"><meta name="author" content="mostly human."><meta name="theme-color" content="#fafbf7"><meta property="og:image" content="${base}/brand/${p.compare ? `vs/${p.compare === "index" ? "all" : p.compare}` : "share"}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${p.compare ? `NaT the robot next to the words: ${esc(p.title)}` : "NaT the robot next to the words: Everyone's AI builds this page. Tear it off."}"><meta property="og:url" content="${base}${p.path}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/familjen-grotesk.woff2" as="font" type="font/woff2" crossorigin><style>${CSS}${p.compare ? VS : ""}${p.html || p.widget || p.path === "/brand" || home ? LAB : ""}</style><script type="module" src="/${p.compare ? "compare" : p.script || "app"}.js"></script><script type="application/ld+json">${ld(p, base)}</script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap"><div class="mark"><img src="/icon.svg" width="48" height="48" alt=""><a class="brand" href="/" aria-label="Not A Template, home">not a <s>template</s></a><a class="by" href="${SITE.company.url}">By mostly human<i>.</i></a></div><nav aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${p.path === h ? ' aria-current="page"' : ""}>${t}</a>`).join("")}<a class="btn keep" href="/#connect">Connect your agent</a><details class="menu keep"><summary>Menu</summary><div>${[...NAV, ["/motion", "Motion"], ["/journeys", "Journeys"], ["/about", "About"], ["/contact", "Contact"], ["/#connect", "Connect your agent"]].map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</div></details></nav></div></header>
<main id="main">${curly(body)}</main>
<footer><div class="wrap"><div class="foot"><div class="sign"><p class="brand">not a <s>template</s></p><p class="big">By <a href="${SITE.company.url}">mostly human<i>.</i></a></p><p>It's software for software. We did stop to think about that. Then we carried on.</p></div>${FOOT.map(([t, l]) => [t, l.filter(([u]) => !/^\/[a-z-]+$/.test(u) || CONTENT.some((c) => c.path === u) || (SITE.plan && PLAN_PAGES.some((c) => c.path === u)))]).map(([t, l]) => `<div><h2>${t}</h2><ul>${l.map(([u, n]) => `<li><a href="${u}">${n}</a></li>`).join("")}</ul></div>`).join("")}</div><div class="base"><small>${SITE.name} © 2026 by <a href="${SITE.company.url}">mostly human.</a></small><small class="ver">Version ${SITE.version}</small></div></div></footer></body></html>`;
}
