// A small brand from one design: logo, icon, cards and share images. SVG, with the font packed inside.
import { inks } from "./page.js";
import { art, esc } from "../client/specimen.js";
import FONTS from "../site/fonts.json" with { type: "json" };
const WIDTH = (f) => (/Anton|Condensed|Shoulders/.test(f) ? .44 : /Unbounded/.test(f) ? .8 : /Mono|Syne|Martian/.test(f) ? .66 : /Abril|Epilogue|Archivo|Chivo/.test(f) ? .6 : .56);
export const ASSETS = { logo: ["Logo", 1200, 300], "logo-dark": ["Logo, on dark", 1200, 300], icon: ["App icon", 512, 512], share: ["Share image", 1200, 630], post: ["Square post", 1080, 1080], banner: ["Wide banner", 1500, 500], card: ["Business card", 1050, 600] };
export const kitFont = (d) => { const f = FONTS[d.pairing.d] || []; return f.at(-1)?.file; };
/** font is a base64 woff2, so the file looks the same wherever it ends up. */
export function kitSvg(asset, d, { name, line = "" }, font = "") {
  const A = ASSETS[asset]; if (!A) return null;
  const [, W, H] = A, k = inks(d), c = asset === "logo-dark" ? d.palette.dark : asset === "logo" ? d.palette.light : k.lead, r = Math.min(parseFloat(d.shape.radius[1]) || 0, 40), fam = d.pairing.d, caps = ["brutal", "industrial", "civic"].includes(d.temperament) && !/Mono/.test(fam), n = caps ? name.toUpperCase() : name, w = WIDTH(fam) * (caps ? 1.14 : 1);
  const fit = (t, max, top) => Math.min(top, max / Math.max(1, t.length * w)), wrap = (t, size, max) => { const out = [""]; for (const x of t.split(/\s+/)) { const s = out.at(-1) ? `${out.at(-1)} ${x}` : x; if (s.length * w * size > max && out.at(-1)) out.push(x); else out[out.length - 1] = s; } return out; };
  const text = (t, x, y, size, fill, extra = "") => `<text x="${x}" y="${y}" font-family="'${fam}',sans-serif" font-weight="700" font-size="${size.toFixed(1)}" letter-spacing="-.02em" fill="${fill}"${extra}>${esc(t)}</text>`;
  const mark = (x, y, s, seed = 0) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 600 600"><clipPath id="m${seed}"><rect width="600" height="600" rx="${d.shape.id === "mixed" ? 300 : r * 600 / 160}"/></clipPath><g clip-path="url(#m${seed})">${art([d.seed, d.temperament, name, "mark"].join(), d.palette.light).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  const scene = (x, y, w2, h2) => art([d.seed, d.temperament, d.layout.id, name, 0].join(), k.paint).replace("<svg ", `<svg x="${x}" y="${y}" width="${w2}" height="${h2}" `);
  const said = line || name, body = {
    logo: () => mark(20, 60, 180) + text(n, 236, 150 + fit(n, 930, 132) * .34, fit(n, 930, 132), c.text), "logo-dark": () => `<rect width="${W}" height="${H}" fill="${c.bg}"/>` + mark(40, 60, 180) + text(n, 256, 150 + fit(n, 900, 132) * .34, fit(n, 900, 132), c.text),
    icon: () => `<rect width="512" height="512" fill="${d.palette.light.brand}"/>` + text([...n][0].toUpperCase(), 256, 256 + 340 * .35, 340, d.palette.light["on-brand"], ' text-anchor="middle"'),
    share: () => { const s = 88, L = wrap(said, s, 620).slice(0, 4); return `<rect width="${W}" height="${H}" fill="${c.bg}"/>${scene(740, 0, 460, 630)}${L.map((t, i) => text(t, 60, 150 + i * s * 1.05, s, c.text)).join("")}${text(n, 60, 570, fit(n, 600, 40), c.link)}`; },
    post: () => { const s = 104, L = wrap(said, s, 940).slice(0, 4); return `<rect width="${W}" height="${H}" fill="${c.bg}"/>${scene(0, 0, 1080, 480)}${L.map((t, i) => text(t, 70, 620 + i * s * 1.04, s, c.text)).join("")}${text(n, 70, 1010, fit(n, 900, 44), c.link)}`; },
    banner: () => `<rect width="${W}" height="${H}" fill="${c.bg}"/>${scene(900, 0, 600, 500)}${text(n, 70, 250 + fit(n, 760, 150) * .35, fit(n, 760, 150), c.text)}`,
    card: () => `<rect width="${W}" height="${H}" fill="${c.bg}"/>${mark(70, 70, 150)}${text(n, 70, 400, fit(n, 900, 96), c.text)}<text x="70" y="520" font-family="'${fam}',sans-serif" font-size="34" fill="${c.muted}">Your name, your number</text>`,
  }[asset]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${name}, ${A[0].toLowerCase()}`)}">${font ? `<style>@font-face{font-family:'${fam}';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}</style>` : ""}${body}</svg>`;
}
