// What a visitor asked for on the accessibility page. Kept in their browser, applied everywhere.
const KEY = "nat-prefs"; export const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const prefs = () => read(KEY, {}), apply = (p) => { for (const k of ["big", "ink", "calm", "lines"]) document.documentElement.toggleAttribute("data-" + k, !!p[k]); };
export const set = (k, v) => { const p = { ...prefs(), [k]: v }; apply(p); return write(KEY, p); };
apply(prefs());
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !!prefs().calm;
// The phone menu closes when you go somewhere or press Escape.
const menu = document.querySelector(".menu"); if (menu) { addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.firstElementChild.focus(); } }); addEventListener("click", (e) => { if (menu.open && (!menu.contains(e.target) || e.target.closest("a"))) menu.open = false; }); }
