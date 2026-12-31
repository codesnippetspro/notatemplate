import { copyFileSync } from "node:fs";
for (const f of ["app.js", "kit.js", "outfits.js", "specimen.js"]) copyFileSync(`src/client/${f}`, `public/${f}`);
