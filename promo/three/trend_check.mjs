// Every claim the five "trend" shorts make, computed before anything is recorded or rendered.
import { GA, seed, primesTo, chaos, inTetra, CORNERS } from './trend_math.mjs';
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exitCode = 1; } else console.log('ok  ', m); };
// 1. sunflower
ok(Math.abs(GA - 137.50776405) < 1e-7, `golden angle = 360 (1 - 1/phi) = ${GA.toFixed(5)} deg`);
const N = 500, near = (alpha, lo, hi) => { const P = Array.from({ length: N }, (_, n) => seed(n, alpha)), votes = {}, d1 = []; for (let n = lo; n < hi; n++) { const D = []; for (let m = Math.max(0, n - 200); m < Math.min(N, n + 200); m++) if (m !== n) D.push([Math.hypot(P[n][0] - P[m][0], P[n][1] - P[m][1]), Math.abs(m - n)]); D.sort((a, b) => a[0] - b[0]); d1.push(D[0][0]); for (const [, k] of D.slice(0, 4)) votes[k] = (votes[k] || 0) + 1; } return { top: Object.entries(votes).sort((a, b) => b[1] - a[1]).slice(0, 3), d1: d1.reduce((a, b) => a + b) / d1.length, min: Math.min(...d1) }; };
const rim = near(GA, 260, 445), off = near(GA - 1, 260, 445);
ok(rim.top.slice(0, 2).map((x) => +x[0]).sort((a, b) => a - b).join() === '34,55', `outer seeds touch their neighbours 34 and 55 places away: 34 spirals one way, 55 the other (${rim.top.map((x) => x.join(':')).join(' ')})`);
{ const s = (k) => { const a = ((k * GA) % 360 + 540) % 360 - 180; return Math.sign(a); }; ok(s(34) !== s(55), 'and those two families turn in opposite directions'); }
ok(off.d1 < rim.d1 * 0.75, `one degree off: average gap to the nearest seed falls to ${(100 * off.d1 / rim.d1).toFixed(0)}% (seeds pile into arms, empty space between)`);
// 2. cards
let f = 1n; for (let i = 2n; i <= 52n; i++) f *= i; const S = f.toString(); ok(S.length === 68, `52! = ${S}  (${S.length} digits)`);
const secs = 13.8e9 * 365.25 * 86400, tries = 8e9 * secs, frac = tries / Number(f); ok(frac < 1e-36, `8 billion people, one shuffle a second since the Big Bang: ${tries.toExponential(1)} shuffles = ${frac.toExponential(1)} of all orders, less than a trillionth of a trillionth of a trillionth (1e-36)`);
// 3. paper
const H = (n) => 1e-4 * 2 ** n; ok(H(10) > 0.1 && H(10) < 0.105, `10 folds ${(H(10) * 100).toFixed(1)} cm`); ok(H(14) > 1.6 && H(14) < 1.7, `14 folds ${H(14).toFixed(2)} m, a person`); ok(H(23) > 828 && H(22) < 828, `23 folds ${H(23).toFixed(0)} m > Burj Khalifa 828 m`); ok(H(30) > 1e5 && H(29) < 1e5, `30 folds ${(H(30) / 1e3).toFixed(0)} km > 100 km, space`); ok(H(42) > 4.067e8 && H(41) < 3.564e8, `42 folds ${(H(42) / 1e3).toFixed(0)} km > the Moon even at its farthest (406,700 km); 41 is not enough`);
// 4. chaos game
{ const P = chaos(60000); let bad = 0; for (let i = 20; i < 60000; i++) if (!inTetra(P[3 * i], P[3 * i + 1], P[3 * i + 2], 6)) bad++; ok(bad === 0, 'after 20 jumps every random point lies inside the level-6 Sierpinski tetrahedron');
  const D = Math.log(4) / Math.log(2); ok(D === 2, 'four half-size copies: dimension log4/log2 = 2'); }
// 5. primes
const TP = 2 * Math.PI; ok(Math.abs(44 / TP - 7) < 0.003, `44 radians = ${(44 / TP).toFixed(4)} turns`); ok(Math.abs(710 / TP - 113) < 1e-4, `710 radians = ${(710 / TP).toFixed(7)} turns`);
const pr = primesTo(400000), arms = (m, lo, hi) => new Set(pr.filter((p) => p > lo && p < hi).map((p) => p % m)).size; ok(arms(44, 11, 4000) === 20, 'primes fill 20 of the 44 arms: 20 spirals'); ok(arms(710, 71, 400000) === 280, 'and 280 of the 710 rays'); console.log('primes below 400,000:', pr.length);
