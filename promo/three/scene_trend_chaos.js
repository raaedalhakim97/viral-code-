// 4. CHAOS WITH A PLAN. 60,000 real random jumps "halfway to a random corner" draw the Sierpinski tetrahedron.
import { makeKit, CSS, CY, GO, VI, INK, CO, clamp01, ease, easeIO, win, lerp, hash, fmt, FONT } from './trend_kit.mjs';
import { FILMS, chaosCount } from './trend_timeline.mjs';
import { CORNERS, chaos, chaosPicks } from './trend_math.mjs';
const F = FILMS.chaos, T = F.t; export const FPS = 60, DURATION = F.dur;
const N = 60000, SC = 2.55, HUES = [CY, GO, CO, VI];
export function build(THREE, W, H) {
  const k = makeKit(THREE, W, H, F), { scene, V, P, C } = k; k.dust(600, [36, 44, 30], [0, 0, -8]);
  const world = new THREE.Group(), spin = new THREE.Group(); spin.add(world); scene.add(spin);
  const Q = chaos(N), pick = chaosPicks(N), corner = CORNERS.map((c) => V(...c).multiplyScalar(SC)), at = (i) => V(Q[3 * i], Q[3 * i + 1], Q[3 * i + 2]).multiplyScalar(SC), START = V(0.35, 0.1, 0.3).multiplyScalar(SC);
  const pos = new Float32Array(3 * N), col = new Float32Array(3 * N), hc = HUES.map((h) => C(h)); for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) pos[3 * i + j] = Q[3 * i + j] * SC; const c = hc[pick[i]].clone().lerp(C(INK), 0.12); c.toArray(col, 3 * i); }
  const mk = () => k.points(pos, col, { size: 3, persp: 0, parent: world }); const cloud = mk();
  // deeper copies of the same points, squeezed toward the top corner: the same set again, so the zoom never runs out of detail
  const deep = [1, 2, 3, 4].map((j) => { const p = mk(), f = 0.5 ** j; p.scale.setScalar(f); p.position.copy(corner[0]).multiplyScalar(1 - f); p.geometry.setDrawRange(20, N - 20); return p; });
  // the opening flash: the finished fractal blown apart
  const boomG = k.points(pos, col, { size: 3, parent: world }); { const d = new Float32Array(3 * N); for (let i = 0; i < 3 * N; i++) d[i] = (hash(i, 77) - 0.5) * 2; boomG.geometry.setAttribute('aD', new THREE.BufferAttribute(d, 3)); boomG.material = boomG.material.clone(); boomG.material.uniforms.uX = { value: 0 }; boomG.material.vertexShader = boomG.material.vertexShader.replace('uniform float', 'attribute vec3 aD;uniform float uX;uniform float').replace('vec4(position,1.)', 'vec4(position*(1.+uX*.8)+aD*uX*6.,1.)'); }
  const EDGE = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]], frame = k.segs(EDGE.flatMap(([a, b]) => [...corner[a].toArray(), ...corner[b].toArray()]), 2.5, INK, 0.45, world), beads = corner.map((c, i) => { const g = k.glow(world); g.position.copy(c); return g; });
  const big = Array.from({ length: 11 }, () => k.glow(world)), jump = k.line([V(0, 0, 0), V(1, 0, 0)], 5, INK, 1, world), aim = k.line([V(0, 0, 0), V(1, 0, 0)], 2, INK, 0.4, world);
  // the die: a small tetrahedron whose corners wear the same four colours
  const die = new THREE.Group(); scene.add(die); const dc = CORNERS.map((c) => V(...c).multiplyScalar(0.62)), dg = new THREE.BufferGeometry(), dv = [], dl = []; for (const f of [[0, 2, 1], [0, 3, 2], [0, 1, 3], [1, 2, 3]]) for (const i of f) { dv.push(...dc[i].toArray()); dl.push(...hc[i].clone().multiplyScalar(0.55).toArray()); }
  dg.setAttribute('position', new THREE.Float32BufferAttribute(dv, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(dl, 3)); die.add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }))); k.segs(EDGE.flatMap(([a, b]) => [...dc[a].toArray(), ...dc[b].toArray()]), 3.5, INK, 0.9, die); const db = dc.map((c, i) => { const g = k.glow(die); g.position.copy(c); return g; });
  const count = k.live(712, 140, 50), zoomT = k.live(712, 120, 50);
  k.say(['Random dots', 'built this.'], 66, [CSS.ink, CSS.gold], 690, -1, 1.7, { glow: 'rgba(255,200,87,.5)' });
  k.say('100% random. 100% perfect.', 48, CSS.gold, 690, 23.4, 26.9, { glow: 'rgba(255,200,87,.5)' });
  k.say(['Would it work', 'with 3 corners?'], 62, [CSS.ink, CSS.gold], 748, 35.3, 1e9, { glow: 'rgba(255,200,87,.45)' }); k.say('Guess in the comments', 42, CSS.cyan, 600, 36.1, 1e9);
  const land = T.first, prev = (i) => i ? at(i - 1) : START;
  const shots = [
    [-9, 0, () => P(0, 0.5, 11.4, 0, 0.35, 0)],
    [1.2, 1.6, () => P(0, 1.2, 13.6, 0, 0.1, 0)],
    [15.0, 2.0, (t) => P(0, 0.9, 13.2 - 0.1 * (t - 15), 0, 0.35, 0)],
    [21.9, 2.2, (t) => P(0, 2.6 - 1.6 * easeIO((t - 22) / 5), 12.6 - 0.1 * (t - 22), 0, 0.45, 0)],
    [26.9, 1.2, () => P(0, 0.8, 11.8, 0, 0.45, 0)],
    [32.4, 2.4, () => P(0, 0.6, 12.0, 0, 0.55, 0)],
  ];
  const set2 = (l, a, b) => { l.geometry.setPositions([a.x, a.y, a.z, b.x, b.y, b.z]); };
  const yaw = (t) => 0.42 + (t < 1.6 ? 0.5 * t : 0.8 + 0.1 * (t - 1.6)) + 0.35 * Math.max(0, Math.min(t, 27) - 21.9) + 0.25 * Math.max(0, t - 32.2);
  function update(t) {
    spin.rotation.y = yaw(t); const n = chaosCount(t), x = clamp01((t - 0.75) / 1.1);
    boomG.visible = t < 1.9; boomG.material.uniforms.uX.value = easeIO(x); boomG.material.uniforms.uO.value = 0.8 * (1 - x) ** 1.5;
    // zoom into the top corner, 2^3 = 8 times; at the end the picture is the picture we started from
    const z = 3 * easeIO((t - T.zoom[0]) / (T.zoom[1] - T.zoom[0])), f = 2 ** z; world.scale.setScalar(f); world.position.copy(corner[0]).multiplyScalar(1 - f);
    const shine = t < T.reveal ? 0.75 : 0.62 + 1.1 * Math.exp(-(t - T.reveal) / 0.5); cloud.visible = t > 2 && n > 0; cloud.geometry.setDrawRange(0, Math.max(1, n)); cloud.material.uniforms.uS.value = lerp(7, 2.6, clamp01(Math.log10(Math.max(n, 100) / 100) / 2.78)) * (1 + 0.25 * ease(z)); cloud.material.uniforms.uO.value = shine * (t < 2.1 ? 0 : 1);
    deep.forEach((d, i) => { const o = ease((z - i + 0.15) / 0.9) * (t > T.zoom[0]); d.visible = o > 0.01; d.material.uniforms.uS.value = 2.7; d.material.uniforms.uO.value = 0.62 * o * ease((4.2 - (i + 1 - z)) / 1); });
    frame.visible = t > 1.4; frame.material.opacity = ease((t - 1.5) / 0.8) * (1 - 0.7 * ease((t - 15.2) / 1.5)) * (1 - ease((t - T.zoom[0] - 0.2) / 0.8)) + 0.3 * ease((t - 32) / 1);
    // whose turn is it: the die rolls, its corner lights up, the point jumps halfway there
    let j = land.findIndex((l) => t < l); if (j < 0) j = 9; const T0 = j ? Math.max(land[j - 1] + 0.12, land[j] - 1.25) : 5.45, tl = land[j], u = clamp01((t - T0) / (tl - T0)), roll = clamp01(u / 0.55), go = ease((u - 0.6) / 0.4), act = t > 5.4 && t < land[9] + 0.25;
    beads.forEach((b, i) => { const intro = clamp01((t - 0.35 - 0.28 * i - 1.0) / 0.25), pulse = act && i === pick[j] && t >= T0 ? ease((roll - 0.9) / 0.1) : 0; b.visible = intro > 0 && t < T.zoom[0] + 1; b.scale.setScalar((0.75 + 0.8 * pulse + 0.7 * Math.exp(-Math.max(0, t - 1.35 - 0.28 * i) / 0.2)) * (1 - 0.45 * ease((t - 15) / 1.5))); b.material.color.copy(hc[i]).lerp(C(INK), 0.25 + 0.4 * pulse).multiplyScalar(intro * (1 - ease((t - T.zoom[0]) / 0.8))); });
    const a = prev(j), b = at(j), tgt = corner[pick[j]], cur = a.clone().lerp(b, go);
    for (let i = 0; i < 11; i++) { const p = i === 0 ? START : at(i - 1), born = i === 0 ? 1.7 : land[i - 1], v = t >= born && t < 17 ? 1 : 0, g = big[i]; g.visible = v > 0; if (!v) continue; g.position.copy(p); const s = 0.38 + 0.5 * Math.exp(-(t - born) / 0.15); g.scale.setScalar(s); g.material.color.copy(i ? hc[pick[i - 1]] : C(INK)).lerp(C(INK), 0.4).multiplyScalar(1 - ease((t - 15.2) / 1.5)); }
    const show = act && u > 0.5 && t >= T0; jump.visible = show && go > 0.02; aim.visible = show; if (show) { set2(aim, a, tgt); set2(jump, a, cur); jump.material.opacity = 1 - ease((t - tl) / 0.25); aim.material.opacity = 0.9 * ease((u - 0.5) / 0.1); if (go < 1) { const g = big[10]; g.visible = true; g.position.copy(cur); g.scale.setScalar(0.6); g.material.color.set(INK); } }
    const dk = win(t, 3.1, 14.4, 0.4, 0.5); die.visible = dk > 0.01; die.scale.setScalar(Math.max(0.001, 0.56 * dk * (1 + 0.12 * Math.exp(-((roll - 1) ** 2) / 0.004)))); const w = act ? (1 - (1 - roll) ** 2.2) : 0, turns = j < 3 ? 2 : 1; die.position.set(0, -1.5 + 0.3 * Math.sin(Math.PI * roll) * (act && t >= T0 ? 1 : 0), 2.6);
    const up = V(...CORNERS[act ? pick[j] : 0]).normalize(), base = new THREE.Quaternion().setFromUnitVectors(up, V(0, 1, 0)), tum = new THREE.Quaternion().setFromEuler(new THREE.Euler(6.2832 * turns * w, 6.2832 * turns * w * 0.5, 0)); die.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0.5 * t, 0))).multiply(tum).multiply(base);
    db.forEach((g, i) => { const on = act && i === pick[j] && roll > 0.95 ? 1 : 0; g.scale.setScalar(0.32 + 0.4 * on); g.material.color.copy(hc[i]).multiplyScalar(0.8 + 0.6 * on); });
    count.k = Math.max(win(t, 6.8, 23.3, 0.2, 0.3)); count.set(fmt(n), n === 1 ? 'random jump' : 'random jumps', CSS.ink, CSS.cyan); let last = 9; for (const l of land) if (t >= l) last = Math.min(last, t - l); count.bump = 0.1 * Math.exp(-last / 0.08) + (t > T.reveal ? 0.15 * Math.exp(-(t - T.reveal) / 0.25) : 0);
    zoomT.k = win(t, T.zoom[0] + 0.1, 32.6); zoomT.set(`${f < 9.95 ? f.toFixed(1) : Math.round(f)}×`, 'zoom', CSS.ink, CSS.vi);
    spin.updateMatrixWorld(true); const list = [...land.map((l, i) => ({ t: l, p: at(i), c: HUES[pick[i]], s: 1.1 })), ...Array.from({ length: 14 }, (_, i) => ({ t: 15.4 + 0.1 * i, p: at(30 + 60 * i), c: HUES[pick[30 + 60 * i]], s: 0.8 })), ...Array.from({ length: 16 }, (_, i) => ({ t: 18.6 + 0.13 * i, p: at(2000 + 911 * i), c: HUES[pick[2000 + 911 * i]], s: 0.8 })), ...corner.map((c, i) => ({ t: T.reveal + 0.02 * i, p: c, c: HUES[i], s: 2.2 })), ...corner.map((c, i) => ({ t: 1.35 + 0.28 * i, p: c, c: HUES[i], s: 1.2 }))].sort((p, q) => p.t - q.t).filter((e) => t >= e.t && t < e.t + 1.8).map((e) => ({ ...e, p: e.p.clone().applyMatrix4(world.matrixWorld) }));
    k.fx(t, list); const q = t - T.reveal; k.finish(t, shots, q > 0 ? 0.07 * Math.exp(-q / 0.3) : 0); api.bloom = 0.42 + (q > 0 ? 0.4 * Math.exp(-q / 0.5) : 0);
  }
  const api = { scene, camera: k.camera, hud: k.hud, hudCam: k.hudCam, update, bloom: 0.42, bloomScale: 0.5, bloomRadius: 0.45, bloomThreshold: 0.35 }; return api;
}
