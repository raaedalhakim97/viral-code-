// 3. PAPER TO THE MOON. One world in metres, seen at S(t) metres per unit: a true powers-of-ten zoom.
// The stack's height, the hand, the person, the tower, the edge of space, Earth and Moon are all to scale; only the stack's width is not.
import { makeKit, CSS, CY, GO, VI, INK, clamp01, ease, easeIO, win, lerp, hash, fmt } from './trend_kit.mjs';
import { FILMS, folds } from './trend_timeline.mjs';
const F = FILMS.moon, T = F.t; export const FPS = 60, DURATION = F.dur;
export function build(THREE, W, H) {
  const k = makeKit(THREE, W, H, F), { scene, V, P, C } = k;
  const stars = k.points(Array.from({ length: 5400 }, (_, i) => (hash(i, 61) - 0.5) * [90, 110, 40][i % 3] - [0, 0, 40][i % 3]), Array.from({ length: 5400 }, (_, i) => [0.75, 0.85, 1][i % 3] * (0.15 + 0.85 * hash(i / 3 | 0, 5) ** 4)), { size: 5 });
  scene.add(new THREE.AmbientLight(0x9fb0e0, 0.55)); const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(-6, 7, 8); scene.add(key);
  const PAP = 0xfff1d0;
  // ---- the sheet, folded for real five times (thickness to scale: 0.1 mm on a 21 x 29.7 cm sheet that is 3 x 4.24 units)
  const sheet = new THREE.Group(); scene.add(sheet); const pm = new THREE.MeshStandardMaterial({ color: 0xf3e7cc, roughness: 0.8, emissive: 0x3a3222 }), edge = (g) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0xffd98a })); return e; };
  const ubox = new THREE.BoxGeometry(1, 1, 1), half = [0, 1].map(() => { const g = new THREE.Group(), m = new THREE.Mesh(ubox, pm); m.add(edge(ubox)); g.add(m); sheet.add(g); return { g, m }; });
  const U = 3 / 0.21;                                                   // units per metre at the start
  function drawSheet(t) {
    let w = 3, h = 4.24, n = T.fold.filter((x) => x <= t).length, cur = n - 1, u = n ? ease((t - T.fold[cur]) / 0.5) : 1; const done = n && u < 1 ? cur : n; for (let i = 0; i < done; i++) if (i % 2) w /= 2; else h /= 2;
    const th = Math.max(0.011, 1e-4 * U * 2 ** done); if (u >= 1 || !n) { half[1].g.visible = false; half[0].g.position.set(0, 0, 0); half[0].g.rotation.set(0, 0, 0); half[0].m.position.set(0, th / 2, 0); half[0].m.scale.set(w, th, h); }
    else { half[1].g.visible = true; const hz = done % 2 === 0, a = Math.PI * u; half[0].g.position.set(0, 0, 0); half[0].m.position.set(hz ? 0 : -w / 4, th / 2, hz ? h / 4 : 0); half[0].m.scale.set(hz ? w : w / 2, th, hz ? h / 2 : h); half[1].g.position.set(0, th, 0); half[1].g.rotation.set(hz ? a : 0, 0, hz ? 0 : a); half[1].m.position.set(hz ? 0 : w / 4, -th / 2, hz ? -h / 4 : 0); half[1].m.scale.copy(half[0].m.scale); sheet.position.set(hz ? 0 : lerp(0, w / 4, u), 0, hz ? lerp(0, -h / 4, u) : 0); return; }
    sheet.position.set(0, 0, 0);
  }
  // ---- the stack: paper layers that never stop
  const lt = k.tex(k.canvas(64, 256, (g) => { g.fillStyle = '#F6E8C8'; g.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 16) { g.fillStyle = `rgba(120,90,40,${0.35 + 0.3 * hash(y, 2)})`; g.fillRect(0, y, 64, 4); } })); lt.wrapS = lt.wrapT = THREE.RepeatWrapping;
  const stack = new THREE.Group(); scene.add(stack); const SW = 0.62, sg = new THREE.BoxGeometry(SW, 1, SW); sg.translate(0, 0.5, 0); const sm = new THREE.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.13, roughness: 0.8 }), tower = new THREE.Mesh(sg, sm); stack.add(tower);
  const rails = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => k.line([V(x * SW / 2, 0, z * SW / 2), V(x * SW / 2, 1, z * SW / 2)], 3, GO, 0.75, stack)), tip = k.glow(stack), cap = k.line([[-1, 1], [1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, z]) => V(x * SW / 2, 0, z * SW / 2)), 4, GO, 1, stack);
  // ---- things to compare with, each at its true size (metres)
  const sil = (hm, w, h, col, draw) => { const c = k.canvas(w, h, (g) => { g.lineJoin = g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 26; g.strokeStyle = col; g.lineWidth = 9; g.fillStyle = 'rgba(20,40,70,.85)'; draw(g); }), m = new THREE.Mesh(new THREE.PlaneGeometry(w / h, 1), new THREE.MeshBasicMaterial({ map: k.tex(c), transparent: true, depthWrite: false })); m.geometry.translate(0, 0.5, 0); scene.add(m); return { m, hm }; };
  const both = (g) => { g.fill(); g.stroke(); };
  // a hand lying on its side: the palm is 10 cm across, floor to top
  const hand = sil(0.122, 1000, 610, CSS.cyan, (g) => { const y0 = 85, pw = 500; g.beginPath(); g.moveTo(60, y0 + 90); g.lineTo(60, y0 + pw - 90); g.quadraticCurveTo(70, y0 + pw, 170, y0 + pw); g.lineTo(470, y0 + pw); const fg = [[y0 + pw, 800], [y0 + pw * 0.75, 925], [y0 + pw * 0.5, 960], [y0 + pw * 0.25, 905]]; fg.forEach(([yb, xe], i) => { const h = pw * 0.25 - 10, r = h / 2; g.lineTo(xe - r, yb); g.arc(xe - r, yb - r, r, Math.PI / 2, -Math.PI / 2, true); g.lineTo(i < 3 ? 500 : 470, yb - h); if (i < 3) g.lineTo(500, yb - h - 10); }); g.lineTo(420, y0); g.lineTo(400, 45); g.quadraticCurveTo(390, 15, 350, 22); g.lineTo(170, y0 - 5); g.quadraticCurveTo(75, y0 + 5, 60, y0 + 90); g.closePath(); both(g); });
  const man = sil(1.72, 420, 1000, CSS.cyan, (g) => { g.beginPath(); g.arc(210, 95, 68, 0, 7); both(g); g.beginPath(); g.moveTo(130, 195); g.quadraticCurveTo(210, 170, 290, 195); g.quadraticCurveTo(345, 215, 350, 290); g.lineTo(362, 560); g.quadraticCurveTo(340, 590, 318, 560); g.lineTo(300, 320); g.lineTo(296, 600); g.lineTo(286, 975); g.lineTo(224, 975); g.lineTo(212, 640); g.lineTo(208, 640); g.lineTo(196, 975); g.lineTo(134, 975); g.lineTo(124, 600); g.lineTo(120, 320); g.lineTo(102, 560); g.quadraticCurveTo(80, 590, 58, 560); g.lineTo(70, 290); g.quadraticCurveTo(75, 215, 130, 195); g.closePath(); both(g); });
  const burj = sil(828, 420, 1300, CSS.cyan, (g) => { const st = [[150, 0], [150, 230], [128, 230], [128, 420], [104, 420], [104, 600], [82, 600], [82, 760], [60, 760], [60, 900], [40, 900], [40, 1010], [22, 1010], [22, 1100], [9, 1100], [4, 1275]]; g.beginPath(); st.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](210 - x, 1290 - y)); [...st].reverse().forEach(([x, y]) => g.lineTo(210 + x, 1290 - y)); g.closePath(); both(g); g.shadowBlur = 0; g.lineWidth = 2; g.globalAlpha = 0.5; for (let y = 1270; y > 220; y -= 18) { const w = st.filter((s) => s[1] <= 1290 - y).pop()[0] - 8; if (w > 8) { g.beginPath(); g.moveTo(210 - w, y); g.lineTo(210 + w, y); g.stroke(); } } });
  // Earth (stylised globe) and Moon
  const RE = 6.371e6, RM = 1.7374e6, DM = 3.844e8;
  const rim = (col, p) => new THREE.ShaderMaterial({ transparent: true, blending: k.A, depthWrite: false, side: THREE.FrontSide, uniforms: { c: { value: C(col) }, o: { value: 1 } }, vertexShader: 'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: `uniform vec3 c;uniform float o;varying vec3 n,v;void main(){float f=pow(1.-max(0.,dot(n,v)),${p}.);gl_FragColor=vec4(c*f*o*1.6,1.);}` });
  const eg = new THREE.SphereGeometry(1, 256, 160), et = k.tex(k.canvas(2048, 1024, (g) => { g.fillStyle = '#0b2f66'; g.fillRect(0, 0, 2048, 1024); g.strokeStyle = 'rgba(90,170,255,.5)'; g.lineWidth = 2; for (let i = 0; i <= 36; i++) { g.beginPath(); g.moveTo(i * 2048 / 36, 0); g.lineTo(i * 2048 / 36, 1024); g.stroke(); } for (let i = 1; i < 18; i++) { g.beginPath(); g.moveTo(0, i * 1024 / 18); g.lineTo(2048, i * 1024 / 18); g.stroke(); } })), earth = new THREE.Group(); scene.add(earth);
  const em = new THREE.MeshStandardMaterial({ map: et, emissiveMap: et, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.7 }); earth.add(new THREE.Mesh(eg, em), new THREE.Mesh(eg, rim(0x4aa8ff, 3))); earth.children[1].scale.setScalar(1.0008);
  const mt = k.tex(k.canvas(1024, 512, (g, w, h) => { g.fillStyle = '#8f93a0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = hash(i, 71) * w, y = h * (0.2 + 0.6 * hash(i, 72)), r = 30 + 70 * hash(i, 73), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(70,74,88,.55)'); q.addColorStop(1, 'rgba(70,74,88,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 420; i++) { const x = hash(i, 81) * w, y = hash(i, 82) * h, r = 2 + 20 * hash(i, 83) ** 4; g.fillStyle = 'rgba(66,68,80,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(225,228,238,.5)'; g.lineWidth = 1 + r * 0.12; g.beginPath(); g.arc(x, y, r, 3.4, 5.6); g.stroke(); } }));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: mt, roughness: 1, emissiveMap: mt, emissive: 0xffffff, emissiveIntensity: 0.12 })); scene.add(moon);
  const ground = k.segs((() => { const a = []; for (let i = -14; i <= 14; i++) a.push(i, 0, -14, i, 0, 14, -14, 0, i, 14, 0, i); return a; })(), 1.4, 0x4a6bb0, 0.45), karman = k.segs((() => { const a = []; for (let i = -30; i < 30; i++) a.push(i * 0.4, 0, 0, i * 0.4 + 0.22, 0, 0); return a; })(), 4, VI, 1);
  // ---- text
  const big = k.live(655, 150, 52), size = k.live(415, 60, 0); const cm = (m) => m < 0.01 ? (m * 1000).toFixed(1) + ' mm' : m < 1 ? (m * 100).toFixed(1) + ' cm' : m < 1000 ? (m < 10 ? m.toFixed(2) : fmt(Math.round(m))) + ' m' : fmt(m < 1e4 ? +(m / 1e3).toFixed(1) : Math.round(m / 1e3)) + ' km';
  k.say(['How many folds', 'to reach the Moon?'], 62, [CSS.ink, CSS.gold], 690, -1, 3.7, { glow: 'rgba(255,200,87,.45)' });
  k.say('Burj Khalifa: 828 m', 38, CSS.cyan, -455, 17.2, 20.0); k.say('100 km: space begins', 40, CSS.vi, -455, 21.9, 25.8); k.say('Moon: 384,400 km away', 40, CSS.ink, -455, 32.7, 34.9);
  k.say('Stack width not to scale', 27, CSS.dim, -655, 8.0, 37.9);
  k.say('Only 12 folds ago you were at the edge of space', 34, CSS.gold, -455, 36.3, 1e9); k.say('Moon', 34, CSS.ink, 242, 36.6, 1e9, { x: 110 }); k.say('Earth', 34, CSS.cyan, -350, 36.6, 1e9, { x: 90 }); const mark = k.glow();
  // ---- metres per unit, and which height sits at the middle of the frame
  const KEY = [[28.3, 3.409e4], [29.9, 1.6e7], [31.2, 7e6], [32.3, 4.6e6], [33.7, 1.8e6], [35.0, 2.0e6], [37.0, 1.12e8], [40, 1.15e8]];
  const S = (t) => { if (t <= KEY[0][0]) return 1e-4 * 2 ** Math.max(7.6, folds(t - 0.05)) / lerp(2.4, 3.15, ease((t - 11.4) / 1.2)); for (let i = 1; i < KEY.length; i++) if (t < KEY[i][0]) { const [a, x] = KEY[i - 1], [b, y] = KEY[i]; return Math.exp(lerp(Math.log(x), Math.log(y), ease((t - a) / (b - a)))); } return KEY[KEY.length - 1][1]; };
  const ev = [...[8.9, 12.9, 17, 22].map((t, i) => ({ t, c: GO, s: 1.6 + 0.3 * i, tip: 1 })), ...Array.from({ length: 12 }, (_, i) => ({ t: 28.4 + (32.5 - 28.4) * (i + 1) / 12, c: i % 2 ? GO : CY, s: 1.2, tip: 1 })), ...T.fold.map((t) => ({ t: t + 0.47, c: GO, s: 1.1, p: V(0, -0.85, 0) }))].sort((a, b) => a.t - b.t);
  const shots = [
    [-9, 0, (t) => P(-3.2 + 0.5 * t, 5.4 - 0.1 * t, 11.8 - 0.4 * t, 0, 0.2, 0)],
    [7.4, 1.6, (t) => P(4.4, 1.9, 14.4 - 0.12 * (t - 9), 2.35, 1.3, 0)],
    [11.3, 1.6, (t) => P(-3.0, 2.2, 14.6 - 0.1 * (t - 13), 0.65, 1.95, 0)],
    [15.1, 2.0, (t) => P(3.4, 0.9, 14.6 - 0.1 * (t - 17), 0.65, 2.0, 0)],
    [20.1, 2.0, (t) => P(-3.6, 5.6, 14.8, 0.1, 1.9, 0)],
    [28.2, 2.4, () => P(1.4, 0.4, 14.6, 0.2, 0.2, 0)],
    [31.4, 1.6, () => P(2.6, -0.8, 14.6, 1.55, 0.1, 0)],
    [36.0, 1.4, () => P(0.6, 0, 14.6, 0.6, 0, 0)],
  ];
  function update(t) {
    const n = folds(t), m = 1e-4 * 2 ** n, s = S(t), hT = m / s, fly = ease((t - 30.0) / 1.9), out = easeIO((t - 34.9) / 2.1);
    // base of the world in the frame: on the floor at first; then the camera climbs to the Moon; then steps back until Earth and Moon both show
    const base = lerp(lerp(0, 0.4 - Math.min(m, DM) / s, fly), -2.0, out);
    sheet.visible = t < 8.3; if (sheet.visible) { drawSheet(t); const q = 1 - ease((t - 7.5) / 0.7); sheet.scale.setScalar(Math.max(0.001, q)); sheet.rotation.y = 0.35 + 0.12 * t; sheet.position.y = -1.0; }
    stack.visible = t > 7.55; const w = ease((t - 7.6) / 0.9); stack.position.set(0, base, 0); const lo = Math.max(0, -base - 30), hi = Math.min(hT, -base + 30); tower.position.y = lo; tower.scale.set(w, Math.max(0.001, hi - lo), w); lt.repeat.set(1, Math.max(0.05, (hi - lo) / 1.1)); lt.offset.y = (lo / 1.1) % 1;
    rails.forEach((r) => { r.position.y = lo; r.scale.set(w, Math.max(0.001, hi - lo), w); }); cap.position.y = hT; cap.scale.set(w, 1, w); tip.position.set(0, hT, 0); tip.scale.setScalar(2.6); tip.material.color.set(GO).multiplyScalar(0.5);
    const put = (o, x, a, b, z = 0.0) => { const v = win(t, a, b, 0.5, 0.35); o.m.visible = v > 0.01; if (!o.m.visible) return; o.m.scale.setScalar(o.hm / s); o.m.position.set(x, 0, z); o.m.material.opacity = v; };
    put(hand, 2.85, 8.75, 11.6); put(man, 1.75, 12.35, 15.4); put(burj, 1.75, 16.55, 20.4);
    ground.visible = t < 20.4; ground.material.opacity = 0.8 * (t < 3 ? 1 : win(t, -1, 20.3, 0.1, 0.6)); ground.position.y = t < 7.6 ? -1.06 : -1.06 * (1 - ease((t - 7.6) / 0.6)); ground.scale.setScalar(1);
    earth.visible = t > 19.9; earth.scale.setScalar(RE / s); earth.position.set(0, base - RE / s, 0); earth.rotation.set(0.2, 0.02 * t, 0); em.emissiveIntensity = 0.35 * ease((t - 20.6) / 1.4); em.color.setScalar(ease((t - 20.6) / 1.4));
    earth.children[1].material.uniforms.o.value = (0.35 + 0.65 * ease((t - 28.4) / 1.2)) * ease((t - 20.3) / 1.2);
    karman.visible = t > 21.4 && t < 28.6; karman.position.set(0, base + 1e5 / s, 0); karman.material.opacity = win(t, 21.5, 28.5, 0.4, 0.5);
    moon.visible = t > 29.2 || t < 4.2; mark.visible = t > 36; mark.scale.setScalar(0.5); mark.material.color.setScalar(ease((t - 36) / 0.6)); moon.scale.setScalar(RM / s); moon.position.set(lerp(1.95, 0.55, out), base + DM / s, lerp(0.3, 0, out)); if (t < 4.2) { moon.scale.setScalar(1.15); moon.position.set(0.35, -0.35 + 9 * ease((t - 3.2) / 0.9) ** 2, -3); } mark.position.copy(moon.position); moon.rotation.set(0.1, 0.4 + 0.05 * t, 0);
    stars.material.uniforms.uO.value = 0.25 + 0.75 * ease((t - 20) / 3); stars.position.y = -5 * fly - 0.12 * Math.log(s);
    big.k = win(t, 3.95, 1e9, 0.3); const ni = Math.floor(n + 1e-6); big.set(String(ni), ni === 1 ? 'fold' : 'folds'); let l = 9; for (const x of T.fold) if (t > x + 0.5) l = Math.min(l, t - x - 0.5); big.bump = 0.1 * Math.exp(-l / 0.09) + (t > 32.5 ? 0.25 * Math.exp(-(t - 32.5) / 0.2) : 0);
    size.k = win(t, 4.4, 1e9, 0.3); size.set(cm(1e-4 * 2 ** ni), '', CSS.gold);
    const a = t - 32.5; k.fx(t, ev.map((e) => e.tip ? { ...e, p: V(0, base + 1e-4 * 2 ** folds(Math.max(t, e.t)) / s, 0.4) } : e)); k.finish(t, shots, a > 0 ? 0.08 * Math.exp(-a / 0.3) : 0); api.bloom = 0.32 + (a > 0 ? 0.16 * Math.exp(-a / 0.5) : 0);
  }
  const api = { scene, camera: k.camera, hud: k.hud, hudCam: k.hudCam, update, bloom: 0.32, bloomScale: 0.5, bloomRadius: 0.45, bloomThreshold: 0.45 }; return api;
}
