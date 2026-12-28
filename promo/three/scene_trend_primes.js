// 5. THE PRIME GALAXY. Prime p sits at distance p, angle p radians. 44 rad is almost 7 turns (20 spirals), 710 rad is 113.00001 turns (280 rays).
import { makeKit, CSS, CY, GO, VI, INK, clamp01, ease, easeIO, win, lerp, hash, fmt } from './trend_kit.mjs';
import { FILMS } from './trend_timeline.mjs';
import { primesTo } from './trend_math.mjs';
const F = FILMS.primes, T = F.t; export const FPS = 60, DURATION = F.dur;
const PMAX = 400000, VIEW = 2.72;                                       // the view radius R(t) in numbers is drawn VIEW units wide
export function build(THREE, W, H) {
  const k = makeKit(THREE, W, H, F), { scene, V, P, C } = k; k.dust(700, [40, 46, 30], [0, 0, -9]);
  const PR = primesTo(PMAX * 1.35), disc = new THREE.Group(); scene.add(disc);
  // positions are worked out on the CPU in full precision, then only scaled on the GPU
  // colour = direction of the arm (p mod 44) up close, of the ray (p mod 710) from far away
  const wheel = [0x2ee6c8, 0x3f8cff, 0x9b5cf6, 0xff6bb0, 0xffc857, 0x8ff0a0].map((h) => C(h)), hue = (r) => { const u = ((r / 6.283185307) % 1) * 6, i = Math.floor(u); return wheel[i % 6].clone().lerp(wheel[(i + 1) % 6], u - i); }, col2 = new Float32Array(PR.length * 3);
  const pos = new Float32Array(PR.length * 3), col = new Float32Array(PR.length * 3); PR.forEach((p, i) => { pos[3 * i] = p * Math.cos(p); pos[3 * i + 1] = p * Math.sin(p); pos[3 * i + 2] = 0; hue(p % 44, 1).toArray(col, 3 * i); hue(p % 710, 1).toArray(col2, 3 * i); });
  const pts = k.points(pos, col, { size: 3, parent: disc }), pm = pts.material; pm.uniforms.uR = { value: 10 }; pm.uniforms.uB = { value: 0 }; pm.uniforms.uM = { value: 1 }; pm.uniforms.uK = { value: 1 }; pts.geometry.setAttribute('aK', new THREE.BufferAttribute(col2, 3));
  pm.vertexShader = pm.vertexShader.replace('uniform float', 'attribute vec3 aK;uniform float uR,uB,uM,uK;uniform float').replace('c=color;', `float r=length(position.xy)/uR;float h1=fract(sin(dot(position.xy,vec2(12.9898,78.233)))*43758.5453)-.5;float fade=smoothstep(1.32,.96,r)*mix(1.,smoothstep(.0,.34,r)*.88+.12,uM);c=mix(color,aK,uK)*fade;vec3 q=vec3(position.xy/uR*${VIEW.toFixed(2)},h1*uB*(.1+1.3*exp(-r*r*12.)*smoothstep(.0,.16,r)));`).replace('vec4(position,1.)', 'vec4(q,1.)');
  // one ray of the final picture: the primes that are 19 more than a multiple of 710
  const RAY = PR.filter((p) => p % 710 === 19), ray = RAY.map(() => null), rayP = new Float32Array(RAY.length * 3), rayC = new Float32Array(RAY.length * 3); RAY.forEach((p, i) => { rayP.set([p * Math.cos(p), p * Math.sin(p), 0], 3 * i); C(GO).multiplyScalar(1.6).toArray(rayC, 3 * i); }); const rays = k.points(rayP, rayC, { size: 9, parent: disc });
  // the first primes, with their labels and the curve they all sit on (distance = angle)
  const heart = k.glow(disc), near = new THREE.Group(); disc.add(near); const curve = k.line(Array.from({ length: 1400 }, (_, i) => { const a = 44 * i / 1399; return V(a * Math.cos(a), a * Math.sin(a)); }), 2.2, VI, 0.6, near);
  const first = PR.filter((p) => p < 44), when = first.map((p, i) => i < 4 ? T.show[i] : i < 12 ? T.more[0] + (i - 4) * 0.27 : T.more[1] + 0.3 + 0.1 * (i - 12)), lab = first.slice(0, 12).map((p) => { const c = k.canvas(256, 160, (g) => { g.font = '800 104px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = 'rgba(2,4,10,.9)'; g.strokeText(p, 128, 84); g.fillStyle = CSS.ink; g.fillText(p, 128, 84); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex(c), transparent: true, depthTest: false })); s.renderOrder = 9; scene.add(s); return s; }), dots = first.slice(0, 12).map(() => k.glow());
  // prime 7 as the worked example: 7 out, 7 radians round
  const spoke = k.line([V(0, 0), V(7 * Math.cos(7), 7 * Math.sin(7))], 6, GO, 1, near), arc = k.line(Array.from({ length: 161 }, (_, i) => { const a = 7 * i / 160, r = 2.1 + 0.16 * a; return V(r * Math.cos(a), r * Math.sin(a)); }), 6, CY, 1, near), zero = k.line([V(0, 0), V(12, 0)], 2, INK, 0.5, near);
  const cnt = k.live(690, 96, 46); k.say(['Only prime numbers.', 'Nothing else.'], 62, [CSS.ink, CSS.gold], 690, -1, 2.35, { glow: 'rgba(255,200,87,.45)' });
  k.say('distance = 7', 54, CSS.gold, 740, 7.1, 11.6); k.say('angle = 7 radians', 54, CSS.cyan, 630, 9.4, 11.6);
  k.say('20 spirals', 54, CSS.gold, -440, 16.0, 18.2, { slam: true }); k.say('280 rays', 54, CSS.gold, -440, 22.6, 24.8, { slam: true });
  k.say('710 ÷ 2π  =  113.00001', 62, CSS.ink, 720, 26.4, 31.6, { glow: 'rgba(255,200,87,.6)', slam: true }); k.say('every 710 steps: almost the same direction', 34, CSS.gold, 615, 27.8, 31.6);
  k.say('π ≈ 355/113', 84, CSS.ink, 700, 31.9, 35.6, { glow: 'rgba(155,92,246,.9)', slam: true }); k.say(['Follow for the next', 'hidden pattern'], 58, [CSS.ink, CSS.gold], 700, 38.6, 1e9, { glow: 'rgba(255,200,87,.45)' });
  const KEY = [[-1, 4e5], [0.55, 4e5], [2.35, 9.5], [6.3, 9.5], [7.4, 9.0], [9.4, 9.0], [11.6, 42], [12.5, 46], [15.9, 3800], [18.4, 4300], [21.9, 3.6e5], [30, 3.9e5], [50, 4e5]];
  const R = (t) => { for (let i = 1; i < KEY.length; i++) if (t < KEY[i][0]) { const [a, x] = KEY[i - 1], [b, y] = KEY[i]; return Math.exp(lerp(Math.log(x), Math.log(y), ease((t - a) / (b - a)))); } return 4e5; };
  const shots = [
    [-9, 0, () => P(0, -7.6, 10.6, 0, 0.2, 0)],
    [0.6, 1.8, () => P(0, 0, 14.4, 0, -0.15, 0)],
    [12.4, 2.6, (t) => P(1.4 * Math.sin(0.2 * (t - 12)), -4.2, 13.4, 0, 0.05, 0)],
    [18.4, 3.0, () => P(0, -0.2, 13.8, 0, -0.1, 0)],
    [25.9, 1.6, (t) => P(-1.0, -3.4, 12.6 - 0.12 * (t - 26), 0, 0, 0)],
    [31.6, 3.4, (t) => P(0.8 * Math.sin(0.25 * (t - 32)), -8.6, 9.6 - 0.05 * (t - 32), 0, 0.15, 0)],
  ];
  function update(t) {
    const r = R(t), s = VIEW / r, a = 0.35 * Math.max(0, 2.4 - t) + 0.04 * Math.max(0, t - 12) + 0.17 * Math.max(0, t - 31.6), away = ease((r - 60) / 200); disc.rotation.z = t < 12 && t > 2.4 ? 0 : a;
    pm.uniforms.uR.value = r; pm.uniforms.uB.value = 0.55 * (win(t, -5, 1.6, 0.1, 1.2) + ease((t - 31) / 3) + 0.25 * win(t, 13.5, 31.5, 2, 1)); pm.uniforms.uM.value = ease((Math.log10(r) - 3) / 1.5); pm.uniforms.uS.value = r > 1000 ? lerp(11, 3.7, clamp01(Math.log10(r / 1000) / 2.4)) : lerp(13, 11, clamp01(Math.log10(r / 40) / 1.4));
    const hi = win(t, T.ray, 31.4, 0.4, 0.6); pm.uniforms.uO.value = (t < 2.35 ? 1 - ease((t - 1.75) / 0.5) : ease((r - 38) / 40)) * lerp(1.5, 1.9, ease((r - 1e4) / 2e5)) * (1 - 0.7 * hi); pm.uniforms.uK.value = ease((Math.log10(r) - 4.2) / 0.9); heart.scale.setScalar(1.5 + 0.12 * Math.sin(2 * t)); heart.position.z = 0.02; heart.material.color.set(0xffe2a8).multiplyScalar(0.75 * ease((r - 5e4) / 2.5e5) * (1 - 0.6 * hi)); pts.visible = pm.uniforms.uO.value > 0.01;
    rays.visible = hi > 0.01; rays.scale.setScalar(s); rays.position.z = 0.05; rays.material.uniforms.uO.value = hi; rays.geometry.setDrawRange(0, Math.max(1, Math.round(RAY.length * ease((t - T.ray) / 1.6))));
    near.visible = t > 2.2 && r < 900; near.scale.setScalar(s); const nk = 1 - ease((r - 55) / 160); curve.material.opacity = nk * ease((t - 5.6) / 1.2); curve.geometry.instanceCount = Math.max(1, Math.round(1398 * clamp01(r * 1.45 / 44) * ease((t - 5.6) / 1.4)));
    const eg = win(t, 6.9, 11.7, 0.3, 0.4); spoke.visible = arc.visible = zero.visible = eg > 0.01; spoke.material.opacity = eg; zero.material.opacity = eg * 0.8; spoke.scale.setScalar(Math.max(0.001, ease((t - 7.0) / 0.9))); arc.material.opacity = eg * (t > 9.2 ? 1 : 0); arc.geometry.instanceCount = Math.max(1, Math.round(160 * easeIO((t - 9.2) / 1.7)));
    lab.forEach((l, i) => { const p = first[i], on = t >= when[i] ? nk : 0, pop = Math.exp(-Math.max(0, t - when[i]) / 0.13), only = eg > 0 && i < 4 && i !== 3 ? 1 - 0.65 * eg : 1; l.visible = dots[i].visible = on > 0.01 && t > 2.4 && t < 15; if (!l.visible) return; const x = p * s * Math.cos(p), y = p * s * Math.sin(p), d = Math.hypot(x, y) || 1, o = i < 4 && t < 9.4 ? 0.46 : 0.3, z = (i < 4 ? lerp(0.62, 0.36, ease((t - 9.4) / 2)) : 0.36) * (1 + 0.6 * pop); l.position.set(x + x / d * o, y + y / d * o, 0.1); l.scale.set(z * 1.6, z, 1); l.material.opacity = on * only; dots[i].position.set(x, y, 0.05); dots[i].scale.setScalar((i < 4 ? lerp(0.62, 0.36, ease((t - 9.4) / 2)) : 0.36) * (1 + 1.2 * pop)); dots[i].material.color.set(i % 2 ? GO : CY).lerp(C(INK), 0.35).multiplyScalar(on * only * 1.2); });
    cnt.k = Math.max(win(t, 12.7, 15.9), win(t, 16.0, 25.9)); const lim = Math.min(PMAX, r * 1.03); cnt.set(fmt(lim < 1000 ? Math.round(lim) : +lim.toPrecision(2)), 'zoomed out to', CSS.ink, CSS.vi);
    const pt = (p) => V(p * s * Math.cos(p), p * s * Math.sin(p), 0.1), list = [...first.slice(0, 12).map((p, i) => ({ t: when[i], p: pt(p), c: i % 2 ? GO : CY, s: i < 4 ? 1.3 : 0.7 })), { t: 15.85, p: V(0, 0, 0.2), c: GO, s: 2.2 }, { t: 21.85, p: V(0, 0, 0.2), c: VI, s: 2.6 }]; k.fx(t, list);
    const q = Math.min(...[15.9, 21.9].map((x) => t >= x ? t - x : 99)); k.finish(t, shots, 0.05 * Math.exp(-q / 0.3)); api.bloom = 0.4 + 0.3 * Math.exp(-q / 0.5) + 0.12 * ease((t - 33) / 2);
  }
  const api = { scene, camera: k.camera, hud: k.hud, hudCam: k.hudCam, update, bloom: 0.4, bloomScale: 0.5, bloomRadius: 0.5, bloomThreshold: 0.35 }; return api;
}
