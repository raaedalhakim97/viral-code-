// pi_blocks_timeline.mjs — when everything happens in "Two Blocks Count Pi" (seconds of film).
// The first hit of each round sits on a downbeat of the score; the last one is given; the playback
// speed in between is solved for. Slow motion is a rule, not a trick: film time runs at real speed
// while hits are rare and slows down smoothly as they crowd together, and the screen shows by how much.
import { thetaOf, formula } from './pi_blocks_math.mjs';
export const DURATION = 74;
// M kg; x1 = gap the small block starts with; V = speed of the heavy block; x0 = where the heavy
// block enters; first/last = film time of the first and last hit
export const ROUNDS = [
  { M: 1, x1: 1.1, V: 1.6, x0: 3.3, first: 5.3, last: null, size: 0.62 },
  { M: 100, x1: 0.9, V: 2.2, x0: 6.0, first: 10.0, last: 13.2, size: 0.95 },
  { M: 1e4, x1: 0.42, V: 2.6, x0: 6.0, first: 16.69, last: 19.6, size: 1.25 },
  { M: 1e6, x1: 0.8, V: 2.6, x0: 6.0, first: 23.32, last: 29.2, size: 1.55 },
  { M: 1e8, x1: 0.9, V: 2.6, x0: 6.0, first: 36.65, last: 42.7, size: 1.7 },
];
export const CLIMAX = 43.37;
// narration: [film time, start and end in the recording, text]
export const VOICE = [
  [0.35, 0.04, 3.34, 'Two blocks. One wall. Count the hits.'],
  [3.6, 4.28, 5.66, 'Equal weights...'], [7.0, 5.88, 6.46, '3.'],
  [7.75, 7.56, 9.98, 'Now make one of them a hundred times heavier...'], [13.5, 10.44, 11.3, '31.'],
  [14.75, 12.12, 13.3, 'Ten thousand times...'], [19.8, 13.94, 15.5, '314.'],
  [22.25, 16.2, 17.2, 'A million...'], [29.5, 17.46, 19.85, '3,141.'],
  [32.3, 20.6, 21.9, 'Do you see it yet?'], [34.3, 22.6, 24.1, 'A hundred million.'],
  [43.5, 24.84, 28.05, '31,415.'], [46.9, 28.12, 30.0, 'Those are the digits of pi.'],
  [49.7, 30.86, 32.5, 'But where is the circle?'],
  [52.5, 33.16, 37.4, 'Plot the two speeds against each other... and energy keeps them on a circle.'],
  [57.3, 38.04, 40.8, 'Every hit cuts one more equal slice.'],
  [62.0, 41.46, 45.2, 'So the blocks are just counting... how many slices fit.'],
  [66.3, 45.48, 48.4, 'Pi was hiding in a circle you could not see.'],
  [70.2, 49.24, 50.8, 'Now guess the next number.'],
];
export const CIRCLE = { flight: [49.4, 51.6], ring: [52.6, 55.6], hits: [57.2, 61.6], formula: [63.9, 65.6], end: 69.8 };

const DT = 1 / 2000;
function table(R, om, tEnd) {                     // phi(film time) and the playback speed, from the entrance on
  const a = R.V * Math.sqrt(R.M) / R.x1, th = thetaOf(R.M);
  const rate = (p) => { const s = a * Math.sin(p) ** 2; return om === Infinity ? s : s / (1 + s / om); };
  let p = Math.atan2(R.x1, Math.sqrt(R.M) * R.x0); const phi = [p]; const n = Math.ceil(tEnd / DT);
  for (let i = 0; i < n; i++) { const k = rate(p); p += DT * rate(p + DT * k / 2); phi.push(p); }
  return { phi, speedAt: (q) => (om === Infinity ? 1 : 1 / (1 + a * Math.sin(q) ** 2 / om)), th };
}
const cross = (phi, v) => { let lo = 0, hi = phi.length - 1; if (phi[hi] < v) return Infinity;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (phi[m] < v) lo = m; else hi = m; } return (lo + (v - phi[lo]) / (phi[hi] - phi[lo])) * DT; };
for (const R of ROUNDS) {
  R.N = formula(R.M); R.theta = thetaOf(R.M);
  let om = Infinity;
  if (R.last !== null) { let lo = 0.02, hi = 50; const want = R.last - R.first;
    for (let i = 0; i < 40; i++) { om = Math.sqrt(lo * hi); const T = table(R, om, 30); const d = cross(T.phi, R.N * R.theta) - cross(T.phi, R.theta); if (d > want) lo = om; else hi = om; } }
  const T = table(R, om, 30), t1 = cross(T.phi, R.theta); R.om = om; R.start = R.first - t1;   // film time the heavy block enters
  R.phiAt = (t) => { const u = Math.max(0, (t - R.start) / DT), i = Math.min(T.phi.length - 2, Math.floor(u)); return T.phi[i] + (T.phi[i + 1] - T.phi[i]) * (u - i); };
  R.speedAt = (t) => T.speedAt(R.phiAt(t));
  R.hits = Array.from({ length: R.N }, (_, k) => R.start + cross(T.phi, (k + 1) * R.theta));  // odd: block meets block, even: the wall
  R.last = R.hits[R.N - 1];
}
