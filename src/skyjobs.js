// Bunty the pilot, the hat, and the jobs in the air (Finn, 2026-12-29: "you really gotta like help someone out with some like silly quest to find something to get the
// helicopter unlocked, but then ... later you get like the helicopter person's phone number and you can always call the helicopter to you", "Maybe some helicopter
// challenges would be pretty neat as well. Or some paragliding ones"). The rules, with no drawing, so check.mjs can fly every job on every map: skyjobsMesh.js draws them, skyplay.js runs them.
// Where everything goes is stored (skyspots.js, found by tools/skyspots.mjs): nothing is searched for while you ride, nothing is laid and no dice are rolled, so nothing placed moves.
// Finn, 2026-12-29: "just have like a drop seeds button in the helicopter". Every number here is a guess, tuned on tools/skybot.mjs. How the pattern (earn it, use it, call it) is meant to be used again: docs/earning.md.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { SPOTS } from './skyspots.js';
import { dice } from './herds.js';
import { quest } from './pay.js';

const { HALF, height, surfaceAt, blocked } = world, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const waterTop = (x, z) => { const w = world.WATERS[world.waterAt(x, z)]; return w ? w.y - 0.12 : height(x, z); };   // the sheet as it is drawn, over the bed that height() gives
const wet = (x, z) => surfaceAt(x, z) === 'water', paved = (x, z) => surfaceAt(x, z) === 'road', inside = (x, z, m = 90) => Math.max(Math.abs(x), Math.abs(z)) < HALF - m;

// ---- What you have earned: helicall.js has it (`state.pilot`), since the phone and the pad ask. ----
export { flies, calls, ruled, settle } from './helicall.js';
export const HAT = ['post', 'scarecrow', 'sheep', 'back'], NUMBER_AT = 2, HAT_PAY = quest(8), FIRST = quest(5), BETTER = quest(2), HAT_ID = 'bunty-hat';
export const hatDone = s => (s.pilot?.hat ?? 0) >= HAT.length;
// The end of one of the helicopter's jobs: { first, better, pay, number } (number: that was the one that earns Bunty's phone number).
export function record(s, id, score) {
  const P = s.pilot ??= { hat: 0, done: {} }, was = P.done[id], better = was === undefined || score < was, first = was === undefined;
  if (better) P.done[id] = score;
  const n = JOBS.filter(j => P.done[j.id] !== undefined).length, number = !(P.call || s.heliCall) && n >= NUMBER_AT;
  if (number) P.call = 1;
  return { first, better: better && !first, was, pay: first ? FIRST : better ? BETTER : 0, number };
}

// ---- Places ----
// How a rug lies on a slope: [rotation.x, rotation.z] for something not turned about.
export const lieOf = ({ x, z }, r = 1.6) => [-Math.atan2(height(x, z + r) - height(x, z - r), 2 * r), Math.atan2(height(x + r, z) - height(x - r, z), 2 * r)];

