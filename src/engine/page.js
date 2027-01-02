// A direction in, a real page out: one HTML file, responsive, light and dark, no dependencies.
// Words come from the brief or from whoever calls it. Nothing here invents a customer, a price or a number.
import { direction } from "./generate.js";
import { copyFor, art, esc } from "../client/specimen.js";
import { findPictures, credit, link } from "./pictures.js";
/** Paintings instead of our own drawings, if somebody asked for them. Wide enough for a big screen, small enough for a phone. */
const museum = (args, d, base) => {
  if (args.pictures !== "museum") return null; const list = findPictures({ about: d.brief, color: d.palette.light.brand, seed: d.seed, count: 12 }), used = new Set();
  return { img: (n, big) => { const p = list[n % list.length]; used.add(p); return `<img src="${esc(link(p, base))}" srcset="${esc(link(p, base, 400))} 400w, ${esc(link(p, base))} 843w, ${esc(link(p, base, 1686))} 1686w" sizes="${big ? "(min-width:800px) 60vw, 100vw" : "(min-width:800px) 33vw, 100vw"}" alt="${esc(credit(p))}" width="843" height="${Math.round(843 / p.ratio)}"${p.kind === "pattern" ? ' style="scale:1.4"' : ""}${n ? ' loading="lazy"' : ""}>`; }, thanks: () => `<p>Pictures: ${[...used].map((p) => esc(credit(p))).join("; ")}. Art Institute of Chicago, public domain.</p>` };
};
import FONTS from "../site/fonts.json" with { type: "json" };

