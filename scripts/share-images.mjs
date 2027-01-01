// Draws the 1200x630 share image for every comparison. Needs Chrome: CHROME=/path node scripts/share-images.mjs
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { TOOLS } from "../src/site/compare.js";
import { artSvg } from "../src/site/compare-pages.js";
const pub = resolve("public"), tmp = resolve(".share"), chrome = process.env.CHROME || "google-chrome"; mkdirSync(tmp, { recursive: true }); mkdirSync(pub + "/brand/vs", { recursive: true });
const grid = "repeating-linear-gradient(90deg,rgba(243,247,232,.16) 0 1px,transparent 1px 100px),repeating-linear-gradient(0deg,rgba(243,247,232,.16) 0 1px,transparent 1px 100px),#12564a";
for (const [slug, title, art] of [["all", "Design tools for AI agents, compared", "loupe"], ...TOOLS.map((t) => [t.slug, `vs ${t.name}`, t.art])]) {
  writeFileSync(`${tmp}/x.html`, `<meta charset="utf-8"><style>@font-face{font-family:F;src:url(${pub}/fonts/familjen-grotesk.woff2);font-weight:400 700}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:#f3f7e8;font:700 ${title.length > 24 ? 78 : title.length > 15 ? 98 : 116}px/1 F;letter-spacing:-.045em;background:${grid}}p{position:absolute;left:64px;top:160px;margin:0;width:560px}.l{position:absolute;left:58px;top:50px;height:64px}.b{position:absolute;left:64px;bottom:52px;font-size:34px;letter-spacing:-.03em}.c{position:absolute;right:50px;top:38px;width:440px;height:330px;background:#eef3ea;border-radius:18px;rotate:2deg;box-shadow:0 18px 30px -12px rgba(0,20,14,.6)}.c svg{width:100%}img.n{position:absolute;right:60px;bottom:-36px;width:420px}</style><img class="l" src="${pub}/brand/logo-dark.svg"><p>${title.replace(/'/g, "\u2019")}</p><div class="b">By mostly human<span style="color:#fc8e11">.</span></div><div class="c">${artSvg(art)}</div><img class="n" src="${pub}/brand/nat-compare.png">`);
  execFileSync(chrome, ["--headless=new", "--no-sandbox", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=1200,630", "--virtual-time-budget=2000", `--screenshot=${tmp}/x.png`, `file://${tmp}/x.html`], { stdio: "ignore" });
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=84,optimize=True,progressive=True)", `${tmp}/x.png`, `${pub}/brand/vs/${slug}.jpg`]);
}
rmSync(tmp, { recursive: true });