const once = make => { let v; return () => v === undefined ? (v = make() ?? null) : v; }, HERE = SPOTS[MAP_ID] ?? {};
const at = ([x, z, yaw]) => ({ x, z, yaw, y: wet(x, z) ? waterTop(x, z) : height(x, z) }), spots = (k, make) => once(() => HERE[k] && make(HERE[k].map(q => Array.isArray(q) && isFinite(q[0]) ? at(q) : q)));
const PAD = world.HELIPAD;
export const hasPad = !!PAD;
export const PADS = Object.keys(SPOTS).filter(id => SPOTS[id].bunty);   // the islands Bunty is on
export const buntyAt = once(() => HERE.bunty && at(HERE.bunty));       // by the pad, out of the way of where you get on
export const hatSpots = spots('hat', ([post, scarecrow, sheep]) => ({ post, scarecrow, sheep }));   // a fence post, a scarecrow and a field with a sheep in it, each a short ride from the last and by a path
const ballSpots = spots('ball', ([from, to]) => ({ from, to })), geeseSpots = spots('geese', ([lake, ...birds]) => ({ lake, birds })), pianoSpots = spots('piano', ([from, to]) => ({ from: { ...from, heading: from.yaw }, to }));
const lunchSpots = spots('lunch', L => L.map(([kind, x, z]) => ({ kind, ...at([x, z]) }))), washSpots = spots('wash', ([line, ...bits]) => ({ line, bits: bits.map((b, i) => ({ ...b, i, up: b.yaw, name: WASH.kinds[i] })) }));
export const wingSite = spots('wing', ([top, rug, secs]) => ({ ...top, out: top.yaw, rug, secs }));   // a hilltop to fly off, the way off it, and where the rug lies
// The sheep in the hat: she lets you come so near, trots off to look at you from farther on, and does it FLEES times. Then she has had enough, and stands.
export const SHY = 9, FLEES = 3, TAKE = 4.5;
export function createHatSheep(at) {
  const q = { x: at.x, z: at.z, y: at.y, face: at.yaw, v: 0, fled: 0, to: null, n: 0 };
  return { q, tired: () => q.fled >= FLEES && !q.to,
    step(dt, you) {
      const d = hyp(you.x - q.x, you.z - q.z);
      if (!q.to && q.fled < FLEES && d < SHY) {
        q.fled++; const away = Math.atan2(q.x - you.x, q.z - you.z); let top = null, least = Infinity;
        for (let k = 0; k < 24; k++) { const a = away + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.262, r = 20 + 4 * dice(q.fled, 7), x = q.x + r * Math.sin(a), z = q.z + r * Math.cos(a); let bad = Math.abs(wrap(a - away)) * 2;
          for (let s = 3; s <= r; s += 3) { const px = q.x + s * Math.sin(a), pz = q.z + s * Math.cos(a); if (wet(px, pz) || blocked(px, pz, 0, undefined, 0.5)) bad += 30; bad += Math.max(0, hyp(px - at.x, pz - at.z) - 45) * 0.4; } if (bad < least) { least = bad; top = { x, z }; } }
        if (least < 30) q.to = top; else q.fled = FLEES;
      }
      if (q.to) { const dx = q.to.x - q.x, dz = q.to.z - q.z, l = hyp(dx, dz); q.v += (7.5 - q.v) * Math.min(1, dt * 4); const a = Math.atan2(dx, dz); q.face += wrap(a - q.face) * Math.min(1, dt * 8); if (l < q.v * dt + 0.3) q.to = null; else { q.x += dx / l * q.v * dt; q.z += dz / l * q.v * dt; } }
      else { q.v *= Math.exp(-6 * dt); if (d < 30) q.face += wrap(Math.atan2(you.x - q.x, you.z - q.z) - q.face) * Math.min(1, dt * 3); }
      q.n += q.v * dt; q.y = height(q.x, q.z);
    } };
}

// ---- The helicopter's jobs. Each: { id, name, ask (Bunty's words), how, unit }, and make(rnd): { step(dt, h), done, score, goal(), ... } with h the helicopter ({ x, y, z, v, vy, heading, onGround }).
// Lower is better in every one of them, and nothing can be failed: it only takes longer. ----
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const showScore = (id, s) => id === 'piano' ? `${s} wrong note${s === 1 ? '' : 's'}` : id === 'rug' ? `${Math.round(s * 3.28084)} ft from the teapot` : clock(s);

