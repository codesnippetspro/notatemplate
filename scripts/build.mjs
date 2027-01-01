import { copyFileSync } from "node:fs";
import { buildSync } from "esbuild";
for (const f of ["app.js", "pad.js", "specimen.js", "compare.js", "check.js", "prefs.js", "studio.js", "screens.js", "extras.js", "theme.js"]) copyFileSync(`src/client/${f}`, `public/${f}`);
// The moving robot. Only the contact page loads it.
buildSync({ entryPoints: ["src/client/nat3d.js"], outfile: "public/nat3d.js", bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "eof", logLevel: "error" });
