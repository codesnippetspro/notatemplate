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

No AI runs on the server, the server has no dependencies, and it all fits in one Cloudflare Worker. The robot on the contact page uses [three.js](https://threejs.org), which only that page loads.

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

## Where things are

| Path | What |
| --- | --- |
| `src/config.js` | Name, company details. Start here to rename it |
| `src/engine/data.js` | The opinions: layouts, pairings, signatures, patterns. Add yours here |
| `src/engine/` | Color math, type scale, generator, audit |
| `src/tools.js` | The tool list shared by MCP and the HTTP API |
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