// A beach ball as tall as a van, blown home by the rotor. Down low the air goes out along the ground, so you get behind it and push.
export const BALL = { r: 1.9, high: 17, reach: 15, push: 17, drag: 0.42, pool: 6, top: 15 };
function ballGame() {
  const S = ballSpots(), b = { x: S.from.x, z: S.from.z, y: S.from.y + BALL.r, vx: 0, vz: 0, vy: 0, roll: [0, 0] }, G = { b, S, t: 0, done: false, bumps: 0 };
  G.step = (dt, h) => {
    G.t += dt;
    const dx = b.x - h.x, dz = b.z - h.z, d = hyp(dx, dz) || 0.01, over = h.y - (b.y - BALL.r), low = clamp(1 - over / BALL.high, 0, 1), blow = h.onGround ? 0 : BALL.push * low * clamp(d / 2.5, 0, 1) * clamp(1.4 - d / BALL.reach * 1.4, 0, 1);
    let ax = dx / d * blow, az = dz / d * blow; const e = 1.5, sx = (height(b.x + e, b.z) - height(b.x - e, b.z)) / (2 * e), sz = (height(b.x, b.z + e) - height(b.x, b.z - e)) / (2 * e), on = b.y - BALL.r - height(b.x, b.z) < 0.15;
    if (on) { ax -= clamp(sx, -0.6, 0.6) * 5; az -= clamp(sz, -0.6, 0.6) * 5; }
    const px = S.to.x - b.x, pz = S.to.z - b.z, near = hyp(px, pz); if (on && near < 13) { ax += px / near * 2.2; az += pz / near * 2.2; }          // the lawn dips to the pool: near enough is in
    if (d < BALL.r + 1.6 && over < BALL.r * 2 + 0.6 && over > -1) { const k = 6 + Math.abs(h.v) * 0.5; b.vx = dx / d * k; b.vz = dz / d * k; b.vy = 4; G.bumps++; }          // the skids on it: off it goes
    const drag = (on ? BALL.drag : 0.12) + (hyp(b.vx, b.vz) < 1 && !blow && Math.abs(sx) + Math.abs(sz) < 0.12 ? 1.5 : 0); b.vx += (ax - b.vx * drag) * dt; b.vz += (az - b.vz * drag) * dt; b.vy -= 7 * dt;
    const v = hyp(b.vx, b.vz); if (v > BALL.top) { b.vx *= BALL.top / v; b.vz *= BALL.top / v; }
    // Wedged behind a tree with the air on it, it squeezes up and over, as they do.
    G.held = blow > 0.8 && hyp(b.vx, b.vz) < 0.7 ? (G.held ?? 0) + dt : 0; if (G.held > 0.9) { G.held = 0; G.loose = 1.6; b.vy = 7; b.vx += dx / d * 4; b.vz += dz / d * 4; }
    G.loose = Math.max(0, (G.loose ?? 0) - dt); const stop = (x, z) => !(G.loose > 0) && blocked(x, z, 0, undefined, 1);
    const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
    if (stop(nx, nz) || !inside(nx, nz, 70)) { if (!stop(nx, b.z) && inside(nx, b.z, 70)) { b.vz *= -0.6; b.x = nx; } else if (!stop(b.x, nz) && inside(b.x, nz, 70)) { b.vx *= -0.6; b.z = nz; } else { b.vx *= -0.6; b.vz *= -0.6; if (stop(b.x, b.z)) { b.x = nx; b.z = nz; } } } else { b.x = nx; b.z = nz; }
    b.y += b.vy * dt; const floor = height(b.x, b.z) + BALL.r; if (b.y < floor) { b.y = floor; b.vy = b.vy < -1.5 ? -b.vy * 0.55 : 0; }
    b.roll = [b.vx, b.vz];
    const p = hyp(b.x - S.to.x, b.z - S.to.z); if (p < BALL.pool - 0.8 && b.y < S.to.y + BALL.r + 1.5) { G.done = true; G.score = Math.round(G.t); Object.assign(b, { x: S.to.x, z: S.to.z, y: S.to.y + BALL.r + 0.1, vx: 0, vz: 0 }); }
    if (hyp(b.x - S.from.x, b.z - S.from.z) > 320) { Object.assign(b, { x: S.from.x, z: S.from.z, y: S.from.y + BALL.r + 12, vx: 0, vz: 0, vy: 0 }); G.said = 'Lost it. Here’s the spare.'; }
  };
  G.goal = () => ({ goal: 'Blow the beach ball into the paddling pool', progress: ` · ${clock(G.t)}`, target: hyp(b.x - S.to.x, b.z - S.to.z) < 40 ? S.to : b });
  G.at = () => b; G.tips = ['Get behind it, down low. The rotor does the pushing', 'Too close and it goes everywhere'];
  return G;
}

