// Shorthand for writing animations down. & is the class, @@ the keyframes, :H is hovered or reached by keyboard.
const EASE = { $out: "cubic-bezier(.2, .8, .2, 1)", $spring: "cubic-bezier(.3, 1.4, .5, 1)", $both: "cubic-bezier(.7, 0, .2, 1)" };
const expand = (t, id) => t.replace(/&(?!\w+;|#)/g, "." + id).replace(/:H/g, ":is(:hover, :focus-visible)").replace(/:G/g, ":is(:hover, :focus-within)").replace(/@@/g, id).replace(/\$(out|spring|both)\b/g, (m) => EASE[m]);
/** One rule per line, a space where a person would put one. */
const neat = (css) => { let d = 0, o = "", line = "", par = 0; const put = () => { if (line.trim()) o += "  ".repeat(d) + line.trim() + "\n"; line = ""; }; const simple = (i) => { const c = css.indexOf("}", i), n = css.indexOf("{", i + 1); return n < 0 || c < n; }; let flat = false;
  for (let i = 0; i < css.length; i++) { const c = css[i]; if (c === "(") par++; if (c === ")") par--; if (c === "{") { if (simple(i)) { flat = true; line = line.trim() + " { "; } else { line = line.trim() + " {"; put(); d++; } } else if (c === "}") { if (flat) { line = line.trimEnd(); line += (/;$/.test(line) ? "" : ";") + " }"; flat = false; put(); } else { put(); d--; line = "}"; put(); } } else if (c === ";" && !par) line += flat ? "; " : ";"; else if (c === ":" && flat && !par && !/:\s*$/.test(line)) line += ": "; else line += c; }
  put(); return o.trim(); };
export const box = '<div class="& block"></div>', say = (t) => `<div class="&">${t}</div>`, btn = (t) => `<button class="&">${t}</button>`, link = (t) => `<a class="&" href="#">${t}</a>`, pic = '<div class="& frame"><div class="photo"></div></div>';
export const words = (t, tag = "p") => `<${tag} class="&">${t.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ")}</${tag}>`;
export const letters = (t, tag = "p") => `<${tag} class="&" aria-label="${t}">${[...t].map((w, i) => `<span aria-hidden="true" style="--i:${i}">${w === " " ? "&nbsp;" : w}</span>`).join("")}</${tag}>`;
export const svg = (d, label) => `<button class="&" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></button>`;
export const group = (g, list) => list.map(([id, name, use, html, css]) => [id, name, g, use, html.replace(/(class=")&/g, `$1${id}`), neat(expand(css, id))]);
