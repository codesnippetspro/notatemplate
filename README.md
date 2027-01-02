# Not A Template

By [mostly human.](https://mostlyhuman.ai)

**[notatemplate.dev](https://notatemplate.dev)**: design direction for AI agents. A brief goes in. A layout, type pairing, contrast-checked colors, section plan and one signature idea come out, as a file an agent can follow. Then it audits the result.

Paste this to your agent:

```
Read https://notatemplate.dev/skill.md and follow it to design my site.
```

Or connect the MCP server, which needs no key:

```
claude mcp add --transport http not-a-template https://notatemplate.dev/mcp
```

The designs are made by rules, without AI. Four extras do use a model (reading a sketch, listening, writing words, a second opinion), inside a monthly budget that `src/ledger.js` guards. The server has no dependencies and fits in one Cloudflare Worker. The robot on the contact page uses [three.js](https://threejs.org), which only that page loads.


## What it does

| | |
| --- | --- |
| A design in writing | `/direction.md?brief=A+bakery&seed=4`, in Google's open DESIGN.md format |
| 96 named styles | [Browse them](https://notatemplate.dev/styles), or pass `style=wool-socks` anywhere |
| A working page | `/page.html`, 20 layouts, six kinds of page, responsive, light and dark |
| Any other screen | `/screen.html?screen=overview`, 58 ready ones, or your own out of 32 blocks |
| An app screen | `/app.tsx?screen=order`, React Native for Expo, iPhone and Android |
| Slides | `/slides.html`, arrow keys and print to PDF |
| A brand kit | [37 files](https://notatemplate.dev/brand-kit), a brand guide and an email signature, letters as outlines |
| Pictures | [370 public domain paintings, prints and patterns](https://notatemplate.dev/pictures), or `pictures=museum` on any page |
| A board | [Branch designs](https://notatemplate.dev/board) side by side and share the lot in one address |
| An editor for your own site | `npx github:codesnippetspro/notatemplate live http://localhost:3000`, and it saves in your code |
| Examples | [Real pages](https://notatemplate.dev/examples) we made, with what to be careful about |
| Your stack | `/tokens/` css, tailwind, shadcn, scss, json, swiftui, compose, react-native, flutter |
| Checking and fixing | [/check](https://notatemplate.dev/check), in the browser with `/check.js`, in a terminal, or as a GitHub action |
| Motion, journeys, rules | Ready to paste or to read, with advice for 24 frameworks and a motion review |

All of it is also an MCP tool at `https://notatemplate.dev/mcp`. No key.

## On your own computer

```
npx github:codesnippetspro/notatemplate new "a bakery that opens at five"
npx github:codesnippetspro/notatemplate check dist
```

```yaml
- uses: codesnippetspro/notatemplate@main
  with: { path: dist }
```

## How much is in it

20 layouts, 30 type pairings, 16 signatures, 16 temperaments, three kinds of background, and palettes worked out per brief with the contrast checked. That is 249,184 combinations before color, and a test makes sure the number is one the picker can reach. Adding a layout means one entry in `src/engine/data.js` and one drawing in `src/site/style.js`.

## Run it

```
npm install
npm run dev      # http://localhost:8787
npm test
```

## Deploy it

```
npx wrangler login
npm run deploy
```

The domain is set under `routes` in `wrangler.jsonc`. Running your own copy? Put your domain there, or remove `routes` and set `workers_dev` to `true`. Addresses on the site follow whatever domain it is served from.

## The contact form

Messages go to `CONTACT_TO` in `wrangler.jsonc`, sent from `CONTACT_FROM`. The sending domain has to be set up for email in your Cloudflare account first. Until it is, the form says the message was not sent and shows the email address instead.

## The AI parts

`AI_BUDGET` in `wrangler.jsonc` is the most the site may spend on models in a month, in dollars. Every job sets its highest possible price aside first, so the total can't go over. Each visitor gets ten turns a day. Remove the `ai` binding and those buttons politely say no, while everything else keeps working. Running it locally without a Cloudflare login? Leave that binding out there too.

## The paid plan

It's off until these three secrets exist, and then the pages, the footer links and the legal paragraphs appear by themselves:

```
npx wrangler secret put STRIPE_KEY      # a restricted key: write for Checkout Sessions, Customer portal and Subscriptions
npx wrangler secret put STRIPE_PRICE    # the id of a monthly price, tax included
npx wrangler secret put STRIPE_HOOK     # the signing secret of a webhook
```

The webhook goes to `/api/account/payments` and listens for `checkout.session.completed` and `customer.subscription.*`. `PLAN_PRICE` in `wrangler.jsonc` is the price people read, so keep it the same as the one in Stripe. Sign-in links are sent from `CONTACT_FROM`. Every member has their own small database (`src/member.js`), and deleting an account deletes all of it.

## Where things are

| Path | What |
| --- | --- |
| `src/config.js` | Name, company details. Start here to rename it |
| `src/engine/data.js` | The opinions: layouts, pairings, signatures, patterns. Add yours here |
| `src/engine/` | Color math, type scale, generator, audit |
| `src/tools.js` | The tool list shared by MCP and the HTTP API |
| `src/engine/page.js` | Working pages and slides. One block of CSS per layout |
| `src/engine/export.js`, `kit.js`, `styles.js`, `motion.js`, `flows.js`, `rules.js`, `fix.js`, `read.js` | What their names say |
| `src/ai.js`, `src/ledger.js` | The four AI jobs, and the purse that stops them |
| `src/account.js`, `src/member.js`, `src/site/plan.js` | The paid plan: signing in, paying, saved projects |
| `src/engine/writeback.js`, `bin/live.mjs`, `src/client/live.js` | The editor for running sites, and how it finds the right line |
| `src/engine/art.js`, `src/engine/pictures.js` | The museum pictures, and how one gets matched to a brief |
| `src/engine/native.js` | The blocks as React Native components |
| `src/engine/examples.js` | The real pages and our notes on them |
| `src/client/check.js` | The checker that runs inside a browser |
| `bin/nat.mjs`, `action.yml` | The command line and the GitHub action |
| `src/mcp.js` | MCP server, 2026-07-28 and the older revisions |
| `src/site/` | Pages, legal text, styles |
| `src/site/compare.js` | Every fact on the comparison pages. Change one here and the page, the markdown and the structured data follow |
| `scripts/share-images.mjs` | Redraws the share images for those pages |
| `public/brand/` | Logos and NaT the robot, in seven poses |
| `brand/nat.py` | NaT's 3D model, in code. Renders with `pip install bpy` |
| `src/client/nat3d.js` | The moving NaT on the contact page. The model is `public/brand/nat-3d.glb.gz` |
| `brand/logos.py` | Draws the mark and the logos |
| `src/client/pad.js` | The tear-off pad |
| `src/client/specimen.js` | The sketches on the pad |

The wordmark in `src/site/pages.js` and the name in the docs commands in `src/site/content.js` also need changing if you rename it.

## Credit

Inspired by [TypeUI](https://github.com/bergside/typeui) (MIT). No files or text from it are included. What we learned from other tools, and which ones, is at [notatemplate.dev/compare](https://notatemplate.dev/compare). Fonts come from [Fontsource](https://fontsource.org) under their own open source licenses.

MIT licensed.