// A piano on a rope, up to the top of a hill where somebody is waiting to play it. Every swing past SWING and every bump is a wrong note.
export const PIANO = { rope: 13, swing: 0.62, bump: 2.6, hook: 5, mat: 8, damp: 0.32 };
function pianoGame() {
  const S = pianoSpots(), p = { x: S.from.x, y: S.from.y, z: S.from.z, vx: 0, vy: 0, vz: 0, turn: S.from.heading }, G = { p, S, t: 0, on: false, notes: 0, done: false, wide: false, swing: 0, set: 0, wait: 0 };
  const wrong = k => { if (G.wait > 0) return; G.notes++; G.wait = 0.9; G.jangle = k; };
  G.step = (dt, h) => {
    G.t += dt; G.wait -= dt;
    const L = PIANO.rope, hx = h.x, hy = h.y + 0.4, hz = h.z;
    if (!G.on) { if (hyp(h.x - p.x, h.z - p.z) < PIANO.hook && hy - p.y < L + 1.6 && hy - p.y > 3 && Math.abs(h.v) < 7) { G.on = true; G.hooked = true; } return; }
    for (let n = Math.max(1, Math.ceil(dt / 0.012)), k = 0, s = dt / n; k < n; k++) {
      p.vy -= 9.81 * s; const f = Math.exp(-PIANO.damp * s); p.vx *= f; p.vz *= f; p.x += p.vx * s; p.y += p.vy * s; p.z += p.vz * s;
      const dx = p.x - hx, dy = p.y - hy, dz = p.z - hz, d = hyp(dx, dy, dz);
      if (d > L) { const ux = dx / d, uy = dy / d, uz = dz / d, out = (p.vx - Math.sin(h.heading) * h.v) * ux + (p.vy - h.vy) * uy + (p.vz - Math.cos(h.heading) * h.v) * uz; p.x = hx + ux * L; p.y = hy + uy * L; p.z = hz + uz * L; if (out > 0) { p.vx -= out * ux; p.vy -= out * uy; p.vz -= out * uz; } }
      const y = height(p.x, p.z); if (p.y < y) { if (p.vy < -PIANO.bump) wrong(clamp(-p.vy / 8, 0.3, 1)); p.y = y; p.vy = Math.max(0, p.vy); const g = Math.exp(-5 * s); p.vx *= g; p.vz *= g; G.down = true; } else if (p.y > y + 0.1) G.down = false;
    }
    G.swing = Math.atan2(hyp(p.x - hx, p.z - hz), Math.max(0.1, hy - p.y)); if (G.down) G.wide = false; else if (G.swing > PIANO.swing) { if (!G.wide) wrong(0.5); G.wide = true; } else if (G.swing < PIANO.swing * 0.6) G.wide = false;
    p.turn += (h.yawRate ? -h.yawRate * 0.3 : 0) * dt;
    const at = hyp(p.x - S.to.x, p.z - S.to.z); G.set = G.down && at < PIANO.mat && hyp(p.vx, p.vz) < 1.6 ? G.set + dt : 0;
    if (G.set > 0.5) { G.done = true; G.on = false; G.score = G.notes; }
  };
  G.goal = () => ({ goal: G.on ? 'Set the piano down on the rug, gently' : 'Hover over the piano to hook it on', progress: G.notes ? ` · ${showScore('piano', G.notes)}` : '', target: G.on ? S.to : p });
  G.tips = ['Start slow, stop slow. It swings after you do', 'A good landing is one nobody hears'];
  return G;
}

// Bunty landed by the washing line. Eight things coming down slowly on the breeze: catch them on the skids, before they are in the trees if you can.
export const WASH = { n: 8, fall: 0.75, reach: 8, kinds: ['long johns', 'a sock', 'the other sock', 'a bath towel', 'a jumper', 'somebody’s vest', 'polka dot pants', 'a bed sheet'] };
function washGame() {
  const S = washSpots(), bits = S.bits.map(b => ({ ...b, y: height(b.x, b.z) + b.up, got: false, down: false })), G = { S, bits, t: 0, n: 0, done: false };
  G.step = (dt, h) => {
    G.t += dt;
    for (const b of bits) { if (b.got) continue; const y = height(b.x, b.z) + 5;
      if (b.y > y) { b.y -= WASH.fall * dt; b.x += 0.8 * Math.sin(G.t * 0.5 + b.i) * dt; b.z += 0.8 * Math.cos(G.t * 0.43 + b.i * 2) * dt; if (b.y <= y) b.down = true; }
      if (hyp(b.x - h.x, b.z - h.z) < WASH.reach && Math.abs(b.y - h.y - 0.5) < WASH.reach * 0.8) { b.got = true; b.slot = G.n++; G.caught = b; } }
    if (G.n >= bits.length) { G.done = true; G.score = Math.round(G.t); }
  };
  G.next = h => bits.filter(b => !b.got).sort((a, b) => hyp(a.x - h.x, a.y - h.y, a.z - h.z) - hyp(b.x - h.x, b.y - h.y, b.z - h.z))[0];
  G.goal = h => { const b = G.next(h ?? S.line); return { goal: b ? `Catch ${b.name}` : 'All of it', progress: ` ${G.n}/${bits.length} · ${clock(G.t)}`, target: b ?? S.line }; };
  G.tips = ['Fly right at it. The skids do the catching', 'Down and forward together dives'];
  return G;
}

