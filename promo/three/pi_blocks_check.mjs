// Checks every number "Two Blocks Count Pi" says or shows, before a frame renders.
import * as P from './pi_blocks_math.mjs';
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exitCode = 1; } else console.log('ok  ', m); };
for (const [k, want] of [[0, 3], [1, 31], [2, 314], [3, 3141], [4, 31415], [5, 314159]]) {
  const M = 100 ** k, s = P.simulate(M);
  ok(s.n === want && P.formula(M) === want && String(Math.floor(Math.PI * 10 ** k)) === String(want),
    `${M.toLocaleString()} kg: simulated ${s.n.toLocaleString()} hits = formula = first ${k + 1} digit(s) of pi (energy drift ${s.drift.toExponential(1)})`);
}
{ const M = 100, { pts, n } = P.simulate(M, true), th = P.thetaOf(M);
  ok(pts.every(([X, Y]) => Math.abs(Math.hypot(X, Y) - 10) < 1e-9), 'the two (scaled) speeds always stay on one circle');
  // on the circle, all the visited points are 2*theta apart: each hit adds one equal slice
  const a = pts.map(([X, Y]) => Math.atan2(Y, X)).sort((x, y) => x - y); const gaps = a.slice(1).map((x, i) => x - a[i]);
  const eq = gaps.filter((g) => Math.abs(g - 2 * th) < 1e-9).length;
  ok(eq === n || eq === n - 1, `neighbouring points are 2*theta = ${(2 * th * 180 / Math.PI).toFixed(3)} deg apart (${eq} of ${gaps.length} gaps)`);
  ok(n * 2 * th < 2 * Math.PI && (n + 1) * 2 * th >= 2 * Math.PI, `${n} equal slices fit in the circle, ${n + 1} do not`); }
for (const k of [1, 2, 3, 4]) console.log(`slice ratio ${100 ** (k - 1)} -> ${100 ** k} kg:`, (P.thetaOf(100 ** (k - 1)) / P.thetaOf(100 ** k)).toFixed(4));
// the unfolded line agrees with the simulation on where the blocks are when they meet
{ const M = 100, th = P.thetaOf(M); const b = P.blocksAt(M, th * 1.0000001); ok(Math.abs(b.x1 - b.x2) < 1e-4, 'first hit: the blocks touch (x1 = x2)');
  const w = P.blocksAt(M, th * 2.0000001); ok(w.x1 < 1e-4, 'second hit: the small block touches the wall (x1 = 0)'); }
