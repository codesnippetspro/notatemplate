// The purse. One small object that knows how much AI money is gone this month, and refuses to go over. Amounts are in millionths of a dollar.
import { DurableObject } from "cloudflare:workers";
export class Ledger extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec("CREATE TABLE IF NOT EXISTS spent (pot TEXT, span TEXT, sum INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (pot, span)); CREATE TABLE IF NOT EXISTS visits (who TEXT, day TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (who, day)); CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, v TEXT)"); }
  get(pot, span) { return this.sql.exec("SELECT sum FROM spent WHERE pot = ? AND span = ?", pot, span).toArray()[0]?.sum || 0; }
  add(pot, span, n) { this.sql.exec("INSERT INTO spent VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET sum = MAX(0, sum + ?)", pot, span, Math.max(0, n), n); }
  /** Today's visitor number. The address is scrambled with a word that's thrown away at midnight, so it can't be traced back. */
  async who(address, day) { let v = this.sql.exec("SELECT v FROM salt WHERE day = ?", day).toArray()[0]?.v; if (!v) { v = crypto.randomUUID(); await this.ctx.storage.setAlarm(Date.parse(day) + 864e5); this.sql.exec("DELETE FROM salt WHERE day <> ?", day); this.sql.exec("DELETE FROM visits WHERE day <> ?", day); this.sql.exec("INSERT OR IGNORE INTO salt VALUES (?, ?)", day, v); v = this.sql.exec("SELECT v FROM salt WHERE day = ?", day).toArray()[0].v; } const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v + address))); return [...h.slice(0, 12)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
  /** Midnight. Everything that says who came by goes. */
  alarm() { this.sql.exec("DELETE FROM salt"); this.sql.exec("DELETE FROM visits"); }
  /** Sets the most a job can cost aside before it starts. */
  async reserve({ address, most, limit, budget, pot = "free", now = Date.now() }) {
    const day = new Date(now).toISOString().slice(0, 10), month = day.slice(0, 7), who = await this.who(address, day), n = this.sql.exec("SELECT n FROM visits WHERE who = ? AND day = ?", who, day).toArray()[0]?.n || 0;
    if (n >= limit) return { error: "limit" }; if (this.get(pot, month) + most > budget) return { error: "month" }; if (pot === "free" && this.get(pot, day) + most > budget / 12) return { error: "day" };
    this.add(pot, month, most); this.add(pot, day, most); this.sql.exec("INSERT INTO visits VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1", who, day); return { day, month, most, pot, left: limit - n - 1, who };
  }
  /** Afterwards the real price goes in. A job that failed costs nothing, and doesn't count as a turn. */
  settle({ day, month, most, pot, who }, real, failed) { this.add(pot, month, real - most); this.add(pot, day, real - most); if (failed) this.sql.exec("UPDATE visits SET n = MAX(0, n - 1) WHERE who = ? AND day = ?", who, day); }
  state(budget, pot = "free", now = Date.now()) { const month = new Date(now).toISOString().slice(0, 7); return { month, spent: this.get(pot, month) / 1e6, budget: budget / 1e6 }; }
}