// Three lunches for three people who are somewhere silly: on a raft, on a crag, in a hole in the woods. Near, but not so near that the rotor has the tablecloth.
export const LUNCH = { near: 9, far: 26, raft: 4.6, calm: 9, fine: 5 };
function lunchGame() {
  const S = lunchSpots().map(o => ({ ...o, got: false, blown: false })), G = { S, t: 0, n: 0, lost: 0, done: false };
  G.deck = (x, z) => { const r = S.find(o => o.kind === 'raft'); return r && hyp(x - r.x, z - r.z) < LUNCH.raft ? r.y + 0.55 : -Infinity; };
  G.step = (dt, h) => {
    G.t += dt;
    for (const o of S) { if (o.got) continue; const d = hyp(o.x - h.x, o.z - h.z), sat = h.onGround && Math.abs(h.v) < 1.5;
      if (o.kind !== 'raft' && !o.blown && d < LUNCH.near && h.y - o.y < 10) { o.blown = true; G.lost++; G.blew = o; }
      if (sat && (o.kind === 'raft' ? d < LUNCH.raft : d < LUNCH.far)) { o.got = true; G.n++; G.fed = o; } }
    if (G.n === 3) { G.done = true; G.score = Math.round(G.t + G.lost * LUNCH.fine); }
  };
  const words = { raft: 'Lunch for one, on the raft: land on it', crag: 'Lunch for one, on the crag', woods: 'Lunch for one, in the woods', meadow: 'Lunch for one, in the grass' };
  G.goal = h => { const o = S.filter(q => !q.got).sort((a, b) => hyp(a.x - (h?.x ?? PAD.x), a.z - (h?.z ?? PAD.z)) - hyp(b.x - (h?.x ?? PAD.x), b.z - (h?.z ?? PAD.z)))[0]; return { goal: o ? words[o.kind] : 'All fed', progress: ` ${G.n}/3 · ${clock(G.t)}`, target: o ?? PAD }; };
  G.tips = ['Land near them, not on them', 'Too close and the rotor has the tablecloth'];
  return G;
}

// sprint: how hard they go to catch up, so long as you go no faster than a goose.
// Five geese who have missed the others. Low and slow past each and it falls in behind you; then lead the lot of them to the water, no faster than a goose.
export const GEESE = { n: 5, call: 48, low: 38, slow: 30, fast: 25.5, sprint: 36, home: 75, down: 45 };
function geeseGame() {
  const S = geeseSpots(), birds = S.birds.map((b, i) => ({ i, x: b.x, y: b.y, z: b.z, heading: i * 2, v: 0, up: false, in: false })), G = { S, birds, t: 0, n: 0, done: false, left: 0 };
  G.step = (dt, h) => {
    G.t += dt; const s = Math.sin(h.heading), c = Math.cos(h.heading), agl = h.y - height(h.x, h.z), home = hyp(h.x - S.lake.x, h.z - S.lake.z) < GEESE.home && agl < GEESE.down;
    let near = 0;
    for (const b of birds) {
      if (b.in) continue;
      if (!b.up) { if (hyp(b.x - h.x, b.z - h.z) < GEESE.call && agl < GEESE.low && Math.abs(h.v) < GEESE.slow) { b.up = true; b.slot = G.n++; b.v = 4; G.joined = b; } continue; }
      if (home && G.n === GEESE.n) b.landing = true;
      const row = (b.slot >> 1) + 1, side = b.slot % 2 ? 1 : -1, back = row * 4 - 6, wide = 5.5 + row * 3.6;   // out to each side, where you see them
      const T = b.landing ? { x: S.lake.x + 9 * Math.sin(b.slot * 1.26), z: S.lake.z + 9 * Math.cos(b.slot * 1.26), y: S.lake.y } : { x: h.x - s * back + c * side * wide, z: h.z - c * back - s * side * wide, y: Math.max(h.y + 1.5, height(b.x, b.z) + 6) };
      const dx = T.x - b.x, dz = T.z - b.z, d = hyp(dx, dz); if (hyp(b.x - h.x, b.z - h.z) < 130) near++;
      const most = h.v > GEESE.fast + 0.5 ? GEESE.fast : GEESE.sprint, want = Math.min(most, d > 25 ? most : (b.landing ? 0 : Math.max(0, h.v)) + d * 0.9); b.v += (want - b.v) * Math.min(1, dt * 1.6);
      if (d > 0.4) b.heading += wrap((d > 6 || b.landing ? Math.atan2(dx, dz) : h.heading) - b.heading) * Math.min(1, dt * 3);
      const m = Math.min(d, b.v * dt); if (d > 0.01) { b.x += dx / d * m; b.z += dz / d * m; }
      b.y += clamp(T.y - b.y, -7, 7) * Math.min(1, dt * 1.5); b.y = Math.max(b.y, height(b.x, b.z) + (b.landing ? 0 : 3)); if (b.landing && d < 1.5 && b.y < S.lake.y + 0.4) { b.in = true; b.y = S.lake.y; G.splash = b; }
    }
    G.near = near; const lag = G.n - birds.filter(b => b.in).length - near; if (lag > 0 && (G.left -= dt) < 0) { G.left = 12; G.lagged = lag; }
    if (birds.every(b => b.in)) { G.done = true; G.score = Math.round(G.t); }
  };
  G.goal = h => { const b = birds.filter(q => !q.up).sort((p, q) => hyp(p.x - (h?.x ?? PAD.x), p.z - (h?.z ?? PAD.z)) - hyp(q.x - (h?.x ?? PAD.x), q.z - (h?.z ?? PAD.z)))[0]; return { goal: b ? 'Low and slow past the goose, and it follows' : 'Lead the geese down to the water', progress: ` ${G.n}/${GEESE.n} · ${clock(G.t)}`, target: b ?? S.lake }; };
  G.tips = [`A goose does ${Math.round(GEESE.fast * 2.237)} mph. Wait for them`, 'Nigel likes to be in front. Let him think he is'];
  return G;
}

