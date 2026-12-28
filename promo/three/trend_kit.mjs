// Shared by the five "trend" shorts (1080x1920, 60 fps): glow, smoke, points, text, captions, camera rail.
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
export const CSS = { ink: '#EAF2FF', gold: '#FFC857', cyan: '#2EE6C8', vi: '#B48CFF', dim: '#93A0B8', coral: '#FF7A6B' };
export const BG = 0x04060d, CY = 0x2ee6c8, GO = 0xffc857, VI = 0x9b5cf6, INK = 0xeaf2ff, CO = 0xff6b5e;
export const clamp01 = (x) => Math.min(1, Math.max(0, x)), ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const easeIO = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; }, lerp = (a, b, k) => a + (b - a) * k;
export const win = (t, a, b, fi = 0.3, fo = 0.3) => ease((t - a) / fi) * ease((b - t) / fo), fmt = (n) => n.toLocaleString('en-US');
export const hash = (i, k) => { let h = Math.imul(i * 374761393 + k * 668265263, 1274126177) >>> 0; h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const FONT = '"DejaVu Sans", sans-serif';

export function makeKit(THREE, W, H, film, { fov = 40, bg = BG } = {}) {
  const A = THREE.AdditiveBlending, scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.02, 4000), hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-540, 540, 960, -960, -10, 10);
  const C = (h) => new THREE.Color(h), V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const mat = (w) => { const m = new LineMaterial({ color: 0xffffff, linewidth: w, vertexColors: true, transparent: true, blending: A, depthWrite: false }); m.resolution.set(W, H); return m; };
  const fin = (l, parent) => { l.frustumCulled = false; parent.add(l); return l; };
  const line = (pts, w, col, k, parent = scene) => { const g = new LineGeometry(), c = C(col).multiplyScalar(k); g.setPositions(pts.flatMap((p) => [p.x, p.y, p.z])); g.setColors(pts.flatMap(() => [c.r, c.g, c.b])); return fin(new Line2(g, mat(w)), parent); };
  const segs = (arr, w, col, k, parent = scene) => { const g = new LineSegmentsGeometry(), c = C(col).multiplyScalar(k), cc = []; g.setPositions(arr); for (let i = 0; i < arr.length / 3; i++) cc.push(c.r, c.g, c.b); g.setColors(cc); return fin(new LineSegments2(g, mat(w)), parent); };
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const halo = tex(canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,.5)'); r.addColorStop(0.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  const smokeT = [3, 8, 21].map((s) => tex(canvas(128, 128, (g, N) => { const im = g.createImageData(N, N), q = (x, y, o) => hash((x & 255) + 256 * (y & 255) + 65536 * o, s);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0, a = 0.5, f = 3 / N; for (let o = 0; o < 4; o++) { const X = x * f, Y = y * f, i = X | 0, j = Y | 0, u = ease(X - i), v = ease(Y - j); n += a * lerp(lerp(q(i, j, o), q(i + 1, j, o), u), lerp(q(i, j + 1, o), q(i + 1, j + 1, o), u), v); a /= 2; f *= 2; }
      const r = Math.hypot(x - N / 2, y - N / 2) / (N / 2), k = 4 * (y * N + x); im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * clamp01((n - 0.3) * 2.2) * Math.max(0, 1 - r) ** 1.7; } g.putImageData(im, 0, 0); })));
  const glow = (parent = scene) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, blending: A, depthWrite: false, depthTest: false })); parent.add(s); return s; };
  // round glowing points: pos and col are flat arrays; size in pixels (persp: size in world units instead)
  function points(pos, col, { size = 3, persp = 0, parent = scene, sizes = null } = {}) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(col), 3)); if (sizes) g.setAttribute('aS', new THREE.BufferAttribute(Float32Array.from(sizes), 1));
    const m = new THREE.ShaderMaterial({ transparent: true, blending: A, depthWrite: false, vertexColors: true, uniforms: { uS: { value: size }, uP: { value: persp }, uO: { value: 1 }, uH: { value: H } },
      vertexShader: `uniform float uS,uP,uH;${sizes ? 'attribute float aS;' : ''}varying vec3 c;varying float f;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=uS${sizes ? '*aS' : ''};if(uP>0.)s*=uP*projectionMatrix[1][1]*uH*.5/max(.01,-p.z);f=min(1.,s*s/2.25);gl_PointSize=max(1.5,s);}`,
      fragmentShader: 'uniform float uO;varying vec3 c;varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*2.6)*smoothstep(1.,.75,r);gl_FragColor=vec4(c*a*f*uO,1.);}' });
    return fin(new THREE.Points(g, m), parent);
  }
  const dust = (n, box, off = [0, 0, 0], k = 0.4) => points(Array.from({ length: 3 * n }, (_, i) => (hash(i, 61) - 0.5) * box[i % 3] + off[i % 3]), Array.from({ length: 3 * n }, (_, i) => [0.5, 0.65, 1][i % 3] * k * (0.3 + hash((i / 3) | 0, 5))), { size: 4 });

  // flash + lit smoke for a list of events {t, p, c, s}; a pure function of time
  const pool = (n, map) => Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: map(i), transparent: true, blending: A, depthWrite: false, depthTest: false })); s.visible = false; s.renderOrder = 5; scene.add(s); return s; });
  const flashes = pool(40, () => halo), smoke = pool(120, (i) => smokeT[i % 3]);
  function fx(t, list, gain = 1) {
    let fi = 0, si = 0;
    for (let k = list.length - 1; k >= 0; k--) { const e = list[k], a = t - e.t; if (a < 0 || a > 1.8) continue; const c = C(e.c), s = e.s || 1;
      if (a < 0.6 && fi < flashes.length) { const f = flashes[fi++]; f.visible = true; f.position.copy(e.p); f.scale.setScalar(s * (1.2 + 1.8 * a)); f.material.color.copy(c).lerp(C(INK), 0.45).multiplyScalar(Math.exp(-a / 0.12) * 0.85 * gain); }
      for (let j = 0; j < 4 && si < smoke.length; j++) { const m = smoke[si++], r1 = hash(k + 3, j), r2 = hash(k + 3, j + 9), u = a / (1.1 + 0.6 * r1); m.visible = u < 1; if (u >= 1) continue; const g = 1 - (1 - u) ** 2; m.position.set(e.p.x + (r1 - 0.5) * 0.8 * g * s, e.p.y + (0.1 + 0.6 * r2) * g * s, e.p.z + (r2 - 0.5) * 0.5 * g * s); m.scale.setScalar(s * (0.3 + 1.2 * g)); m.material.rotation = r1 * 6.3 + u * (r2 - 0.5); m.material.color.copy(c).lerp(C(INK), 0.15).multiplyScalar(ease(a / 0.08) * (1 - u) ** 1.6 * 0.26 * gain); } }
    for (; fi < flashes.length; fi++) flashes[fi].visible = false; for (; si < smoke.length; si++) smoke[si].visible = false;
  }

  // ---- HUD: everything stays inside TikTok's safe area
  const items = [];
  function plane(c, x, y, o = {}) { const w = c.width / 2, h = c.height / 2; if (Math.abs(x) + w / 2 > 535 || y + h / 2 > 840 || y - h / 2 < -680) throw new Error(`HUD off safe area: ${o.name || ''} ${w}x${h} at ${x},${y}`);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthTest: false, toneMapped: false })); m.position.set(x, y, 0); hud.add(m); const it = { m, x, y, w, c, t0: 0, t1: 1, fi: 0.2, fo: 0.25, ...o }; items.push(it); return it; }
  const text = (lines, size, col, o = {}) => { lines = [].concat(lines); const g0 = document.createElement('canvas').getContext('2d'), font = `${o.weight || 800} ${size * 2}px ${FONT}`; g0.font = font; const w = Math.ceil(Math.max(...lines.map((l) => g0.measureText(l).width))) + size * 0.8, lh = size * 2.5;
    return canvas(w, Math.ceil(lh * lines.length + size * 0.4), (g) => { g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round'; lines.forEach((l, i) => { const Y = lh * (i + 0.5) + size * 0.2; g.strokeStyle = 'rgba(2,4,10,.85)'; g.lineWidth = size * 0.34; g.strokeText(l, w / 2, Y); if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = size * 0.7; } g.fillStyle = Array.isArray(col) ? col[i] : col; g.fillText(l, w / 2, Y); g.shadowBlur = 0; }); }); };
  const say = (lines, size, col, y, t0, t1, o = {}) => plane(text(lines, size, col, o), o.x || 0, y, { t0, t1, ...o });
  // a big live number (or any string) with a caption line under it; redrawn only when it changes
  function live(y, size, sub = 0, w = 1000) { const h = size * 2.5 + (sub ? sub * 2.8 : 0), c = canvas(w * 2, Math.ceil(h), () => {}), it = plane(c, 0, y, { k: 0 }); let was = null;
    it.set = (s, below = '', col = CSS.ink, sh = CSS.gold) => { const k = s + '|' + below + col; if (k === was) return; was = k; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; let z = size * 2; do { g.font = `800 ${z}px ${FONT}`; z -= 4; } while (g.measureText(s).width > c.width - 60); g.shadowColor = sh; g.shadowBlur = size * 0.35; g.fillStyle = col; g.fillText(s, w, size * 1.25); g.shadowBlur = 0; if (below) { g.font = `700 ${sub * 2}px ${FONT}`; g.fillStyle = CSS.dim; g.fillText(below, w, size * 2.5 + sub * 1.3); } it.m.material.map.needsUpdate = true; }; return it; }
  // captions: each spoken phrase appears when it is said
  const wrap = (s) => { const nl = Math.ceil(s.length / 25), lim = Math.ceil(s.length / nl) + 3, L = ['']; for (const x of s.split(' ')) { if ((L[L.length - 1] + ' ' + x).trim().length > lim) L.push(x); else L[L.length - 1] = (L[L.length - 1] + ' ' + x).trim(); } return L; };
  for (const [at, a, b, caps] of film.voice) caps.forEach(([s, src], i) => { const t0 = at + Math.max(0, src - a) - 0.04, t1 = i + 1 < caps.length ? at + caps[i + 1][1] - a - 0.04 : at + b - a + 0.25; say(wrap(s), 47, CSS.ink, -560, t0, t1, { fi: 0.1, fo: 0.08 }); });

  const cam = (shots, t) => { let i = shots.length - 1; while (i && shots[i][0] > t) i--; const get = (j) => shots[j][2](t), c = get(i); if (!i || !shots[i][1]) return c; const k = easeIO((t - shots[i][0]) / shots[i][1]); if (k >= 1) return c; const p = get(i - 1); return { p: p.p.clone().lerp(c.p, k), l: p.l.clone().lerp(c.l, k), up: c.up }; };
  const P = (px, py, pz, lx = 0, ly = 0, lz = 0) => ({ p: V(px, py, pz), l: V(lx, ly, lz) });
  function finish(t, shots, shake = 0) {
    for (const it of items) { const a = it.k !== undefined ? it.k : win(t, it.t0, it.t1, it.fi, it.fo); it.m.visible = a > 0.003; if (!it.m.visible) continue; it.m.material.opacity = a; let s = 1 + (it.bump || 0); if (it.slam) s = 1 + 0.35 * (1 - clamp01((t - it.t0) / 0.25)) ** 2; it.m.scale.set(s, s, 1); }
    if (shots) { const c = cam(shots, t); camera.position.copy(c.p).add(V(shake * Math.sin(t * 91), shake * Math.cos(t * 77))); camera.up.copy(c.up || V(0, 1, 0)); camera.lookAt(c.l); }
  }
  return { A, scene, camera, hud, hudCam, C, V, P, mat, line, segs, canvas, tex, halo, smokeT, glow, points, dust, fx, plane, text, say, live, finish, items };
}
