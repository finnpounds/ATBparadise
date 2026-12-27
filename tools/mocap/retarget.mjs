// From what track_rider.py found (a body in front of a camera) to the rider the game draws: node tools/mocap/retarget.mjs clip.motion.json out.json [--front L|R]
// Every pose comes out as boardlook.js has them: [toward the nose, toward your toes, up from the deck], metres, for the game's own leg and arm lengths,
// so a regular and a switch or goofy clip come out the same. No rendering, no packages; retarget_check.mjs tries it on made-up riders.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), mul = (a, k) => a.map(v => v * k);
const len = a => Math.hypot(...a), unit = a => mul(a, 1 / (len(a) || 1)), mid = (a, b) => mul(add(a, b), 0.5), median = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const flat = (a, up) => add(a, up, -dot(a, up));
const LEG = 0.44 + 0.46, ARM = 0.29 + 0.27, SHOE = 0.05;      // the game's rider (poseAll in boardlook.js): thigh and shin, upper arm and forearm, the ankle over the sole

// One number over time: points that jump away from their neighbours are put back between them, then all of it is eased over `s` seconds, with no lag.
export function ease(x, fps, s, jump = 3) {
  const n = x.length, y = x.slice(), r = 3;
  if (jump) for (let i = 0; i < n; i++) {
    const near = x.slice(Math.max(0, i - r), i + r + 1), m = median(near), d = median(near.map(v => Math.abs(v - m))) * 1.4826;
    if (Math.abs(x[i] - m) > Math.max(jump * d, 0.03)) y[i] = m;
  }
  const w = s * fps, R = Math.ceil(w * 3), out = [];
  for (let i = 0; i < n; i++) {
    let a = 0, b = 0;
    // past an end the track is carried on in a straight line through it (each point mirrored through the end), so a move at the edge is not flattened
    for (let j = -R; j <= R; j++) { const g = Math.exp(-j * j / (2 * w * w || 1)), k = i + j, v = k < 0 ? 2 * y[0] - y[Math.min(n - 1, -k)] : k >= n ? 2 * y[n - 1] - y[Math.max(0, 2 * n - 2 - k)] : y[k]; a += g * v; b += g; }
    out.push(a / b);
  }
  return out;
}
const eased = (track, fps, s, jump) => { const by = track[0].map((_, c) => ease(track.map(p => p[c]), fps, s, jump)); return track.map((_, i) => by.map(b => b[i])); };