// ---- Seeds (Finn, 2026-12-29: "just have like a drop seeds button in the helicopter"): held, they fall from under you, going on the way you were, and flowers come up where they land. Any time you fly the
// helicopter; and from the paraglider in its own job. Dropped from higher than `low` most of them blow away: a flower comes up here and there, and it isn't sown. ----
export const SEEDS = { rate: 9, fall: 13, low: 40, want: 200, wide: 7.5 };
export function createSeeds() {
  const list = [], S = { list, due: 0 };
  // holding: the button. at: { x, y, z, vx, vz } what drops them. Gives back what landed: [{ x, z, thin }].
  S.step = (dt, holding, at) => {
    S.due = holding ? S.due + dt * SEEDS.rate : 0;
    while (S.due >= 1) { S.due--; const up = at.y - Math.max(height(at.x, at.z), waterTop(at.x, at.z)); if (up > 1.5) list.push({ x: at.x, y: at.y - 0.6, z: at.z, vx: at.vx ?? 0, vz: at.vz ?? 0, vy: 0, thin: up > SEEDS.low }); }
    const down = [];
    for (let i = list.length - 1; i >= 0; i--) { const q = list[i], f = Math.exp(-1.1 * dt); q.vx *= f; q.vz *= f; q.vy += (-SEEDS.fall - q.vy) * Math.min(1, dt * 2.2); q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const floor = height(q.x, q.z); if (q.y <= floor || q.y < waterTop(q.x, q.z)) { list.splice(i, 1); if (!wet(q.x, q.z)) down.push(q); } }
    return down;
  };
  return S;
}
// The hill that wants sowing: a ring of little flags round it, and four fifths of what is inside them to be in flower.
export const SOW = { r: 46, cell: 9, share: 0.8, n: 16 };
const sowSpots = spots('sow', ([hill]) => hill);
function sowGame() {
  const S = sowSpots(), cells = [], G = { S, cells, t: 0, done: false, n: 0, thin: 0 };
  for (let x = -SOW.r; x <= SOW.r; x += SOW.cell) for (let z = -SOW.r; z <= SOW.r; z += SOW.cell) if (hyp(x, z) < SOW.r - 3 && !wet(S.x + x, S.z + z)) cells.push({ x: S.x + x, z: S.z + z, sown: false });
  G.need = Math.ceil(cells.length * SOW.share);
  G.step = dt => { G.t += dt; };
  G.sow = q => { if (hyp(q.x - S.x, q.z - S.z) > SOW.r + 6) return; if (q.thin) { if (++G.thin === 12) G.high = true; return; } for (const c of cells) if (!c.sown && hyp(c.x - q.x, c.z - q.z) < SEEDS.wide) { c.sown = true; G.n++; } if (G.n >= G.need) { G.done = true; G.score = Math.round(G.t); } };
  G.bare = h => cells.filter(c => !c.sown).sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0] ?? S;
  G.goal = h => ({ goal: 'Drop seeds on the hill', progress: ` ${Math.min(100, Math.floor(G.n / G.need * 100))}% · ${clock(G.t)}`, target: h && hyp(h.x - S.x, h.z - S.z) < SOW.r * 1.6 ? G.bare(h) : S });
  G.tips = ['Low down. From high up the birds get them', 'They land a bit further on than you’d think'];
  return G;
}

