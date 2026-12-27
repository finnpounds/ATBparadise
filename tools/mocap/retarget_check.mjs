// Tries retarget.mjs on made-up riders whose every pose is known: node tools/mocap/retarget_check.mjs
// A slide with a hand down is posed on a deck, put in front of a tilted, rolled camera at another body size, shaken as a tracker shakes, with a few
// frames thrown far off, and then taken back to the deck. Regular and goofy, heelside and toeside. (--out file writes the first one as a tracked clip.)
import { writeFileSync } from 'node:fs';
import { retarget, phases } from './retarget.mjs';

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => add(a, b, -1), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = a => a.map(v => v / Math.hypot(...a)), soft = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
const bend = (root, end, a, b, pole) => { const d = sub(end, root), l = Math.min(Math.hypot(...d), (a + b) * 0.999), al = (a * a - b * b + l * l) / (2 * l), u = unit(d), p = unit(add(pole, u, -dot(pole, u))); return add(add(root, u, al), p, Math.sqrt(Math.max(0, a * a - al * al))); };
// Standing, and down in the slide: [nose, toes, up]. `turn` is how far the chest is round to the nose, in quarter turns.
const UP = { pelvis: [0, 0.02, 0.75], neck: [0.06, 0.08, 1.2], turn: 0.7, handF: [0.42, 0.05, 0.86], handB: [-0.26, 0.5, 0.86], kF: [0.6, 1, 0.1], kB: [0.2, 1, 0.1] };
const HEEL = { pelvis: [-0.05, -0.26, 0.3], neck: [0.1, -0.5, 0.66], turn: 0.3, handF: [0.25, -0.62, 0.2], handB: [-0.25, -0.2, 0.75], kF: [0.5, 1, 0.4], kB: [-0.5, 1, 0.4] };
const TOE = { pelvis: [0, 0.3, 0.5], neck: [0.14, 0.7, 0.6], turn: 0, handF: [0.3, 0.8, 0.12], handB: [-0.3, 0.34, 0.95], kF: [0.5, 1, -0.5], kB: [-0.5, 1, -0.5] };
const NAMES = ['nose', 'earL', 'earR', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'heelL', 'toeR', 'heelR', 'handR', 'handL', 'neck'];

export function madeUp({ goofy = false, heel = true, size = 1.04, noise = 0.012, fps = 30, secs = 4, spikes = 3, deg = 70 }) {
  const n = fps * secs, truth = [], p3 = [], road = [], sg = goofy ? 1 : -1, F = goofy ? 'R' : 'L', B = goofy ? 'L' : 'R';
  const U = unit([0.06, -Math.cos(0.18), -Math.sin(0.18)]), ahead = unit(add([0.1, 0, 1], U, -dot([0.1, 0, 1], U))), left = cross(U, ahead);      // the road's up, the way they are going and their left, as the camera has them
  for (let i = 0; i < n; i++) {
    const t = i / fps, k = soft((t - 1) / 0.45) * (1 - soft((t - 2.6) / 0.6)), q = {}, D = heel ? HEEL : TOE;
    for (const key of Object.keys(UP)) q[key] = key === 'turn' ? UP.turn + (D.turn - UP.turn) * k : UP[key].map((v, c) => v + (D[key][c] - v) * k);
    const a = (heel ? 1 : -1) * k * deg * Math.PI / 180;      // + the toes come to the front
    const s = a * -sg, f = add(ahead.map(v => v * Math.cos(s)), left, Math.sin(s)), l = cross(U, f), toes = l.map(v => v * sg);
    const o = add([0.3 + 0.4 * Math.sin(t), 0, 6 - 0.4 * t], U, -1.3), P = d => add(add(add(o, f, d[0] * size), toes, d[1] * size), U, d[2] * size);
    const sp = unit(sub(q.neck, q.pelvis)), c0 = [Math.cos(q.turn * Math.PI / 2), -Math.sin(q.turn * Math.PI / 2), 0], ac = unit(add(c0, sp, -dot(c0, sp))), J = {};
    J['shoulder' + F] = add(q.neck, ac, 0.19); J['shoulder' + B] = add(q.neck, ac, -0.19); J['hip' + F] = add(q.pelvis, ac, 0.1); J['hip' + B] = add(q.pelvis, ac, -0.1);
    J['ankle' + F] = [0.25, 0, 0.05]; J['ankle' + B] = [-0.25, 0, 0.05]; J['hand' + F] = q.handF; J['hand' + B] = q.handB;
    for (const [S, x, kn] of [[F, 1, q.kF], [B, -1, q.kB]]) { J['toe' + S] = [0.25 * x, 0.17, 0]; J['heel' + S] = [0.25 * x, -0.07, 0]; J['knee' + S] = bend(J['hip' + S], J['ankle' + S], 0.44, 0.46, kn); J['elbow' + S] = bend(J['shoulder' + S], J['hand' + S], 0.29, 0.27, [0, 0.1, -1]); }
    J.neck = q.neck; const h = add(q.neck, sp, 0.2); J.nose = add(h, [0.1, 0, 0]); J['ear' + F] = add(h, ac, 0.07); J['ear' + B] = add(h, ac, -0.07);
    truth.push({ ...q, shoulders: ac, a }); p3.push(NAMES.map(k2 => P(J[k2]).map(v => v + noise * gauss())));
    if (i % 3 === 0) road.push([i, ...unit(U.map(v => v + 0.02 * gauss())), 0.9]);
  }
  for (let s = 0; s < spikes; s++) { const i = Math.floor(rnd() * n), j = Math.floor(rnd() * NAMES.length); p3[i][j] = p3[i][j].map(v => v + 0.5 * gauss()); }
  return { clip: { fps, names: NAMES, p3, road }, truth };
}

let bad = 0;
const all = [];
for (const goofy of [false, true]) for (const heel of [true, false]) {
  const { clip, truth } = madeUp({ goofy, heel }), r = retarget(clip), p = phases(r), off = {}, name = `${goofy ? 'goofy' : 'regular'} ${heel ? 'heelside' : 'toeside'}`;
  for (const k of ['pelvis', 'neck', 'handF', 'handB']) off[k] = r.frames.map((f, i) => Math.hypot(...sub(f[k], truth[i][k])));
  const ang = Math.max(...r.angle.map((a, i) => Math.abs(a - truth[i].a))) * 180 / Math.PI, chest = Math.max(...r.frames.map((f, i) => Math.acos(Math.min(1, dot(f.shoulders, truth[i].shoulders))) * 180 / Math.PI));
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length, line = Object.entries(off).map(([k, a]) => `${k} ${(avg(a) * 100).toFixed(1)}/${(Math.max(...a) * 100).toFixed(1)}`).join(', ');
  const ok = r.front === (goofy ? 'R' : 'L') && p.kind === (heel ? 'heelside' : 'toeside') && Math.abs(Math.abs(p.degrees) - 70) < 5 && ang < 9 && chest < 15 && Object.values(off).every(a => avg(a) < 0.03 && Math.max(...a) < 0.09);
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'BAD '}${name}: off by, in cm, mean/worst: ${line}; board angle within ${ang.toFixed(1)} degrees, shoulders within ${chest.toFixed(1)}; read as ${p.kind} ${p.degrees} degrees, front ${r.front}, feet ${r.stance}`);
  all.push(clip);
}
const k = process.argv.indexOf('--out'); if (k > 0) writeFileSync(process.argv[k + 1], JSON.stringify(all[0]));
if (bad) { console.log(`${bad} wrong`); process.exit(1); }