export function retarget(m, { front, smooth = 0.035 } = {}) {
  const n = m.p3.length, fps = m.fps, at = name => { const k = m.names.indexOf(name); return eased(m.p3.map(f => f[k]), fps, smooth); };
  const J = Object.fromEntries(m.names.map(k => [k, at(k)]));
  // Up off the road: the readings that agreed best, over half a second. With none, the soles' own up (true only while the feet are flat on the deck).
  let ups;
  const good = (m.road || []).filter(q => q[4] > 0.5);
  if (good.length) {
    const near = i => { let a = good[0], b = good[good.length - 1]; for (const q of good) { if (q[0] <= i) a = q; if (q[0] >= i) { b = q; break; } } const t = b[0] > a[0] ? Math.min(1, Math.max(0, (i - a[0]) / (b[0] - a[0]))) : 0; return add(mul(a.slice(1, 4), 1 - t), b.slice(1, 4), t); };
    ups = eased(Array.from({ length: n }, (_, i) => near(i)), fps, 0.25);
  } else ups = J.ankleL.map((_, i) => { const s = ['L', 'R'].map(k => { return unit(sub(J['ankle' + k][i], mid(J['toe' + k][i], J['heel' + k][i]))); }); return add(s[0], s[1]); });
  ups = ups.map(unit);
  // Which foot leads. The camera follows, so at the start it is the one further off; --front says otherwise.
  const first = Math.max(1, Math.round(fps * 0.3)), ahead = median(J.ankleL.slice(0, first).map((p, i) => p[2] - J.ankleR[i][2]));
  const F = front || (ahead >= 0 ? 'L' : 'R'), B = F === 'L' ? 'R' : 'L';
  // Bones the length the game has them: the legs and the trunk by the leg, the arms by the arm.
  const bone = (a, b) => median(J[a].map((p, i) => len(sub(p, J[b][i])))), legs = (bone('hipL', 'kneeL') + bone('kneeL', 'ankleL') + bone('hipR', 'kneeR') + bone('kneeR', 'ankleR')) / 2, arms = (bone('shoulderL', 'elbowL') + bone('elbowL', 'handL') + bone('shoulderR', 'elbowR') + bone('elbowR', 'handR')) / 2;
  const K = LEG / legs, A = ARM / arms;
  // The board, from the feet: the nose is from the back ankle to the front one, along the road; the toes' side is across it, whichever side the shoes point.
  const side = median(J.ankleL.map((_, i) => { const u = ups[i], f = unit(flat(sub(J['ankle' + F][i], J['ankle' + B][i]), u)), t = add(sub(J.toeL[i], J.heelL[i]), sub(J.toeR[i], J.heelR[i])); return dot(cross(u, f), t); })) >= 0 ? 1 : -1;
  const noses = eased(J.ankleL.map((_, i) => unit(flat(sub(J['ankle' + F][i], J['ankle' + B][i]), ups[i]))), fps, 0.05).map((v, i) => unit(flat(v, ups[i])));
  const frames = [], turned = [];
  let ang = 0;
  // The way the board is going: as the clip says (`ahead`), or where it pointed at the start.
  const from = m.ahead ? m.ahead : unit(noses.slice(0, first).reduce((a, b) => add(a, b), [0, 0, 0]));
  for (let i = 0; i < n; i++) {
    const u = ups[i], f = noses[i], t = mul(cross(u, f), side), am = mid(J.ankleL[i], J.ankleR[i]), hF = dot(sub(J['ankle' + F][i], am), u), hB = dot(sub(J['ankle' + B][i], am), u);
    // The deck is a shoe's height under the lower ankle: a back foot up on its toes does not lift it.
    const lift = Math.max(0, (hB - hF) * K - 0.03), o = add(am, u, (lift ? hF : 0) - SHOE / K);
    const deck = (p, k = K) => { const d = sub(p, o); return [dot(d, f) * k, dot(d, t) * k, dot(d, u) * k]; }, way = v => [dot(v, f), dot(v, t), dot(v, u)];
    const pelvis = deck(mid(J.hipL[i], J.hipR[i])), neck = deck(mid(J.shoulderL[i], J.shoulderR[i]));
    const sh = unit(way(sub(J['shoulder' + F][i], J['shoulder' + B][i]))), hp = unit(way(sub(J['hip' + F][i], J['hip' + B][i])));
    // A hand is set from its own shoulder, by the arm's scale, so an elbow bends as much as it did.
    const hand = S => add(add(neck, sh, S === F ? 0.19 : -0.19), way(mul(sub(J['hand' + S][i], J['shoulder' + S][i]), A)));
    const bendOf = (a, b, c) => { const p = J[a][i], q = J[c][i], d = unit(sub(q, p)), v = sub(J[b][i], p); return way(flat(v, d)); };      // which way the middle joint points, and how far: made a direction below
    const ears = mid(J.earL[i], J.earR[i]), c = unit(flat(from, u));
    ang = -Math.atan2(dot(cross(c, f), u), dot(c, f)) * side; turned.push(ang);
    frames.push({ pelvis, neck, shoulders: sh, hips: hp, handF: hand(F), handB: hand(B), kF: bendOf('hip' + F, 'knee' + F, 'ankle' + F), kB: bendOf('hip' + B, 'knee' + B, 'ankle' + B),
      eF: bendOf('shoulder' + F, 'elbow' + F, 'hand' + F), eB: bendOf('shoulder' + B, 'elbow' + B, 'hand' + B), head: unit(way(sub(ears, mid(J.shoulderL[i], J.shoulderR[i])))), face: unit(way(sub(J.nose[i], ears))), heelB: [lift], back: [m.back?.[i] ?? 0] });
  }
  // A limb that is nearly straight hardly says which way it bends, so it takes that from the frames round it where it was bent more.
  for (const k of ['kF', 'kB', 'eF', 'eB']) eased(frames.map(f => f[k]), fps, 0.12, 0).forEach((v, i) => { frames[i][k] = unit(v); });
  // How far round the board has come from the way it is going: + is the toes going to the front (a heelside slide), - the heels.
  for (let i = 1; i < n; i++) { while (turned[i] - turned[i - 1] > Math.PI) turned[i] -= 2 * Math.PI; while (turned[i] - turned[i - 1] < -Math.PI) turned[i] += 2 * Math.PI; }
  const stand = bone('ankleL', 'ankleR') * K;
  return { fps, front: F, side, stance: +stand.toFixed(3), scale: { legs: +K.toFixed(3), arms: +A.toFixed(3) }, road: good.length, angle: turned.map(v => +v.toFixed(4)), frames: frames.map(f => ({ ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.map(x => +x.toFixed(4))])), heelB: +f.heelB[0].toFixed(4), back: +f.back[0].toFixed(4) })) };
}

// Where the slide is in it: from when the board has come round 10 degrees to when it is back under that.
export function phases(r, on = 10 * Math.PI / 180) {
  const a = r.angle, peak = a.reduce((b, v, i) => Math.abs(v) > Math.abs(a[b]) ? i : b, 0);
  let s = peak, e = peak; while (s > 0 && Math.abs(a[s]) > on) s--; while (e < a.length - 1 && Math.abs(a[e]) > on) e++;
  return { start: s, peak, end: e, degrees: Math.round(a[peak] * 180 / Math.PI), kind: a[peak] > 0 ? 'heelside' : 'toeside' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [src, out] = process.argv.slice(2).filter(a => !a.startsWith('--')), k = process.argv.indexOf('--front');
  if (!src || !out) { console.log('node tools/mocap/retarget.mjs clip.motion.json out.json [--front L|R]'); process.exit(1); }
  const m = JSON.parse(readFileSync(src)), r = retarget(m, { front: k > 0 ? process.argv[k + 1] : undefined }), p = phases(r);
  writeFileSync(out, JSON.stringify({ ...r, phases: p }));
  console.log(`${r.frames.length} frames at ${r.fps}, front foot ${r.front}, feet ${r.stance} m apart, road read ${r.road} times, scaled ${r.scale.legs} legs ${r.scale.arms} arms`);
  console.log(`${p.kind}, ${p.degrees} degrees at the most: starts ${(p.start / r.fps).toFixed(2)} s, most at ${(p.peak / r.fps).toFixed(2)} s, over at ${(p.end / r.fps).toFixed(2)} s`);
}
