// Puts a change made in the browser back into the source code. Pure functions: files in, files out. bin/live.mjs does the reading and writing.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), squash = (s) => s.replace(/\s+/g, " ").trim();
const ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\u00a0": "&nbsp;", "\u2019": "&rsquo;", "'": "&#39;", '"': "&quot;" };
const isCss = (f) => /\.(css|scss|sass|less|pcss)$/i.test(f), isJsx = (f) => /\.(jsx|tsx|js|ts|mdx)$/i.test(f);
export const SOURCES = /\.(html?|css|scss|less|pcss|jsx|tsx|js|ts|mdx?|vue|svelte|astro|php|twig|erb|haml|blade\.php|liquid|njk|hbs|ejs|md|json|yml|yaml|toml)$/i;

// Which properties a Tailwind class is about, so the old one goes when the new one comes.
const COLOR = "(?:\\[(?:#|rgb|hsl|oklch|var)[^\\]]*\\]|[a-z]+-\\d{2,3}(?:/\\d+)?|white|black|transparent|current|inherit|(?:brand|primary|secondary|accent|muted|foreground|background)(?:-[a-z]+)*)", SIZE = "(?:\\[(?:\\d|\\.|clamp|calc|min|max)[^\\]]*\\]|xs|sm|base|lg|xl|\\dxl)";
const TW = {
  "font-size": ["text-", new RegExp(`^text-${SIZE}(?:/\\S+)?$`)], "font-weight": ["font-", /^font-(?:\[\d+\]|thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/], "line-height": ["leading-", /^leading-/], "letter-spacing": ["tracking-", /^tracking-/], color: ["text-", new RegExp(`^text-${COLOR}$`)], "background-color": ["bg-", new RegExp(`^bg-${COLOR}$`)], "border-radius": ["rounded-", /^rounded(?:-(?!(?:[tblrse]{1,2})(?:-|$))\S+)?$/], padding: ["p-", /^p[xy]?-/], "padding-block": ["py-", /^py-/], "padding-inline": ["px-", /^px-/], "margin-block": ["my-", /^my-/], gap: ["gap-", /^gap-(?![xy]-)/], "max-width": ["max-w-", /^max-w-/], "box-shadow": ["shadow-", /^shadow(?:-|$)/], "text-align": ["text-", /^text-(?:left|center|right|justify|start|end)$/, (v) => `text-${v}`], "text-transform": ["", /^(?:uppercase|lowercase|capitalize|normal-case)$/, (v) => (v === "none" ? "normal-case" : v)], border: ["border-", /^border(?:-(?:\d|\[|[a-z]+-\d).*)?$/, (v) => `[border:${v.replace(/\s+/g, "_")}]`],
};
/** Does this list of classes look like Tailwind? */
export const isTailwind = (cls) => cls.split(/\s+/).filter((c) => /^(?:[a-z0-9-]+:)*-?(?:p|m|px|py|pt|pb|pl|pr|mx|my|mt|mb|text|bg|font|rounded|flex|grid|gap|w|h|max-w|min-h|items|justify|border|shadow|leading|tracking|space|inline|block|hidden|absolute|relative)(?:-[\w./[\]#%(),-]+)?$/.test(c)).length >= 2;
export function tailwind(cls, css) { let list = cls.split(/\s+/).filter(Boolean); for (const [k, v] of Object.entries(css)) { const t = TW[k]; if (t) { list = list.filter((c) => !t[1].test(c)); list.push(t[2] ? t[2](v) : `${t[0]}[${v.replace(/\s+/g, "_")}]`); } else { list = list.filter((c) => !c.startsWith(`[${k}:`)); list.push(`[${k}:${v.replace(/\s+/g, "_")}]`); } } return list.join(" "); }

const lineOf = (s, i) => s.slice(0, i).split("\n").length, swap = (files, file, at, len, next) => ({ file, line: lineOf(files[file], at), before: files[file], after: files[file].slice(0, at) + next + files[file].slice(at + len), old: files[file].slice(at, at + len), new: next });
/** Every place a piece of text shows up, allowing for line breaks and entities. */
function places(files, text) {
  const words = squash(text).split(" ").map((w) => [...w].map((c) => (ENT[c] ? `(?:${esc(c)}|${ENT[c]}${c === "\u2019" || c === "'" ? "|&apos;|&#x27;|\u2019|'" : ""})` : esc(c))).join("")); if (!words[0]) return [];
  const re = new RegExp(words.join("(?:\\s|&nbsp;|\\{\" \"\\})+"), "g"), out = [];
  for (const [file, s] of Object.entries(files)) { if (isCss(file)) continue; for (const m of s.matchAll(re)) { out.push({ file, at: m.index, len: m[0].length }); if (out.length > 60) return out; } } return out;
}
/** How likely is it that this spot is the element somebody pointed at? */
const score = (s, at, hint) => { const near = s.slice(Math.max(0, at - 500), at), open = near.slice(Math.max(0, near.lastIndexOf("<"))); let n = 0; if (hint.tag && new RegExp(`^<${esc(hint.tag)}\\b`, "i").test(open)) n += 3; for (const c of (hint.classes || "").split(/\s+/).filter(Boolean)) if (near.includes(c)) n += 1; if (hint.id && near.includes(hint.id)) n += 4; if (/>\s*$/.test(open) || /["'`]\s*$/.test(near)) n += 1; return n; };
const best = (list, files, hint) => { const r = list.map((p) => ({ ...p, n: score(files[p.file], p.at, hint) })).sort((a, b) => b.n - a.n); return r.length < 2 || r[0].n > r[1].n ? r.slice(0, 1) : r.filter((x) => x.n === r[0].n); };
const pickAsk = (files, list) => ({ choose: list.slice(0, 8).map((p) => ({ file: p.file, at: p.at, line: lineOf(files[p.file], p.at), text: squash(files[p.file].slice(Math.max(0, p.at - 50), p.at + 70)) })) });
const chosen = (files, list, pick) => (pick ? list.filter((p) => p.file === pick.file && p.at === pick.at) : list);

export function editText(files, { from, to, hint = {}, pick }) {
  let list = chosen(files, places(files, from), pick); if (!list.length) return { error: "We couldn't find those words in the code. They may come from a database." }; list = pick ? list.slice(0, 1) : best(list, files, hint); if (list.length > 1) return pickAsk(files, list);
  const { file, at, len } = list[0], before = files[file][at - 1], quoted = /["'`]/.test(before) && files[file][at + len] === before; let t = squash(to);
  if (/\.json$/i.test(file)) t = JSON.stringify(t).slice(1, -1); else if (quoted) t = t.replaceAll("\\", "\\\\").replaceAll(before, `\\${before}`).replaceAll("${", "\\${"); else { t = t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"); if (isJsx(file) || /\.(svelte|astro)$/i.test(file)) t = t.replaceAll("{", "&#123;").replaceAll("}", "&#125;"); else if (/\.vue$/i.test(file)) t = t.replaceAll("{{", "&#123;&#123;"); }
  return swap(files, file, at, len, t);
}

// Opening tags that carry exactly these classes.
function tags(files, hint) {
  const cls = squash(hint.classes || ""), out = [];
  for (const [file, s] of Object.entries(files)) { if (isCss(file) || /\.(json|ya?ml|toml)$/i.test(file)) continue; if (!cls && !hint.id) break;
    const re = cls ? new RegExp(`(class(?:Name)?\\s*=\\s*\\{?\\s*)(["'\`])(\\s*${cls.split(" ").map(esc).join("\\s+")}\\s*)\\2`, "g") : new RegExp(`\\bid\\s*=\\s*(["'])${esc(hint.id)}\\1()()`, "g");
    for (const m of s.matchAll(re)) { const open = s.lastIndexOf("<", m.index); if (open < 0 || m.index - open > 1500) continue; if (hint.tag && !new RegExp(`^<(?:${esc(hint.tag)}\\b|[A-Z]|motion\\.)`, "i").test(s.slice(open, open + 60))) continue; out.push({ file, at: open, cls: cls ? [m.index + m[1].length + 1, m[3].length] : null, attr: m.index, len: 1 }); if (out.length > 60) return out; } }
  return out;
}
const close = (s, at) => { let q = "", b = 0; for (let i = at; i < Math.min(s.length, at + 4000); i++) { const c = s[i]; if (q) { if (c === q) q = ""; } else if (/["'`]/.test(c)) q = c; else if (c === "{") b++; else if (c === "}") b--; else if (c === ">" && b <= 0 && s[i - 1] !== "=") return s[i - 1] === "/" ? i - 1 : i; } return -1; };
const camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function inline(s, at, file, css) {
  const end = close(s, at); if (end < 0) return null; const tag = s.slice(at, end), jsx = isJsx(file) && !/\sclass=/.test(tag);
  if (jsx) { const m = tag.match(/style\s*=\s*\{\{([\s\S]*?)\}\}/), old = m ? m[1].split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => x && !Object.keys(css).some((k) => x.startsWith(camel(k) + ":"))) : [], next = `style={{ ${[...old, ...Object.entries(css).map(([k, v]) => `${camel(k)}: ${JSON.stringify(v)}`)].join(", ")} }}`; return m ? [at + m.index, m[0].length, next] : [at + tag.trimEnd().length, 0, ` ${next}`]; }
  const m = tag.match(/\sstyle\s*=\s*"([^"]*)"/), old = m ? m[1].split(";").map((x) => x.trim()).filter((x) => x && !Object.keys(css).includes(x.split(":")[0].trim())) : [], next = ` style="${[...old, ...Object.entries(css).map(([k, v]) => `${k}: ${v.replaceAll('"', "'")}`)].join("; ")}"`; return m ? [at + m.index, m[0].length, next] : [at + tag.trimEnd().length, 0, next];
}
/** Changes the declarations in the one rule with this selector. */
function rule(files, selector, css) {
  const re = new RegExp(`(^|[}\\s;>/])(${squash(selector).split(/\s*([>+~,])\s*|\s+/).filter(Boolean).map((x) => (/^[>+~,]$/.test(x) ? `\\s*${esc(x)}\\s*` : esc(x))).join("\\s*")})\\s*\\{`, "g"), out = [];
  for (const [file, s] of Object.entries(files)) { if (!isCss(file) && !/\.(html?|vue|svelte|astro|php)$/i.test(file)) continue; for (const m of s.matchAll(re)) { const open = m.index + m[0].length; let depth = 1, i = open; while (i < s.length && depth) { if (s[i] === "{") depth++; else if (s[i] === "}") depth--; i++; } const before = s.slice(0, m.index), inMedia = (before.match(/\{/g) || []).length > (before.match(/\}/g) || []).length && /@(media|container|supports)[^{}]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*$/.test(before); if (!inMedia) out.push({ file, open, end: i - 1 }); } }
  if (out.length !== 1) return null; const { file, open, end } = out[0], s = files[file]; let body = s.slice(open, end); const multi = body.includes("\n"), pad = multi ? (body.match(/\n([ \t]+)\S/) || ["", "  "])[1] : " ", flat = (b) => { const n = b.search(/[^{};]*\{/); return n < 0 ? b.length : n; };
  for (const [k, v] of Object.entries(css)) { const top = body.slice(0, flat(body)), all = k === "background-color" && !/background-color\s*:/.test(top) && top.match(/(^|[;\s{])(background\s*:\s*)([^;}]+)/); if (all && !/url\(|gradient|\s\S/.test(all[3].trim())) { const at = all.index + all[1].length + all[2].length; body = body.slice(0, at) + v + body.slice(at + all[3].trimEnd().length); continue; } const d = new RegExp(`(^|[;\\s{])(${esc(k)}\\s*:\\s*)([^;}]+)`), m = top.match(d); if (m) { const at = m.index + m[1].length + m[2].length; body = body.slice(0, at) + v + body.slice(at + m[3].trimEnd().length); } else { const t = top.trimEnd(), need = t && !/[;{]$/.test(t) ? ";" : ""; body = t + need + (multi ? `\n${pad}` : " ") + `${k}: ${v};` + (body.slice(t.length) || (multi ? "\n" : " ")); } }
  return swap(files, file, open, end - open, body);
}
/** css is { property: value }. everywhere changes the rule, otherwise only this one element changes. */
export function editStyle(files, { css, hint = {}, selector, everywhere = true, pick }) {
  css = Object.fromEntries(Object.entries(css).filter(([k, v]) => /^[a-z-]{2,40}$/.test(k) && typeof v === "string" && v.length < 300 && !/[{};<>]|url\(|expression|\/\*/i.test(v))); if (!Object.keys(css).length) return { error: "There's nothing to change." };
  const tw = isTailwind(hint.classes || ""); if (everywhere && selector && !tw && !pick) { const r = rule(files, selector, css); if (r) return { ...r, how: "rule" }; }
  let list = chosen(files, tags(files, hint), pick); if (!list.length && hint.text) list = chosen(files, places(files, hint.text).map((p) => ({ ...p, at: files[p.file].lastIndexOf("<", p.at) })).filter((p) => p.at >= 0 && new RegExp(`^<(?:${esc(hint.tag || "")}\\b|[A-Z])`, "i").test(files[p.file].slice(p.at, p.at + 60))), pick);
  if (!list.length) return { error: "We couldn't find this element in the code. Copy the change for your agent instead." };
  if (list.length > 1 && !pick && hint.text) { const t = squash(hint.text).slice(0, 60), near = list.filter((p) => squash(files[p.file].slice(p.at, p.at + 1500).replace(/<[^>]+>/g, " ")).includes(t)); if (near.length) list = near; }
  if (pick) list = list.slice(0, 1); if (list.length > 1) return pickAsk(files, list);
  const p = list[0], s = files[p.file]; if (tw && p.cls) return { ...swap(files, p.file, p.cls[0], p.cls[1], tailwind(s.slice(p.cls[0], p.cls[0] + p.cls[1]), css)), how: "classes" };
  const r = inline(s, p.at, p.file, css); return r ? { ...swap(files, p.file, ...r), how: "element" } : { error: "That tag is written in a way we don't understand. Copy the change for your agent instead." };
}
