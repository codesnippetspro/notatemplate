# Not A Template

**[notatemplate.dev](https://notatemplate.dev)**: design direction for AI agents. A brief goes in. A layout, type pairing, contrast-checked colors, section plan and one signature idea come out, as a file an agent can follow. Then it audits the result.

Paste this to your agent:

```
Read https://notatemplate.dev/skill.md and follow it to design my site.
```

Or connect the MCP server, which needs no key:

```
claude mcp add --transport http not-a-template https://notatemplate.dev/mcp
```

No AI runs on the server, there are no runtime dependencies, and it all fits in one Cloudflare Worker.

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

## Switch on the contact form

Until this is done the form tells visitors that nothing was sent. In `wrangler.jsonc`, after setting up your domain for sending in Cloudflare:

```
"send_email": [{ "name": "EMAIL" }],
"vars": { "CONTACT_TO": "you@example.com", "CONTACT_FROM": "site@your-domain.com" }
```

## Where things are

| Path | What |
| --- | --- |
| `src/config.js` | Name, company details. Start here to rename it |
| `src/engine/data.js` | The opinions: layouts, pairings, signatures, patterns. Add yours here |
| `src/engine/` | Color math, type scale, generator, audit |
| `src/tools.js` | The tool list shared by MCP and the HTTP API |
| `src/mcp.js` | MCP server, 2026-07-28 and the older revisions |
| `src/site/` | Pages, legal text, styles |
| `src/client/kit.js` | The 3D box of shapes |
| `src/client/outfits.js` | The site's own color and type sets |
| `src/client/specimen.js` | The sample pages in the studio |

The wordmark in `src/site/pages.js` and the name in the docs commands in `src/site/content.js` also need changing if you rename it.

## Credit

Inspired by [TypeUI](https://github.com/bergside/typeui) (MIT). No files or text from it are included. Fonts come from [Fontsource](https://fontsource.org) under their own open source licenses.

MIT licensed.
