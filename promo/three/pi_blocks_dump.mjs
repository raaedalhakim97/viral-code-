// writes pi_blocks_hits.json: every collision's film time, for the sound
import fs from 'node:fs';
import { ROUNDS, VOICE, CLIMAX, DURATION, CIRCLE } from './pi_blocks_timeline.mjs';
import { blocksAt } from './pi_blocks_math.mjs';
for (const R of ROUNDS) { const h = R.hits, g = h.slice(1).map((x, i) => x - h[i]);
  const e = blocksAt(R.M, R.N * R.theta + 1e-9, R.x1);
  const slow = Math.max(...Array.from({ length: 200 }, (_, i) => 1 / R.speedAt(R.first + (R.last - R.first) * i / 199)));
  console.log(`${R.M} kg: ${h.length} hits, enters ${R.start.toFixed(2)}, ${h[0].toFixed(2)} -> ${R.last.toFixed(2)} s, peak ${(1 / Math.min(...g)).toFixed(0)} hits/s, slowed up to ${slow.toFixed(1)}x, last hit at x1=${e.x1.toFixed(2)}`); }
fs.writeFileSync(process.argv[2] || 'pi_blocks_hits.json', JSON.stringify({ duration: DURATION, climax: CLIMAX, voice: VOICE, circle: CIRCLE, rounds: ROUNDS.map((R) => ({ M: R.M, N: R.N, hits: R.hits.map((x) => +x.toFixed(5)) })) }));
