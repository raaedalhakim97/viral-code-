// pi_blocks_math.mjs — the physics of "Two Blocks Count Pi", shared by the check, the
// sound and the scene, so what is verified is exactly what is seen and heard.
//
// A wall at x = 0, a small block (mass m = 1) at rest, a heavy block (mass M) sliding in.
// Everything is elastic and frictionless. In the coordinates X = sqrt(M) x2, Y = sqrt(m) x1
// the pair is one point moving in a straight line inside a wedge of angle
//     theta = atan(sqrt(m / M)),
// and every collision is a mirror reflection off one side of the wedge. Unfold the mirrors
// and the path is a straight line that crosses the rays k * theta, k = 1, 2, 3, ...
// It turns through less than pi in total, so the number of collisions is
//     N = ceil(pi / theta) - 1                                     (Galperin, 2003)
export const thetaOf = (M) => Math.atan(Math.sqrt(1 / M));
export const formula = (M) => Math.ceil(Math.PI / thetaOf(M) - 1e-9) - 1;   // 1e-9: M = 1 gives exactly 4 - 1

// brute force: step from collision to collision with the textbook elastic-collision formulas
export function simulate(M, keep = false) {
  let v1 = 0, v2 = -1, n = 0; const E0 = M * v2 * v2; const pts = [[Math.sqrt(M) * v2, v1]]; let drift = 0;
  for (;;) {
    if (v1 > v2) {                                              // the blocks meet
      const a = ((1 - M) * v1 + 2 * M * v2) / (1 + M), b = ((M - 1) * v2 + 2 * v1) / (1 + M); v1 = a; v2 = b;
    } else if (v1 < 0) v1 = -v1;                                // the small block meets the wall
    else break;                                                 // both leave, the small one no faster: it is over
    n++; if (keep) pts.push([Math.sqrt(M) * v2, v1]);
    drift = Math.max(drift, Math.abs((M * v2 * v2 + v1 * v1) / E0 - 1));
  }
  return { n, pts, drift };
}

// positions from the straight unfolded line: angle phi of the point runs from ~0 to ~pi.
// x2 = r cos(psi) / sqrt(M), x1 = r sin(psi), psi = phi folded back into [0, theta].
export function blocksAt(M, phi, x1start = 1) {
  const th = thetaOf(M), r = x1start / Math.sin(phi), k = Math.floor(phi / th), f = phi - k * th, psi = k % 2 ? th - f : f;
  return { x1: r * Math.sin(psi), x2: r * Math.cos(psi) / Math.sqrt(M), hits: Math.min(k, formula(M)) };
}
