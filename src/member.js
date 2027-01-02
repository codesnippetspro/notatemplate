// One member, one small object: how they get in, what they saved, and whether they pay. Nobody else's data is ever in the same place.
import { DurableObject } from "cloudflare:workers";
const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const secret = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const MAX_SAVED = 300, MAX_SIZE = 60_000;
const MINUTE = 6e4, DAYS = 864e5, SHAPES = ["studio", "board", "notes"];
export class Member extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; }
  /** Strangers guessing at numbers shouldn't leave anything behind, so nothing is made until somebody asks for a link. */
  here() { return this.sql.exec("SELECT name FROM sqlite_master WHERE name = 'pass'").toArray().length > 0; }
  make() { this.sql.exec("CREATE TABLE IF NOT EXISTS me (k TEXT PRIMARY KEY, v TEXT); CREATE TABLE IF NOT EXISTS pass (h TEXT PRIMARY KEY, kind TEXT, until INTEGER, made INTEGER); CREATE TABLE IF NOT EXISTS saved (id TEXT PRIMARY KEY, name TEXT, shape TEXT, data TEXT, made INTEGER, changed INTEGER)"); }
  get(k) { return this.sql.exec("SELECT v FROM me WHERE k = ?", k).toArray()[0]?.v ?? null; }
  set(k, v) { v === null || v === undefined ? this.sql.exec("DELETE FROM me WHERE k = ?", k) : this.sql.exec("INSERT OR REPLACE INTO me VALUES (?, ?)", k, String(v)); }
  async pass(kind, ms) { const s = secret(), now = Date.now(); this.sql.exec("INSERT INTO pass VALUES (?, ?, ?, ?)", await hash(s), kind, now + ms, now); return s; }
  async good(kind, s) { if (!/^[0-9a-f]{48}$/.test(s || "")) return null; const h = await hash(s); return this.sql.exec("SELECT h FROM pass WHERE h = ? AND kind = ? AND until > ?", h, kind, Date.now()).toArray()[0] ? h : null; }
  /** A key for one sign-in, by mail. At most four an hour, so nobody can fill up somebody else's inbox. */
  async knock() { this.make(); const now = Date.now(); this.sql.exec("DELETE FROM pass WHERE until < ? AND made < ?", now, now - 60 * MINUTE); if (this.sql.exec("SELECT COUNT(*) AS n FROM pass WHERE kind IN ('mail', 'used') AND made > ?", now - 60 * MINUTE).one().n >= 4) return null; const s = await this.pass("mail", 20 * MINUTE); await this.ctx.storage.setAlarm(now + 61 * MINUTE); return s; }
  async enter(s, email) { if (!this.here()) return null; const h = await this.good("mail", s); if (!h) return null; this.sql.exec("UPDATE pass SET kind = 'used', until = 0 WHERE h = ?", h); if (!this.get("email")) { this.set("email", email); this.set("since", Date.now()); } return this.pass("session", 60 * DAYS); }
  /** Somebody asked for a link and never came. Then we forget they asked. */
  async alarm() { if (!this.here()) return; this.sql.exec("DELETE FROM pass WHERE until < ?", Date.now()); if (!this.get("email")) await this.ctx.storage.deleteAll(); }
  async who(kind, s) { if (!this.here()) return null; return (await this.good(kind, s)) ? this.state() : null; }
  state() { if (!this.here()) return {}; const until = Number(this.get("until") || 0), status = this.get("status"); return { email: this.get("email"), paid: ["active", "trialing", "past_due"].includes(status), status, until, ending: this.get("ending") === "1", customer: this.get("customer"), subscription: this.get("subscription"), saved: this.sql.exec("SELECT COUNT(*) AS n FROM saved").one().n, key: this.sql.exec("SELECT COUNT(*) AS n FROM pass WHERE kind = 'key'").one().n > 0 }; }
  async leave(s) { const h = await this.good("session", s); if (h) this.sql.exec("DELETE FROM pass WHERE h = ?", h); }
  async key() { this.sql.exec("DELETE FROM pass WHERE kind = 'key'"); return this.pass("key", 3650 * DAYS); }
  nokey() { this.sql.exec("DELETE FROM pass WHERE kind = 'key'"); }
  /** What the payment company says now. Messages can arrive in any order, so we always store the latest answer, never the message. */
  paid({ customer, subscription, status, until, ending }) { if (!this.here() || !this.get("email")) return false; for (const [k, v] of Object.entries({ customer, subscription, status, until, ending: ending ? "1" : "0" })) this.set(k, v); return true; }
  list() { return this.sql.exec("SELECT id, name, shape, changed, LENGTH(data) AS size FROM saved ORDER BY changed DESC").toArray(); }
  open(id) { const r = this.sql.exec("SELECT id, name, shape, data, changed FROM saved WHERE id = ?", String(id)).toArray()[0]; return r ? { ...r, data: JSON.parse(r.data) } : null; }
  save({ id, name, shape, data }) {
    const body = JSON.stringify(data ?? {}), now = Date.now(); name = String(name || "").replace(/\s+/g, " ").trim().slice(0, 80); if (!name) return { error: "Give it a name." }; if (!SHAPES.includes(shape)) return { error: "We don't know that kind of project." }; if (body.length > MAX_SIZE) return { error: "That's too large to keep. Take a few things off and try again." };
    if (id) { const old = this.open(id); if (!old) return { error: "That project isn't here anymore." }; if (old.shape !== shape) return { error: "That name belongs to another kind of project." }; this.sql.exec("UPDATE saved SET name = ?, data = ?, changed = ? WHERE id = ?", name, body, now, id); return { id, name }; }
    if (this.sql.exec("SELECT COUNT(*) AS n FROM saved").one().n >= MAX_SAVED) return { error: `You have ${MAX_SAVED} projects, which is as many as we keep. Delete one you've forgotten about.` };
    const made = crypto.randomUUID().slice(0, 13); this.sql.exec("INSERT INTO saved VALUES (?, ?, ?, ?, ?, ?)", made, name, shape, body, now, now); return { id: made, name };
  }
  remove(id) { this.sql.exec("DELETE FROM saved WHERE id = ?", String(id)); return true; }
  everything() { const { customer, subscription, ...me } = this.state(); return { ...me, since: Number(this.get("since")), projects: this.sql.exec("SELECT id, name, shape, data, made, changed FROM saved").toArray().map((r) => ({ ...r, data: JSON.parse(r.data) })) }; }
  async gone() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
}