export const JOBS = [
  { id: 'geese', name: 'Nigel and the geese', note: 'Five geese have missed the others. Lead them to the water', ask: 'Five geese on the grass, and the rest have gone. They’ll follow anything. They followed me to the bank.', make: geeseGame, spots: geeseSpots },
  { id: 'sow', name: 'Sow the hill', note: 'Drop seeds till it is all in flower', ask: 'That hill’s looking bare. There’s a sack of seeds on the floor. It was there when I got the helicopter.', make: sowGame, spots: sowSpots },
  { id: 'ball', name: 'The beach ball', note: 'Blow it into the paddling pool with the rotor', ask: 'That ball’s as big as a van and I am not getting out to push it.', make: ballGame, spots: ballSpots },
  { id: 'lunch', name: 'Three lunches', note: 'Land by three people who are somewhere silly', ask: 'Three lunches. One’s on a raft. They all said they’d be somewhere easy.', make: lunchGame, spots: lunchSpots },
  { id: 'wash', name: 'The washing', note: 'Catch eight things on the skids before they are in the trees', ask: 'I may have landed next to somebody’s washing. It’s mostly still in the air.', make: washGame, spots: washSpots },
  { id: 'piano', name: 'The piano', note: 'On a rope, up a hill. Gently', ask: 'It wants to be on top of that hill. Don’t ask me, ask the pianist. The pianist’s on top of the hill.', make: pianoGame, spots: pianoSpots },
];
export const jobsHere = once(() => PAD ? JOBS.filter(j => j.spots()) : []);

// ---- The paraglider's three, off one hilltop: land by the teapot, sow the hill, fly the ribbon. Any island with a hill to fly off. ----
export const WING = [
  { id: 'rug', name: 'Tea on the rug', note: 'Land by the teapot, as near as you dare' },
  { id: 'seeds', name: 'Flowers all the way down', note: 'Drop seeds as you glide' },
  { id: 'ribbon', name: 'The ribbon', note: 'A roll, a loop and a wingover, all in one flight' },
];
export const RUG = { gold: 4, in: 15, out: 45 };
// One flight at one of them. p: { x, y, z } your feet; g: the wing's flight (its `done` moves are told through trick()).
export function createWingGame(id) {
  const W = wingSite(), G = { id, W, t: 0, done: false, sown: 0, tricks: {}, last: null };
  G.trick = kind => { if (id === 'ribbon' && !G.tricks[kind]) { G.tricks[kind] = 1; return true; } return false; };
  G.fly = dt => { G.t += dt; };
  G.sow = q => { if (q.thin || wet(q.x, q.z)) return; const l = G.last, d = l ? hyp(q.x - l.x, q.z - l.z) : 0; G.sown += Math.min(d, 8); G.last = q; };
  G.land = p => { G.done = true; const d = hyp(p.x - W.rug.x, p.z - W.rug.z), n = ['roll', 'loop', 'wingover'].filter(k => G.tricks[k]).length; G.ok = id === 'rug' ? d < RUG.out : id === 'seeds' ? G.sown >= SEEDS.want : n === 3; G.score = id === 'rug' ? Math.round(d * 10) / 10 : id === 'seeds' ? -Math.round(G.sown) : Math.round(G.t); return G; };
  G.goal = () => id === 'rug' ? { goal: 'Land by the teapot', progress: '', target: W.rug } : id === 'seeds' ? { goal: 'Drop seeds on the way down', progress: ` ${Math.round(G.sown * 3.28084)}/${Math.round(SEEDS.want * 3.28084)} ft`, target: null }
    : { goal: `Still to do: ${['roll', 'loop', 'wingover'].filter(k => !G.tricks[k]).map(k => k === 'roll' ? 'a barrel roll' : k === 'loop' ? 'a loop' : 'a wingover').join(', ') || 'land it'}`, progress: '', target: null };
  return G;
}
