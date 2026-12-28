// The mathematics of the five "trend" shorts; shared by trend_check.mjs, the scenes and the sound.
export const GA = 360 * (1 - 2 / (1 + Math.sqrt(5)));                       // the golden angle, degrees
export const seed = (n, deg) => { const r = Math.sqrt(n + 0.5), a = n * deg * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
export function rng(s) { return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function primesTo(n) { const c = new Uint8Array(n + 1), out = []; for (let i = 2; i <= n; i++) { if (c[i]) continue; out.push(i); for (let j = i * i; j <= n; j += i) c[j] = 1; } return out; }
// a regular tetrahedron: point up, unit-ish size, centred
export const CORNERS = [[0, 1, 0], [Math.sqrt(8 / 9), -1 / 3, 0], [-Math.sqrt(2 / 9), -1 / 3, Math.sqrt(2 / 3)], [-Math.sqrt(2 / 9), -1 / 3, -Math.sqrt(2 / 3)]];
export function chaosPicks(n, s = 4) { const r = rng(s); return Uint8Array.from({ length: n }, () => Math.floor(r() * 4)); }
export function chaos(n, s = 4) { const k = chaosPicks(n, s), P = new Float64Array(3 * n); let p = [0.35, 0.1, 0.3]; for (let i = 0; i < n; i++) { const c = CORNERS[k[i]]; p = p.map((x, j) => (x + c[j]) / 2); P.set(p, 3 * i); } return P; }
// is (x, y, z) inside the Sierpinski tetrahedron, d levels deep?  zoom into the half-size copy that holds it, d times
export function inTetra(x, y, z, d) { let p = [x, y, z]; for (let l = 0; l < d; l++) { const b = CORNERS.map((c) => 1 / 4 + 3 / 4 * (c[0] * p[0] + c[1] * p[1] + c[2] * p[2])), i = b.indexOf(Math.max(...b)); if (b[i] < 0.5 - 1e-4) return false; p = p.map((v, j) => 2 * v - CORNERS[i][j]); } return true; }
