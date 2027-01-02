import { copyFileSync } from "node:fs";
import { buildSync } from "esbuild";
for (const f of ["app.js", "pad.js", "specimen.js", "compare.js", "check.js", "prefs.js", "studio.js", "screens.js", "pack.js", "ask.js", "board.js", "live.js", "kit.js", "pictures.js", "account.js", "member.js", "extras.js", "theme.js"]) copyFileSync(`src/client/${f}`, `public/${f}`);
// The moving robot. Only the contact page loads it.
buildSync({ entryPoints: ["src/client/nat3d.js"], outfile: "public/nat3d.js", bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "eof", logLevel: "error" });
// The design engine for the browser. Only the brand kit and the board load it.
buildSync({ entryPoints: ["src/client/engine-entry.js"], outfile: "public/engine.js", bundle: true, minify: true, format: "esm", target: "es2022", loader: { ".json": "json" }, logLevel: "error" });
