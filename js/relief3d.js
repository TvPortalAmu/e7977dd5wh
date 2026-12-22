/* Afghanistan as a solid relief model, drawn with WebGL from real elevation data.
   Draws only when something changes, so an idle page costs no battery. */
(() => {
'use strict';
const MAP = window.AMU_MAP, MW = MAP.w, MH = MAP.h, SX = 2 / MH, EX = .17, WALL = -.085;
const wx = x => (x - MW / 2) * SX, wz = y => (y - MH / 2) * SX;
const V = {
  sub:(a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], dot:(a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], norm:a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); } };
const VS = `attribute vec4 a;uniform mat4 m;uniform float lift[35];uniform float grow;varying vec2 uv;varying float h;varying float w;
void main(){int id=int(a.w+.5);float l=0.;for(int i=0;i<35;i++){if(i==id)l=lift[i];}
uv=vec2((a.x*${(1/SX).toFixed(3)}+${(MW/2).toFixed(1)})/${MW.toFixed(1)},(a.z*${(1/SX).toFixed(3)}+${(MH/2).toFixed(1)})/${MH.toFixed(1)});
w=id==0?1.:0.;h=a.y;gl_Position=m*vec4(a.x,id==0?${WALL}:a.y*grow+l,a.z,1.);}`;
const FS = `precision mediump float;varying vec2 uv;varying float h;varying float w;uniform sampler2D shade,over;uniform vec3 c0,c1,c2,wall;uniform float dim;
void main(){float s=texture2D(shade,uv).r;float e=h/${EX.toFixed(3)};vec3 g=mix(mix(c0,c1,smoothstep(.02,.4,e)),c2,smoothstep(.36,.82,e));
vec4 o=texture2D(over,uv);vec3 c=mix(g*dim,o.rgb/max(o.a,.001),o.a)*(.34+.92*s);
float k=smoothstep(.01,.16,w);c=mix(c,wall*(1.-w*.8),k);gl_FragColor=vec4(c,1.);}`;
const LVS = `attribute vec4 a;uniform mat4 m;uniform float grow;varying float s;void main(){s=a.w;gl_Position=m*vec4(a.x,a.y*grow+.004,a.z,1.);}`;
const LFS = `precision mediump float;uniform vec4 col;uniform float upto;varying float s;void main(){if(s>upto)discard;gl_FragColor=col;}`;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

