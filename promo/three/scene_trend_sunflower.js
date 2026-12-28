// 1. THE SUNFLOWER ANGLE. 500 seeds, seed n at radius sqrt(n + 1/2) and angle n * alpha. alpha = 137.5077 deg packs; one degree off, it breaks into arms.
import { makeKit, CSS, CY, GO, VI, INK, clamp01, ease, easeIO, win, lerp } from './trend_kit.mjs';
import { FILMS, sunCount } from './trend_timeline.mjs';
import { GA } from './trend_math.mjs';
const F = FILMS.sunflower, T = F.t; export const FPS = 60, DURATION = F.dur;
const N = 500, K = 0.128, RIM = K * Math.sqrt(N), D2R = Math.PI / 180;
export function build(THREE, W, H) {
  const k = makeKit(THREE, W, H, F), { scene, V, P, C } = k; k.dust(500, [30, 40, 20], [0, 0, -6]);
  const flower = new THREE.Group(); scene.add(flower);
  scene.add(new THREE.AmbientLight(0xaab8ff, 0.55)); const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-5, 6, 9); scene.add(key);
  const glowMat = (g0) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.05, side: THREE.DoubleSide }), u = { value: g0 }; m.onBeforeCompile = (s) => { s.uniforms.uG = u; s.fragmentShader = 'uniform float uG;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * uG;'); }; m.userData.g = u; return m; };
  const seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), glowMat(0.42), N); seeds.frustumCulled = false; flower.add(seeds);
  const back = new THREE.Mesh(new THREE.CircleGeometry(RIM * 1.03, 80), new THREE.MeshStandardMaterial({ color: 0x1a0f06, roughness: 1, transparent: true })); back.position.z = -0.12; flower.add(back);
  // petals: two rings of 34
  const shp = new THREE.PlaneGeometry(1, 1, 6, 14), pp = shp.attributes.position; for (let i = 0; i < pp.count; i++) { const v = pp.getY(i) + 0.5, x = pp.getX(i), w = 0.5 * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88) ** 0.8) ** 0.8; pp.setXYZ(i, x * 2 * w, v, 0.16 * v * v - 0.55 * x * x * w); } shp.computeVertexNormals();
  const petals = new THREE.InstancedMesh(shp, glowMat(0.3), 68); petals.frustumCulled = false; flower.add(petals);
  const O = new THREE.Object3D(), alphaAt = (t) => { const o = easeIO((t - T.off[0]) / (T.off[1] - T.off[0])), w = easeIO((t - T.wide[0]) / (T.wide[1] - T.wide[0])), b = easeIO((t - T.back[0]) / (T.back[1] - T.back[0])); return GA - (o + (GA - 1 - 135) * w) * (1 - b); };
  const place = (n, al) => { const r = K * Math.sqrt(n + 0.5), a = Math.PI / 2 + n * al * D2R; return V(r * Math.cos(a), r * Math.sin(a), 0.42 * (1 - (r / RIM) ** 2)); };
  // spirals: neighbours m apart, arm by arm, in the band where those are the nearest seeds
  const arms = (m, lo, col) => { const a = [], ends = []; for (let j = 0; j < m; j++) { for (let n = j; n + m < N; n += m) if (n >= lo) { const p = place(n, GA), q = place(n + m, GA); a.push(p.x, p.y, p.z + 0.13, q.x, q.y, q.z + 0.13); } ends.push(a.length / 6); } const l = k.segs(a, 5, col, 0.95, flower); return { l, ends, m }; };
  const s34 = arms(34, 110, CY), s55 = arms(55, 200, GO);
  // the turn between two seeds
  const wedge = Array.from({ length: 4 }, (_, i) => { const a0 = Math.PI / 2 + i * GA * D2R, r = 0.42 + 0.1 * i; const g = new THREE.Group(); flower.add(g); const l = k.line(Array.from({ length: 41 }, (_, j) => V(r * Math.cos(a0 + GA * D2R * j / 40), r * Math.sin(a0 + GA * D2R * j / 40), 0.6)), 6, GO, 1, g); const p = place(i, GA), q = place(i + 1, GA); k.segs([0, 0, 0.6, r * Math.cos(a0), r * Math.sin(a0), 0.6, 0, 0, 0.6, r * Math.cos(a0 + GA * D2R), r * Math.sin(a0 + GA * D2R), 0.6], 3, INK, 0.7, g); return { g, l }; });
  const dial = k.live(660, 100, 40), cnt = k.live(660, 118, 46);
  k.say(['One angle builds', 'this whole flower'], 62, [CSS.ink, CSS.gold], 725, -1, 3.0, { glow: 'rgba(255,200,87,.5)' });
  k.say('1  1  2  3  5  8  13  21', 46, CSS.dim, 760, T.fib, 29.6); k.say('34  55', 92, CSS.gold, 630, T.fib + 0.45, 29.6, { slam: true, glow: 'rgba(255,200,87,.6)' });
  k.say(['Next time you see one,', 'count the spirals.'], 58, [CSS.ink, CSS.gold], 725, 32.2, 35.9, { glow: 'rgba(255,200,87,.4)' });
  const v0 = 0.16, spin = (t) => t < 3 ? v0 * t - v0 * 0.5 * Math.max(0, t - 1.5) ** 2 / 1.5 : lerp(v0 * 2.25, 2 * Math.PI + v0 * (t - 36), ease((t - 27.5) / 7.5));
  const shots = [
    [-9, 0, () => P(0, -6.5, 16.6, 0, 0.05, 0)],
    [2.7, 1.1, (t) => { const r = K * Math.sqrt(sunCount(Math.max(3.75, t)) + 1), z = 3.6 + 13.2 * ease((t - 5.5) / 3.0); return P(0, -0.1, z, 0, -0.03 * z, 0); }],
    [12.1, 1.5, (t) => P(-6.5 + 0.7 * (t - 12), -10.5, 11.5, 0, -0.4, 0)],
    [16.4, 2.2, () => P(0, -0.1, 16.8, 0, -0.5, 0)],
    [20.4, 1.4, () => P(1.6, -2.6, 17.0, 0, 0.25, 0)],
    [24.0, 1.2, () => P(-1.6, 1.8, 17.0, 0, 0.25, 0)],
    [29.2, 3.2, (t) => { const u = easeIO((t - 32) / 4); return { p: V(5.5 * (1 - u), -9 + 2.5 * u, 14.6 + 2.0 * u), l: V(0, -0.35 + 0.4 * u, 0) }; }],
  ];
  const birth = Array.from({ length: N }, (_, n) => { if (n < 5) return T.first[n]; let t = T.first[4]; return t + (T.full - t) * ((n - 5) / 495) ** (1 / 2.4); });
  const burst = [...T.first.map((t, i) => ({ t, p: place(i, GA).setZ(0.6), c: GO, s: 0.7 })), ...Array.from({ length: 30 }, (_, i) => { const n = 8 + 16 * i; return { t: birth[n], p: place(n, GA).setZ(0.6), c: i % 2 ? GO : CY, s: 0.9 }; }), ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 18.6 + 0.03 * i, p: V(2.4 * Math.cos(i), 2.4 * Math.sin(i), 0.6), c: GO, s: 2.2 })), ...Array.from({ length: 12 }, (_, i) => ({ t: 30.6 + 0.08 * i, p: V(3.4 * Math.cos(i * 2.4), 3.4 * Math.sin(i * 2.4), 0.5), c: GO, s: 1.7 }))].sort((a, b) => a.t - b.t);
  const c0 = C(0xff8a1f), c1 = C(0xffd23f), c2 = C(0x7a3b0c), col = C(0);
  function update(t) {
    const al = alphaAt(t), n = sunCount(t), hot = win(t, T.off[0], 16.6, 0.8, 1.2), f34 = win(t, 20.6, 23.9, 0.5, 0.4), f55 = win(t, 24.1, 29.3, 0.4, 0.6), dimS = 1 - 0.72 * Math.max(f34, f55);
    flower.rotation.z = spin(t); const gone = (i) => 1 - ease((t - 2.75 - 0.5 * (1 - i / N)) / 0.3);
    for (let i = 0; i < N; i++) { let s = t < 3.6 ? gone(i) : i < n ? 1 : 0; const a = t - birth[i], pop = t > 3.6 && a >= 0 ? 1 + 1.1 * Math.exp(-a / 0.13) : 1; s *= pop * (0.076 + 0.022 * (i / N)); O.position.copy(place(i, al)); O.rotation.set(0, 0, 0); O.scale.set(s, s, s * 1.5); O.updateMatrix(); seeds.setMatrixAt(i, O.matrix);
      const r = Math.sqrt(i / N); col.copy(c2).lerp(c0, clamp01(r * 1.7)).lerp(c1, clamp01(r * 1.9 - 0.75)); if (hot > 0) col.lerp(C(0xff4a5e), 0.6 * hot); col.multiplyScalar(dimS * (t > 3.6 && a >= 0 && t < 10 ? 1 + 3 * Math.exp(-a / 0.2) : 1)); seeds.setColorAt(i, col); }
    seeds.instanceMatrix.needsUpdate = seeds.instanceColor.needsUpdate = true;
    back.scale.setScalar(Math.max(0.001, t < 3.6 ? 1 - ease((t - 2.8) / 0.6) : ease((t - 29.6) / 1.5)));
    const open = t < 4 ? 1 - easeIO((t - 2.35) / 0.8) : 0; petals.visible = t < 3.3 || t > T.bloom[0];
    for (let i = 0; i < 68; i++) { const ring = i >= 34 ? 1 : 0, u = t < 4 ? open : easeIO((t - T.bloom[0] - 0.022 * (i % 34) - 0.25 * ring) / 1.7), a = (i % 34 + 0.5 * ring) * 2 * Math.PI / 34, L = (ring ? 1.75 : 1.55) * u; O.position.set(RIM * 0.97 * Math.cos(a), RIM * 0.97 * Math.sin(a), ring ? -0.16 : -0.06); O.rotation.set(0, 0, a - Math.PI / 2); O.rotateX(1.35 * (1 - u) + 0.12 * Math.sin(t * Math.PI * 2 / 6 + i * 1.7) * u - 0.05 - 0.1 * ring); O.scale.set(Math.max(0.001, 0.58 * u), Math.max(0.001, L), 1); O.updateMatrix(); petals.setMatrixAt(i, O.matrix); petals.setColorAt(i, col.set(ring ? 0xf08a12 : 0xffb81c)); }
    petals.instanceMatrix.needsUpdate = petals.instanceColor.needsUpdate = true;
    wedge.forEach((w, i) => { const a = (t - T.first[i]) / (T.first[i + 1] - T.first[i]); w.g.visible = a > 0 && a < 1.35 && t < T.first[4] + 0.2; if (w.g.visible) { w.l.geometry.instanceCount = Math.max(1, Math.round(40 * ease(a * 1.15))); w.g.children.forEach((c) => { c.material.opacity = clamp01((1.35 - a) / 0.35); }); } });
    let shown = 0; for (const [s, [a, b], on] of [[s34, T.s34, f34], [s55, T.s55, f55]]) { const j = Math.floor(clamp01((t - a) / (b - a)) * (s.m - 1) + 1e-6) + (t >= a ? 1 : 0); s.l.visible = j > 0 && on > 0.01; if (s.l.visible) { s.l.geometry.instanceCount = s.ends[Math.min(s.m, j) - 1]; s.l.material.opacity = on; shown = Math.min(s.m, j); } }
    const dk = win(t, 5.9, 19.6, 0.4, 0.5); dial.k = Math.max(dk, win(t, 3.6, 5.95, 0.2, 0.1)); dial.set(`${al.toFixed(1)}°`, t < 8.8 ? `seed ${n}` : '', Math.abs(al - GA) < 0.02 ? CSS.ink : CSS.coral, Math.abs(al - GA) < 0.02 ? CSS.gold : CSS.coral);
    cnt.k = Math.max(win(t, 20.9, 23.9), win(t, 24.4, 26.8)); cnt.set(String(shown || 1), t < 24.2 ? 'spirals this way' : 'spirals that way', t < 24.2 ? CSS.cyan : CSS.gold, t < 24.2 ? CSS.cyan : CSS.gold);
    flower.updateMatrixWorld(); k.fx(t, burst.filter((e) => t >= e.t && t < e.t + 1.8).map((e) => ({ ...e, p: e.p.clone().applyMatrix4(flower.matrixWorld) }))); k.finish(t, shots, 0.05 * Math.exp(-Math.max(0, t - 12.45) / 0.3) * (t > 12.45));
    api.bloom = 0.34 + 0.2 * Math.exp(-(((t - 18.8) / 0.5) ** 2));
  }
  const api = { scene, camera: k.camera, hud: k.hud, hudCam: k.hudCam, update, bloom: 0.34, bloomScale: 0.5, bloomRadius: 0.45, bloomThreshold: 0.35 }; return api;
}
