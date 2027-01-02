// Signing in, paying and saving. All of this only exists once the payment settings are there.
import { SITE } from "./config.js";
export const planOn = (env) => !!(env.STRIPE_KEY && env.STRIPE_PRICE && env.STRIPE_HOOK && env.MEMBER && env.EMAIL && env.CONTACT_FROM);
export const MEMBER_TURNS = 100, MEMBER_POT = 3_000_000; // AI turns a day, and the most one member can spend in a month, in millionths of a dollar
const COOKIE = "__Host-nat", hex = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const reply = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...extra } });
const member = (env, id) => env.MEMBER.get(env.MEMBER.idFromName(id));
const split = (s) => /^([0-9a-f]{32})[._]([0-9a-f]{48})$/.exec(s || "");
/** Who's asking? A cookie for people, a key for their agent. */
export async function whoIs(request, env) {
  if (!planOn(env)) return null; const bearer = /^Bearer nat_(.+)$/i.exec(request.headers.get("authorization") || ""), m = split(bearer ? bearer[1] : (request.headers.get("cookie") || "").match(/(?:^|;\s*)__Host-nat=([^;]+)/)?.[1]); if (!m) return null;
  const box = member(env, m[1]), state = await box.who(bearer ? "key" : "session", m[2]); return state ? { id: m[1], secret: m[2], box, ...state, agent: !!bearer } : null;
}
/** Members have their own purse, so the free one lasts longer for everybody else. */
export const purseOf = (me) => (me?.paid ? { address: me.id, turns: MEMBER_TURNS, budget: MEMBER_POT, pot: `m:${me.id}` } : null);

