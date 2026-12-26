// What the ride itself asks of you, in the story of the repairs. Until 2026-12-26 nearly every repair was: ask somebody, hold a button till a bar is full, tell somebody. The ride
// between was only the way there. Here a step (workorder.js) or a favor's step (repairs.js) can have a `ride`, and then the riding is the work. No rendering (ridesMesh.js), no dice.
//
//   ride: { kind, thing, goal, ... }
//   Kinds that ARE the step, done by riding, with no button at the end:
//     after  somebody or something goes ahead by the paths, from `from` to `to`, at your pace, and waits when you are behind. lines: what is said on the way. race: it doesn't wait.
//     chase  it has got away. It is caught by riding right up to it; wherever it is caught is where the step ends. pace: m/s on the flat; it goes faster down and slower up. m: only so many metres of the way to `to`.
//     round  ride round `at`, `turns` times, either way, between r[0] and r[1] metres off it.
//     line   a wire is hung from post to post along the way, by riding past each.
//   Kinds a step has besides its own button at the end:
//     full   something on your bars that would rather be level. left: how much there still is, 1 to LEAST; never none. melts: it goes by itself as well.
//     loose  n things blowing about along the way, caught by riding through them. Those you pass are gone, and that is all right.
//     sound  no star from r metres off: only a sound, quicker as you get nearer.
//     quiet  within r metres of it, no faster than a stroll, or you are looked at.
// Nothing here can be failed, and none of it is timed. What the step says at the end may be a function (s, p): p.ride has how it went (left, got, looks, first).
// Kept in the save as p.ride (k: which step), so a reload goes on from there. Where everything is this minute is in LIVE, for the drawing and the star.
import * as world from './world.js';
import { routeBetween } from './riders.js';

export const LIVE = new Map(), LEAST = 0.12;   // what there always still is in the bowl
const WHOLE = new Set(['after', 'chase', 'round', 'line']), STROLL = 3.6, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const whole = q => WHOLE.has(q?.ride?.kind);
const mine = (p, k) => p.ride?.k === k ? p.ride : p.ride = { k };
export const over = (q, p, k) => p.ride?.k === k && !!p.ride.over;

// The way from one place to another by the paths, as something you can be so many metres along.
export function track(from, to, m = Infinity) {
  const way = routeBetween(from.x, from.z, to.x, to.z, 260) ?? [], pts = [[from.x, from.z]], len = [0];
  for (const [x, z] of [...way, [to.x, to.z]]) {
    const [u, v] = pts.at(-1), d = Math.hypot(x - u, z - v);
    if (d < 0.5) continue;
    if (len.at(-1) + d >= m) { const f = (m - len.at(-1)) / d; pts.push([u + (x - u) * f, v + (z - v) * f]); len.push(m); break; }
    pts.push([x, z]); len.push(len.at(-1) + d);
  }
  const long = len.at(-1);
  return { long, at(u) {
    u = clamp(u, 0, long);
    let a = 0, b = len.length - 1;
    while (b - a > 1) { const c = (a + b) >> 1; if (len[c] <= u) a = c; else b = c; }
    const f = len[b] > len[a] ? (u - len[a]) / (len[b] - len[a]) : 0, [x, z] = pts[a], [X, Z] = pts[b] ?? pts[a];
    return { x: x + (X - x) * f, z: z + (Z - z) * f, a: Math.atan2(X - x, Z - z) };
  } };
}
const grade = (T, u) => { const a = T.at(u), b = T.at(u + 6), d = far(a, b); return d < 1 ? 0 : (world.height(b.x, b.z) - world.height(a.x, a.z)) / d; };
export const many = left => left > 0.85 ? 'all of it' : left > 0.6 ? 'most of it' : left > 0.35 ? 'about half of it' : 'a bit of it';

