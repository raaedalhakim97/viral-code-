// 2. THE SHUFFLE. 52! = 8.07e67 orders; 8 billion people, one shuffle a second since the Big Bang = 3.5e27 of them (trend_check.mjs).
import { makeKit, CSS, CY, GO, VI, INK, CO, clamp01, ease, easeIO, win, lerp, hash, fmt, FONT } from './trend_kit.mjs';
import { FILMS } from './trend_timeline.mjs';
import { rng } from './trend_math.mjs';
const F = FILMS.cards, T = F.t; export const FPS = 60, DURATION = F.dur;
export function build(THREE, W, H) {
  const k = makeKit(THREE, W, H, F), { scene, V, P, C } = k; k.dust(700, [40, 40, 40], [0, 0, -8]);
  const CW = 1, CH = 1.42, R = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SU = ['♠', '♥', '♣', '♦'];
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const face = (i) => k.tex(k.canvas(256, 364, (g) => { const red = (i / 13 | 0) % 2, c = red ? '#FF6B6B' : '#DCE8FF', r = R[i % 13], s = SU[i / 13 | 0]; g.fillStyle = '#0B1020'; rr(g, 3, 3, 250, 358, 22); g.fill(); g.lineWidth = 6; g.strokeStyle = red ? '#C2485A' : '#6F88C8'; g.stroke(); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 62px ${FONT}`; g.fillText(r, r === '10' ? 54 : 42, 48); g.font = `48px ${FONT}`; g.fillText(s, 42, 102); g.font = `150px ${FONT}`; g.shadowColor = c; g.shadowBlur = 22; g.fillText(s, 138, 210); g.shadowBlur = 0; }));
  const backT = k.tex(k.canvas(256, 364, (g) => { g.fillStyle = '#0A1530'; rr(g, 3, 3, 250, 358, 22); g.fill(); g.lineWidth = 6; g.strokeStyle = '#2EE6C8'; g.stroke(); g.save(); rr(g, 18, 18, 220, 328, 12); g.clip(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(46,230,200,.55)'; for (let i = -400; i < 400; i += 26) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 364, 364); g.moveTo(i + 364, 0); g.lineTo(i, 364); g.stroke(); } g.restore(); g.fillStyle = '#0A1530'; g.beginPath(); g.arc(128, 182, 44, 0, 7); g.fill(); g.strokeStyle = '#2EE6C8'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#2EE6C8'; g.font = `800 56px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 128, 185); }));
  const geo = new THREE.PlaneGeometry(CW, CH), cm = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.5 });
  const stage = new THREE.Group(); scene.add(stage); const ord = Array.from({ length: 52 }, (_, i) => i), rnd = rng(11); for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  const cards = ord.map((f) => { const g = new THREE.Group(), a = new THREE.Mesh(geo, cm(face(f))), b = new THREE.Mesh(geo, cm(backT)); a.position.z = 0.004; b.rotation.y = Math.PI; b.position.z = -0.004; g.add(a, b); stage.add(g); return { g, a, b }; });
  // poses: {p, q}. The deck rests face down in the middle; the wall shows its exact order, 7 across.
  const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), sl = (a, b, u) => ({ p: a.p.clone().lerp(b.p, u), q: a.q.clone().slerp(b.q, u) });
  const flat = -Math.PI / 2 + 0.0, deck = (i) => ({ p: V(0, -0.35 + i * 0.019, 0), q: Q(Math.PI / 2, 0, 0) }), half = (i) => { const s = i % 2 ? 1 : -1; return { p: V(s * 1.4, -0.1 + (i >> 1) * 0.026, 0), q: Q(Math.PI / 2, 0, 0).premultiply(Q(0, 0, s * 0.5)) }; };
  const wall = (i) => { const c = i % 8, r = i / 8 | 0, last = r === 6; return { p: V((c - (last ? 1.5 : 3.5)) * 1.03, 4.4 - r * 1.45, 0), q: Q(0, 0, 0) }; };
  const fan = (i) => { const u = i / 51 - 0.5, a = -u * 1.9; return { p: V(Math.sin(-a) * 1.95, -1.6 + Math.cos(a) * 1.95, i * 0.008), q: Q(0, 0, a) }; };
  const away = (i) => { const a = hash(i, 1) * 6.28, r = 7 + 9 * hash(i, 2); return { p: V(Math.cos(a) * r, Math.sin(a) * r, 6 + 10 * hash(i, 3)), q: Q(hash(i, 4) * 9, hash(i, 5) * 9, 0) }; };
  function pose(i, t) {
    if (t < 3.0) { const u = clamp01((t - T.drop[i]) / 0.42), a = half(i), b = deck(i), r = sl(a, b, ease(u)); r.p.y += Math.sin(Math.PI * u) * (1.0 + 0.5 * hash(i, 8)); r.q.premultiply(Q(0, 0, (i % 2 ? 1 : -1) * Math.sin(Math.PI * u) * 0.9)); const sq = Math.sin(Math.PI * clamp01((t - 2.1) / 0.35)); r.p.y += 0.12 * sq * (i / 52); return r; }
    if (t < 8.6) { const j = 51 - i, u = clamp01((t - T.deal[j]) / 0.55), r = sl(deck(i), wall(j), easeIO(u)); r.p.z += Math.sin(Math.PI * u) * 1.8; return r; }
    if (t < 20) return sl(wall(51 - i), away(i), ease((t - 8.6 - 0.35 * hash(i, 6)) / 0.9) ** 1.5);
    const j = 51 - i, u = clamp01((t - T.fan[0] - j * 0.02) / 0.8), r = sl({ p: V(0, -7, 2), q: Q(0, Math.PI, 0) }, fan(j), easeIO(u)); r.p.y += 0.05 * Math.sin(t * 1.6 + j * 0.16) * u; return r;
  }
  // the universe: one burst, 9,000 points
  const uni = new THREE.Group(); scene.add(uni); const NU = 9000, up = [], uc = []; for (let i = 0; i < NU; i++) { const z = 2 * hash(i, 21) - 1, a = 6.2832 * hash(i, 22), r = 2.75 * hash(i, 23) ** 0.62, s = Math.sqrt(1 - z * z); up.push(r * s * Math.cos(a), r * s * Math.sin(a), r * z); const c = C([GO, INK, VI, CY][hash(i, 24) * 4 | 0]).multiplyScalar(0.35 + 0.8 * hash(i, 25) ** 3); uc.push(c.r, c.g, c.b); }
  const gal = k.points(up, uc, { size: 0.05, persp: 1, parent: uni }), core = k.glow(uni);
  // the ocean of orders: a lattice that keeps going however far you pull back (each doubling fades a finer lattice out)
  const sea = new THREE.Group(); scene.add(sea); const lat = [], lc = []; for (let x = -9; x <= 9; x++) for (let y = -14; y <= 14; y++) for (let z = -9; z <= 2; z++) if (x || y || z) { lat.push(x, y, z); const c = C(0x5f86ff).multiplyScalar(0.45 + 0.4 * hash(x * 31 + y, z + 50)); lc.push(c.r, c.g, c.b); }
  const seas = [0, 1, 2, 3].map(() => k.points(lat, lc, { size: 0.09, persp: 1, parent: sea })), spark = k.glow(sea);
  // ---- text
  k.say(['You are about to make', 'something brand new'], 60, [CSS.ink, CSS.gold], 690, -1, 2.95, { glow: 'rgba(255,200,87,.45)' });
  k.say('FIRST TIME EVER*', 70, CSS.gold, 770, 6.15, 8.6, { slam: true, glow: 'rgba(255,200,87,.7)' }); k.say('*almost certainly', 34, CSS.dim, 688, 6.4, 8.6);
  let f52 = 1n; for (let i = 2n; i <= 52n; i++) f52 *= i; const G3 = f52.toLocaleString('en-US').split(','), NL = 4, rows = Math.ceil(G3.length / NL), ls = 216; const veil = k.glow(); veil.scale.set(16, 13, 1); veil.position.set(0, 0.8, -4);
  k.say('52 × 51 × 50 × … × 2 × 1  =', 48, CSS.dim, 640, 9.3, 15.9); const dc = k.canvas(2060, rows * ls, () => {}), digits = k.plane(dc, 0, 110, { t0: 9.4, t1: 15.9 }); let gd = -1;
  const total = 3.5e27; k.say('68 digits', 72, CSS.gold, -350, 12.9, 15.9, { slam: true });
  const yr = k.live(690, 96, 44); const facts = [['8,000,000,000 people', 16.5], ['1 shuffle every second', 17.95], ['for 13.8 billion years', 19.75]]; facts.forEach(([s, a], i) => k.say(s, 50, [CSS.cyan, CSS.vi, CSS.gold][i], -420, a, i < 2 ? facts[i + 1][1] - 0.12 : 21.6, { fo: 0.12, slam: true }));
  k.say('every shuffle ever tried', 46, CSS.gold, 700, 21.8, 23.3); [1, 2, 3].forEach((i) => k.say('÷ 1,000,000,000,000', 60, [CSS.cyan, CSS.vi, CSS.gold][i - 1], 740 - 92 * (i - 1), T.tril[i - 1], 28.9, { slam: true }));
  k.say(['of all possible orders.', 'And still less than that.'], 44, [CSS.ink, CSS.dim], 420, 26.9, 28.9);
  k.say(['Shuffle a deck.', 'What is your top card?'], 62, [CSS.ink, CSS.gold], 660, 34.2, 1e9, { glow: 'rgba(255,200,87,.45)' });
  const shots = [
    [-9, 0, (t) => P(-2.2 + 0.7 * t, 3.4 - 0.35 * t, 10.2 - 0.5 * t, 0, 0.35, 0)],
    [2.7, 1.6, (t) => P(2.6 - 0.75 * (t - 3), -1.2, 23.2 - 0.12 * (t - 3), 0, -0.7, 0)],
    [8.6, 1.4, (t) => P(0, 0, 14, 0, 0, 0)],
    [15.9, 0.6, (t) => P(3.2 * Math.sin((t - 16) * 0.16), 1.4, 13.6 - 0.25 * (t - 16), 0, 0.2, 0)],
    [21.6, 1.2, () => P(2.2, 1.6, 13, 0, 0, 0)],
    [28.8, 1.0, (t) => P(-1.0 + 0.22 * (t - 29), -0.6, 13.8, 0, 0.1, 0)],
  ];
  const ev = [...T.deal.map((t, j) => ({ t: t + 0.5, p: wall(j).p.clone().setZ(0.2), c: j % 2 ? CY : GO, s: 0.55 })), ...Array.from({ length: 13 }, (_, i) => ({ t: T.drop[4 * i] + 0.4, p: V((hash(i, 3) - 0.5) * 0.8, 0.3, 0.6), c: CY, s: 0.8 })), { t: T.bang, p: V(0, 0, 0), c: GO, s: 2 }, { t: T.bang + 0.05, p: V(0, 0, 0), c: VI, s: 2.6 }, ...Array.from({ length: 13 }, (_, i) => ({ t: T.fan[0] + 0.75 + i * 0.08, p: fan(4 * i).p.clone().setZ(0.8), c: i % 2 ? GO : CY, s: 0.9 })), ...T.tril.map((t) => ({ t, p: V(0, 0, 0), c: GO, s: 1.6 }))].sort((a, b) => a.t - b.t);
  function update(t) {
    veil.material.color.set(VI).multiplyScalar(0.16 * win(t, 9.2, 15.9, 0.8, 0.5) * (1 + 0.15 * Math.sin(3 * t))); veil.visible = t > 9 && t < 16;
    stage.visible = t < 10.1 || t > 28.9; if (stage.visible) cards.forEach((c, i) => { const p = pose(i, t); c.g.position.copy(p.p); c.g.quaternion.copy(p.q); const sw = 0.62 + 0.9 * Math.exp(-(((t - 6.3 - (51 - i) * 0.017) / 0.16) ** 2)) + 0.55 * (t > 29) * Math.exp(-((((t - 31.4) % 2.4 - (51 - i) * 0.026) / 0.12) ** 2)) + 0.28 * (t > 29); c.a.material.color.setScalar(sw); c.b.material.color.setScalar(t > 29 ? 1 : 0.85); c.g.renderOrder = i; c.g.scale.setScalar(1 + 0.2 * ease((t - 28.9) / 0.1)); });
    const g = Math.max(0, Math.min(G3.length, Math.floor((t - T.digits[0]) / (T.digits[1] - T.digits[0]) * 22 + 1e-6) + 1)); if (t < 16 && g !== gd) { gd = g; const x = dc.getContext('2d'); x.clearRect(0, 0, dc.width, dc.height); x.font = `800 172px ${FONT}`; x.textBaseline = 'middle'; x.textAlign = 'right'; for (let i = 0; i < g; i++) { const r = Math.floor(i / NL), c = i % NL; x.fillStyle = i === g - 1 && g < G3.length ? CSS.gold : CSS.ink; x.shadowColor = 'rgba(155,92,246,.9)'; x.shadowBlur = 26; x.fillText(G3[i] + (i < G3.length - 1 ? ',' : ''), 135 + (c + 1) * 450, (r + 0.5) * ls); } digits.m.material.map.needsUpdate = true; }
    uni.visible = t > T.bang - 0.4 && t < 23.6; if (uni.visible) { const a = t - T.bang, e = a < 0 ? 0 : 0.1 * (1 - Math.exp(-a / 0.05)) + 0.88 * (1 - Math.exp(-a / 1.7)), sh = 1 - 0.985 * easeIO((t - 21.7) / 1.5); uni.scale.setScalar(Math.max(1e-4, e * sh)); uni.position.y = 0.55 * (1 - easeIO((t - 21.7) / 1.5)); uni.rotation.set(0.35, 0.12 * a, 0.05 * a); gal.material.uniforms.uO.value = t < T.bang ? 0 : (1 + 1.2 * Math.exp(-a / 0.35)) * Math.min(1, 0.04 + e * sh) ** 0.9; core.scale.setScalar(1.2 + (a > 0 ? 4 * Math.exp(-a / 0.3) : 0) ); core.material.color.set(GO).lerp(C(INK), 0.5).multiplyScalar(a < 0 ? 0.6 * ease((a + 0.4) / 0.4) : 0.5 + Math.exp(-a / 0.5)); }
    yr.k = win(t, 16.45, 21.7); const y = 13.8e9 * clamp01((t - T.bang) / (20.9 - T.bang)) ** 2.2; yr.set(y < 1e9 ? fmt(Math.round(y / 1e6)) + ' million' : (y / 1e9).toFixed(1) + ' billion', 'years after the Big Bang');
    sea.visible = t > 21.9 && t < 29.6; if (sea.visible) { let z = 0.35 * ease((t - 22) / 1.5) + 0.06 * (t - 22); T.tril.forEach((x) => { z += 2.6 * easeIO((t - x + 0.1) / 1.0); }); const on = win(t, 22.4, 29.5, 1, 0.6); seas.forEach((s, j) => { const u = ((j - z) % 4 + 4) % 4, sc = 0.55 * 2 ** (u - 0.6); s.scale.setScalar(sc); s.material.uniforms.uS.value = 0.09 * (0.6 + 0.2 * u); s.material.uniforms.uO.value = on * ease(u / 0.9) * ease((4 - u) / 0.9) * 0.9; }); const sz = 1.25 * 0.62 ** (Math.max(0, z - 0.4) / 2.6 * 1.6); spark.scale.setScalar(Math.max(0.3, sz)); spark.material.color.set(GO).lerp(C(INK), 0.35).multiplyScalar(1.2 * on); sea.rotation.set(0.1, 0.05 * (t - 25), 0); }
    k.fx(t, ev); const a = t - T.bang; k.finish(t, shots, a > 0 ? 0.12 * Math.exp(-a / 0.3) : 0); api.bloom = 0.36 + (a > 0 ? 0.5 * Math.exp(-a / 0.4) : 0);
  }
  const api = { scene, camera: k.camera, hud: k.hud, hudCam: k.hudCam, update, bloom: 0.36, bloomScale: 0.5, bloomRadius: 0.45, bloomThreshold: 0.4 }; return api;
}
