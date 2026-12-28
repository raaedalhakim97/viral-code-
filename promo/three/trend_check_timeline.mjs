// The timelines keep their promises: lines never overlap, and what is on screen is ready when it is spoken.
import fs from 'node:fs';
import { FILMS, sunCount, chaosCount, folds } from './trend_timeline.mjs';
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exitCode = 1; } else console.log('ok  ', m); };
for (const [k, F] of Object.entries(FILMS)) { const V = F.voice; ok(V.every((v, i) => !i || V[i - 1][0] + V[i - 1][2] - V[i - 1][1] <= v[0] + 0.05), `${k}: no two lines overlap`); const l = V[V.length - 1]; ok(l[0] + l[2] - l[1] < F.dur - 0.4, `${k}: last line ends at ${(l[0] + l[2] - l[1]).toFixed(1)} of ${F.dur} s`); ok(F.events.every((e) => e[0] >= 0 && e[0] < F.dur && Number.isFinite(e[3])), `${k}: ${F.events.length} sounds inside the film`); }
ok(sunCount(8.6) === 500 && sunCount(5) === 3, 'sunflower: 500 seeds before the angle changes'); ok(chaosCount(14) === 10 && chaosCount(16.8) === 1000 && chaosCount(20.7) === 60000, 'chaos: 10, 1,000 and 60,000 when they are spoken');
for (const [t, n] of [[7.5, 5], [9, 10], [13, 14], [17.1, 23], [22.1, 30], [28, 30], [32.6, 42]]) ok(Math.abs(folds(t) - n) < 1e-9, `paper: ${n} folds at ${t} s`);
if (process.argv[2]) { fs.writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries(Object.entries(FILMS).map(([k, F]) => [k, { dur: F.dur, music: F.music, voice: F.voice.map((v) => v.slice(0, 3)), events: F.events }])))); console.log('wrote', process.argv[2]); }