// One ride as it is now. from and to are { x, z }: where the step before was, and where this one ends.
export function begin(q, p, k, from, to) {
  const R = q.ride, r = mine(p, k), L = { q, p, R, r, to, from, kind: R.kind, thing: R.thing, x: from.x, z: from.z, a: 0, v: 0, t: 0, said: r.said ?? 0, tilt: [0, 0], swing: [0, 0], away: 0 };
  if (['after', 'chase', 'line', 'loose'].includes(R.kind)) { L.way = track(from, to, R.m); if (R.m) L.to = to = L.way.at(R.m); Object.assign(L, L.way.at(r.u ??= 0)); }
  if (R.kind === 'round') { L.c = R.at(); r.turn ??= 0; }
  if (R.kind === 'full') r.left ??= 1;
  if (R.kind === 'line') {
    const n = clamp(Math.round(L.way.long / 85), 3, 14);
    r.n ??= 0;
    L.posts = Array.from({ length: n }, (_, i) => { const w = L.way.at(L.way.long * (i + 1) / (n + 0.4)), side = [3, -3, 4.5, -4.5, 2].map(d => ({ x: w.x + Math.cos(w.a) * d, z: w.z - Math.sin(w.a) * d })); return side.find(s => !world.blocked(s.x, s.z) && world.surfaceAt(s.x, s.z) !== 'water') ?? side[0]; });
  }
  if (R.kind === 'loose') { r.got ??= []; r.past ??= 0; L.bits = Array.from({ length: R.n }, (_, i) => { const w = L.way.at(L.way.long * (i + 0.6) / (R.n + 0.4)); return { ...w, x0: w.x, z0: w.z, u: L.way.long * (i + 0.6) / (R.n + 0.4), i, got: r.got.includes(i) }; }); }
  return L;
}
// at: { x, z, vx, vy, vz, grounded, bike }. ev gets what happened: 'line' { who, text }, 'got', 'hook', 'turn', 'look', 'over', 'spill'.
export function step(L, at, dt, ev) {
  const { R, r } = L, v = Math.hypot(at.vx ?? 0, at.vz ?? 0), d = far(L, at);
  L.t += dt;
  if (r.over) return;
  if (L.kind === 'after' || L.kind === 'chase') {
    const chase = L.kind === 'chase', gap = R.gap ?? 9, slow = Math.max(gap * 1.7, 12), wait = Math.max(gap * 3.4, 24), head = clamp(L.way.long * 0.4, 40, 200);   // head: how far a thing that gets away is before it can be caught
    if (!r.off && (chase ? d < 60 && (L.t > 1.2 || v > 2) : R.race ? d < 60 && (d > 3 && v > 1.5 || L.t > 9) : d < slow)) r.off = true;
    let want = 0;
    if (r.off) {
      if (R.race) want = R.pace ?? 6;
      else if (chase && r.u < head) want = d > 32 ? 1 : d > 15 ? Math.max(3, v * 0.8) : Math.max(5, Math.min(11, v + 2.5));                                                         // out of the door before you
      else if (chase) want = d > 55 ? 0 : clamp((R.pace ?? 4.6) - grade(L.way, r.u) * 34, 3, 9.5) * (d > 18 ? 0.6 : 1) * (L.t % 11 > 9.4 ? 0.45 : 1);      // it catches on something, now and then
      else want = d > wait ? 0 : d > slow ? Math.min(3, R.pace ?? 6) : clamp(Math.max(R.pace ?? 6, v + (d < gap ? 1.5 : 0)), 2, R.top ?? 10.5);
      if (!chase && !R.race && far(at, L.to) < 25) want = Math.max(want, 9);                       // you are there already: it hurries
    }
    L.v += clamp(want - L.v, -7 * dt, 4.5 * dt);
    r.u = Math.min(L.way.long, r.u + L.v * dt);
    const left = L.way.long - r.u, w = L.way.at(r.u), turn = Math.atan2(Math.sin(w.a - L.a), Math.cos(w.a - L.a));
    L.a += turn * Math.min(1, dt * 5); L.x = w.x; L.z = w.z;
    const lines = R.lines ?? [], n = Math.min(lines.length, Math.floor((r.u / L.way.long) * (lines.length + 0.6) + 0.35));
    if (r.off && L.said < n && d < 40 && L.t > (L.quiet ?? 1)) { L.quiet = L.t + 8.5; r.said = ++L.said; ev.push({ kind: 'line', who: R.who ?? '', text: lines[L.said - 1] }); }
    if (R.race && r.first === undefined && r.off) { if (far(at, L.to) < 9) r.first = left > 2; else if (left < 0.6) r.first = false; }
    if (chase && r.off && r.u >= head && d < 2.9) { r.over = true; r.first = left > 1; ev.push({ kind: 'over' }); }
    else if (!chase && left < 0.6 && far(at, L) < (R.race ? 9 : slow)) { r.over = true; ev.push({ kind: 'over' }); }
  } else if (L.kind === 'round') {
    const m = far(at, L.c), a = Math.atan2(at.x - L.c.x, at.z - L.c.z), was = Math.floor(Math.abs(r.turn) / 6.2832 * 4);
    if (m > R.r[0] && m < R.r[1] && L.was !== undefined) r.turn += Math.atan2(Math.sin(a - L.was), Math.cos(a - L.was));
    L.was = m < R.r[1] ? a : undefined; L.x = L.c.x; L.z = L.c.z;
    const now = Math.floor(Math.abs(r.turn) / 6.2832 * 4);
    if (now > was) ev.push({ kind: now % 4 ? 'quarter' : 'turn', n: now / 4 });
    if (Math.abs(r.turn) >= R.turns * 6.2832) { r.over = true; ev.push({ kind: 'over' }); }
  } else if (L.kind === 'line') {
    const q = L.posts[r.n];
    if (q && far(q, at) < 9) { r.n++; ev.push({ kind: 'hook' }); }
    if (!L.posts[r.n]) { r.over = true; ev.push({ kind: 'over' }); }
    Object.assign(L, L.posts[Math.min(r.n, L.posts.length - 1)]);
  } else if (L.kind === 'loose') {
    let next = null;
    for (const b of L.bits) {
      const q = L.t * 0.9 + b.i * 2.4, w = 2.4 * Math.sin(q), n = Math.cos(q * 0.63) * 1.6;
      b.x = b.x0 + Math.cos(b.a) * w + Math.sin(b.a) * n; b.z = b.z0 - Math.sin(b.a) * w + Math.cos(b.a) * n;
      if (b.got) continue;
      const m = far(b, at);
      if (m < 3.4) { b.got = true; r.got.push(b.i); r.past = Math.max(r.past, b.i); ev.push({ kind: 'got', n: r.got.length }); }
      else if (m < 14) r.past = Math.max(r.past, b.i);
      if (!b.got && b.i >= r.past && !next) next = b;
    }
    Object.assign(L, next ? { x: next.x, z: next.z } : { x: L.to.x, z: L.to.z });
  } else if (L.kind === 'full') {
    // A cup on a spring: what the bike does to it, forward and up, it does a moment later, and over the brim it goes. Leaning into a corner costs nothing, as with a real one.
    Object.assign(L, { x: L.to.x, z: L.to.z });
    const h = Math.max(dt, 1e-3), was = L.vel;
    L.vel = [v, at.vy ?? 0];
    if (was && at.bike && v < 25) {
      const push = [clamp((v - was[0]) / h, -14, 14), clamp((L.vel[1] - was[1]) / h, -40, 40)];
      for (const [i, much] of [[0, 1], [1, 0.42]]) { L.swing[i] += (-90 * L.tilt[i] - 5 * L.swing[i] + push[i] * much * 6) * dt; L.tilt[i] += L.swing[i] * dt; }
      const out = Math.max(0, Math.hypot(...L.tilt) - 0.36);
      if (out) { const before = r.left; r.left = Math.max(LEAST, r.left - out * dt * 0.7); if (Math.floor(before * 12) > Math.floor(r.left * 12)) ev.push({ kind: 'spill' }); }
    }
    if (R.melts && r.left > LEAST) r.left = Math.max(LEAST, r.left - dt / R.melts);
  } else if (L.kind === 'quiet') {
    Object.assign(L, { x: L.to.x, z: L.to.z });
    const near = far(at, L.to) < R.r;
    L.hush = near; L.away -= dt;
    if (near && v > STROLL + 1 && L.away < 0) { L.away = 5; r.looks = (r.looks ?? 0) + 1; ev.push({ kind: 'look', n: r.looks }); }
  } else if (L.kind === 'sound') {
    Object.assign(L, { x: L.to.x, z: L.to.z });
    const m = far(at, L.to);
    L.near = clamp(1 - m / R.r, 0, 1); L.lost = (L.lost ?? 0) + (m < R.r ? dt : 0);
    if (m < R.r && (L.beat = (L.beat ?? 0) - dt) < 0) { L.beat = 0.28 + 2 * (1 - L.near) ** 1.5; ev.push({ kind: 'beat', near: L.near, a: Math.atan2(L.to.x - at.x, L.to.z - at.z) }); }
  }
}
// The star: null where there is to be none. With the sound, it comes back after a good while of looking.
export const star = (L, at) => L.kind === 'sound' ? at && L.lost < 100 && far(at, L.to) < L.R.r && far(at, L.to) > 7 ? null : L.to : { x: L.x, z: L.z };
export function words(L) {
  const { R, r } = L, n = L.kind;
  const more = n === 'full' ? `${many(r.left)}${R.melts ? '' : ' left'}` : n === 'round' ? `${Math.min(R.turns, Math.floor(Math.abs(r.turn) / 6.2832))}/${R.turns}` : n === 'line' ? `${r.n}/${L.posts.length}` : n === 'loose' ? `${r.got.length} caught`
    : n === 'quiet' ? L.hush ? 'at a stroll' : '' : n === 'sound' && L.near > 0 ? L.near > 0.8 ? 'very close' : L.near > 0.45 ? 'closer' : 'faint' : '';
  return R.goal + (more ? ` (${more})` : '');
}
// What somebody says of what is left of it: full, half, a drop. For a step's `say`.
export const poured = (p, full, half, drop) => { const l = p?.ride?.left ?? 1; return l > 0.6 ? full : l > 0.3 ? half : drop; };
