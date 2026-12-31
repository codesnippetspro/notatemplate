import { copyFileSync } from "node:fs";
for (const f of ["app.js", "pad.js", "specimen.js"]) copyFileSync(`src/client/${f}`, `public/${f}`);
