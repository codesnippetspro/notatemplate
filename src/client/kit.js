// A box of glossy shapes that stack themselves into sculptures.
// Raw WebGL2 with real shadows. It only draws while something is moving.
const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
uniform mat4 uM, uVP, uL; out vec3 vP, vN; out vec4 vS;
void main(){ vec4 p = uM*vec4(aPos,1.); vP = p.xyz; vN = mat3(uM)*aNor; vS = uL*vec4(p.xyz + normalize(vN)*.03,1.); gl_Position = uVP*p; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vP, vN; in vec4 vS;
uniform sampler2DShadow uSh; uniform vec3 uCol, uEye, uBounce; uniform float uGround; out vec4 o;
float shade(){ vec3 s = vS.xyz*.5+.5; if (s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.; float a = 0.; for (int x=-2;x<=2;x++) for (int y=-2;y<=2;y++) a += texture(uSh, vec3(s.xy+vec2(x,y)*.0011, s.z-.0025)); return a/25.; }
void main(){
  float sh = shade();
  if (uGround > .5) { o = vec4(vec3(.05,.02,.04)*1.,1.)*(1.-sh)*.3; return; }
  vec3 n = normalize(vN), v = normalize(uEye-vP), l = normalize(vec3(-.5,.95,.8)), h = normalize(l+v);
  float d = clamp((dot(n,l)+.3)/1.3,0.,1.), f = pow(1.-max(dot(n,v),0.),4.);
  float ao = mix(.72,1.,smoothstep(-.1,1.1,vP.y));
  vec3 amb = uCol*mix(uBounce*.78, vec3(.86), n.y*.5+.5)*ao;
  vec3 c = amb*.62 + uCol*d*mix(.18,1.,sh)*.62;
  c += vec3(1.)*(.42*pow(max(dot(n,h),0.),90.)+.10*pow(max(dot(n,h),0.),12.))*mix(.15,1.,sh);
  // A soft window reflection, the thing that makes plastic look like plastic.
  vec3 r = reflect(-v,n); float win = smoothstep(.52,.58,r.y)*smoothstep(.95,.88,r.y)*smoothstep(-.75,-.65,r.x)*smoothstep(-.05,-.15,r.x);
  c += vec3(1.)*win*.10*mix(.3,1.,sh) + mix(uBounce,vec3(1.),.4)*f*.30;
  c = c/(1.+max(c-.8,0.)*.5);
  o = vec4(pow(max(c,0.),vec3(1./2.2)),1.);
}`;
const DV = `#version 300 es
precision highp float; layout(location=0) in vec3 aPos; uniform mat4 uM, uL; void main(){ gl_Position = uL*uM*vec4(aPos,1.); }`;
const DF = `#version 300 es
precision highp float; void main(){}`;

// Outlines. A third value of 1 marks a corner to round off.
const arc = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const P = Math.PI, C = (x, y) => [x, y, 1];
const box = (w, h) => [C(-w/2,-h/2), C(w/2,-h/2), C(w/2,h/2), C(-w/2,h/2)];
const OUT = {
  circle: (r) => arc(0, 0, r, 0, 2*P*(1-1/56), 55),
  arch: (w, h, t) => { const r = w/2, y = h/2 - r, b = -h/2; return [C(-r,b), C(-r+t,b), ...arc(0,y,r-t,P,0,24), C(r-t,b), C(r,b), ...arc(0,y,r,0,P,36)]; },
  quarter: (r) => [C(-r/2,-r/2), C(r/2,-r/2), ...arc(-r/2,-r/2,r,.03,P/2-.03,28), C(-r/2,r/2)],
  half: (r) => [C(-r,-r/2), C(r,-r/2), ...arc(0,-r/2,r,.04,P-.04,36)],
  stairs: (w, n) => { const s = w/n, o = [C(-w/2,-w/2), C(w/2,-w/2)]; for (let i=0;i<n;i++) { o.push(C(w/2-i*s,-w/2+(n-i)*s), C(w/2-(i+1)*s,-w/2+(n-i)*s)); } o.push(); return o.map(([x,y,f]) => [x,y,f]); },
  wedge: (w, h) => [C(-w/2,-h/2), C(w/2,-h/2), C(0,h/2)],
};
function smooth(poly, r) {
  const o = [], n = poly.length;
  poly.forEach(([x, y, f], i) => {
    if (!f) return o.push([x, y]);
    const a = poly[(i+n-1)%n], b = poly[(i+1)%n], cut = (q) => { const L = Math.hypot(q[0]-x,q[1]-y), k = Math.min(r, L*.45)/L; return [x+(q[0]-x)*k, y+(q[1]-y)*k]; }, p = cut(a), q = cut(b);
    for (let j=0;j<=5;j++) { const t = j/5, u = 1-t; o.push([u*u*p[0]+2*u*t*x+t*t*q[0], u*u*p[1]+2*u*t*y+t*t*q[1]]); }
  });
  return o.filter((p, i) => { const q = o[(i+1)%o.length]; return Math.hypot(p[0]-q[0],p[1]-q[1]) > 1e-4; });
}
function ears(p) {
  const id = p.map((_, i) => i), out = [], cr = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  while (id.length > 2) {
    let cut = -1, flat = 0, least = Infinity;
    for (let i=0;i<id.length && cut<0;i++) {
      const a = p[id[(i+id.length-1)%id.length]], b = p[id[i]], c = p[id[(i+1)%id.length]], q = cr(a,b,c);
      if (Math.abs(q) < least) { least = Math.abs(q); flat = i; }
      if (q > 1e-7 && !id.some((k) => { const z = p[k]; return z!==a&&z!==b&&z!==c && cr(a,b,z)>1e-9 && cr(b,c,z)>1e-9 && cr(c,a,z)>1e-9; })) cut = i;
    }
    if (cut < 0) { id.splice(flat,1); continue; }
    out.push(id[(cut+id.length-1)%id.length], id[cut], id[(cut+1)%id.length]); id.splice(cut,1);
  }
  return out;
}
function solid(poly, depth, bevel = .07, r = .1) {
  const p = smooth(poly, r), n = p.length, v = [], ix = [], K = 6;
  const nor = p.map((q, i) => { const a = p[(i+n-1)%n], b = p[(i+1)%n], e = (s,t) => { const L = Math.hypot(t[0]-s[0],t[1]-s[1]); return [(t[1]-s[1])/L,-(t[0]-s[0])/L]; }, x = e(a,q), y = e(q,b), L = Math.hypot(x[0]+y[0],x[1]+y[1]) || 1; return [(x[0]+y[0])/L,(x[1]+y[1])/L]; });
  const ring = (off, z, s, c) => p.forEach((q, i) => v.push(q[0]+nor[i][0]*off, q[1]+nor[i][1]*off, z, nor[i][0]*s, nor[i][1]*s, c));
  for (let k=0;k<=K;k++) { const t = k/K*P/2; ring(-bevel+bevel*Math.sin(t), depth/2-bevel+bevel*Math.cos(t), Math.sin(t), Math.cos(t)); }
  for (let k=K;k>=0;k--) { const t = k/K*P/2; ring(-bevel+bevel*Math.sin(t), -(depth/2-bevel+bevel*Math.cos(t)), Math.sin(t), -Math.cos(t)); }
  const R = 2*K+2; for (let k=0;k<R-1;k++) for (let i=0;i<n;i++) { const a = k*n+i, b = k*n+(i+1)%n; ix.push(a,a+n,b,b,a+n,b+n); }
  const cap = p.map((q, i) => [q[0]-nor[i][0]*bevel, q[1]-nor[i][1]*bevel]), t = ears(cap), last = (R-1)*n;
  for (let i=0;i<t.length;i+=3) { ix.push(t[i],t[i+1],t[i+2], last+t[i+2],last+t[i+1],last+t[i]); }
  return [v, ix];
}
function wrap(f, a, b) { const v = [], ix = []; for (let i=0;i<=a;i++) for (let j=0;j<=b;j++) v.push(...f(i/a, j/b)); for (let i=0;i<a;i++) for (let j=0;j<b;j++) { const q = i*(b+1)+j; ix.push(q,q+b+1,q+1,q+1,q+b+1,q+b+2); } return [v, ix]; }
const ball = (r) => wrap((u, w) => { const a = u*P, b = w*2*P, n = [Math.sin(a)*Math.cos(b), Math.cos(a), Math.sin(a)*Math.sin(b)]; return [...n.map((x) => x*r), ...n]; }, 32, 48);
const ringMesh = (R, r) => wrap((u, w) => { const a = u*2*P, b = w*2*P, n = [Math.cos(b)*Math.cos(a), Math.cos(b)*Math.sin(a), Math.sin(b)]; return [Math.cos(a)*R+n[0]*r, Math.sin(a)*R+n[1]*r, n[2]*r, ...n]; }, 60, 26);

// The box of pieces: mesh, half height, color slot, reach (for clicking).
const PIECES = () => [
  [solid(OUT.arch(2.6,2.2,.62),1.1), 0], [solid(box(1.05,2.2),1.05), 1], [ball(.56), 2], [solid(OUT.quarter(1.7),.9), 3], [solid(OUT.circle(.95),.62,.09), 4],
  [solid(OUT.stairs(1.8,3),1.15,.06,.07), 1], [solid(OUT.wedge(1.35,1.25),.95), 5], [ringMesh(.62,.24), 2], [solid(box(.8,.8),.8), 4], [solid(OUT.half(.95),.9), 0],
  [solid(OUT.circle(.42),2.3,.08), 3], [solid(box(3.5,.34),1.05,.08), 5], [ball(.34), 0], [solid(OUT.arch(1.3,1.1,.34),.9,.06,.07), 2],
];
const H = P/2;
// x, y, z, turn (about z), yaw (about y), roll (about x). One line per piece.
const POSES = [
  [[-2.55,1.1,0],[.15,1.1,0],[-2.55,.56,.35],[2,.85,.1],[-4.75,.95,-.2,0,.35],[3.85,.9,-.1],[-.95,.62,.9,0,-.4],[5.45,3.14,-.1,0,.5],[-1.05,2.94,0,0,.3],[.35,3.02,0],[5.45,1.15,-.1,0,0,H],[-1.2,2.37,0],[3.85,1.54,.1],[-3.05,3.09,0]],
  [[2.7,1.1,0],[-2.6,1.1,-.1],[4.75,.56,.7],[-.3,.85,0,H],[2.7,3.15,0],[-4.35,.9,0,0,P],[4.9,.62,-.6,0,.4],[2.7,.86,.3,0,0],[-2.6,2.6,-.1,0,.5],[.5,2.4,0],[1.05,1.15,-.1,0,0,H],[-.65,2.02,-.05],[-1.55,2.53,0],[-5.75,.55,.6,0,.3]],
  [[-.1,1.1,0],[4.1,1.1,-.1],[-.1,3.1,0],[-2.45,.85,0,0,P],[-4.9,.95,.1,0,.5],[2.3,.9,.1,0,P],[4.1,2.82,-.1],[-3.1,2.9,0,0,.4],[-3.1,1.65,-.2,0,0],[5.6,.475,.5],[-3.75,1.15,-.5,0,0,H],[-.1,2.37,0],[1.3,2.88,0],[-.1,.55,.3]],
];
const GRID = Array.from({ length: 14 }, (_, i) => [-5.25 + (i % 7) * 1.75, i < 7 ? 2.85 : .95, 0, 0, 0, i === 10 ? H : 0, i === 11 ? .4 : .62]);
const lin = (h) => [1,3,5].map((i) => Math.pow(parseInt(h.slice(i,i+2),16)/255, 2.2));
const mul = (a,b) => { const o = new Float32Array(16); for (let c=0;c<4;c++) for (let r=0;r<4;r++) for (let k=0;k<4;k++) o[c*4+r] += a[k*4+r]*b[c*4+k]; return o; };
const look = (e, t) => { const z = e.map((v,i) => v-t[i]), L = Math.hypot(...z); z.forEach((_,i) => z[i]/=L); const xl = Math.hypot(z[0],z[2]), x = [z[2]/xl,0,-z[0]/xl], y = [z[1]*x[2]-z[2]*x[1], z[2]*x[0]-z[0]*x[2], z[0]*x[1]-z[1]*x[0]], d = (a) => -(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]); return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1]); };
function model(p, [rz, ry, rx], s) { const a = Math.cos(rz), b = Math.sin(rz), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rx), f = Math.sin(rx); // Ry * Rx * Rz
  const m = [c*a+d*f*b, e*b, -d*a+c*f*b, -c*b+d*f*a, e*a, d*b+c*f*a, d*e, -f, c*e]; return new Float32Array([m[0]*s,m[1]*s,m[2]*s,0,m[3]*s,m[4]*s,m[5]*s,0,m[6]*s,m[7]*s,m[8]*s,0,p[0],p[1],p[2],1]); }

export function createKit(canvas, { still = false } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]) { const x = gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if (!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p,x); } gl.linkProgram(p); const c = {}; return { p, u: (n) => (c[n] ??= gl.getUniformLocation(p,n)) }; };
  const main = prog(VS,FS), depth = prog(DV,DF);
  const load = ([v, ix]) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW); for (const [l,o] of [[0,0],[1,12]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,o); } return { a, n: ix.length }; };
  const ground = load([[-40,0,40,0,1,0, 40,0,40,0,1,0, 40,0,-40,0,1,0, -40,0,-40,0,1,0],[0,1,2,0,2,3]]);
  const pc = PIECES().map(([m, slot], i) => { const t = POSES[0][i]; return { m: load(m), slot, p: [t[0], still ? t[1] : t[1]+7+i*.75, t[2]], v: 0, r: [t[3]||0, (t[4]||0)+(still?0:(i%2?1:-1)*1.2), t[5]||0], to: t, c: [0,0,0], cw: [0,0,0], s: 1, wait: 0, spin: 0 }; });
  const SM = 2048, tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D,tex); gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
  for (const [k,v] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0); gl.drawBuffers([gl.NONE]); gl.enable(gl.DEPTH_TEST);
  const light = mul(new Float32Array([1/8,0,0,0, 0,1/6,0,0, 0,0,-1/14,0, 0,0,-1.1,1]), look([-7.5,14.25,12],[0,1.2,0]));
  let raf = 0, last = 0, visible = true, busy = 2, cap = 2, slowN = 0, vp = null, bounce = [1,1,1], bounceTo = [1,1,1], first = true;
  const cam = { x: 0, y: 0, wx: 0, wy: 0 };
  function step(dt) {
    let live = false; const k = still ? 1 : 1-Math.exp(-dt*6);
    for (const q of pc) {
      const t = q.to; for (let i=0;i<3;i++) { q.c[i] += (q.cw[i]-q.c[i])*k; if (Math.abs(q.cw[i]-q.c[i])>.003) live = true; }
      if (still) { q.p = t.slice(0,3); q.r = [t[3]||0,t[4]||0,t[5]||0]; q.s = t[6]||1; continue; }
      if ((q.wait -= dt) > 0) { live = true; continue; }
      q.s += ((t[6]||1)-q.s)*k; for (const i of [0,2]) q.p[i] += (t[i]-q.p[i])*k;
      for (let i=0;i<3;i++) { const w = (t[3+i]||0) + (i===1?q.spin:0); q.r[i] += (w-q.r[i])*k; if (Math.abs(w-q.r[i])>.004) live = true; }
      if (q.p[1] < t[1]-.02) { q.v = Math.max(q.v, Math.min(9,(t[1]-q.p[1])*7)); }
      q.v -= 24*dt; q.p[1] += q.v*dt;
      if (q.p[1] <= t[1] && q.v < 0) { q.p[1] = t[1]; q.v = q.v < -1.3 ? -q.v*.3 : 0; }
      if (q.v || Math.abs(t[0]-q.p[0])+Math.abs(t[2]-q.p[2])>.004) live = true;
    }
    cam.x += (cam.wx-cam.x)*k; cam.y += (cam.wy-cam.y)*k; if (Math.abs(cam.wx-cam.x)+Math.abs(cam.wy-cam.y)>.002) live = true;
    bounce = bounce.map((b,i) => b+(bounceTo[i]-b)*k); return live;
  }
  function draw(ms) {
    raf = 0; const gap = last ? ms-last : 16; last = ms; let live = false; const dt = Math.min(.05,gap/1000);
    for (let i=0;i<2;i++) live = step(dt/2) || live;
    if (gap > 40 && gap < 400) slowN++; if (slowN === 20 && cap > 1) { cap = 1; resize(); }
    const a = canvas.width/canvas.height, F = 1/Math.tan(.2), need = 13.6, d = Math.max(need*F/(2*a), 5.4*F/2)*1.04, eye = [Math.sin(cam.x*.35+.12)*d, 1.6+d*.2+cam.y*1.6, Math.cos(cam.x*.35+.12)*d];
    vp = mul(new Float32Array([F/a,0,0,0, 0,F,0,0, 0,0,-1.02,-1, 0,0,-2.02,0]), look(eye,[0,1.72,0]));
    const models = pc.map((q) => model(q.p,q.r,q.s));
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.viewport(0,0,SM,SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth.p); gl.uniformMatrix4fv(depth.u("uL"),false,light);
    pc.forEach((q,i) => { gl.uniformMatrix4fv(depth.u("uM"),false,models[i]); gl.bindVertexArray(q.m.a); gl.drawElements(gl.TRIANGLES,q.m.n,gl.UNSIGNED_SHORT,0); });
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,canvas.width,canvas.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D,tex); gl.useProgram(main.p); const u = main.u;
    gl.uniformMatrix4fv(u("uVP"),false,vp); gl.uniformMatrix4fv(u("uL"),false,light); gl.uniform3fv(u("uEye"),eye); gl.uniform3fv(u("uBounce"),bounce); gl.uniform1i(u("uSh"),0);
    gl.uniform1f(u("uGround"),1); gl.uniformMatrix4fv(u("uM"),false,model([0,0,0],[0,0,0],1)); gl.bindVertexArray(ground.a); gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);
    gl.uniform1f(u("uGround"),0); pc.forEach((q,i) => { gl.uniformMatrix4fv(u("uM"),false,models[i]); gl.uniform3fv(u("uCol"),q.c); gl.bindVertexArray(q.m.a); gl.drawElements(gl.TRIANGLES,q.m.n,gl.UNSIGNED_SHORT,0); });
    busy = live ? 3 : busy-1; if (busy > 0 && !still) queue(); else last = 0;
  }
  const queue = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw); }, wake = () => { busy = 3; queue(); };
  function resize() { const r = canvas.getBoundingClientRect(), q = Math.min(cap,devicePixelRatio||1), w = Math.max(1,Math.round(r.width*q)), h = Math.max(1,Math.round(r.height*q)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } wake(); }
  new ResizeObserver(resize).observe(canvas); new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas); document.addEventListener("visibilitychange",wake);
  const colors = (list, bg) => { pc.forEach((q) => { q.cw = lin(list[q.slot]); if (first) q.c = q.cw.slice(); }); bounceTo = lin(bg); if (first) bounce = bounceTo.slice(); first = false; wake(); };
  return {
    colors,
    pose(n, kick = true) { const t = n < 0 ? GRID : POSES[n % POSES.length]; pc.forEach((q,i) => { q.to = t[i]; if (!still && kick) { q.wait = i*.035; q.v = 3.5+(i*37%10)*.35; } }); wake(); },
    pointer(x, y) { const r = canvas.getBoundingClientRect(); cam.wx = (x-r.left)/r.width*2-1; cam.wy = 1-(y-r.top)/r.height*2; wake(); }, leave() { cam.wx = cam.wy = 0; wake(); },
    poke(x, y) { if (!vp || still) return; const r = canvas.getBoundingClientRect(), a = (x-r.left)/r.width*2-1, b = 1-(y-r.top)/r.height*2; let best = null, bd = .3; pc.forEach((q) => { const [X,Y,Z] = q.p, w = vp[3]*X+vp[7]*Y+vp[11]*Z+vp[15], sx = (vp[0]*X+vp[4]*Y+vp[8]*Z+vp[12])/w, sy = (vp[1]*X+vp[5]*Y+vp[9]*Z+vp[13])/w, d = Math.hypot((sx-a)*r.width/r.height, sy-b); if (d < bd) { bd = d; best = q; } }); if (best) { best.v = 6.5; best.spin += P*2; wake(); } },
  };
}