class Relief {
  constructor(canvas) {
    this.c = canvas; const gl = this.gl = canvas.getContext('webgl', { antialias:true, alpha:true, premultipliedAlpha:true, powerPreference:'low-power' });
    if (!gl || !gl.getExtension('OES_element_index_uint')) throw new Error('no webgl');
    this.cam = { x:MW / 2, y:MH / 2, d:4.6, pitch:52, yaw:0, ox:0, oy:0 }; this.lift = new Float32Array(35); this.liftTo = new Float32Array(35); this.grow = 1; this.on = []; this.ready = false; this.dirty = false;
    this.pal = { c0:[.05,.17,.22], c1:[.13,.36,.42], c2:[.93,.96,.96], wall:[.07,.36,.47], line:[.12,.66,.85,1] }; this.dim = 1;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); this.draw(); });
  }
  async start(T) {
    const [hi, sh] = await Promise.all([load(T.height), load(T.shade)]), c = document.createElement('canvas'); c.width = T.w; c.height = T.h; const x = c.getContext('2d', { willReadFrequently:true });
    x.drawImage(hi, 0, 0); this.px = x.getImageData(0, 0, T.w, T.h).data; this.T = T; this.shadeImg = sh;
    this.ov = document.createElement('canvas'); this.ov.width = 1600; this.ov.height = Math.round(1600 * MH / MW); this.paths = MAP.provinces.map(p => new Path2D(p.d));
    this.setup(); this.ready = true; return this;
  }
  hAt(mx, my) { const T = this.T, i = Math.max(0, Math.min(T.w - 1, Math.round(mx / MW * T.w))), j = Math.max(0, Math.min(T.h - 1, Math.round(my / MH * T.h))); return Math.pow(this.px[(j * T.w + i) * 4] / 255, 1.25) * EX; }
  idAt(mx, my) { const T = this.T, i = Math.round(mx / MW * T.w), j = Math.round(my / MH * T.h); return i < 0 || j < 0 || i >= T.w || j >= T.h ? 0 : this.px[(j * T.w + i) * 4 + 1]; }
  prog(v, f) { const gl = this.gl, p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; }
  setup() {
    const gl = this.gl, T = this.T, st = innerWidth < 760 || (navigator.deviceMemory || 8) < 4 ? 2 : 1, W = Math.floor((T.w - 1) / st) + 1, H = Math.floor((T.h - 1) / st) + 1, v = new Float32Array(W * H * 4), ids = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = (j * st * T.w + i * st) * 4, k = j * W + i, mx = i * st / T.w * MW, my = j * st / T.h * MH; ids[k] = i && j && i < W - 1 && j < H - 1 ? this.px[q + 1] : 0; v[k*4] = wx(mx); v[k*4+1] = Math.pow(this.px[q] / 255, 1.25) * EX; v[k*4+2] = wz(my); v[k*4+3] = ids[k]; }
    const ix = []; for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (ids[a] || ids[b] || ids[c] || ids[d]) ix.push(a, c, b, b, c, d); }
    this.A = this.prog(VS, FS); this.B = this.prog(LVS, LFS); this.n = ix.length;
    const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    this.vb = buf(gl.ARRAY_BUFFER, v); this.ib = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix));
    /* the Panj and the Amu, as a ribbon lying on the ground */
    const pts = []; T.river.split('M').slice(1).forEach(s => s.split('L').forEach(p => { const [x, y] = p.trim().split(' ').map(Number); if (y > -2) pts.push([x, y]); }));
    const rb = []; let len = 0; const L = pts.map((p, i) => (i && (len += Math.hypot(p[0] - pts[i-1][0], p[1] - pts[i-1][1])), len)), R = 2.1;
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * R, ny = (b[0] - a[0]) / l * R, h = Math.max(this.hAt(p[0], p[1]), this.hAt(p[0] + 4, p[1]), this.hAt(p[0], p[1] + 4)); rb.push(wx(p[0] + nx), h, wz(p[1] + ny), L[i] / len, wx(p[0] - nx), h, wz(p[1] - ny), L[i] / len); });
    this.rb = buf(gl.ARRAY_BUFFER, new Float32Array(rb)); this.rn = rb.length / 4;
    const tex = s => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, ...a)); if (s) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); return t; };
    this.ts = tex(this.shadeImg); this.to = tex(this.ov); this.up = 1; gl.enable(gl.DEPTH_TEST);
  }
  /* fill: id -> css colour or null; marks: [{x,y,r,c,a}] */
  paint(fill, o = {}) { this.last = [fill, o]; if (!this.ready) return; const c = this.ov.getContext('2d'), k = this.ov.width / MW; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.ov.width, this.ov.height); c.setTransform(k, 0, 0, k, 0, 0);
    MAP.provinces.forEach((p, i) => { const f = fill(p.id); if (f) { c.globalAlpha = o.alpha ?? .92; c.fillStyle = f; c.fill(this.paths[i]); } }); c.globalAlpha = 1;
    c.strokeStyle = o.line || 'rgba(244,247,247,.42)'; c.lineWidth = .95; c.lineJoin = 'round'; this.paths.forEach(p => c.stroke(p));
    (o.marks || []).forEach(m => { c.globalAlpha = m.a ?? .8; c.fillStyle = m.c; c.beginPath(); c.arc(m.x, m.y, m.r, 0, 7); c.fill(); c.globalAlpha = 1; if (m.s) { c.strokeStyle = m.s; c.lineWidth = 1.2; c.stroke(); } });
    if (o.sel) { c.strokeStyle = o.selc || '#F4F7F7'; c.lineWidth = 2.6; [].concat(o.sel).forEach(id => { const i = MAP.provinces.findIndex(p => p.id === id); if (i >= 0) c.stroke(this.paths[i]); }); }
    this.texDirty = true; this.draw(); }
  raise(ids, by = .05) { this.liftTo.fill(0); [].concat(ids || []).forEach(id => { const i = MAP.provinces.findIndex(p => p.id === id); if (i >= 0) this.liftTo[i + 1] = by; }); this.anim(); }
  frame(w, h) { /* distance that fits a map-space box */ const a = this.c.clientWidth / Math.max(1, this.c.clientHeight), f = Math.tan(16 * Math.PI / 180); return Math.max(h * SX / 2 / f * .92, w * SX / 2 / f / a) * 1.05; }
  view(o) { this.fly = null; Object.assign(this.cam, o); this.draw(); }
  flyTo(o, ms = 1300) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) { this.view(o); this.lift.set(this.liftTo); this.draw(); return Promise.resolve(); }
    const from = { ...this.cam }, to = { ...this.cam, ...o }, hop = Math.hypot(to.x - from.x, to.y - from.y) * SX; if (this.fly) this.fly.done(); return new Promise(done => { this.fly = { from, to, t0:performance.now(), ms, hop, done }; this.anim(); });
  }
  anim() { if (this.raf) return; const step = t => { this.raf = 0; let more = false; const f = this.fly;
      if (f) { const k = Math.min(1, Math.max(0, (t - f.t0) / f.ms)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; for (const p in f.to) this.cam[p] = f.from[p] + (f.to[p] - f.from[p]) * e; this.cam.d += Math.sin(Math.PI * e) * f.hop * .55; if (k < 1) more = true; else { this.fly = null; f.done(); } }
      for (let i = 0; i < 35; i++) { const d = this.liftTo[i] - this.lift[i]; if (Math.abs(d) > .0004) { this.lift[i] += d * .16; more = true; } else this.lift[i] = this.liftTo[i]; }
      this.render(); if (more) this.raf = requestAnimationFrame(step); }; this.raf = requestAnimationFrame(step); }
  draw() { this.anim(); }
  mats() { const c = this.cam, r = Math.PI / 180, tx = wx(c.x), tz = wz(c.y), ty = .05, p = c.pitch * r, y = c.yaw * r, eye = [tx + c.d * Math.cos(p) * Math.sin(y), ty + c.d * Math.sin(p), tz + c.d * Math.cos(p) * Math.cos(y)], F = V.norm(V.sub([tx, ty, tz], eye)), R = V.norm(V.cross(F, Math.abs(F[1]) > .999 ? [0, 0, -1] : [0, 1, 0])), U = V.cross(R, F), w = this.c.clientWidth || 1, h = this.c.clientHeight || 1, f = 1 / Math.tan(16 * r), a = w / h, n = .1, z = 40;
    const v = [R[0], U[0], -F[0], 0, R[1], U[1], -F[1], 0, R[2], U[2], -F[2], 0, -V.dot(R, eye), -V.dot(U, eye), V.dot(F, eye), 1], P = [f / a, 0, 0, 0, 0, f, 0, 0, -c.ox, -c.oy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], m = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) m[i*4+j] = P[j] * v[i*4] + P[4+j] * v[i*4+1] + P[8+j] * v[i*4+2] + P[12+j] * v[i*4+3]; return { m, eye, R, U, F, f, a, w, h }; }
  render() {
    if (!this.ready || this.lost || !this.c.isConnected || !this.c.clientWidth) return; const gl = this.gl, dpr = Math.min(1.75, devicePixelRatio || 1), W = Math.round(this.c.clientWidth * dpr), H = Math.round(this.c.clientHeight * dpr); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    const M = this.M = this.mats(), A = this.A, B = this.B, P = this.pal; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(A.p); gl.uniformMatrix4fv(A.u.m, false, M.m); gl.uniform1fv(A.u.lift, this.lift); gl.uniform1f(A.u.grow, this.grow); gl.uniform1f(A.u.dim, this.dim); ['c0', 'c1', 'c2', 'wall'].forEach(k => gl.uniform3fv(A.u[k], P[k]));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ts); gl.uniform1i(A.u.shade, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.to); if (this.texDirty) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.ov); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); this.texDirty = false; } gl.uniform1i(A.u.over, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0);
    gl.useProgram(B.p); gl.uniformMatrix4fv(B.u.m, false, M.m); gl.uniform1f(B.u.grow, this.grow); gl.uniform1f(B.u.upto, 1); gl.uniform4fv(B.u.col, P.line); gl.bindBuffer(gl.ARRAY_BUFFER, this.rb); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.rn);
    this.on.forEach(f => f(this));
  }
  project(mx, my, up = 0) { const M = this.M; if (!M) return null; const x = wx(mx), y = this.hAt(mx, my) * this.grow + (this.lift[this.idAt(mx, my)] || 0) + up, z = wz(my), m = M.m, w = m[3]*x + m[7]*y + m[11]*z + m[15]; if (w <= 0) return null; return [((m[0]*x + m[4]*y + m[8]*z + m[12]) / w * .5 + .5) * M.w, (.5 - (m[1]*x + m[5]*y + m[9]*z + m[13]) / w * .5) * M.h]; }
  pick(sx, sy) { const M = this.M; if (!M) return null; const nx = (sx / M.w * 2 - 1 - this.cam.ox) * M.a / M.f, ny = (1 - sy / M.h * 2 - this.cam.oy) / M.f, d = V.norm([0, 1, 2].map(i => M.R[i] * nx + M.U[i] * ny + M.F[i])); if (d[1] > -.01) return null;
    let t = (.24 - M.eye[1]) / d[1]; for (let i = 0; i < 160; i++, t += .012) { const x = M.eye[0] + d[0]*t, y = M.eye[1] + d[1]*t, z = M.eye[2] + d[2]*t, mx = x / SX + MW / 2, my = z / SX + MH / 2, id = this.idAt(mx, my); if (y < -.02) return null; if (id && y <= this.hAt(mx, my) * this.grow + this.lift[id]) return MAP.provinces[id - 1].id; } return null; }
}
let one = null;
/* one shared model for the whole site; resolves to null where WebGL is not available */
window.AmuRelief = () => one || (one = new Promise(ok => {
  const go = () => { try { const c = document.createElement('canvas'); c.className = 'gl'; const r = new Relief(c); r.start(window.AMU_TERRAIN).then(ok, () => ok(null)); } catch (e) { ok(null); } };
  if (window.AMU_TERRAIN) return go(); const s = document.createElement('script'); s.src = (window.AMU_BASE || '') + 'js/terrain.js'; s.onload = go; s.onerror = () => ok(null); document.head.append(s);
}));
})();