const SAFE = /^[\w .&',:;!?()\u00C0-\u024F\u2019-]+$/u;
const full = (b) => ({ ...b, bg: b.brand, surface: `color-mix(in srgb, ${b["on-brand"]} 8%, ${b.brand})`, text: b["on-brand"], muted: b["on-brand"], border: `color-mix(in srgb, ${b["on-brand"]} 38%, ${b.brand})`, "border-strong": b["on-brand"], brand: b["on-brand"], "on-brand": b.brand, link: b["on-brand"], accent: b["on-brand"], focus: b["on-brand"], plain: b.bg, "plain-text": b.text });
/** The colors a page really uses, once the background has had its say. */
export function inks(d) {
  const { light, dark } = d.palette, g = d.ground.id;
  return g === "color" ? { lead: full(light), other: full(dark), paint: { ...light, brand: light.accent, accent: light["on-brand"], "on-brand": light.surface } } : g === "dark" ? { lead: dark, other: dark, paint: dark } : { lead: light, other: dark, paint: light };
}
const vars = (c) => Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(";");
const slugs = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
const face = (f, base) => (FONTS[f] || []).map((x) => `@font-face{font-family:"${f}";src:url(${base}/fonts/${x.file}) format("woff2");font-weight:${x.weight};${x.stretch ? `font-stretch:${x.stretch};` : ""}font-display:swap}`).join("\n");
const generic = (f) => (/serif|garamond|fraunces|newsreader|gloock|bodoni|literata|slab|abril/i.test(f) && !/sans/i.test(f) ? "Georgia,serif" : /mono/i.test(f) ? "ui-monospace,monospace" : "system-ui,sans-serif");

const BASE = `*,*::before,*::after{box-sizing:border-box;min-width:0}html{-webkit-text-size-adjust:100%;scroll-padding-top:2rem}body{margin:0;background:var(--bg);color:var(--text);font:400 var(--text-base)/1.6 var(--body);overflow-x:clip}
h1,h2,h3,p,ul,ol,dl,dd,figure,fieldset{margin:0;padding:0;border:0}ul,ol{list-style:none}h1,h2,h3{font-family:var(--display);font-weight:700;line-height:1.02;letter-spacing:-.025em;text-wrap:balance}h1{font-size:var(--h1)}h2{font-size:var(--text-xl)}h3,.h3{font-size:var(--text-md);line-height:1.2}p{text-wrap:pretty;max-width:40em}a{color:var(--link);text-underline-offset:.2em}img,svg{display:block;max-width:100%}
:focus-visible{outline:2px solid var(--focus);outline-offset:3px}.skip{position:absolute;left:-999px}.skip:focus{left:1rem;top:1rem;z-index:9;background:var(--bg);padding:.75rem 1rem}
.top{display:flex;flex-wrap:wrap;gap:.25rem 1.5rem;align-items:center;padding:1rem var(--side)}.top .name{font:700 var(--text-md)/1.2 var(--display);color:inherit;text-decoration:none;margin-right:auto}.top nav{display:flex;flex-wrap:wrap;gap:0 clamp(.9rem,2vw,1.5rem)}.top nav a{color:inherit;text-decoration:none;padding:.75rem 0}.top nav a:hover{text-decoration:underline}
main>section{padding:var(--gap) var(--side)}.btn{display:inline-flex;align-items:center;justify-content:center;min-height:3rem;padding:.75rem 1.5rem;background:var(--brand);color:var(--on-brand);font:650 1rem/1.2 var(--body);text-decoration:none;border:0;border-radius:var(--r3);cursor:pointer}.btn:hover{text-decoration:underline}.btn:active{transform:translateY(1px)}
.hero{display:grid;gap:1.75rem}.intro{display:grid;gap:1.5rem;align-content:start;justify-items:start}.intro p{font-size:var(--text-md);line-height:1.45;color:var(--muted)}.art{position:relative;overflow:hidden;border-radius:var(--r2);aspect-ratio:4/3}.art svg,.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.foot p+p{flex:1 1 100%;order:3;font-size:.85em}.head h1{overflow-wrap:break-word}
.items{display:grid;gap:0;padding:var(--gap) var(--side)}main>.band{padding:0}main>:not(.band)>.items{padding:0}.items li{border-top:1px solid var(--border-strong);padding:1.1rem 0 1.5rem;display:grid;gap:.35rem;align-content:start}.items p,.items span{color:var(--muted)}.items .n{order:-1;font:700 var(--text-lg)/1 var(--display);color:var(--accent)}
.story{display:grid;gap:1.75rem}.story .prose{display:grid;gap:1.1rem;align-content:start}.faq{display:grid;gap:1.5rem}.faq details{border-top:1px solid var(--border-strong);padding:.25rem 0}.faq details:last-child{border-bottom:1px solid var(--border-strong)}.faq summary{cursor:pointer;font-weight:650;padding:.9rem 0}.faq details p{padding-bottom:1.1rem;color:var(--muted)}
.close{display:grid;gap:1.5rem;justify-items:start}.foot{display:flex;flex-wrap:wrap;gap:.5rem 2rem;justify-content:space-between;padding:2rem var(--side);border-top:1px solid var(--border);color:var(--muted)}.foot a{color:inherit;padding:.5rem 0;display:inline-block}
.grid{display:grid;gap:1.75rem 1.25rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))}.grid li{display:grid;gap:.6rem;align-content:start}.grid span{color:var(--muted)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
label{font-weight:650;display:block;margin-bottom:.35rem}input,select,textarea{width:100%;font:400 1.0625rem/1.4 var(--body);padding:.75rem .9rem;min-height:3rem;color:var(--text);background:var(--bg);border:1px solid var(--border-strong);border-radius:var(--r1)}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:.8rem 1rem .8rem 0;border-top:1px solid var(--border)}th{font-weight:650}.wide{overflow-x:auto}
@media(min-width:800px){.items{grid-template-columns:repeat(3,1fr);gap:2rem}.story{grid-template-columns:1fr 1fr;gap:clamp(2rem,6vw,6rem);align-items:center}.faq{grid-template-columns:1fr 2fr;gap:4rem}}`;

// Desktop compositions. Small screens share one honest column.
const LAYOUT = {
  ledger: `.hero,.story,.faq,.close{grid-template-columns:4fr 8fr;column-gap:4rem;border-top:1px solid var(--border-strong)}.hero .art{grid-row:1/3;aspect-ratio:3/4}.hero .head,.hero .intro{grid-column:2}.story .prose{grid-column:2;grid-row:1}.close>*{grid-column:2}.close h2{grid-column:1/-1}h2{font-size:var(--text-lg)}`,
  column: `.hero,.story,.faq,.close,.items{padding-left:calc(var(--side) + 6vw)!important}.hero{grid-template-columns:minmax(0,min(40rem,60%)) minmax(0,1fr)}.hero .art{grid-column:1/-1;aspect-ratio:21/8;margin-right:calc(var(--side)*-1)}.hero .intro{grid-column:1}.story,.faq,.close{grid-template-columns:minmax(0,min(40rem,60%)) minmax(0,1fr)}`,
  poster: `.hero{padding-top:0;grid-template-columns:1fr 24rem;column-gap:3rem}.hero .head{grid-column:1/-1}h1{--h1:clamp(3.25rem,11.5vw,13rem);line-height:.88;letter-spacing:-.045em}.hero .art{margin-left:calc(var(--side)*-1);border-radius:0;aspect-ratio:16/9}`,
  index: `.hero{grid-template-columns:1fr 24rem;align-items:end;column-gap:4rem}.hero .art{display:none}.band .items{padding-inline:0}.items{grid-template-columns:1fr;gap:0}.items li{grid-template-columns:5rem 1fr 1.4fr;align-items:baseline;padding:1.5rem var(--side)}.items .h3{font-size:var(--text-lg)}.items li:hover{background:var(--brand);color:var(--on-brand)}.items li:hover *{color:inherit}`,
  bento: `.hero{grid-template-columns:2fr 1fr;gap:1rem;padding-block:0 1rem}.hero .art{grid-area:1/1;aspect-ratio:auto;min-height:34rem}.hero .head{grid-area:1/1;z-index:1;align-self:end;background:var(--bg);margin:1.25rem;padding:1.5rem 1.75rem;border-radius:var(--r2);width:fit-content;max-width:86%}.hero .cap{display:none}.hero .intro{background:var(--surface);border-radius:var(--r2);padding:2rem;align-content:space-between}.items{gap:1rem;padding-top:0;grid-template-columns:1.5fr 1fr 1fr}.items li{background:var(--surface);border:0;border-radius:var(--r2);padding:1.75rem;min-height:12rem}.items li:nth-child(2){background:var(--brand);color:var(--on-brand)}.items li:nth-child(2) *{color:inherit}`,
  rail: `body{display:grid;grid-template-columns:16rem 1fr}.top{position:sticky;top:0;height:100dvh;flex-direction:column;align-items:flex-start;flex-wrap:nowrap;padding:2rem 1.5rem;border-right:1px solid var(--border)}.top .name{margin:0 0 2rem}.top nav{flex-direction:column}main{grid-column:2;grid-row:1}.foot{grid-column:2}.skip{grid-column:1}.hero .head h1{max-width:12em}.hero .art{aspect-ratio:21/9}.items{grid-template-columns:1fr;max-width:46rem;gap:0}`,
  bands: `main>section:nth-child(even){background:var(--surface)}.hero{grid-template-columns:1.4fr 1fr;align-items:center}.hero .head{grid-column:1}.hero .art{grid-column:2;grid-row:1/3;aspect-ratio:1}.close{background:var(--brand);color:var(--on-brand)}.close .btn{background:var(--on-brand);color:var(--brand)}`,
  offset: `.hero{grid-template-columns:repeat(12,1fr)}.hero .head{grid-column:2/11;z-index:1}.hero .art{grid-column:6/13;margin-top:-4.5rem;margin-right:calc(var(--side)*-1);aspect-ratio:16/9}.hero .intro{grid-column:2/6;grid-row:2;align-self:end}.items{padding-left:22vw}.story{padding-right:18vw}.faq,.close{padding-left:32vw;grid-template-columns:1fr}`,
  console: `.top,.hero .head,.hero .intro,.hero .art,.items li,.story,.faq,.close{border:1px solid var(--border-strong)}.top{margin:1rem var(--side) 0;padding:.5rem 1.25rem;font-family:var(--mono)}.hero{grid-template-columns:1.4fr 1fr;gap:1rem;padding-top:1rem}.hero .head,.hero .intro{padding:2rem}.hero .art{grid-column:1/-1;aspect-ratio:32/7;border-radius:0}.items{gap:1rem;padding-top:0;font-family:var(--mono)}.items li{padding:1.25rem}.story,.faq,.close{margin:0 var(--side) 1rem;padding:2rem}main>section{padding-bottom:1rem}`,
  gallery: `.hero{grid-template-columns:1.3fr 1fr 1fr;gap:1rem}.hero .head{grid-column:2/4;align-self:end}.hero .intro{grid-column:2/4}.hero .art{grid-column:1;grid-row:1/3;aspect-ratio:3/4}h1{--h1:var(--text-2xl)}.grid{grid-template-columns:repeat(4,1fr)}.grid li:nth-child(3n+1) .art{aspect-ratio:3/4}.grid li:nth-child(4n+2) .art{aspect-ratio:1}`,
  split: `.hero{grid-template-columns:1fr 1fr;grid-template-rows:1fr auto;min-height:86vh;padding-block:0;column-gap:4rem}.hero .head{align-self:end}.hero .intro{padding-bottom:4rem;max-width:34rem}.hero .art{grid-column:2;grid-row:1/3;aspect-ratio:auto;margin-right:calc(var(--side)*-1);border-radius:0}.story{padding-block:0;padding-left:0}.story .art{order:-1;border-radius:0;aspect-ratio:1}`,
  masthead: `.top{border-bottom:5px double var(--text);align-items:end}.top .name{font-size:clamp(3rem,8vw,8rem);line-height:1;letter-spacing:-.03em}.hero{grid-template-columns:2fr 1fr;column-gap:2.5rem}.hero .art{grid-column:1;aspect-ratio:16/9}.hero .head{grid-column:1;grid-row:1}.hero .intro{grid-column:2;grid-row:1/3;border-left:1px solid var(--border-strong);padding-left:2.5rem}.items li{border-top:0;border-left:1px solid var(--border-strong);padding:0 0 0 1.5rem}`,
  timeline: `.hero{grid-template-columns:1fr 26rem}.hero .head{grid-column:1/-1}.hero .art{aspect-ratio:16/9}.items{grid-template-columns:1fr;gap:0;max-width:52rem;padding-left:calc(var(--side) + .5rem)}.items li{border:0;border-left:4px solid var(--brand);padding:0 0 2.5rem 2.5rem;position:relative}.items li::before{content:"";position:absolute;left:-.95rem;top:.15rem;width:1.65rem;height:1.65rem;border-radius:50%;background:var(--bg);border:4px solid var(--brand)}`,
  ticket: `.hero{margin:0 var(--side);padding:3rem;grid-template-columns:1fr 15rem;column-gap:5rem;background:var(--brand);color:var(--on-brand);border-radius:var(--r2);-webkit-mask:radial-gradient(circle 1.4rem at calc(100% - 20rem) 0,#0000 97%,#000) top/100% 51% no-repeat,radial-gradient(circle 1.4rem at calc(100% - 20rem) 100%,#0000 97%,#000) bottom/100% 50% no-repeat;mask:radial-gradient(circle 1.4rem at calc(100% - 20rem) 0,#0000 97%,#000) top/100% 51% no-repeat,radial-gradient(circle 1.4rem at calc(100% - 20rem) 100%,#0000 97%,#000) bottom/100% 50% no-repeat}.hero .intro p{color:inherit}.hero .btn{background:var(--on-brand);color:var(--brand)}.hero .art{grid-column:2;grid-row:1/3;aspect-ratio:auto}.hero .intro{grid-column:1}`,
  deck: `.hero .art{display:none}.hero{grid-template-columns:1.6fr 1fr;align-items:end}main>section{position:sticky;top:0}main>section:nth-child(even){background:var(--surface)}main>section:nth-child(odd){background:var(--bg)}main>section+section{border-radius:var(--r2) var(--r2) 0 0;border-top:1px solid var(--border-strong)}main>section:last-child{background:var(--brand);color:var(--on-brand)}main>section:last-child .btn{background:var(--on-brand);color:var(--brand)}.foot{position:relative;background:var(--bg)}`,
  catalog: `.hero{grid-template-columns:1.5fr 1fr;align-items:end;padding-bottom:1rem}.hero .art{display:none}.items,.grid{grid-template-columns:2fr 1fr 1fr}h1{--h1:var(--text-2xl)}`,
  timetable: `.hero{grid-template-columns:1.6fr 1fr;align-items:end}.hero .art{display:none}.items{background:var(--text);color:var(--bg);grid-template-columns:1fr;gap:0;padding-block:1rem;font-family:var(--mono)}.items li{grid-template-columns:5rem 1fr 1fr;align-items:baseline;border-color:color-mix(in srgb,var(--bg) 30%,transparent)}.items li:first-child{border:0}.items li>*{color:inherit!important;font-family:inherit;letter-spacing:0}.items .h3{font-size:var(--text-lg)}.items li>p{text-align:right}`,
  widescreen: `.hero{padding:0;gap:0}.hero .art{grid-area:1/1;aspect-ratio:21/9;border-radius:0}.hero .head{grid-area:1/1;align-self:end;z-index:1;background:var(--bg);padding:1.75rem 2.25rem 0 var(--side);width:min(56rem,64%)}.hero .intro{grid-template-columns:1fr auto;align-items:center;padding:1.5rem var(--side) 2.5rem;justify-items:stretch}h1{--h1:var(--text-2xl)}`,
  letter: `body{background:var(--brand)}.top,.foot{color:var(--on-brand);border:0}main{background:var(--bg);width:min(46rem,100% - 3rem);margin:1rem auto 4rem;box-shadow:0 1.5rem 3rem rgba(0,0,0,.18)}.hero{padding-top:4rem}.hero .art{position:absolute;right:3.5rem;top:3.5rem;width:7rem;aspect-ratio:4/5;outline:2px dashed var(--border-strong);outline-offset:.4rem;border-radius:0}.hero .cap{display:none}.hero .intro{margin-right:9rem}.hero{position:relative}.hero .head{margin-right:9rem}h1{--h1:var(--text-2xl)}.items,.story,.faq{grid-template-columns:1fr}.story .art{display:none}main>section{padding-block:1.75rem}`,
  floorplan: `.top{border-bottom:6px solid var(--text)}main{background:var(--text);display:grid;gap:6px}main>section{background:var(--bg)}.hero{grid-template-columns:1.2fr 1fr 1fr;gap:6px;padding:0;background:var(--text)!important}.hero .head{grid-column:1/3;background:var(--bg);padding:3rem var(--side)}.hero .intro{grid-column:1/3;background:var(--brand);color:var(--on-brand);padding:2.5rem var(--side)}.hero .intro p{color:inherit}.hero .btn{background:var(--on-brand);color:var(--brand)}.hero .art{grid-column:3;grid-row:1/3;aspect-ratio:auto;border-radius:0}.items{gap:6px;padding:0;background:var(--text)!important}.items li{background:var(--bg);border:0;padding:2rem}.items li:first-child{padding-left:var(--side)}`,
};
const SURFACE = { ink: `.btn{border:2px solid var(--text);box-shadow:4px 4px 0 var(--text)}.btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--text)}.art{border:2px solid var(--text)}.items li,.faq details{border-top-width:2px;border-top-color:var(--text)}`, layer: `.items li{border:0;background:var(--surface);border-radius:var(--r2);padding:1.5rem;box-shadow:0 .75rem 2rem -1rem color-mix(in srgb,var(--text) 22%,transparent)}.items{gap:1rem}`, paper: `body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:5;opacity:.05;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}`, block: `.close{background:var(--brand);color:var(--on-brand)}.close .btn{background:var(--on-brand);color:var(--brand)}` };
const SIGN = { numerals: `.items .n{font-size:var(--text-2xl)}`, underline: `h1 span{text-decoration:underline;text-decoration-color:var(--brand);text-decoration-thickness:.07em;text-underline-offset:.1em}`, ruled: `h2{border-top:1px solid var(--border-strong);padding-top:.8rem}`, inverse: `.close{background:var(--text);color:var(--bg)}.close .btn{background:var(--bg);color:var(--text)}`, edge: `.top::before{content:"";position:absolute;left:0;right:0;top:0;height:10px;background:repeating-linear-gradient(115deg,var(--brand) 0 22px,var(--text) 22px 44px)}.top{position:relative;padding-top:1.75rem}`, cursor: `h1::after{content:"";display:inline-block;width:.5em;height:.78em;background:var(--brand);margin-left:.12em;vertical-align:-.05em}@media(prefers-reduced-motion:no-preference){h1::after{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}}`, halftone: `.art::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,var(--text) 26%,transparent 28%) 0 0/9px 9px;opacity:.3}`, bigquote: `.story h2{font-size:var(--text-2xl);font-style:italic}`, stamp: `.stamp{display:inline-block;border:3px solid var(--accent);color:var(--accent);font:700 var(--text-md)/1.1 var(--display);padding:.7rem 1rem;rotate:-4deg;border-radius:6px;justify-self:start}`, sticker: `.stamp{display:inline-grid;place-items:center;text-align:center;width:8.5rem;height:8.5rem;border-radius:50%;background:var(--accent);color:var(--bg);font:700 1.0625rem/1.15 var(--display);padding:1rem;rotate:7deg;justify-self:start}`, rotated: `@media(min-width:1100px){.hero{position:relative}.hero::before{content:attr(data-label);position:absolute;left:.6rem;bottom:2rem;writing-mode:vertical-rl;rotate:180deg;font:500 .8125rem/1 var(--mono);color:var(--muted)}}`, labels: `.tag{display:block;font:500 .8125rem/1.4 var(--mono);color:var(--muted);margin-bottom:.6rem}`, caption: `.cap{position:absolute;left:0;bottom:0;background:var(--bg);font:italic .9375rem/1.4 var(--body);color:var(--text);padding:.35rem .8rem .2rem 0}`, datatable: `.items .n{font-family:var(--mono);font-size:var(--text-base)}` };
const MOTION = { still: `a,.btn,summary{transition:color .12s,background-color .12s}`, crisp: `.btn{transition:transform .14s ease-out,box-shadow .14s ease-out}`, gentle: `.btn{transition:background-color .2s ease}@media(prefers-reduced-motion:no-preference){.hero>*{animation:up .4s ease-out backwards}.hero>*:nth-child(2){animation-delay:.06s}.hero>*:nth-child(3){animation-delay:.12s}@keyframes up{from{opacity:0;transform:translateY(8px)}}}`, bouncy: `.btn{transition:transform .25s cubic-bezier(.3,1.6,.5,1)}.btn:active{transform:scale(.97)}` };
const RAMP = (d) => d.type.steps.map((s) => `--text-${s.name}:${s.clamp}`).join(";");

/** All the CSS of one page. Written out in full, so nobody has to install anything to change it. */
export function pageCss(d, base = "") {
  const k = inks(d), r = d.shape.radius.map((x) => (parseFloat(x) ? x : "0px")), same = k.lead === k.other, fam = [...new Set([d.pairing.d, d.pairing.b, d.pairing.m])], caps = ["brutal", "industrial", "civic"].includes(d.temperament) && !/Mono/.test(d.pairing.d), gap = { compact: "clamp(2rem,4vw,3.5rem)", airy: "clamp(3.5rem,9vw,8rem)" }[d.density] || "clamp(2.75rem,6vw,5.5rem)";
  const narrow = /Anton|Condensed|Shoulders/.test(d.pairing.d), broad = /Unbounded|Syne|Martian|Space Mono|JetBrains|Abril|Epilogue/.test(d.pairing.d);
  return `${fam.map((f) => face(f, base)).join("\n")}
:root{color-scheme:${d.ground.id === "light" ? "light dark" : d.ground.id === "dark" ? "dark" : "light"};${vars(k.lead)};--display:"${d.pairing.d}",${generic(d.pairing.d)};--body:"${d.pairing.b}",${generic(d.pairing.b)};--mono:"${d.pairing.m}",ui-monospace,monospace;${RAMP(d)};--h1:${broad ? "var(--text-2xl)" : narrow ? "clamp(3.25rem,9vw,8.5rem)" : "clamp(2.6rem,6.2vw,6rem)"};--r1:${r[0]};--r2:${r[1]};--r3:${r[2]};--gap:${gap};--side:clamp(1.25rem,4vw,4rem)}${same ? "" : `\n@media(prefers-color-scheme:dark){:root{${vars(k.other)}}}`}
${BASE}${caps ? "h1,h2,.top .name{text-transform:uppercase;letter-spacing:-.01em;line-height:.95}" : ""}
@media(min-width:800px){${LAYOUT[d.layout.id] || ""}}
${[SURFACE[d.surface.id], SIGN[d.signature.id], MOTION[d.motion.id]].filter(Boolean).join("\n")}`;
}

const TELL = "Write this part yourself.";
/** Builds the page. content is optional: name, headline, text, button, items [[title, line]], questions [[q, a]]. */
export function buildPage(args, base = "https://notatemplate.dev") {
  const d = direction(args); if (d.error) return d;
  const was = copyFor(d.brief || "Something new"), given = args.content || {}, c = { name: given.name || args.name || was.name, head: given.headline || was.head, text: given.text || was.text, cta: given.button || was.cta, list: given.items?.length ? given.items.slice(0, 8).map((x) => [String(x[0] ?? x.title ?? ""), String(x[1] ?? x.text ?? "")]) : was.list, qa: given.questions?.length ? given.questions.slice(0, 10).map((x) => [String(x[0] ?? x.q ?? ""), String(x[1] ?? x.a ?? "")]) : null };
  const k = inks(d), S = d.signature.id, L = d.layout.id, old = museum(args, d, base), pic = (n, label) => `<div class="art">${old ? old.img(n, n < 2) : art([d.seed, d.temperament, L, c.name, n].join(), k.paint)}${S === "caption" ? `<span class="cap">Fig. ${n + 1}. ${esc(label)}</span>` : ""}</div>`;
  const numbered = ["numerals", "datatable"].includes(S) || ["index", "timetable", "timeline"].includes(L), tag = (t) => (S === "labels" ? `<span class="tag">${esc(t)}</span>` : ""), stamp = S === "stamp" || S === "sticker" ? `<span class="stamp" aria-hidden="true">${esc(c.list[0][1])}</span>` : "";
  const hero = (to) => `<section class="hero"${S === "rotated" ? ` data-label="${esc(c.name)}"` : ""}><div class="head"><h1>${S === "underline" ? `<span>${esc(c.head)}</span>` : esc(c.head)}</h1>${tag(c.name)}</div><div class="intro"><p>${esc(c.text)}</p><a class="btn" href="#${to}">${esc(c.cta)}</a>${stamp}</div>${pic(0, c.name)}</section>`;
  const items = `<ul class="items" id="more">${c.list.map(([a, b], i) => `<li><h2 class="h3">${esc(a)}</h2><p>${esc(b)}</p>${numbered ? `<span class="n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>` : ""}</li>`).join("")}</ul>`;
  const grid = (title, n) => `<section id="more"><h2>${title}</h2><br><ul class="grid">${Array.from({ length: n }, (_, i) => { const [a, b] = c.list[i % c.list.length]; return `<li>${pic(i + 2, a)}<h3>${esc(i < c.list.length ? a : `Item ${i + 1}`)}</h3><span>${esc(i < c.list.length ? b : TELL)}</span></li>`; }).join("")}</ul></section>`;
  const story = `<section class="story" id="about"><div class="prose"><h2>${esc(c.list[0][0])}</h2>${tag("About")}<p>${esc(c.list.map(([a, b]) => `${a}: ${b[0]?.toLowerCase() || ""}${b.slice(1)}`).join(". "))}.</p><p>${TELL} Two paragraphs is plenty: what makes it different, and how it works for the person reading.</p></div>${pic(1, c.list[0][0])}</section>`;
  const qa = c.qa || [["What does it cost?", TELL + " Put the real number first."], ["How long does it take?", TELL], ["What if I change my mind?", TELL]];
  const faq = `<section class="faq" id="questions"><h2>Questions</h2><div>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>`;
  const close = `<section class="close" id="contact"><h2>${esc(c.cta)}</h2><p>${TELL} Say what happens after the click.</p><a class="btn" href="mailto:you@example.com">${esc(c.cta)}</a></section>`;
  const prose = `<section class="story" id="more"><article class="prose"><h2>${esc(c.list[0][0])}</h2><p>${esc(c.text)}</p><p>${TELL}</p><h2>${esc(c.list[1]?.[0] || "Next")}</h2><p>${esc(c.list[1]?.[1] || TELL)}. ${TELL}</p></article>${pic(1, c.list[0][0])}</section>`;
  const main = {
    shop: () => hero("more") + grid("In the shop", 6) + faq + close, portfolio: () => hero("more") + grid("Work", 6) + story + close, blog: () => hero("more") + prose + grid("More to read", 3) + close, docs: () => hero("more") + `<section>${items}</section>` + prose + faq,
    app: () => `<section><h1 style="font-size:var(--text-xl)">${esc(c.name)}</h1><br>${items}</section><section id="more"><h2>Everything</h2><br><div class="wide"><table><thead><tr><th scope="col">Name</th><th scope="col">Detail</th><th scope="col">Action</th></tr></thead><tbody>${c.list.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td><a href="#edit">Edit ${esc(a.toLowerCase())}</a></td></tr>`).join("")}</tbody></table></div></section><section class="story" id="edit"><form class="prose" action="#" method="post"><h2>Add one</h2><div><label for="f1">Name</label><input id="f1" name="item" required></div><div><label for="f2">Detail</label><input id="f2" name="detail" autocomplete="off"></div><div><button class="btn">Save</button></div></form><div class="prose"><h2>Nothing here yet</h2><p>This is what people see first, on day one, with no data. ${TELL}</p></div></section>`,
  }[d.kind] || (() => hero("more") + `<section>${items}</section>` + story + faq + close);
  const body = main().replace(/<section>(<ul class="items" id="more">[\s\S]*?<\/ul>)<\/section>/, (_, u) => u.replace('<ul class="items" id="more">', '<section class="band" aria-label="At a glance"><ul class="items" id="more">') + "</section>");
  const nav = [["#more", d.kind === "shop" ? "Shop" : "What we do"], ...(/id="about"/.test(body) ? [["#about", "About"]] : []), ...(/id="questions"/.test(body) ? [["#questions", "Questions"]] : []), ...(/id="contact"/.test(body) ? [["#contact", "Contact"]] : [])];
  const css = pageCss(d, base) + (old && ["index", "deck", "catalog", "timetable"].includes(L) ? "\n.hero .art{display:block;grid-column:1/-1;grid-row:auto;aspect-ratio:21/9}" : "");
  let seen = 0; const once = body.replace(/ id="more"/g, (m) => (seen++ ? "" : m));
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.name)}: ${esc(c.head)}</title>
<meta name="description" content="${esc(c.text)}">
<!-- Not A Template, seed ${esc(d.seed)}. The fonts load from notatemplate.dev: copy the files next to this page before you launch. -->
<style>
${css}
</style>
</head>
<body class="L-${L}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="name" href="#main">${esc(c.name)}</a><nav aria-label="Main">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav></header>
<main id="main">
${once.replace(/<\/section><section/g, "</section>\n<section")}
</main>
<footer class="foot"><p>${esc(c.name)}</p>${old && main ? old.thanks() : ""}<a href="#main">Back to the top</a></footer>
</body>
</html>
`;
  return { html, d, copy: c };
}

