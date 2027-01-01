// Gets a public web page because somebody asked us to look at it. Nothing private, nothing huge, nothing kept.
const LIMIT = 1_500_000, AGENT = "NotATemplate/1.0 (+https://notatemplate.dev/docs)";
/** Only ordinary public web addresses. Everything that smells of an internal network is out. */
export function publicUrl(input) {
  let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`); } catch { return null; }
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!/^https?:$/.test(u.protocol) || u.port || u.username || u.password) return null;
  if (!h.includes(".") || h.startsWith("[") || /^[\d.]+$/.test(h) || /^0x/.test(h) || /(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|example|onion|arpa)$/.test(h)) return null;
  u.hash = ""; return u;
}
async function grab(url, types, limit, self) {
  let u = publicUrl(url); const stop = AbortSignal.timeout(8000);
  for (let hop = 0; hop < 5; hop++) {
    if (!u) return { error: "That address isn't a public web page." }; if (u.hostname === self) return { error: "That's us. Pick another page, or read the source on GitHub." };
    let r; try { r = await fetch(u.href, { redirect: "manual", signal: stop, headers: { "user-agent": AGENT, accept: types } }); } catch { return { error: "We couldn't reach that page." }; }
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) { u = publicUrl(new URL(r.headers.get("location"), u).href); continue; }
    if (!r.ok) return { error: `That page answered with ${r.status}, so there was nothing to read.` };
    if (!new RegExp(types.includes("css") ? "css|text/plain" : "html|xml").test(r.headers.get("content-type") || "")) return { error: "That address isn't a web page." };
    const reader = r.body.getReader(), parts = []; let size = 0;
    try { for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); if ((size += value.length) > limit) { await reader.cancel(); break; } } } catch { return { error: "The page stopped halfway." }; }
    const all = new Uint8Array(size); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
    return { url: u.href, text: new TextDecoder().decode(all) };
  }
  return { error: "That address keeps sending us somewhere else." };
}
/** The page and its style sheets, up to six of them. */
export async function fetchPage(url, self) {
  const page = await grab(url, "text/html,application/xhtml+xml", LIMIT, self); if (page.error) return page;
  const links = [...page.text.matchAll(/<link\b[^>]{0,1000}>/gi)].map((m) => m[0]).filter((l) => /rel\s*=\s*["']?[^"'>]*stylesheet/i.test(l)).map((l) => (l.match(/href\s*=\s*["']?([^"'\s>]+)/i) || [])[1]).filter(Boolean).slice(0, 6);
  const css = await Promise.all(links.map((l) => { try { return grab(new URL(l.replace(/&amp;/g, "&"), page.url).href, "text/css,*/*;q=.1", 600_000, self); } catch { return {}; } }));
  return { url: page.url, html: page.text, css: css.map((c) => c.text || "").join("\n"), sheets: css.filter((c) => c.text).length };
}
