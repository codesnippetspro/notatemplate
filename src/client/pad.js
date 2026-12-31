// A tear-off pad. The top sheet is real HTML, cut into strips so it can bend like paper.
const N = 22, ease = (t) => t * t * (3 - 2 * t);

export function createPad(root, { still = false, onTear } = {}) {
  const top = root.querySelector(".sheet"), flat = top.querySelector(".flat"), under = root.querySelector(".under"), shade = root.querySelector(".cast"), corner = root.querySelector(".corner"), stubs = root.querySelector(".stubs");
  let strips = null, bend = 0, busy = false, raf = 0, torn = 0;

  function cut() {
    if (strips) return;
    const h = flat.clientHeight / N, page = flat.firstElementChild, box = document.createElement("div");
    box.className = "bent"; strips = []; let parent = box;
    for (let i = 0; i < N; i++) {
      const s = document.createElement("div"), f = document.createElement("div"), b = document.createElement("div"), shadow = document.createElement("i"), copy = page.cloneNode(true);
      s.className = "strip"; f.className = "face"; b.className = "face back"; s.style.top = i ? `${h}px` : 0; s.style.height = f.style.height = b.style.height = `${h + (i < N - 1 ? 1.6 : 0)}px`;
      copy.style.top = `${-i * h}px`; f.append(copy, shadow); s.append(b, f); parent.append(s); parent = s; strips.push([s, shadow, b]);
    }
    top.append(box); top.classList.add("bending");
  }
  function mend() { strips = null; top.querySelector(".bent")?.remove(); top.classList.remove("bending"); top.style.transform = top.style.opacity = ""; }
  /** t from 0 (flat) to 1 (rolled right up to the glue). */
  function curl(t) {
    bend = t; if (t <= .001) { mend(); shade.style.opacity = 0; return; }
    cut(); const front = 1 - t * 1.12; let sum = 0, was = 0, wasB = 0;
    strips.forEach(([s, shadow, back], i) => {
      const k = Math.min(1, Math.max(0, ((i + 1) / N - front) / .3)), a = k * (9.8 + 4 * t); sum += a;
      s.style.transform = `rotateX(${a.toFixed(2)}deg)`;
      const r = sum * Math.PI / 180, now = Math.max(0, 1 - Math.cos(r)) * .3, nowB = .24 * (1 - Math.abs(Math.sin(r))), tint = (x) => `rgba(6,20,15,${x.toFixed(3)})`;
      // Shade each strip from its neighbor's tone to its own, so the bend reads as one surface.
      shadow.style.background = `linear-gradient(${tint(was)},${tint(now)})`; back.style.backgroundImage = `linear-gradient(${tint(nowB)},${tint(wasB)})`; was = now; wasB = nowB;
    });
    shade.style.opacity = Math.min(1, t * 2.4); shade.style.setProperty("--y", `${Math.max(0, front) * 100}%`);
  }
  const run = (ms, f) => new Promise((done) => { const t0 = performance.now(); cancelAnimationFrame(raf); const tick = (n) => { const k = Math.min(1, (n - t0) / ms); f(k); k < 1 ? (raf = requestAnimationFrame(tick)) : done(); }; raf = requestAnimationFrame(tick); });
  function stub() {
    torn++; if (torn > 5) return; let d = "M0 0H1000V8", x = 1000; const deep = 5 + torn * 2.2;
    while (x > 0) { x -= 7 + Math.random() * 15; d += `L${Math.max(0, x).toFixed(0)} ${(deep + Math.random() * 7).toFixed(1)}`; }
    stubs.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 1000 24" preserveAspectRatio="none"><path d="${d}V0Z"/></svg>`);
  }
  async function tear() {
    if (busy) return; busy = true; root.classList.add("busy");
    if (!still) {
      const from = bend, dir = Math.random() < .5 ? -1 : 1;
      await run(420 * (1 - from) + 80, (k) => curl(from + (.86 - from) * ease(k))); stub();
      await run(620, (k) => { curl(.86 - .5 * k); top.style.transform = `translate3d(${dir * 34 * k}%, ${-26 * k + 175 * k * k}%, ${160 * k}px) rotateZ(${dir * 24 * k}deg)`; top.style.opacity = k > .75 ? 1 - (k - .75) * 4 : 1; shade.style.opacity = Math.max(0, 1 - k * 2); });
    } else stub();
    curl(0); mend(); await onTear?.(); busy = false; root.classList.remove("busy");
  }
  // Pulling the corner by hand.
  let start = null;
  corner.addEventListener("pointerdown", (e) => { if (busy || still || e.button) return; start = { y: e.clientY, x: e.clientX, moved: false }; corner.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); });
  corner.addEventListener("pointermove", (e) => { if (!start) return; const d = (start.y - e.clientY) + (start.x - e.clientX) * .35; if (Math.abs(d) > 5) start.moved = true; if (start.moved) curl(Math.min(.86, Math.max(0, d / flat.clientHeight))); });
  const drop = async () => { if (!start) return; const { moved } = start; start = null; if (!moved) return; corner.dataset.dragged = "1"; setTimeout(() => delete corner.dataset.dragged, 60); if (bend > .34) return tear(); const b = bend; await run(320, (k) => curl(b * (1 - ease(k)))); };
  corner.addEventListener("pointerup", drop); corner.addEventListener("pointercancel", drop);
  corner.addEventListener("click", () => { if (!corner.dataset.dragged) tear(); });
  return {
    flat, under, tear, get busy() { return busy; },
    async hint() { if (still || busy) return; await run(620, (k) => !start && !busy && curl(.2 * ease(k))); if (!start && !busy) await run(520, (k) => !start && !busy && curl(.2 * (1 - ease(k)))); },
    async land() { if (still) return; await run(460, (k) => { const q = 1 - ease(k); top.style.transform = `translate3d(${-20 * q}%, ${120 * q}%, 0) rotateZ(${-14 * q}deg)`; }); top.style.transform = ""; },
    turn(on) { top.classList.toggle("over", on); },
  };
}
