// Copies the latin WOFF2 files for every pairing out of the Fontsource packages.
// Usage: node scripts/fonts.mjs <folder containing node_modules>
import { readdirSync, copyFileSync, writeFileSync, existsSync, mkdirSync, statSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PAIRINGS } from "../src/engine/data.js";
const root = process.argv[2], out = "public/fonts", manifest = {};
mkdirSync(out, { recursive: true });
const slug = (f) => f.toLowerCase().replace(/ /g, "-");
for (const fam of [...new Set(PAIRINGS.flatMap((p) => [p.d, p.b, p.m]))].sort()) {
  const s = slug(fam), v = join(root, "node_modules/@fontsource-variable", s), st = join(root, "node_modules/@fontsource", s), files = [];
  if (existsSync(v)) {
    const all = readdirSync(join(v, "files")), css = readFileSync(join(v, "index.css"), "utf8");
    const wide = fam === "Archivo" && all.find((f) => f === `${s}-latin-wdth-normal.woff2`);
    const f = wide || all.find((x) => x === `${s}-latin-wght-normal.woff2`);
    if (f) files.push([join(v, "files", f), `${s}.woff2`, (css.match(/font-weight:\s*(\d+ \d+)/) || [, "400 700"])[1], wide ? "62% 125%" : undefined]);
  } else if (existsSync(st)) {
    const all = readdirSync(join(st, "files"));
    const have = [400, 700].filter((w) => all.includes(`${s}-latin-${w}-normal.woff2`));
    for (const w of have) files.push([join(st, "files", `${s}-latin-${w}-normal.woff2`), `${s}-${w}.woff2`, have.length === 1 ? "400" : String(w)]);
  }
  if (!files.length) { console.log("MISSING", fam); continue; }
  manifest[fam] = files.map(([from, to, weight, stretch]) => { copyFileSync(from, join(out, to)); return { file: to, weight, ...(stretch ? { stretch } : {}) }; });
}
writeFileSync("src/site/fonts.json", JSON.stringify(manifest, null, 1));
const total = readdirSync(out).reduce((n, f) => n + statSync(join(out, f)).size, 0);
console.log(Object.keys(manifest).length, "families,", readdirSync(out).length, "files,", Math.round(total / 1024), "KB");