// ---- the payment company
async function stripe(env, path, body, method = body ? "POST" : "GET") {
  const flat = (o, at = "") => Object.entries(o).flatMap(([k, v]) => (v === undefined || v === null ? [] : typeof v === "object" ? flat(v, at ? `${at}[${k}]` : k) : [[at ? `${at}[${k}]` : k, String(v)]]));
  const r = await fetch(`${env.STRIPE_API || "https://api.stripe.com"}/v1/${path}`, { method, headers: { authorization: `Bearer ${env.STRIPE_KEY}`, "content-type": "application/x-www-form-urlencoded" }, ...(body ? { body: new URLSearchParams(flat(body)) } : {}) }), j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("stripe", path, r.status, j.error?.code || j.error?.type); throw new Error("stripe"); } return j;
}
const sub = (s) => ({ customer: typeof s.customer === "string" ? s.customer : s.customer?.id, subscription: s.id, status: s.status, until: (s.items?.data?.[0]?.current_period_end || s.current_period_end || 0) * 1000, ending: !!(s.cancel_at_period_end || s.cancel_at) });
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function signed(raw, header, key, now = Date.now()) {
  const parts = (header || "").split(",").map((p) => p.split("=")), t = parts.find(([k]) => k === "t")?.[1], v = parts.filter(([k]) => k === "v1").map(([, x]) => x); if (!t || !v.length || Math.abs(now / 1000 - Number(t)) > 300) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), want = [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${t}.${raw}`)))].map((b) => b.toString(16).padStart(2, "0")).join(""); return v.some((x) => same(x, want));
}
async function hook(env, raw, header) {
  if (!(await signed(raw, header, env.STRIPE_HOOK))) return reply({ error: "That signature isn't right." }, 400);
  const e = JSON.parse(raw), o = e.data?.object || {}, id = e.type?.startsWith("customer.subscription.") ? o.id : e.type === "checkout.session.completed" ? o.subscription : null; if (!id) return reply({ ok: true });
  const s = await stripe(env, `subscriptions/${encodeURIComponent(id)}`), who = s.metadata?.nat; if (!/^[0-9a-f]{32}$/.test(who || "")) return reply({ ok: true });
  const box = member(env, who), now = await box.state(); if (now.subscription && now.subscription !== s.id && now.paid && !["active", "trialing"].includes(s.status)) return reply({ ok: true }); // an old one ending, while a newer one runs
  await box.paid(sub(s)); return reply({ ok: true });
}

const letter = (link) => ({ subject: `Your key to ${SITE.name}`, text: `Hello,\n\nSomebody typed in this address to sign in at ${SITE.name}. If that was you, this opens the door:\n\n${link}\n\nIt works once, for 20 minutes. Wasn't it you? Then you can leave this alone. Nothing happens without the link.\n\n${SITE.name}, by ${SITE.company.name}\n${SITE.company.legal}, ${SITE.company.address}\n` });
const view = (me, env) => ({ email: me.email, paid: me.paid, status: me.status, until: me.until, ending: me.ending, saved: me.saved, key: me.key, price: env.PLAN_PRICE || "$9", turns: MEMBER_TURNS });

export async function account(request, env, path, base, readBody) {
  if (!planOn(env)) return null; const job = path.slice("/api/account/".length), raw = request.method === "POST" ? await readBody(request, 90_000) : "";
  if (raw === null) return reply({ error: "That's too large." }, 413);
  if (job === "payments") return request.method === "POST" ? hook(env, raw, request.headers.get("stripe-signature")) : reply({ error: "Use POST." }, 405);
  if (job === "me" && request.method === "GET") { const me = await whoIs(request, env); return me && !me.agent ? reply(view(me, env)) : reply({ error: "Nobody's signed in here." }, 401); }
  if (request.method !== "POST") return reply({ error: "Use POST." }, 405);
  // Only our own pages get to do this. Another site can't press the buttons for you.
  if (request.headers.get("origin") !== base || !/^application\/json/.test(request.headers.get("content-type") || "")) return reply({ error: "That didn't come from our own site." }, 403);
  let a; try { a = JSON.parse(raw || "{}"); } catch { return reply({ error: "Send JSON." }, 400); } if (!a || typeof a !== "object") a = {};
  if (job === "knock") {
    const email = String(a.email || "").trim().toLowerCase().slice(0, 200); if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(email)) return reply({ error: "That email address looks incomplete." }, 400);
    if (env.CONTACT_LIMIT && !(await env.CONTACT_LIMIT.limit({ key: `in:${request.headers.get("cf-connecting-ip") || "local"}` })).success) return reply({ error: "That's a lot of attempts. Please try again in a minute." }, 429);
    const id = (await hex(email)).slice(0, 32), s = await member(env, id).knock(); if (!s) return reply({ ok: true });
    try { await env.EMAIL.send({ to: email, from: { email: env.CONTACT_FROM, name: SITE.name }, ...letter(`${base}/account#in=${id}.${s}.${encodeURIComponent(email)}`) }); } catch (e) { console.error("sign-in mail failed", e?.message); return reply({ error: "We couldn't send the email. Please check the address, or try again later." }, 502); }
    return reply({ ok: true });
  }
  if (job === "enter") {
    const m = split(a.key), email = String(a.email || "").toLowerCase(); if (!m || (await hex(email)).slice(0, 32) !== m[1]) return reply({ error: "That link isn't complete. Ask for a new one." }, 400);
    const s = await member(env, m[1]).enter(m[2], email); return s ? reply({ ok: true }, 200, { "set-cookie": `${COOKIE}=${m[1]}.${s}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=5184000` }) : reply({ error: "That link has been used already, or it's older than 20 minutes. Ask for a new one." }, 400);
  }
  const me = await whoIs(request, env); if (!me || me.agent) return reply({ error: "Sign in first." }, 401); const box = me.box, out = { "set-cookie": `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0` };
  try {
    switch (job) {
      case "leave": await box.leave(me.secret); return reply({ ok: true }, 200, out);
      case "buy": { if (me.paid) return reply({ error: "You already have the plan." }, 400); const s = await stripe(env, "checkout/sessions", { mode: "subscription", line_items: [{ price: env.STRIPE_PRICE, quantity: 1 }], success_url: `${base}/account?thanks=1`, cancel_url: `${base}/plan`, client_reference_id: me.id, ...(me.customer ? { customer: me.customer } : { customer_email: me.email }), subscription_data: { metadata: { nat: me.id } }, ...(env.STRIPE_TAX === "on" ? { automatic_tax: { enabled: true }, tax_id_collection: { enabled: true }, billing_address_collection: "required", ...(me.customer ? { customer_update: { name: "auto", address: "auto" } } : {}) } : {}) }); return reply({ url: s.url }); }
      case "billing": { if (!me.customer) return reply({ error: "There's nothing to manage yet." }, 400); const s = await stripe(env, "billing_portal/sessions", { customer: me.customer, return_url: `${base}/account` }); return reply({ url: s.url }); }
      case "list": return reply({ projects: await box.list() });
      case "open": { const p = await box.open(a.id); return p ? reply(p) : reply({ error: "That project isn't here anymore." }, 404); }
      case "save": { if (!me.paid) return reply({ error: "Saving projects comes with the plan." }, 402); const r = await box.save(a); return reply(r, r.error ? 400 : 200); }
      case "remove": await box.remove(a.id); return reply({ ok: true });
      case "key": { if (!me.paid) return reply({ error: "A key for your agent comes with the plan." }, 402); return reply({ key: `nat_${me.id}_${await box.key()}` }); }
      case "nokey": await box.nokey(); return reply({ ok: true });
      case "everything": return reply(await box.everything(), 200, { "content-disposition": 'attachment; filename="not-a-template.json"' });
      case "delete": { if (me.subscription && !["canceled", "incomplete_expired"].includes(me.status)) await stripe(env, `subscriptions/${encodeURIComponent(me.subscription)}`, null, "DELETE"); await box.gone(); return reply({ ok: true }, 200, out); }
    }
  } catch (e) { if (e?.message !== "stripe") console.error("account", job, e?.message); return reply({ error: "The payment company didn't answer, so nothing has changed. Please try again in a minute." }, 502); }
  return reply({ error: "We don't know that one." }, 404);
}