/** A deck of slides in the same design. Arrow keys work, and so does printing it to PDF. */
export function buildSlides(args, base = "https://notatemplate.dev") {
  const d = direction(args); if (d.error) return d;
  const was = copyFor(d.brief || "Something new"), g = args.content || {}, c = { name: g.name || was.name, head: g.headline || was.head, text: g.text || was.text, list: g.items?.length ? g.items.slice(0, 12).map((x) => [String(x[0] ?? ""), String(x[1] ?? "")]) : was.list }, k = inks(d), old = museum(args, d, base), pic = (n) => `<div class="art">${old ? old.img(n, true) : art([d.seed, d.temperament, d.layout.id, c.name, n].join(), k.paint)}</div>`;
  const slides = [`<section class="half"><div><h1>${esc(c.head)}</h1><p>${esc(c.name)}</p></div>${pic(0)}</section>`, `<section class="say"><p class="big">${esc(c.text)}</p></section>`, ...c.list.map(([a, b], i) => (i % 2 ? `<section class="half flip">${pic(i + 1)}<div><h2>${esc(a)}</h2><p>${esc(b)}</p></div></section>` : `<section class="loud"><h2>${esc(a)}</h2><p>${esc(b)}</p></section>`)), `<section><h2>All of it</h2><ul class="items">${c.list.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join("")}</ul></section>`, `<section class="say"><p class="big">Questions?</p><p>${esc(c.name)}</p></section>`];
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.name)}: ${esc(c.head)}</title>
<style>
${pageCss(d, base)}
html{scroll-snap-type:y mandatory}main>section{min-height:100dvh;scroll-snap-align:start;position:relative!important;padding:clamp(1.5rem,6vw,6rem);display:grid;align-content:center;gap:2rem;border-radius:0;background:var(--bg);color:var(--text);margin:0;border:0;width:auto}main{width:auto;margin:0;display:block}body{display:block;background:var(--bg)}h1{font-size:clamp(2.75rem,7vw,7rem)}h2{font-size:clamp(2.25rem,5vw,5rem)}main p{font-size:clamp(1.25rem,2.2vw,2rem);max-width:30em}.big{font:700 clamp(2rem,5vw,4.75rem)/1.1 var(--display);max-width:18em;text-wrap:balance}.half>div{display:grid;gap:1.5rem;align-content:center}main>section.loud{background:var(--brand);color:var(--on-brand)}@media(min-width:800px){.half{grid-template-columns:1fr 1fr}.half .art{aspect-ratio:auto;min-height:60vh}}@media print{@page{size:1600px 900px;margin:0}main>section{height:900px;break-after:page;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
</head>
<body>
<main id="main" tabindex="-1">
${slides.join("\n")}
</main>
<script>
addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowDown:1,PageDown:1," ":1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(!d)return;e.preventDefault();const s=[...document.querySelectorAll("main>section")],i=Math.round(scrollY/innerHeight)+d;s[Math.max(0,Math.min(s.length-1,i))].scrollIntoView()});
</script>
</body>
</html>
`;
  return { html, d, copy: c, slides: slides.length };
}
export { SAFE, slugs };
