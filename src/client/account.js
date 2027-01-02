import { $, $$, say, copyText } from "./theme.js";
import { api, signed } from "./member.js";
const status = $("#ac-status");
$$("[data-copy]").forEach((b) => b.addEventListener("click", () => copyText($("#" + b.dataset.copy).textContent, b)));
if ($("#acc")) {
  const show = (...ids) => ["ac-in", "ac-door", "ac-me"].forEach((i) => ($("#" + i).hidden = !ids.includes(i))), lede = (t) => say($("#ac-l"), t), press = (id, f) => $("#" + id).addEventListener("click", async (e) => { const b = e.currentTarget; b.disabled = true; say(status, ""); try { await f(b); } catch (x) { say(status, x.message); } b.disabled = false; });
  const day = (t) => new Date(t).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }); let me = null;
  const KIND = { studio: ["/studio?project=", "A design"], board: ["/board?project=", "A board"], notes: ["", "Notes by your agent"] };
  async function list() {
    const { projects } = await api("list", {}); $("#ac-none").hidden = projects.length > 0;
    $("#ac-list").replaceChildren(...projects.map((p) => { const li = document.createElement("li"), d = document.createElement("div"), n = document.createElement(KIND[p.shape][0] ? "a" : "strong"), s = document.createElement("span"), x = document.createElement("button"); n.textContent = p.name; if (n.href !== undefined) n.href = KIND[p.shape][0] + p.id; s.textContent = `${KIND[p.shape][1]}, changed ${day(p.changed)}`; d.append(n, s); x.type = "button"; x.className = "btn line"; x.textContent = "Delete"; x.setAttribute("aria-label", `Delete ${p.name}`);
      x.addEventListener("click", async () => { if (x.dataset.sure !== "1") { x.dataset.sure = "1"; x.textContent = "Really delete?"; setTimeout(() => { x.dataset.sure = ""; x.textContent = "Delete"; }, 4000); return; } try { await api("remove", { id: p.id }); await list(); say(status, `${p.name} is gone.`); } catch (e) { say(status, e.message); } }); li.append(d, x); return li; }));
  }
  async function inside() {
    me = await api("me"); signed(true); show("ac-me"); lede(me.paid ? `Hello again, ${me.email}.` : `You're signed in as ${me.email}.`); $("#ac-buy").hidden = me.paid; $("#ac-agent").hidden = !me.paid; $("#ac-bill").hidden = !me.status; $("#ac-nokey").hidden = !me.key; say($("#ac-key"), me.key ? "Make a new key" : "Make a key");
    say($("#ac-state"), !me.status ? "You don't have the plan yet." : me.status === "past_due" ? "Your last payment didn't go through. Please check your card. The plan keeps working while Stripe tries again." : me.paid ? (me.ending ? `The plan stops on ${day(me.until)}. Until then, nothing changes.` : `The plan renews on ${day(me.until)}.`) : "The plan has stopped. You can still open, download and delete what's here."); await list();
  }
  const key = /^#in=([0-9a-f]{32}\.[0-9a-f]{48})\.(.+)$/.exec(location.hash);
  (async () => {
    if (key) { history.replaceState(null, "", "/account"); show("ac-door"); return lede("You came with a link. Good."); }
    try { await inside(); } catch { signed(false); show("ac-in"); return lede("Sign in to open what you saved."); }
    if (new URLSearchParams(location.search).has("thanks")) { history.replaceState(null, "", "/account"); if (me.paid) return say(status, "Thank you. It all works from now on."); say(status, "Thank you. We're waiting for the payment to come through."); for (let i = 0; i < 12; i++) { await new Promise((r) => setTimeout(r, 2500)); await inside(); if (me.paid) return say(status, "There it is. It all works from now on."); } say(status, "It's taking a while. Reload this page in a few minutes. Still nothing? Then write to us, and we'll sort it out."); }
  })();
  $("#ac-in").addEventListener("submit", async (e) => { e.preventDefault(); const b = $("button", e.currentTarget); b.disabled = true; try { await api("knock", { email: $("#ac-mail").value }); say(status, "If that address is right, there's a link in your inbox now. It works for 20 minutes. Do look in the spam folder too."); } catch (x) { say(status, x.message); } b.disabled = false; });
  press("ac-enter", async () => { await api("enter", { key: key[1], email: decodeURIComponent(key[2]) }); await inside(); });
  press("ac-pay", async () => { if (!$("#ac-ok").checked) throw new Error("Please tick the box first."); location.href = (await api("buy", {})).url; });
  press("ac-bill", async () => { location.href = (await api("billing", {})).url; });
  press("ac-out", async () => { await api("leave", {}); signed(false); location.reload(); });
  press("ac-key", async () => { const { key: k } = await api("key", {}); say($("#ac-pre"), `claude mcp add --transport http not-a-template ${location.origin}/mcp --header "Authorization: Bearer ${k}"`); $("#ac-cmd").hidden = false; $("#ac-nokey").hidden = false; say($("#ac-key"), "Make a new key"); });
  press("ac-nokey", async () => { await api("nokey", {}); $("#ac-cmd").hidden = true; $("#ac-nokey").hidden = true; say($("#ac-key"), "Make a key"); say(status, "The key doesn't work anymore."); });
  press("ac-all", async () => { const d = await api("everything", {}), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 1)], { type: "application/json" })); a.download = "not-a-template.json"; a.click(); });
  press("ac-del", async () => { if ($("#ac-sure").value.trim().toLowerCase() !== me.email) throw new Error("That's not the email address of this account."); await api("delete", {}); signed(false); show(); lede("It's all gone. Thank you for being here."); });
}
