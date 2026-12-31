// NaT in real 3D, for the contact page. It looks where you're working and keeps notes.
// It moves only while you do something, then settles and stops drawing.
import { WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, PMREMGenerator, NeutralToneMapping, CanvasTexture, SRGBColorSpace, Group, Quaternion, Euler, DoubleSide } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const REST = 4000; // under five seconds, so nothing needs a pause button
const tidy = (v, a, b) => Math.max(a, Math.min(b, v));

async function model() {
  const r = await fetch(new URL("./brand/nat-3d.glb.gz", import.meta.url));
  if (!r.ok) throw new Error("no model");
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  return (await new GLTFLoader().parseAsync(buf, "")).scene;
}

export async function mount(canvas, { still = false } = {}) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.02;
  const scene = new Scene(), cam = new PerspectiveCamera(21.35, 1, 1, 40);
  cam.position.set(0, 3.3, 14.6); cam.lookAt(.08, 2.38, 0);
  scene.environment = new PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const light = (c, i, x, y, z) => { const l = new DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
  light("#fff6e8", 1.9, -4.5, 6.5, 5.5); light("#e8fff6", .5, 5.5, 3, 4); light("#ffffff", 1.3, 2.5, 6, -5);

  const nat = await model(); scene.add(nat);
  const get = (n) => nat.getObjectByName(n), eyes = [get("eyeL"), get("eyeR")], happy = [get("happyL"), get("happyR")], arms = [get("armL"), get("armR")], body = get("nat"), eyeAt = eyes.map((e) => e.position.clone());
  // Turn the head from the neck, not from its middle.
  const head = get("head"), neck = new Group(), rest = head.quaternion.clone(); neck.position.copy(head.position).y -= .82; head.parent.add(neck); neck.add(head); head.position.set(0, .82, 0);
  for (const h of happy) h.visible = false;

  // The sheet in its hand is a little list of what it still needs from you.
  const pad = document.createElement("canvas"); pad.width = 512; pad.height = 620;
  const ink = pad.getContext("2d"), tex = new CanvasTexture(pad); tex.flipY = false; tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const paper = get("paper"); paper.material = paper.material.clone(); paper.material.map = tex; paper.material.color.set("#ffffff"); paper.material.side = DoubleSide;
  let notes = { title: "", items: [], length: 0 };
  function write() {
    const face = (px) => (ink.font = `700 ${px}px "Familjen Grotesk", sans-serif`);
    ink.fillStyle = "#fbfbf4"; ink.fillRect(0, 0, 512, 620); ink.fillStyle = "#12564a"; ink.fillRect(0, 34, 512, 112);
    ink.fillStyle = "#fff"; ink.textBaseline = "middle"; face(78); ink.fillText(notes.title, 34, 92, 444);
    notes.items.forEach(([label, done], i) => {
      const y = 220 + i * 118; ink.strokeStyle = "#16211e"; ink.lineWidth = 9; ink.strokeRect(38, y - 35, 70, 70);
      ink.fillStyle = "#16211e"; face(82); ink.fillText(label, 138, y + 4, 350);
      if (done) { ink.strokeStyle = "#c4260f"; ink.lineWidth = 20; ink.lineCap = ink.lineJoin = "round"; ink.beginPath(); ink.moveTo(48, y - 4); ink.lineTo(72, y + 22); ink.lineTo(124, y - 48); ink.stroke(); }
    });
    ink.fillStyle = "#9fb0a6"; let left = notes.length * 6; for (let i = 0; i < 2 && left > 0; i++, left -= 440) ink.fillRect(38, 536 + i * 38, Math.min(left, i ? 280 : 436), 16);
    tex.needsUpdate = true; draw();
  }

  const at = { yaw: 0, pitch: 0, tilt: 0, pen: 0, alive: 0, nod: 0 }, to = { yaw: 0, pitch: 0, tilt: 0 };
  let until = 0, raf = 0, last = 0, clock = 0, blink = 1.4, penUntil = 0, nodUntil = 0, seen = true;
  const q = new Quaternion(), e = new Euler();
  function draw() {
    const b = Math.sin(clock * 1.7) * at.alive, nod = Math.sin(at.nod * Math.PI * 2) * .09;
    head.quaternion.copy(rest).premultiply(q.setFromEuler(e.set(at.pitch + nod + b * .008, at.yaw, at.tilt + b * .01)));
    body.scale.y = 1 + b * .004; arms[0].rotation.x = b * .018 - at.pen * .03;
    const s = clock * 15; arms[1].rotation.set(Math.sin(s) * .022 * at.pen, Math.sin(s * .53) * .035 * at.pen, b * .012);
    const shut = blink < .16 ? Math.max(.08, Math.abs(blink - .08) / .08) : 1;
    eyes.forEach((x, i) => { x.scale.y = shut; x.position.set(eyeAt[i].x + at.yaw * .22, eyeAt[i].y - at.pitch * .28, eyeAt[i].z); });
    gl.render(scene, cam);
  }
  function step(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016), on = now < until, k = 1 - Math.exp(-dt * 5.5); last = now; clock += dt;
    for (const n of ["yaw", "pitch", "tilt"]) at[n] += (to[n] - at[n]) * k;
    at.pen += ((now < penUntil ? 1 : 0) - at.pen) * (1 - Math.exp(-dt * 9)); at.alive += ((on ? 1 : 0) - at.alive) * (1 - Math.exp(-dt * 2.2));
    at.nod = now < nodUntil ? 1 - (nodUntil - now) / 900 : 0; blink -= dt; if (blink < 0) blink = 2.6 + (clock % 1.3);
    draw(); if (seen && (on || at.alive > .01)) raf = requestAnimationFrame(step);
  }
  const wake = (ms = REST) => { if (still) { Object.assign(at, to); blink = 1; draw(); return; } until = Math.max(until, performance.now() + ms); if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(step); } };

  const size = () => { const w = canvas.clientWidth; if (!w) return; gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.setSize(w, w, false); draw(); };
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(([x]) => { seen = x.isIntersecting && !document.hidden; if (seen) wake(1500); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { seen = !document.hidden; if (seen) wake(1500); });
  canvas.addEventListener("webglcontextlost", () => canvas.dispatchEvent(new CustomEvent("gone")));
  await document.fonts?.load('700 56px "Familjen Grotesk"').catch(() => {}); write(); wake();

  return {
    /** Look towards an element, or straight ahead. */
    look(el) {
      if (!el) Object.assign(to, { yaw: 0, pitch: 0, tilt: 0 });
      else { const a = canvas.getBoundingClientRect(), b = el.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + Math.min(b.height / 2, 60) - a.top - a.height * .3; to.yaw = tidy(x / 900 - .2, -.8, .3); to.pitch = tidy(y / 1100, -.2, .22); to.tilt = to.yaw * -.08; }
      wake();
    },
    typing() { if (!still) penUntil = performance.now() + 420; wake(2500); },
    note(n) { notes = n; write(); wake(1800); },
    nod() { if (!still) nodUntil = performance.now() + 900; wake(2500); },
    pleased(on) { for (const h of happy) h.visible = on; for (const x of eyes) x.visible = !on; this.look(null); if (on) this.nod(); },
    get resting() { return !raf; },
  };
}
