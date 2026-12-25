// scene_pi_blocks.js — "TWO BLOCKS COUNT PI". 1080x1920, 60 fps.
// Every position, hit, count and slow-motion factor comes from pi_blocks_timeline.mjs (exact
// elastic collisions, checked by pi_blocks_check.mjs); the sound is built from the same hits.
// Five rounds, each seen from its own angle; then one flight up to "speed space", where the
// two speeds are a point on a circle and every hit claims one more equal slice of it.
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { ROUNDS, VOICE, CIRCLE, CLIMAX, DURATION as DUR } from './pi_blocks_timeline.mjs';
import { blocksAt, simulate, thetaOf } from './pi_blocks_math.mjs';

export const FPS = 60;
export const DURATION = DUR;
const BG = 0x04060d, CY = 0x2ee6c8, GO = 0xffc857, VI = 0x9b5cf6, INK = 0xeaf2ff;
const CSS = { ink: '#EAF2FF', gold: '#FFC857', cyan: '#2EE6C8', vi: '#B48CFF', dim: '#93A0B8' };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const easeIO = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };
const win = (t, a, b, fi = 0.3, fo = 0.3) => ease((t - a) / fi) * ease((b - t) / fo);
const lerp = (a, b, k) => a + (b - a) * k;
const FONT = '"DejaVu Sans", sans-serif';
const W1 = 0.5;                                              // the small block's width
const fmt = (n) => n.toLocaleString('en-US');
// what is on stage when: round i owns [ON[i], ON[i + 1])
const ON = [-1, 7.55, 14.35, 21.4, 34.3, 1e9];

