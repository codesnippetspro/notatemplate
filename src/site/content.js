import { SITE } from "../config.js";
import { TOOLS } from "../tools.js";
import * as D from "../engine/data.js";
const N = SITE.name, C = SITE.company;
const args = (t) => Object.entries(t.inputSchema.properties).map(([k, v]) => `| \`${k}\`${(t.inputSchema.required || []).includes(k) ? " (required)" : ""} | ${v.description || ""}${v.enum ? ` One of: ${v.enum.join(", ")}.` : ""} |`).join("\n");

import { COMPARE } from "./compare.js";
import { TOOL_PAGES } from "./tool-pages.js";
import { STYLES } from "../engine/styles.js";
import { FORMATS } from "../engine/export.js";
import { BIN } from "../config.js";
export const CONTENT = [
...TOOL_PAGES,
{ path: "/docs", title: "Docs", widget: "docs", script: "extras", description: "Three ways to connect an agent, every tool with its settings, and what none of it can do.", md: `# Docs

Everything here is free and nothing wants a key. There are a few ways in. Take the first one that works and get on with your day.

## Paste a sentence

Any agent that can open a web page will understand this. It doesn't need to know us.

\`\`\`
Read {{base}}/skill.md and follow it to design my site.
\`\`\`

## Connect it properly

If you build things for a living, connect once and never paste again. The address is \`{{base}}/mcp\` and there's no login, so that's one password you can't forget.

### Claude Code

\`\`\`
claude mcp add --transport http not-a-template {{base}}/mcp
\`\`\`

### Claude in the browser or the app

Settings, then Connectors, then add a custom one. Paste the address. Leave everything else empty, which feels wrong but isn't.

### Cursor

Put this in \`.cursor/mcp.json\`:

\`\`\`
{ "mcpServers": { "not-a-template": { "url": "{{base}}/mcp" } } }
\`\`\`

### Codex

\`\`\`
codex mcp add not-a-template --url {{base}}/mcp
\`\`\`

### Anything else

Choose the Streamable HTTP kind, if it asks. It sounds like plumbing because it is.

## Just ask for the file

Some agents, and some people, prefer things plain. Every result has a web address:

\`\`\`
curl "{{base}}/direction.md?brief=A+bakery+in+Breda&seed=4" -o DESIGN.md
\`\`\`

| Address | What comes back |
| --- | --- |
| \`/direction.md\` | The design, in writing |
| \`/page.html\` | A working page in that design |
| \`/screen.html\` | Any other screen, with \`screen=overview\` or your own \`blocks\` |
| \`/slides.html\` | A deck |
| \`/tokens/tailwind\` | Colors and type as code. Also: ${Object.keys(FORMATS).filter((f) => f !== "tailwind").join(", ")} |
| \`/kit/logo.svg\` | A logo. Needs a \`name\` |

Give all of them the same brief and seed and they match. The file follows Google's open [DESIGN.md format](https://github.com/google-labs-code/design.md), so tools we've never met can read it too.

Every tool below also answers to \`POST {{base}}/api/<tool name>\` with JSON. The full description is in [openapi.json](/openapi.json), for those who read that sort of thing on purpose.

## Work without us

The whole thing also runs on your own computer, including on a train in a tunnel. You need Node 20 or newer.

\`\`\`
npx ${BIN} new "a bakery that opens at five"
npx ${BIN} page "a bakery that opens at five"
npx ${BIN} check index.html
\`\`\`

Run it with \`help\` for the rest. \`check\` refuses to let a build pass when something serious is wrong, which makes it unpopular and useful.

## Seeds

A design comes from a brief and a seed, and a seed is any number or word you like. The same pair always gives the same answer. So you can send one to a colleague, or come back to it after changing your mind and then changing it back.

Would you rather choose? \`compare_directions\` returns up to twelve that don't look related. It also gives you \`next_seed\`. Send that back as \`from_seed\` and you get a fresh set, and so on until somebody makes a decision.

Or point at one. There are [${STYLES.length} with a name](/styles), and \`style\` works everywhere a seed does.

## Keep one part, change the rest

Almost right is the most annoying kind of wrong. Hold on to the bit you like and leave the seed alone:

| Pin | What stays put |
| --- | --- |
| \`layout\` | One of ${D.LAYOUTS.length} layouts: ${D.LAYOUTS.map((l) => l.id).join(", ")} |
| \`background\` | light, dark or color |
| \`signature\` | The one odd detail people will remember, out of ${D.SIGNATURES.length} |
| \`type_pairing\` | One of ${D.PAIRINGS.length} font pairings |

It works the other way around as well. Pin what you love and change the seed.

## Change a site that's already running

Start your site like you always do. Then run this in the same folder:

\`\`\`
npx ${BIN} live http://localhost:3000
\`\`\`

Point at anything, try a few versions and save. It finds the right file and line by itself, and asks when it isn't sure. Nothing leaves your computer. There's a demo on [the page about it](/live). Your agent can run \`npx ${BIN} notes --wait\` in the same folder to pick up whatever you leave it to do.

## The four that use AI

\`read_sketch\`, \`write_copy\` and \`second_opinion\` ask a model, and so does the microphone in the Studio. Everybody gets ten turns a day between them, and there's a fixed amount for the whole month. When it runs out, those four say so and everything else carries on. Your own agent is often better at these anyway, and it doesn't count turns.

## The tools

${TOOLS.map((t) => `### ${t.name}\n\n${t.description}\n\n| Argument | What it does |\n| --- | --- |\n${args(t)}`).join("\n\n")}

## What it can't do

- Know your facts. It'll write the words if you ask, but only from what you tell it. Whatever's missing ends up on a list for you.
- Take photographs. It draws shapes, or hangs up [something from a museum](/pictures). For a picture of your own shop you'll need your own phone.
- Tell you whether the page is any good. It counts and measures, and a model will happily give its opinion. Liking things is still your department.
- Save a weak idea. It can set one in beautiful type, which has kept entire industries going.

## For agents reading this

Hello. Every page has a plain version: add \`.md\` to the address, or send \`Accept: text/markdown\`. The index is at [llms.txt](/llms.txt). Mind the robot.
` },
{ path: "/about", title: "About", widget: "about", script: "extras", description: `Why ${N} exists, what it's made of, and who to blame.`, md: `# About ${N}

By [${C.name}](${C.url})

Ask an AI for a website and it builds you one in a minute. It's a good one. It's also the one your neighbor got.

## What went wrong

Nothing, technically. Those agents write perfectly decent code. Left to themselves they just all reach for the same page: big headline in the middle, purple gradient, three boxes with a little icon each. They aren't lazy. Nobody told them what you wanted, so they gave you the average of everything, and the average of everything is purple.

So we tell them. ${N} takes a sentence about what you're making and comes back with decisions. This layout. That typeface. One odd detail that makes the page yours, and a second look afterwards to see whether any of it survived.

## The name

It says what you get before you've scrolled anywhere. We did spend a while on something cleverer, involving a small wedge from the history of printing. It needed a paragraph of explanation and a note on how to pronounce it, which we eventually recognized as feedback.

## There's hardly any AI in it

Which is an awkward thing to admit these days. The designs come out of a box of hand-written options, some arithmetic that works out whether people can read the colors, and a way of picking that keeps the parts from fighting. That's why it answers straight away and costs us next to nothing.

Four jobs do use a model: reading a sketch, listening to you, writing words and giving a second opinion. They cost a little each time, so there's a limit of ten a day, and a fixed amount a month for everybody together. When that's gone, it's gone until later. The rest keeps working.

## What this site is made of

The pad on the front page is the tool. Every sheet is a real design, and the writing on the back is the exact file your agent would get. The paper is ordinary web page, cut into 22 strips, because that turned out to be enough for it to bend convincingly. And yes, the ruler measures. Somebody was going to check.

NaT, the robot, was built in code and photographed in Blender. Its eyes don't match. Nor do its shoes. We could fix that, but then it would be a template.

## Credit where due

Giving agents a design in writing wasn't our idea. [TypeUI](https://github.com/bergside/typeui) by Bergside was there first, it's open source, and it got us thinking. Ours is written from scratch and has none of its files in it. We've borrowed good habits from others since, and [wrote down which](/compare).

The robot on the contact page moves thanks to [three.js](https://threejs.org). Our typefaces come from [Fontsource](https://fontsource.org), drawn by people with a great deal more patience than us.
` },
{ path: "/brand", title: "Brand assets", script: "extras", description: "Logos, colors, type and NaT the robot, ready to take home.", md: `# Brand assets

Logo: {{base}}/brand/logo-light.svg (light backgrounds), {{base}}/brand/logo-dark.svg (dark backgrounds). Mark: {{base}}/brand/mark.svg. All are also available as png.

NaT, the robot, in seven poses: {{base}}/brand/nat-hello.png, and the same with sketch, tear, compare, check, lost or done. Also as webp. Everything at once: {{base}}/brand/not-a-template-brand-kit.zip

Colors: mat green #12564a, ruler yellow #ffcc58, pencil red #c4260f, ink #16211e, deep green #0c4037, mist #edf1e6, paper #ffffff.

Type: Familjen Grotesk for text, Martian Mono for code.
` },
...COMPARE,
{ path: "/contact", title: "Contact", description: "Tell us about a bug, an idea or a sheet. A person reads it.", form: true, md: `# Talk to a person

Found a bug, had an idea, or got a sheet so ugly it deserves an audience? We'd like to hear about it. Add the brief and the sheet number if there is one, so we can wince along.

The form is at {{base}}/contact. By email: [${C.email}](mailto:${C.email}). Bugs can also go on [GitHub](${SITE.repo}/issues), where others can watch us fix them.
` },
{ path: "/privacy", title: "Privacy", widget: "privacy", script: "extras", description: "What we collect, which makes for a short page, and what we do with it.", md: `# Privacy

Last updated ${SITE.updated}.

{{free}}No accounts, no cookies, no analytics, no advertising.{{/free}}{{plan}}No analytics, no advertising, and no cookies or accounts unless you get [the plan](/plan).{{/plan}} We'd have to build something specially to spy on you, and there's a robot to maintain.

## Who is responsible

[${C.name}](${C.url}) is a trading name of ${C.legal}, which is responsible for the personal data described here.${C.address ? ` Its registered address is ${C.address}.` : ""}${C.kvk ? ` Chamber of Commerce number ${C.kvk}.` : ""} Write to [${C.email}](mailto:${C.email}) or use the [contact form](/contact).

## What we process, and why

| What | Why | Legal basis | How long |
| --- | --- | --- | --- |
| Your IP address and basic request details | Delivering the page and stopping abuse. Our host, Cloudflare, handles this. | Legitimate interest: keeping the service up | Briefly, under Cloudflare's own retention periods |
| Briefs, colors and code sent to the tools | Working out your answer | Legitimate interest: doing what you asked | Processed in memory. We don't save them |
| Addresses of pages you ask us to check or read | Opening that page once and reading it | Legitimate interest: doing what you asked | Processed in memory. We don't save the address or the page |
| A sketch, a recording, facts or a page, when you press a button that uses AI | Reading, hearing, writing or judging it, because you asked | Legitimate interest: doing what you asked | Until the answer is back. Neither we nor Cloudflare keep it, and it isn't used to train a model |
| A scrambled version of your IP address, when you use AI | Counting your ten turns | Legitimate interest: making it last for everyone | Until midnight UTC. Then the key goes too, so nobody can unscramble it |
{{plan}}| Your email address, when you sign in | Sending you the link, and knowing which projects are yours | Contract | Until you delete your account. If you never use the link, about an hour |
| The projects you save, and your agent's notes | Keeping them for you | Contract | Until you delete them or your account |
| Whether you have the plan, until when, and your customer number at Stripe | Giving you what you pay for | Contract | Until you delete your account |
| Invoices and payments | Our bookkeeping | Legal obligation | Seven years, as Dutch tax law requires |
{{/plan}}| Your name, email address and message, if you use the form | Replying to you | Legitimate interest: answering you | Up to 24 months after our last contact |

Briefs sent with a GET request are part of the web address, so they can appear in your browser history and in technical logs along the way. Please keep secrets and personal details out of them. "A bakery in Breda" is plenty, unless there's something about the bakery we should know.

## The parts with AI in them

Reading a sketch, turning speech into text, writing words and the second opinion are done by open models that run at Cloudflare. We send only what you hand in, and only when you press the button. What comes back is written by a machine, so read it before you use it. Please don't send pictures or recordings of other people, or anything private.

The microphone is off until you press the button. Your browser asks you first, and recording stops after a minute.

## What stays with you

Sheets you keep in the Studio, your [board](/board), what you type into the [brand kit](/brand-kit) and the settings on the [accessibility page](/accessibility) are saved in your own browser. They never reach us. You can throw them away with the button above, or by clearing your browser's data.

The page check you run from a bookmark works inside your own browser too. It doesn't send the page to us. Neither does the [editor](/live) you run on your own computer, which changes files on your own disk and nowhere else.

{{plan}}## If you have the plan

Signing in puts one cookie in your browser. It says who you are, lasts 60 days, and is strictly necessary, which is why nobody asked you about it. Your projects are stored at Cloudflare. We don't read them, and nobody trains a model on them.

Stripe takes the payments and handles your card, your name and your invoices. It's responsible for part of that itself, under [its own privacy policy](https://stripe.com/privacy). We never see your card number.

You can download everything and delete your account on [your own page](/account). That takes effect straight away.

{{/plan}}## Who else sees it

Cloudflare hosts the site, runs the models and carries the contact form messages. It may process data outside the European Economic Area, under the safeguards the GDPR requires. We don't sell data or share it for marketing.

Your AI agent is another matter. What you tell it falls under the terms of whoever makes it, and we'd read those before anything confidential comes up.

## Your rights

You can ask to see, correct, delete or move your data, ask us to limit how we use it, and object to our using it. Use the contact form and we'll answer within a month. If we handle it badly, you can complain to the Dutch data protection authority, the [Autoriteit Persoonsgegevens](https://autoriteitpersoonsgegevens.nl).

## Automated decisions

None about people. Typefaces, constantly.

## Changes

If this page changes, so does the date at the top. That's the whole system.
` },
{ path: "/terms", title: "Terms", widget: "terms", script: "extras", description: "The rules for a free service, kept as short as our nerves allowed.", md: `# Terms

Last updated ${SITE.updated}.

These terms cover the website, the API and the MCP server run by [${C.name}](${C.url}), a trading name of ${C.legal} ("we"). By using them you agree to this page, so we've tried to keep it bearable.

## What you get

{{free}}A free service, provided as it is.{{/free}}{{plan}}The free part is provided as it is.{{/plan}} We'd like it to stay up, and we work on that, but it isn't a promise, and we may change or stop it. Does your work depend on it? Then run your own copy. The code is [open source](${SITE.repo}), partly for this exact reason.

{{plan}}## The plan

[The plan](/plan) costs {{price}} a month, tax included. It starts when you order it and renews every month until you stop it. You can stop it at any time on [your own page](/account), and it then runs to the end of the month you've paid for.

You can change your mind within 14 days of starting. Tell us through the [contact form](/contact) or by email, in any words you like, and we'll return the full amount within 14 days, the way you paid it.

If we change the price, we'll email you at least 30 days before, and you can stop first. If we ever end the plan, you get back what you paid for the time you didn't get, and at least 30 days to download your projects.

A member can use up to 100 AI turns a day, and no more in a month than the models cost us three dollars for. Keep a copy of work that matters. We take care of it, but we're not a backup.

{{/plan}}## What you may do with the results

Anything lawful, including commercial and client work. We claim no rights in the designs, pages, palettes, logos or reports you receive, and you don't have to credit us. Other people may receive a similar or identical result, particularly if they use the same brief and seed.

Logos are made from a name, a typeface and some shapes. We don't check whether the name or the result belongs to somebody already. Please do that before you print anything.

Fonts have their own open source licenses. They allow commercial use, but do read them if you plan to modify or resell a font.

## What we ask

- Don't try to break, overload or resell access to the hosted service.
- Don't use it for anything unlawful.
- Only have us open web pages you're allowed to check or copy the design of.
- Don't send us personal data or secrets in briefs or code.

We may limit or block traffic that causes trouble for everyone else.

## The parts with AI in them

A model can read a sketch, write words and give an opinion. It can also be wrong, and sound very sure about it. Check names, prices and claims before you publish them, and don't use it to make something misleading. Everyone gets ten turns a day, and we may change that number.

## Check the work

The editor changes your own files when you press save. It can undo, but keep a copy of your work like you would anyway.

Our checks find common problems, and our repairs fix some of them. Neither is a legal accessibility review, and a high score isn't proof of compliance with any law or standard. You're responsible for what you publish.

## Liability

As far as the law allows, we aren't liable for indirect loss, lost profit or lost data that comes from using {{free}}a free service{{/free}}{{plan}}the free part, and for the plan we're liable for at most what you paid in the past twelve months{{/plan}}. Nothing here limits liability for intent, deliberate recklessness, or anything else that can't be limited by law. If you're a consumer, your statutory rights stay as they are.

## The code

The source code is available under the MIT license. That license covers the code; these terms cover the service we host.

## Law

Dutch law applies. Disputes go to the competent court in the Netherlands, unless mandatory consumer law gives you the right to go somewhere closer to home. We'd much rather you [wrote to us](/contact) first. We're quite reasonable, and it's cheaper.
` },
{ path: "/legal", title: "Legal notice", widget: "legal", script: "extras", description: "Company details, for when you need to know exactly who you're dealing with.", md: `# Legal notice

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

If something here infringes your rights, use the [contact form](/contact). Say what and where, and we'll look at it promptly.
` },
{ path: "/accessibility", title: "Accessibility", widget: "accessibility", script: "extras", description: "What we aim for, what still falls short, and some switches to make this site suit you.", md: `# Accessibility

We aim for WCAG 2.2 level AA. It would be a bit rich to go on about readable colors and then set this page in pale gray.

## What we do

- The text colors on this site meet AA, and so does every palette the engine makes, in light and dark.
- Everything works with a keyboard, and focus is always visible.
- You never have to drag anything. The corner of the sheet has a button that does the same job, and so has everything else.
- If your device asks for less motion, sheets change without the tearing. NaT stands still, which it finds difficult.

## What we know isn't perfect

- The sketches on the pad are pictures of a design. Screen readers get a short description instead, and the full design file on the back.
- Pages shown inside the Studio are previews of something we made a moment ago. They pass our own checks, but nobody has used them yet.
- We haven't had an independent audit yet.

If something gets in your way, please [tell us](/contact) what you were trying to do. That's more useful to us than any score.
` },
];
