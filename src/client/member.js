// Talks to the account, and puts a save button where there's something to save. Visitors without an account never cause a request.
import { $, say } from "./theme.js";
// Read before anything else on the page gets to tidy up the address.
const FLAG = "nat-in", WANTED = new URLSearchParams(location.search).get("project");
export const signed = (on) => { try { on ? localStorage.setItem(FLAG, "1") : localStorage.removeItem(FLAG); } catch {} };
export const isIn = () => { try { return localStorage.getItem(FLAG) === "1"; } catch { return false; } };
export async function api(job, body) { let r, j; try { r = await fetch(`/api/account/${job}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}); j = await r.json(); } catch { throw new Error("We couldn't reach our own server. Check your connection and try again."); } if (!r.ok) throw new Error(j.error); return j; }
/** make() gives { name, data }, use(data) puts it back. */
export async function keep({ shape, button, status, make, use }) {
  const id = WANTED; let current = null; if (!isIn()) { if (id) say(status, "Sign in first, and then open it from your projects."); return; }
  let me; try { me = await api("me"); } catch { signed(false); return; }
  if (id) try { const p = await api("open", { id }); if (p.shape !== shape) throw new Error("That's another kind of project."); await use(p.data, p.name); current = p; say(status, `${p.name} is open.`); } catch (e) { say(status, e.message); }
  if (!me.paid) return; button.hidden = false; const label = () => say(button, current ? "Save the changes" : "Save to my projects"); label();
  button.addEventListener("click", async () => { const m = make(); button.disabled = true; try { const r = await api("save", { ...(current ? { id: current.id } : {}), shape, name: current?.name || m.name, data: { ...(current?.data || {}), ...m.data } }); current = { ...r, data: { ...(current?.data || {}), ...m.data } }; label(); say(status, `Saved as ${r.name}.`); } catch (e) { say(status, e.message); } button.disabled = false; });
}