/** For an agent with a key: the member's projects. */
export const PROJECTS_TOOL = { name: "my_projects", title: "Saved projects", description: "The projects this person saved, so you can pick up where you left off. Use list first, then open. Save the design you settled on, with notes about decisions, so the next session knows them too. Notes are for facts about the project, not for passwords or personal details.",
  inputSchema: { type: "object", properties: { action: { type: "string", enum: ["list", "open", "save"], description: "What to do." }, id: { type: "string", maxLength: 40, description: "Which project, for open, or to save over an old one." }, name: { type: "string", maxLength: 80, description: "Its name, when you save." }, design: { type: "object", description: "When you save: the arguments you gave get_direction, such as brief, seed, style and brand_color." }, notes: { type: "string", maxLength: 8000, description: "When you save: what was decided, and why." } }, required: ["action"] },
  async run(a, { me, base }) {
    if (!me?.paid) return { error: "This needs a key from an account with the plan. See " + base + "/plan." };
    if (a.action === "list") { const l = await me.box.list(); return { text: l.length ? l.map((p) => `- ${p.name} (${p.shape}), id ${p.id}, changed ${new Date(p.changed).toISOString().slice(0, 10)}`).join("\n") : "Nothing saved yet.", data: { projects: l } }; }
    if (a.action === "open") { const p = await me.box.open(a.id); if (!p) return { error: "No project by that id. Use list to see them." }; const d = p.data.design || p.data.look || {}; return { text: `# ${p.name}\n\n${p.data.notes || "No notes."}\n\n${Object.keys(d).length ? `The design. Give these to get_direction to get the same one back:\n\n\`\`\`json\n${JSON.stringify(d)}\n\`\`\`` : p.shape === "board" ? `A board with ${p.data.nodes?.length || 0} designs on it. The favorites:\n\n\`\`\`json\n${JSON.stringify((p.data.nodes || []).filter((n) => n.star).map((n) => n.args))}\n\`\`\`` : ""}`, data: p }; }
    const old = a.id ? await me.box.open(a.id) : null, r = await me.box.save({ id: a.id, name: a.name || old?.name, shape: old?.shape || "notes", data: { ...(old?.data || {}), ...(a.design ? { design: a.design, ...(old?.shape === "studio" ? { look: a.design } : {}) } : {}), ...(a.notes !== undefined ? { notes: a.notes } : {}) } }); return r.error ? r : { text: `Saved as ${r.name}, id ${r.id}.`, data: r };
  } };
