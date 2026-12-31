// The site's own wardrobe. Shuffle picks the next one. Contrast is checked in the tests.
// hero, a, b, c, d are full color fields; pieces are the six colors in the 3D box.
const INK = "#1c1315", PAPER = "#fffaf5";
export const OUTFITS = [
  { name: "Seaside kiosk", hero: "#f7b5d0", a: "#2036d8", b: "#ffc629", c: "#d42e12", d: "#0a5c3e", font: "Unbounded", scale: .92, weight: 700, track: "-.055em", pieces: ["#e5341a", "#2036d8", "#ffc629", "#0a6b46", "#fff4ec", INK] },
  { name: "Allotment", hero: "#b9e4c4", a: "#b3264f", b: "#ffd35c", c: "#1a4fd0", d: "#4a2415", font: "Young Serif", scale: 1.02, weight: 400, track: "-.035em", pieces: ["#c22a57", "#1d57e0", "#ffcc3d", "#17603c", "#fff6e6", "#4a2415"] },
  { name: "Swimming lesson", hero: "#a9d3ff", a: "#0b6248", b: "#f8e14b", c: "#c42a17", d: "#17276b", font: "Archivo", scale: 1.16, weight: 900, track: "-.035em", stretch: "72%", pieces: ["#e8391f", "#17276b", "#f8dc2e", "#0c7455", "#ffffff", "#ff9fc0"] },
  { name: "Ice cream van", hero: "#ffcb2e", a: "#0c6066", b: "#ffb6cd", c: "#bf3010", d: "#26306e", font: "Syne", scale: .8, weight: 800, track: "-.045em", pieces: ["#dd3a14", "#26306e", "#ff8fb4", "#0f757c", "#fff7e8", INK] },
];
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const on = (bg) => (ratio(PAPER, bg) >= ratio(INK, bg) ? PAPER : INK);
export const vars = (o) => ["hero", "a", "b", "c", "d"].map((k) => `--${k}:${o[k]};--on-${k}:${on(o[k])}`).join(";") + `;--ink:${INK};--paper:${PAPER};--fd:"${o.font}";--ds:${o.scale};--dw:${o.weight};--dt:${o.track};--dx:${o.stretch || "100%"}`;