export async function buildAsync(THREE, W, H) {
  const formula = new Image(); formula.src = '/tex_pi/formula.png'; await formula.decode();
  const A = THREE.AdditiveBlending, scene = new THREE.Scene(); scene.background = new THREE.Color(BG); scene.fog = new THREE.FogExp2(BG, 0.022);
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 300);
  const hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-540, 540, 960, -960, -10, 10);
  const C = (h) => new THREE.Color(h), V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const mat = (w, o = {}) => { const m = new LineMaterial({ color: 0xffffff, linewidth: w, vertexColors: true, transparent: true, blending: A, depthWrite: false, ...o }); m.resolution.set(W, H); return m; };
  function line(pts, w, col, k, parent) {
    const g = new LineGeometry(), c = C(col).multiplyScalar(k); g.setPositions(pts.flatMap((p) => [p.x, p.y, p.z])); g.setColors(pts.flatMap(() => [c.r, c.g, c.b]));
    const l = new Line2(g, mat(w)); l.frustumCulled = false; parent.add(l); return l;
  }
  function segs(arr, w, col, k, parent) {
    const g = new LineSegmentsGeometry(), c = C(col).multiplyScalar(k); g.setPositions(arr); const cc = []; for (let i = 0; i < arr.length / 3; i++) cc.push(c.r, c.g, c.b); g.setColors(cc);
    const l = new LineSegments2(g, mat(w)); l.frustumCulled = false; parent.add(l); return l;
  }
  // ---------------------------------------------------------------- textures
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const halo = tex(canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,.5)');
    r.addColorStop(0.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  const hash = (i, k) => { let h = Math.imul(i * 374761393 + k * 668265263, 1274126177) >>> 0; h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const smokeT = [3, 8, 21].map((s) => tex(canvas(128, 128, (g, N) => { const im = g.createImageData(N, N); const q = (x, y, o) => hash((x & 255) + 256 * (y & 255) + 65536 * o, s);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0, a = 0.5, f = 3 / N; for (let o = 0; o < 4; o++) { const X = x * f, Y = y * f, i = X | 0, j = Y | 0, u = ease(X - i), v = ease(Y - j);
      n += a * lerp(lerp(q(i, j, o), q(i + 1, j, o), u), lerp(q(i, j + 1, o), q(i + 1, j + 1, o), u), v); a /= 2; f *= 2; }
      const r = Math.hypot(x - N / 2, y - N / 2) / (N / 2), k = 4 * (y * N + x); im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * clamp01((n - 0.3) * 2.2) * Math.max(0, 1 - r) ** 1.7; }
    g.putImageData(im, 0, 0); })));
  const pool = (n, map) => Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: map(i), transparent: true, blending: A, depthWrite: false, depthTest: false, fog: false })); s.visible = false; scene.add(s); return s; });
  const flashes = pool(40, () => halo), smoke = pool(130, (i) => smokeT[i % 3]);

  // ---------------------------------------------------------------- the stage: floor, wall, blocks (with a dim mirror image in the floor)
  const stage = new THREE.Group(); scene.add(stage);
  { const a = []; for (let i = -4; i <= 16; i++) a.push(i, 0, -5, i, 0, 5); for (let j = -5; j <= 5; j++) a.push(-4, 0, j, 16, 0, j); segs(a, 1.2, 0x4a6bb0, 0.3, stage); }
  line([V(0, 0.003, 0.9), V(16, 0.003, 0.9)], 2, CY, 0.28, stage); line([V(0, 0.003, -0.9), V(16, 0.003, -0.9)], 2, CY, 0.28, stage);
  scene.add(new THREE.AmbientLight(0x8aa0d0, 0.5)); const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 9, 7); scene.add(key);
  function box(w, h, d, col, label) {                                       // a dark glassy solid with glowing edges; the origin is its lower-left-middle
    const g = new THREE.Group(), geo = new THREE.BoxGeometry(w, h, d); geo.translate(w / 2, h / 2, 0);
    const parts = [1, -1].map((s) => { const q = new THREE.Group(); q.scale.y = s; g.add(q); const dim = s < 0 ? 0.22 : 1;
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: C(col).multiplyScalar(0.16 * dim), emissive: C(col).multiplyScalar(0.055 * dim), roughness: 0.35, metalness: 0.3, side: s < 0 ? THREE.BackSide : THREE.FrontSide })); q.add(m);
      const e = Array.from(new THREE.EdgesGeometry(geo).attributes.position.array); segs(e, s < 0 ? 2 : 4.2, col, s < 0 ? 0.16 : 0.95, q);
      if (label) { const c = canvas(512, 512, (x) => { x.fillStyle = CSS.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 150; do { x.font = `800 ${z}px ${FONT}`; z -= 4; } while (x.measureText(label).width > 440); x.fillText(label, 256, 256); });
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, opacity: 0.95 * dim, depthWrite: false })); p.position.set(w / 2, h / 2, d / 2 + 0.006); if (s > 0) q.add(p); }
      return q; });
    return g;
  }
  const wall = box(0.35, 2.3, 3.0, VI, null); wall.position.x = -0.35; stage.add(wall);
  const small = box(W1, W1, W1, CY, '1 kg'); stage.add(small);
  const heavy = ROUNDS.map((R) => { const b = box(R.size, R.size, R.size, GO, fmt(R.M) + ' kg'); stage.add(b); return b; });
  const glowWall = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: 0xffffff, transparent: true, blending: A, depthWrite: false, depthTest: false })); stage.add(glowWall);

  // sparks: a fixed cloud, each spark a pure function of (hit, index, time)
  const NS = 420, sp = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.085, map: halo, vertexColors: true, transparent: true, blending: A, depthWrite: false, fog: false })); sp.frustumCulled = false;
  sp.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); sp.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); scene.add(sp);
  // the climax: one burst of light and sparks behind the number
  const NB = 260, burst = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.16, map: halo, vertexColors: true, transparent: true, blending: A, depthWrite: false, depthTest: false, fog: false })); burst.frustumCulled = false; scene.add(burst);
  burst.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NB * 3), 3)); burst.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NB * 3), 3));
  const rings = [0, 1, 2].map((i) => line(Array.from({ length: 97 }, (_, j) => V(Math.cos(j / 96 * 6.2832), Math.sin(j / 96 * 6.2832))), 3, [GO, VI, CY][i], 0.9, scene));
  function drawBurst(t) { const a = t - CLIMAX, on = a > 0 && a < 2.6, X = 1.8, Y = 4.0; burst.visible = on; rings.forEach((r, i) => { const u = (a - 0.12 * i) / 1.5; r.visible = on && u > 0 && u < 1; r.position.set(X, Y, -1.5); r.scale.setScalar(0.3 + 5.5 * (1 - (1 - clamp01(u)) ** 2.5)); r.material.opacity = (1 - clamp01(u)) ** 2; }); if (!on) return;
    const p = burst.geometry.attributes.position.array, q = burst.geometry.attributes.color.array; for (let i = 0; i < NB; i++) { const g = hash(i, 91) * 6.2832, v = 2 + 7 * hash(i, 92), d = (1 - Math.exp(-2.2 * a)) / 2.2, e = Math.max(0, 1 - a / (1.2 + 1.4 * hash(i, 93))) ** 1.6;
      p.set([X + Math.cos(g) * v * d, Y + Math.sin(g) * v * d - 0.35 * a * a, -1.2 + 2 * hash(i, 94)], 3 * i); C([GO, VI, INK][i % 3]).multiplyScalar(e).toArray(q, 3 * i); } burst.geometry.attributes.position.needsUpdate = burst.geometry.attributes.color.needsUpdate = true; }
  // faint dust everywhere, so the camera's turns and the flight are felt
  { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(hash(i, 61) - 0.4) * 34, -4 + 44 * hash(i, 62), (hash(i, 63) - 0.6) * 30], 3 * i); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.13, map: halo, color: 0x8fb0ff, transparent: true, opacity: 0.8, blending: A, depthWrite: false, fog: false }))); }

  const STRIDE = [1, 1, 7, 45, 420], countAt = (R, t) => { let lo = 0, hi = R.N; while (lo < hi) { const m = (lo + hi) >> 1; if (R.hits[m] <= t) lo = m + 1; else hi = m; } return lo; };

  function drawBlocks(t, i) {
    const R = ROUNDS[i], b = blocksAt(R.M, R.phiAt(t), R.x1); const back = (u) => { u = clamp01(u); return 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; }, pop = i === 0 ? 1 : Math.max(0.001, back((t - ON[i]) / 0.45)) , gone = 1 - ease((t - ON[i + 1] + 0.22) / 0.2); small.scale.setScalar(Math.max(0.001, pop * gone)); heavy[i].scale.setScalar(Math.max(0.001, pop * gone)); small.position.x = b.x1; heavy.forEach((h, j) => { h.visible = j === i; }); heavy[i].position.x = b.x2 + W1;
    const n = countAt(R, t); let fi = 0, si = 0, pi = 0; const P = sp.geometry.attributes.position.array, K = sp.geometry.attributes.color.array;
    const st = STRIDE[i];
    for (let k = n ? n - 1 - ((n - 1) % st) : -1; k >= 0; k -= st) {
      const age = t - R.hits[k]; if (age > 1.8) break;
      const onWall = k % 2 === 1 || (st > 1 && Math.floor(k / st) % 2 === 1), q = blocksAt(R.M, (k + 1) * R.theta + 1e-9, R.x1);
      const x = onWall ? 0 : q.x1 + W1, y = W1 * 0.5, c = onWall ? C(VI) : C(GO);
      if (fi < flashes.length && age < 0.6) { const f = flashes[fi++], a = Math.exp(-age / 0.1); f.visible = true; f.position.set(x, y, 0.28); f.scale.setScalar((st > 1 ? 1.1 : 1.7) * (0.8 + 2.4 * age)); f.material.color.copy(c).lerp(C(INK), 0.45).multiplyScalar(a * 0.95); }
      for (let w = 0; w < 4 && si < smoke.length; w++) { const s = smoke[si++], r1 = hash(k + 7, w), r2 = hash(k + 7, w + 9), u = age / (1.2 + 0.6 * r1); s.visible = u < 1; if (u >= 1) continue; const g = 1 - (1 - u) ** 2;
        s.position.set(x + (r1 - 0.4) * 0.8 * g, y + 0.1 + (0.5 + 0.7 * r2) * g, 0.2 + (r2 - 0.5) * 0.7 * g); s.scale.setScalar(0.3 + 1.3 * g); s.material.rotation = r1 * 6.3 + u * (r2 - 0.5);
        s.material.color.copy(c).lerp(C(INK), 0.2).multiplyScalar(ease(age / 0.08) * (1 - u) ** 1.6 * 0.26); }
      for (let w = 0; w < 14 && pi < NS && age < 0.75; w++, pi++) { const a = hash(k, w + 31) * 6.283, v = 1.2 + 3.4 * hash(k, w + 57), z = (hash(k, w + 77) - 0.5) * 2.4; const d = (1 - Math.exp(-3 * age)) / 3;
        P.set([x + Math.cos(a) * v * d, Math.max(0.02, y + Math.abs(Math.sin(a)) * v * d - 2.2 * age * age), z * d + 0.26], 3 * pi); const e = (1 - age / 0.75) ** 2; c.toArray(K, 3 * pi); for (let j = 0; j < 3; j++) K[3 * pi + j] = lerp(K[3 * pi + j], 1, 0.4) * e; }
    }
    for (; fi < flashes.length; fi++) flashes[fi].visible = false; for (; si < smoke.length; si++) smoke[si].visible = false;
    for (; pi < NS; pi++) { P.set([0, -99, 0], 3 * pi); K.fill(0, 3 * pi, 3 * pi + 3); }
    sp.geometry.attributes.position.needsUpdate = sp.geometry.attributes.color.needsUpdate = true;
    // when hits are too dense to see one by one, the wall itself burns
    const rate = (countAt(R, t + 0.02) - countAt(R, t - 0.02)) / 0.04, g = clamp01(Math.log10(1 + rate) / 3.8);
    glowWall.position.set(0.12, W1 * 0.55, 0.3); glowWall.scale.setScalar(0.6 + 2.6 * g); glowWall.material.color.copy(C(GO)).lerp(C(INK), 0.5).multiplyScalar(rate > 20 ? 0.75 * g * (0.85 + 0.15 * hash(Math.floor(t * 60), 5)) : 0);
    return n;
  }

  // ---------------------------------------------------------------- speed space: the point (heavy speed, light speed) on its circle, M = 100
  const SP = V(1.4, 26, 0), RC = 2.05, space = new THREE.Group(); space.position.copy(SP); scene.add(space);
  const M = 100, th = thetaOf(M), pts = simulate(M, true).pts.map(([X, Y]) => [X / 10 * RC, Y / 10 * RC]);
  const label = (str, col, size, x, y, z = 0) => { const c = canvas(1024, 128, (g) => { g.font = `700 64px ${FONT}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 512, 64); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), transparent: true, depthWrite: false, depthTest: false, fog: false })); s.scale.set(size * 8, size, 1); s.position.set(x, y, z); space.add(s); return s; };
  const axes = [line([V(-2.55, 0), V(2.55, 0)], 2.4, INK, 0.5, space), line([V(0, -2.55), V(0, 2.55)], 2.4, INK, 0.5, space)];
  const lab = [label('heavy block', CSS.gold, 0.42, 1.2, -0.27), label('small block ↑', CSS.cyan, 0.42, 0.0, 2.82)];
  const ringPts = Array.from({ length: 241 }, (_, i) => { const a = Math.PI - 2 * Math.PI * i / 240; return V(RC * Math.cos(a), RC * Math.sin(a)); });
  const ghost = line(ringPts, 3, VI, 0.75, space), ring = line(ringPts, 5, INK, 0.9, space), pen = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, blending: A, depthWrite: false, depthTest: false, fog: false })); space.add(pen);
  const HIT = Array.from({ length: 31 }, (_, k) => lerp(CIRCLE.hits[0], CIRCLE.hits[1], k / 30));
  const slices = pts.slice(1).map(([x, y], k) => {
    let d = Math.atan2(y, x) - Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const s = Math.sign(d), a1 = Math.PI + d, a0 = a1 - s * 2 * th, lo = Math.min(a0, a1) + 0.008, hi = Math.max(a0, a1) - 0.008;
    const sh = new THREE.Shape(); sh.moveTo(0.12 * Math.cos((lo + hi) / 2), 0.12 * Math.sin((lo + hi) / 2)); for (let i = 0; i <= 6; i++) { const a = lerp(lo, hi, i / 6); sh.lineTo((RC - 0.05) * Math.cos(a), (RC - 0.05) * Math.sin(a)); } sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }), col = C(CY).lerp(C(VI), k / 30), g = new THREE.Group(); space.add(g);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.35), emissive: col.clone().multiplyScalar(0.16), roughness: 0.4, transparent: true })); g.add(m);
    const e = segs(Array.from(new THREE.EdgesGeometry(geo, 30).attributes.position.array), 2.2, col.getHex(), 0.75, g); return { g, m, e, mid: (lo + hi) / 2 };
  });
  const chords = pts.slice(1).map(([x, y], k) => line([V(pts[k][0], pts[k][1], 0), V(x, y, 0)], 2.4, k % 2 ? VI : GO, 0.9, space));
  function drawSpace(t) {
    const on = t > CIRCLE.flight[0]; space.visible = on; if (!on) return;
    const kA = ease((t - 51.8) / 0.8), out = 1 - ease((t - 66) / 1.2), rd = easeIO((t - CIRCLE.ring[0]) / (CIRCLE.ring[1] - CIRCLE.ring[0])); axes.forEach((l) => { l.material.opacity = kA * (0.35 + 0.65 * out); }); lab.forEach((l) => { l.material.opacity = kA * (1 - ease((t - 57.0) / 0.5)); });
    ghost.material.opacity = win(t, 49.4, 54.6, 0.3, 1.2) * (0.8 + 0.35 * Math.sin(5 * t)); ghost.visible = ghost.material.opacity > 0.01; ring.geometry.instanceCount = Math.max(1, Math.round(240 * rd)); ring.visible = rd > 0; ring.material.opacity = 0.9;
    const n = HIT.filter((h) => h <= t).length, p = t < CIRCLE.ring[1] ? ringPts[Math.round(240 * rd)] : V(pts[n][0], pts[n][1]);
    pen.position.copy(p).setZ(0.08); pen.scale.setScalar(0.75); pen.material.color.copy(C(INK)).multiplyScalar(kA * out);
    const lift = 0.55 * easeIO((t - 57.4) / 3.5) * (1 - 0.5 * ease((t - 66) / 2));
    slices.forEach((s, k) => { const a = t - HIT[k]; s.g.visible = a > 0; if (a <= 0) return; const pop = 1 + 0.35 * Math.exp(-a / 0.12), q = 0.09 * Math.exp(-a / 0.25); s.g.scale.set(1, 1, Math.max(0.02, lift * pop)); s.g.position.set(q * Math.cos(s.mid), q * Math.sin(s.mid), -lift * pop - 0.02);
      s.m.material.emissiveIntensity = 1 + 7 * Math.exp(-a / 0.2) + 1.3 * ease((t - 66) / 1.5); });
    chords.forEach((c, k) => { const a = t - HIT[k]; c.visible = a > 0 && out > 0.01; c.material.opacity = (0.32 + 0.68 * Math.exp(-a / 0.35)) * out; });
    let fi = 0, si = 0;
    for (let k = n - 1; k >= 0; k--) { const a = t - HIT[k]; if (a > 1.8) break; const w = V(pts[k + 1][0], pts[k + 1][1], 0.1).add(SP), c = C(CY).lerp(C(VI), k / 30);
      if (a < 0.6 && fi < flashes.length) { const f = flashes[fi++]; f.visible = true; f.position.copy(w); f.scale.setScalar(1.0 + 1.6 * a); f.material.color.copy(c).lerp(C(INK), 0.5).multiplyScalar(Math.exp(-a / 0.12) * 0.8); }
      for (let j = 0; j < 3 && si < smoke.length; j++) { const s = smoke[si++], r1 = hash(k, j), r2 = hash(k, j + 9), u = a / (1.1 + 0.6 * r1); s.visible = u < 1; if (u >= 1) continue; const g = 1 - (1 - u) ** 2; s.position.copy(w).add(V((r1 - 0.5) * 0.7 * g, 0.55 * g * r2 + 0.1, 0.1)); s.scale.setScalar(0.25 + 0.95 * g); s.material.rotation = r1 * 6; s.material.color.copy(c).multiplyScalar(ease(a / 0.08) * (1 - u) ** 1.6 * 0.24); } }
    for (; fi < flashes.length; fi++) flashes[fi].visible = false; for (; si < smoke.length; si++) smoke[si].visible = false;
    return n;
  }

  // ---------------------------------------------------------------- HUD
  const items = [], BOTTOM = -900, TOP = 830;                       // inside the TikTok safe area: clear of the caption bar and the top tabs
  function plane(c, x, y, o = {}) { const w = c.width / 2, h = c.height / 2; if (Math.abs(x) + w / 2 > 530 || y + h / 2 > TOP || y - h / 2 < BOTTOM + 260) throw new Error(`HUD off safe area: ${o.name || ''} ${w}x${h} at ${x},${y}`);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthTest: false, toneMapped: false })); m.position.set(x, y, 0); hud.add(m); const it = { m, x, y, w, c, t0: 0, t1: 1, fi: 0.25, fo: 0.3, ...o }; items.push(it); return it; }
  const text = (lines, size, col, o = {}) => { lines = [].concat(lines); const g0 = document.createElement('canvas').getContext('2d'), font = `${o.weight || 800} ${size * 2}px ${FONT}`; g0.font = font; const w = Math.min(2100, Math.ceil(Math.max(...lines.map((l) => g0.measureText(l).width))) + size), lh = size * 2.5;
    return canvas(w, Math.ceil(lh * lines.length + size * 0.4), (g) => { g.font = font; g.textBaseline = 'middle'; g.textAlign = o.align || 'center'; g.lineJoin = 'round'; const X = o.align === 'left' ? size / 2 : w / 2; lines.forEach((l, i) => { const Y = lh * (i + 0.5) + size * 0.2; g.strokeStyle = 'rgba(2,4,10,.85)'; g.lineWidth = size * 0.34; g.strokeText(l, X, Y); if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = size * 0.7; } g.fillStyle = Array.isArray(col) ? col[i] : col; g.fillText(l, X, Y); g.shadowBlur = 0; }); }); };
  plane(text(['Two blocks. One wall.', 'Count the hits.'], 64, [CSS.ink, CSS.gold], { glow: 'rgba(255,200,87,.5)' }), 0, 640, { t0: -1, t1: 4.0, slam: true });
  // the counter and its caption lines
  const cc = canvas(1040, 420, () => {}), counter = plane(cc, 0, 600, { t0: 4.3, t1: 1e9, name: 'counter' }); let shown = null;
  function setCounter(n, sub, col) { const k = n + '|' + sub; if (k === shown) return; shown = k; const g = cc.getContext('2d'); g.clearRect(0, 0, 1040, 420); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 250px ${FONT}`; g.shadowColor = col; g.shadowBlur = 50; g.fillStyle = CSS.ink; g.fillText(fmt(n), 520, 150); g.shadowBlur = 0; g.font = `700 84px ${FONT}`; g.fillStyle = CSS.dim; g.fillText(sub, 520, 340); counter.m.material.map.needsUpdate = true; }
  const mass = ROUNDS.map((R, i) => plane(text(i ? `${fmt(R.M)} kg  vs  1 kg` : '1 kg  vs  1 kg', 46, CSS.gold), 0, 425, { t0: Math.max(4.3, ON[i] + 0.3), t1: [7.4, 14.2, 21.2, 31.9, 43.0][i] }));
  const sc = canvas(1040, 90, () => {}), slow = plane(sc, 0, 348, { t0: 0, t1: 0, name: 'slow' }); let slowTxt = '';
  // the results, left-aligned so the digits line up; then pi itself
  const colX = -250, rowY = (i) => 690 - 118 * i, mono = (s) => canvas(1000, 220, (g) => { g.font = `800 176px ${FONT}`; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,87,.55)'; g.shadowBlur = 30; const cw = 112; [...s].forEach((ch, j) => { g.fillStyle = CSS.gold; g.textAlign = 'center'; g.fillText(ch, 70 + cw * j + cw / 2, 112); }); });
  [3, 31, 314, 3141, 31415].forEach((n, i) => plane(mono(String(n)), 30, rowY(i), { t0: i < 4 ? 32.3 + 0.22 * i : 1e8, t1: 34.0 }));
  [3, 31, 314, 3141, 31415].forEach((n, i) => plane(mono(String(n)), 30, rowY(i), { t0: 46.6 + 0.12 * i, t1: 49.6 }));
  const piC = canvas(1040, 260, (g) => { g.font = `800 150px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.shadowColor = 'rgba(180,140,255,.9)'; g.shadowBlur = 50; g.fillStyle = CSS.ink; g.fillText('π = 3.1415…', 520, 130); });
  plane(piC, 0, 70, { t0: 47.7, t1: 49.6, slam: true });
  // speed space
  plane(text(['Speed space', 'speeds × √mass'], 50, [CSS.vi, CSS.dim]), 0, 690, { t0: 52.0, t1: 56.6 });
  const nC = canvas(900, 330, () => {}), sliceN = plane(nC, 0, 640, { t0: CIRCLE.hits[0], t1: 61.9, name: 'slices' }); let sn = -1;
  plane(text(['31 slices fit.', 'No room for a 32nd.'], 58, [CSS.ink, CSS.vi]), 0, 640, { t0: 62.0, t1: 63.8 });
  plane(canvas(1900, Math.round(1900 * formula.height / formula.width), (g, w, h) => g.drawImage(formula, 0, 0, w, h)), 0, 660, { t0: CIRCLE.formula[0], t1: 66.1, wipe: 1.1 });
  plane(text(['100× heavier = slices ≈10× thinner', '= one more digit of π'], 40, [CSS.gold, CSS.ink]), 0, 450, { t0: 64.7, t1: 66.1 });
  plane(canvas(600, 600, (g) => { g.font = `800 430px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,87,.9)'; g.shadowBlur = 70; g.fillStyle = CSS.ink; g.fillText('π', 300, 300); }), 0, 610, { t0: 66.4, t1: 69.9, fi: 0.8 });
  plane(text(['10,000,000,000 kg', 'How many hits?'], 60, [CSS.gold, CSS.ink], { glow: 'rgba(255,200,87,.5)' }), 0, 620, { t0: 70.1, t1: 1e9, slam: true });
  plane(text('Comment the number', 46, CSS.cyan), 0, 460, { t0: 71.3, t1: 1e9 });
  // narration captions (the spoken numbers are already on the counter)
  const wrap = (s) => { const nl = Math.ceil(s.length / 27), lim = Math.ceil(s.length / nl) + 3, w = s.split(' '), L = ['']; for (const x of w) { if ((L[L.length - 1] + ' ' + x).trim().length > lim) L.push(x); else L[L.length - 1] = (L[L.length - 1] + ' ' + x).trim(); } return L; };
  VOICE.forEach(([at, a, b, s], i) => { if (i === 0 || /^[\d,.]+$/.test(s) || at > 70) return; plane(text(wrap(s), 42, CSS.ink, { weight: 700 }), 0, -550, { t0: at - 0.05, t1: at + (b - a) + 0.3, fi: 0.12, fo: 0.15 }); });

  // ---------------------------------------------------------------- camera: one clean angle per round, a slow push while the hits run, turns in between
  const P = (px, py, pz, lx, ly, lz) => ({ p: V(px, py, pz), l: V(lx, ly, lz) }), mix = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k) });
  const push = (t, a, b, A0, B0) => mix(A0, B0, easeIO((t - a) / (b - a)));
  const sp0 = (x, y, z, lx = 0, ly = 0, lz = 0) => ({ p: V(x, y, z).add(SP), l: V(lx, ly, lz).add(SP) });
  const SHOTS = [
    [-9, 0, (t) => push(t, 0, 5.2, P(2.9, 2.6, 12.8, 2.1, 1.45, 0), P(1.9, 1.6, 11.6, 1.65, 1.35, 0))],
    [7.35, 1.5, (t) => push(t, 8.5, 13.5, P(7.4, 3.0, 9.8, 1.9, 1.5, 0), P(5.8, 2.3, 8.2, 1.2, 1.45, 0))],
    [14.1, 1.5, (t) => push(t, 15.5, 19.6, P(2.6, 9.2, 9.0, 1.9, 0.9, 0), P(1.4, 7.6, 6.6, 1.1, 1.0, 0))],
    [21.2, 1.5, (t) => push(t, 22.6, 28.6, P(3.2, 0.75, 11.0, 1.9, 1.8, 0), P(1.3, 0.55, 7.2, 0.95, 1.65, 0))],
    [29.0, 1.6, () => P(1.8, 1.4, 11.5, 1.6, 1.3, 0)],
    [34.1, 1.7, (t) => push(t, 36.4, 42.4, P(5.6, 5.2, 12.0, 1.8, 1.5, 0), P(3.0, 2.0, 7.4, 0.85, 1.6, 0))],
    [42.6, 0.8, (t) => push(t, 43.4, 49, P(2.0, 1.6, 13.0, 1.8, 2.0, 0), P(1.6, 2.4, 14.5, 1.8, 2.8, 0))],
    [CIRCLE.flight[0], CIRCLE.flight[1] - CIRCLE.flight[0], () => sp0(0, 0.1, 15.2, 0, 0.1, 0)],
    [57.0, 4.2, (t) => sp0(-5.6 + 0.15 * (t - 57), -5.4, 13.2, 0, 0.35, -0.2)],
    [61.9, 2.6, (t) => sp0(4.8 - 0.1 * (t - 62), 4.6, 14.6, 0, 0.1, -0.2)],
    [66.0, 2.6, (t) => sp0(0, 0, 15.6 + 0.22 * (t - 66), 0, 0.25, 0)],
  ];
  function cam(t) { let i = SHOTS.length - 1; while (SHOTS[i][0] > t) i--; const c = SHOTS[i][2](t); if (!i || !SHOTS[i][1]) return c; const k = easeIO((t - SHOTS[i][0]) / SHOTS[i][1]); return k >= 1 ? c : mix(SHOTS[i - 1][2](t), c, k); }

  function update(t) {
    let r = 0; while (t >= ON[r + 1]) r++; const R = ROUNDS[r];
    // the digits get the screen to themselves: the stage goes dark once the climax has been read (fog does not touch the lines)
    const lit = 1 - ease((t - 46.1) / 0.6); if (lit < 1) stage.traverse((o) => { if (o.material && o.material.isLineMaterial) o.material.opacity = lit; });
    stage.visible = lit > 0.003; sp.visible = stage.visible && t < CIRCLE.flight[0];
    let n = 0; if (t < CIRCLE.flight[0]) n = drawBlocks(t, r); else drawBlocks(CIRCLE.flight[0] - 0.01 + 0.3 * (t - CIRCLE.flight[0]), 4);
    if (t >= CIRCLE.flight[0]) drawSpace(t); else space.visible = false;
    // counter: on through every round, gone while the results or the pi reveal have the screen
    const cOn = win(t, 4.3, 32.0) + win(t, 34.4, 46.5); setCounter(n, n === 1 ? 'hit' : 'hits', CSS.gold); counter.k = cOn;
    counter.bump = t > R.hits[0] && n ? 0.1 * Math.exp(-(t - R.hits[n - 1]) / 0.07) * (STRIDE[r] === 1 ? 1 : 0.35) + 0 : 0; if (r === 4 && t > CLIMAX) counter.bump = 0.42 + 0.5 * Math.exp(-(t - CLIMAX) / 0.2);
    drawBurst(t); scene.fog.density = 0.022 + 0.3 * win(t, 46.2, 51.9, 0.7, 0.01);
    const f = 1 / R.speedAt(t), st = f >= 1.5 ? `slow motion ${fmt(f < 10 ? +f.toFixed(1) : +f.toPrecision(2))}×` : ''; slow.k = st && t < CIRCLE.flight[0] && n > 0 && n < R.N ? 1 : 0;
    if (st !== slowTxt && slow.k) { slowTxt = st; const g = sc.getContext('2d'); g.clearRect(0, 0, 1040, 90); g.font = `700 72px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = CSS.cyan; g.fillText(st, 520, 45); slow.m.material.map.needsUpdate = true; }
    const k = HIT.filter((h) => h <= t).length; if (k !== sn) { sn = k; const g = nC.getContext('2d'); g.clearRect(0, 0, 900, 330); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = CSS.vi; g.shadowBlur = 40; g.font = `800 200px ${FONT}`; g.fillStyle = CSS.ink; g.fillText(String(k), 450, 120); g.shadowBlur = 0; g.font = `700 76px ${FONT}`; g.fillStyle = CSS.dim; g.fillText(k === 1 ? 'hit = slice' : 'hits = slices', 450, 280); sliceN.m.material.map.needsUpdate = true; }
    for (const it of items) { const a = it.k !== undefined ? it.k : win(t, it.t0, it.t1, it.fi, it.fo); it.m.visible = a > 0.003; if (!it.m.visible) continue; it.m.material.opacity = a; let s = 1 + (it.bump || 0); if (it.slam) s = 1 + 0.35 * (1 - clamp01((t - it.t0) / 0.25)) ** 2; it.m.scale.set(s, s, 1);
      if (it.wipe) { const q = Math.max(0.001, ease((t - it.t0) / it.wipe)); it.m.material.map.repeat.x = q; it.m.scale.x = q; it.m.position.x = it.x - it.w / 2 * (1 - q); } }
    const c = cam(t), sh = t > CLIMAX ? 0.09 * Math.exp(-(t - CLIMAX) / 0.35) : 0; camera.position.copy(c.p).add(V(sh * Math.sin(t * 91), sh * Math.cos(t * 77))); camera.lookAt(c.l);
    api.bloom = 0.42 + 0.5 * (t > CLIMAX ? Math.exp(-(t - CLIMAX) / 0.6) : 0) + 0.14 * win(t, 66, 1e9, 1.5, 1);
  }
  const api = { scene, camera, hud, hudCam, update, bloom: 0.42, bloomScale: 0.5, bloomRadius: 0.45, bloomThreshold: 0.3, facts: { rounds: ROUNDS.map((R) => [R.M, R.N, +R.first.toFixed(2), +R.last.toFixed(2)]) } };
  return api;
}
