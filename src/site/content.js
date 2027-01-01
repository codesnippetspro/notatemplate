import { SITE } from "../config.js";
import { TOOLS } from "../tools.js";
import * as D from "../engine/data.js";
const N = SITE.name, C = SITE.company;
const args = (t) => Object.entries(t.inputSchema.properties).map(([k, v]) => `| \`${k}\`${(t.inputSchema.required || []).includes(k) ? " (required)" : ""} | ${v.description || ""}${v.enum ? ` One of: ${v.enum.join(", ")}.` : ""} |`).join("\n");

import { COMPARE } from "./compare.js";
export const CONTENT = [
{ path: "/docs", title: "Docs", description: "Connect an agent by MCP, HTTP or a single sentence, and what every tool does.", md: `# Docs

Everything here is free and needs no key. There are three ways in. Pick the first one that works and get on with your day.

## 1. Paste a sentence

Works with any agent that can open a web page.

\`\`\`
Read {{base}}/skill.md and follow it to design my site.
\`\`\`

## 2. Connect by MCP

The better option if you'll do this more than once. The address is \`{{base}}/mcp\`. It uses Streamable HTTP and has no login.

### Claude Code

\`\`\`
claude mcp add --transport http not-a-template {{base}}/mcp
\`\`\`

### Claude on web and desktop

Open the connector settings, add a custom connector and paste the address above.

### Codex

\`\`\`
codex mcp add not-a-template --url {{base}}/mcp
\`\`\`

### Cursor

Put this in \`.cursor/mcp.json\`:

\`\`\`
{ "mcpServers": { "not-a-template": { "url": "{{base}}/mcp" } } }
\`\`\`

### VS Code

\`\`\`
code --add-mcp '{"name":"not-a-template","type":"http","url":"{{base}}/mcp"}'
\`\`\`

## 3. Plain HTTP

For scripts, and for agents that prefer things simple. A finished DESIGN.md from one GET request:

\`\`\`
curl "{{base}}/direction.md?brief=A+bakery+in+Breda&seed=4" -o DESIGN.md
\`\`\`

The file follows Google's open [DESIGN.md format](https://github.com/google-labs-code/design.md): colors, type, corners and spacing as tokens at the top, then the rules in plain English. Other tools that read DESIGN.md can use it too.

Every tool below also answers to \`POST {{base}}/api/<tool name>\` with a JSON body. The full description is in [openapi.json](/openapi.json).

\`\`\`
curl {{base}}/api/check_contrast \\
  -H "content-type: application/json" \\
  -d '{"foreground":"#999999","background":"#ffffff"}'
\`\`\`

## Seeds

Every direction comes from a brief and a seed. The same pair gives the same answer, so you can share one or come back to it. A different seed gives a different design, and a seed is any number or word you like, so you won't get to the end of them.

Want a choice? \`compare_directions\` returns up to twelve that differ in layout, type and character. It also returns \`next_seed\`. Send that back as \`from_seed\` for a fresh set, as often as you like.

## Keep one part, change the rest

Pin any of these and leave the seed alone. Everything you didn't pin stays exactly as it was.

| Pin | What it holds |
| --- | --- |
| \`layout\` | One of ${D.LAYOUTS.length} layouts: ${D.LAYOUTS.map((l) => l.id).join(", ")} |
| \`background\` | light, dark or color |
| \`signature\` | The one device that makes the page recognizable, out of ${D.SIGNATURES.length} |
| \`type_pairing\` | One of ${D.PAIRINGS.length} font pairings |

To go the other way, pin what you like and change the seed.

## The tools

${TOOLS.map((t) => `### ${t.name}\n\n${t.description}\n\n| Argument | What it does |\n| --- | --- |\n${args(t)}`).join("\n\n")}

## What it can't do

- It doesn't see your finished page. The audit reads source code, so your agent still has to take screenshots and look at them.
- It doesn't write your copy or draw your pictures.
- It can't make a weak idea good. It can make it well set, which has kept entire industries going.

## For agents reading this

Every page has a markdown version: add \`.md\` to the address, or send \`Accept: text/markdown\`. The index is at [llms.txt](/llms.txt).
` },
{ path: "/about", title: "About", description: `Why ${N} exists, what it's built on, and who to blame.`, md: `# About ${N}

By [${C.name}](${C.url})

AI agents write perfectly good interface code. Left alone, they also write the same interface: a centered headline, a purple gradient, three cards with an icon each. It isn't that they can't do better. Nobody told them what better was.

${N} tells them. It takes a short brief and returns decisions: this layout, this type, these colors, this one odd device that makes the page yours. Then it checks the result for the usual mistakes.

## The name

It says what you get, and it says it before anyone has scrolled. We did spend a while on something cleverer, involving a small wedge from the history of printing. It needed a paragraph of explanation and a note on how to pronounce it, which we eventually recognized as feedback.

## How it works

There's no AI on our side. A set of hand written design options, a color engine that calculates contrast instead of guessing it, and a seeded picker that keeps the choices compatible. That's why it's quick, why it costs us almost nothing to run, and why we can give it away without a catch.

## What this site is built with

The pad on the front page is the tool itself. Each sheet is a seed, and the text on the back is the exact file your agent would get. The paper is ordinary HTML cut into 22 strips, because that turned out to be enough for it to bend convincingly. The ruler measures the actual mat, in case you were wondering. NaT, the robot, was modeled in code and rendered in Blender, and its file is in the repository with everything else.

## Credit where due

The idea of giving agents a design file was already out there. [TypeUI](https://github.com/bergside/typeui) by Bergside, which is open source under the MIT license, was the starting point for our thinking. ${N} is written from scratch and contains none of its files. If you'd like a large collection of ready made styles, go and look at theirs.

We've learned from others since. [The comparisons](/compare) say what, and from whom.

The moving robot on the contact page is drawn with [three.js](https://threejs.org), also MIT licensed.

The typefaces come from [Fontsource](https://fontsource.org) and are open source, by designers considerably more patient than us.
` },
{ path: "/brand", title: "Brand assets", description: "Logos, colors, type and NaT the robot, ready to download.", md: `# Brand assets

Logo: {{base}}/brand/logo-light.svg (light backgrounds), {{base}}/brand/logo-dark.svg (dark backgrounds). Mark: {{base}}/brand/mark.svg. All are also available as png.

NaT, the robot, in seven poses: {{base}}/brand/nat-hello.png, and the same with sketch, tear, compare, check, lost or done. Also as webp. Everything at once: {{base}}/brand/not-a-template-brand-kit.zip

Colors: mat green #12564a, ruler yellow #ffcc58, pencil red #c4260f, ink #16211e, deep green #0c4037, mist #edf1e6, paper #ffffff.

Type: Familjen Grotesk for text, Martian Mono for code.
` },
...COMPARE,
{ path: "/contact", title: "Contact", description: "Tell us about a bug, an idea or a sheet. A person reads it.", form: true, md: `# Talk to a person

Found a bug, have an idea, or got a sheet so ugly it deserves an audience? Tell us. Include the brief and the sheet number if there is one, so we can see it too.

The form is at {{base}}/contact. By email: [${C.email}](mailto:${C.email}). Bugs can also go on [GitHub](${SITE.repo}/issues), where everyone can follow along.
` },
{ path: "/privacy", title: "Privacy", description: "What we collect, which isn't much, and what we do with it.", md: `# Privacy

Last updated ${SITE.updated}.

The short version: no accounts, no cookies, no analytics and no advertising. We'd have to build something just to spy on you, and we have enough to do.

## Who is responsible

[${C.name}](${C.url}) is a trading name of ${C.legal}, which is responsible for the personal data described here.${C.address ? ` Its registered address is ${C.address}.` : ""}${C.kvk ? ` Chamber of Commerce number ${C.kvk}.` : ""} Write to [${C.email}](mailto:${C.email}) or use the [contact form](/contact).

## What we process, and why

| What | Why | Legal basis | How long |
| --- | --- | --- | --- |
| Your IP address and basic request details | Delivering the page and stopping abuse. Our host, Cloudflare, handles this. | Legitimate interest: keeping the service up | Briefly, under Cloudflare's own retention periods |
| Briefs, colors and code sent to the tools | Working out your answer | Legitimate interest: doing what you asked | Processed in memory. We don't save them |
| Your name, email address and message, if you use the form | Replying to you | Legitimate interest: answering you | Up to 24 months after our last contact |

Briefs sent with a GET request are part of the web address, so they can appear in your browser history and in technical logs along the way. Please don't put secrets or personal details in a brief. "A bakery in Breda" is plenty.

## Who else sees it

Cloudflare hosts the site and carries the contact form messages. It may process data outside the European Economic Area, under the safeguards the GDPR requires. We don't sell data or share it for marketing.

Your AI agent is a separate matter. Whatever you type into it is covered by the terms of whoever makes it.

## Your rights

You can ask to see, correct, delete or move your data, ask us to limit how we use it, and object to our using it. Use the contact form and we'll answer within a month. If we handle it badly, you can complain to the Dutch data protection authority, the [Autoriteit Persoonsgegevens](https://autoriteitpersoonsgegevens.nl).

## Automated decisions

We make none about people. We do make them about typefaces.

## Changes

If this page changes, the date at the top changes with it.
` },
{ path: "/terms", title: "Terms", description: "The rules for using a free service, kept as short as we could manage.", md: `# Terms

Last updated ${SITE.updated}.

These terms cover the website, the API and the MCP server run by [${C.name}](${C.url}), a trading name of ${C.legal} ("we"). By using them you agree to this page.

## What you get

A free service, provided as it is. We'd like it to stay up and we work on that, but we don't promise it will, and we may change or stop it. If your work depends on it, the code is [open source](${SITE.repo}) and you can run your own copy.

## What you may do with the results

Anything lawful, including commercial and client work. We claim no rights in the directions, palettes or audits you receive, and you don't have to credit us. Other people may receive a similar or identical result, particularly if they use the same brief and seed.

Fonts have their own open source licenses. They allow commercial use, but do read them if you plan to modify or resell a font.

## What we ask

- Don't try to break, overload or resell access to the hosted service.
- Don't use it for anything unlawful.
- Don't send us personal data or secrets in briefs or code.

We may limit or block traffic that causes trouble for everyone else.

## Check the work

The audit finds common problems. It isn't a legal accessibility review, and a high score isn't proof of compliance with any law or standard. You're responsible for what you publish.

## Liability

As far as the law allows, we aren't liable for indirect loss, lost profit or lost data that comes from using a free service. Nothing here limits liability for intent, deliberate recklessness, or anything else that can't be limited by law. If you're a consumer, your statutory rights stay as they are.

## The code

The source code is available under the MIT license. That license covers the code; these terms cover the service we host.

## Law

Dutch law applies. Disputes go to the competent court in the Netherlands, unless mandatory consumer law gives you the right to go somewhere closer to home. We'd much rather you [wrote to us](/contact) first.
` },
{ path: "/legal", title: "Legal notice", description: "Company details, for when you need to know exactly who we are.", md: `# Legal notice

| | |
| --- | --- |
| Made and run by | [${C.name}](${C.url}) |
| Registered company | ${C.legal}, trading as ${C.name} |${C.address ? `
| Address | ${C.address} |` : ""}${C.kvk ? `
| Chamber of Commerce (KvK) | ${C.kvk} |` : ""}${C.vat ? `
| VAT number | ${C.vat} |` : ""}
| Email | [${C.email}](mailto:${C.email}) |
| Contact | [Contact form](/contact) |

## Licenses

The ${N} source code is MIT licensed. The typefaces on this site are served from our own server under their own open source licenses.

## Reporting content

If something here infringes your rights, use the [contact form](/contact), say what and where, and we'll look at it promptly.
` },
{ path: "/accessibility", title: "Accessibility", description: "What we aim for, what we tested, and what's still wanting.", md: `# Accessibility

We aim for WCAG 2.2 level AA. It would be a bit rich to sell you contrast ratios and then set this page in pale gray.

## What we do

- The text colors on this site meet AA, and so does every palette the engine makes, in light and dark.
- Everything works with a keyboard, and focus is always visible.
- You never have to drag anything. The corner of the sheet has a button that does the same job. Nothing is written only there, and screen readers skip them.
- If your device asks for reduced motion, sheets change without the tearing.

## What we know isn't perfect

- The sketches on the pad are pictures of a design, so screen readers get a short description, and the full design file on the back, instead.
- We haven't had an independent audit yet.

If something gets in your way, please [tell us](/contact) what you were trying to do. That's more useful to us than any score.
` },
];
