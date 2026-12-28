// What goes in the slingshot's pouch, and things to stake out and shoot at (Finn, 2026-12-28: "continue with item analysis as well. guns and such ..."; the review's third pick: not more guns, better things to shoot
// and to shoot at). No drawing: stakeMesh.js draws the targets, activities.js shoots. All the numbers are guesses.
//
// Stones are for ever and for nothing. Anything else comes in a pouch of `n` and goes one a shot, walking about only: the ranges, matches and clubs have their own stones, so no best there is changed by it.
//   speed, spread: times the slingshot's own. skips: how many times it hops off water, thrown flat. burst: it goes to dust where it hits, in this colour. rings: it sounds on what it hits.
export const AMMO = {
  clay: { name: 'Clay balls', n: 60, price: 2, speed: 0.97, spread: 1, hue: 0xb5623c, burst: 0xc8703f, note: 'They burst in a puff, so you see just where you hit' },
  marble: { name: 'Marbles', n: 50, price: 3, speed: 1.05, spread: 0.7, hue: 0x3fa7a0, skips: 4, note: 'Rounder than a stone, so they fly straighter. Shot flat, they skip on water' },
  steel: { name: 'Steel balls', n: 40, price: 6, speed: 1.22, spread: 0.8, hue: 0xc9d2da, rings: true, note: 'Flat, fast and far, and they ring on whatever they hit' },
};
export const ammoLeft = (gear, id) => gear.ammo?.[id] ?? 0;
export const inPouch = gear => gear.pouch && ammoLeft(gear, gear.pouch) > 0 ? gear.pouch : null;
export function addAmmo(gear, id, n = AMMO[id].n) { (gear.ammo ??= {})[id] = ammoLeft(gear, id) + n; }
// The slingshot g with what is in its pouch: the same thing each time it is asked for. Not a slingshot, or stones: g itself.
const made = new Map();
export function withAmmo(g, id) {
  if (!id || g.type !== 'sling') return g;
  const key = `${g.name}|${id}`, A = AMMO[id];
  if (!made.has(key)) made.set(key, { ...g, speed: g.speed * A.speed, spread: g.spread * A.spread, hue: A.hue, look: id, ammo: id, skips: A.skips, burst: A.burst, rings: A.rings });
  return made.get(key);
}
// One shot of it gone: true if that was the last.
export function spent(gear, id) { if (--gear.ammo[id] > 0) return false; delete gear.ammo[id]; gear.pouch = null; return true; }

// ---- Things to stake out: bought once, set up in front of you anywhere there is room, and they stand themselves back up. ----
// Each is a rail facing you; its parts are { x: along it, y: over the ground, r }, m.
export const STAKES = {
  stack: { name: 'Six cans and a plank', price: 3, icon: '🥫', note: 'Stacked three, two, one, to clear in as few shots as you can' },
  spinners: { name: 'Four spinners', price: 14, icon: '🌀', note: 'Large to tiny, hung on a bar. A good hit goes right round it' },
  plates: { name: 'Five plates on a rail', price: 26, icon: '⚪', note: 'They fall when you hit them. The clock starts with the first' },
};
export const PLANK = 0.72, CAN = { r: 0.05, h: 0.16 }, BAR = 1.38, HANG = 0.24, RAIL = 0.92, LAST = 5;   // LAST: s after the last one falls that they stand up again
const G = 9.81;
export function makeStake(kind) {
  const S = { kind, parts: [], shots: 0, t: 0, first: null, down: 0 };
  if (kind === 'stack') for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - row; i++) S.parts.push({ x: (i - (2 - row) / 2) * 0.115, y: PLANK + CAN.h * (row + 0.5), r: 0.1, row, i });
  if (kind === 'spinners') [0.16, 0.12, 0.085, 0.055].forEach((r, i) => S.parts.push({ x: [-0.62, -0.18, 0.2, 0.5][i], y: BAR - HANG, r: r + 0.02, disc: r, a: 0, w: 0, round: 0 }));
  if (kind === 'plates') for (let i = 0; i < 5; i++) S.parts.push({ x: (i - 2) * 0.32, y: RAIL + 0.13, r: 0.12, a: 0 });
  return S;
}
// What there is to hit now, by its place in parts.
export const upright = S => S.parts.map((p, i) => i).filter(i => { const p = S.parts[i]; return !p.down && Math.abs(p.w ?? 0) < 7; });
// Part i hit by something going v m/s: what it did, { say, clear }.
export function hitStake(S, i, v) {
  const p = S.parts[i], rand = () => Math.random() - 0.5;
  S.shots++;
  if (S.kind === 'spinners') { p.w = (p.w ?? 0) + 15 * Math.min(1.5, v / 44) * (0.9 + 0.012 / p.disc); p.from = p.a; return { say: ['Hit the big one!', 'Hit the second!', 'Hit the small one!', 'Hit the tiny one!'][i] }; }
  p.down = true;
  if (S.kind === 'plates') {
    S.first ??= S.t;
    const left = S.parts.filter(q => !q.down).length;
    if (left) return { say: `Plate down, ${left} to go` };
    S.down = LAST;
    return { say: `All five in ${(S.t - S.first).toFixed(1)} s!`, clear: S.t - S.first };
  }
  const kick = (q, k) => Object.assign(q, { down: true, v: [rand() * 1.4, 1.2 + Math.random() * 1.6 * k, 2.6 * k + rand()], spin: [6 + Math.random() * 10, rand() * 9], at: [q.x, q.y, 0], turn: [0, 0] });
  kick(p, 1);
  // Whatever stood on it comes down too, and what stood on that.
  for (let row = 1; row < 3; row++) for (const q of S.parts) if (q.row === row && !q.down && S.parts.some(u => u.down && u.row === row - 1 && (u.i === q.i || u.i === q.i + 1))) kick(q, 0.35);
  const left = S.parts.filter(q => !q.down).length;
  if (left) return { say: `${6 - left} down` };
  S.down = LAST;
  return { say: S.shots === 1 ? 'All six with one!' : `All six in ${S.shots} shots!`, clear: S.shots };
}
// A frame: what happened, [{ round: times round the bar } | { land } | { up }].
export function stepStake(S, dt) {
  const out = [];
  S.t += dt;
  for (const p of S.parts) {
    if (S.kind === 'spinners') {
      if (!p.w && !p.a) continue;
      p.w += (-G / HANG * Math.sin(p.a) - p.w * 0.45) * dt; p.a += p.w * dt;
      while (p.a > Math.PI) { p.a -= Math.PI * 2; out.push({ round: ++p.round }); }
      while (p.a < -Math.PI) p.a += Math.PI * 2;
      if (Math.abs(p.w) < 0.05 && Math.abs(p.a) < 0.02) p.a = p.w = p.round = 0;
    } else if (S.kind === 'plates') p.a += ((p.down ? 1.5 : 0) - p.a) * Math.min(1, dt * (p.down ? 16 : 7));
    else if (p.at && p.v) {
      p.v[1] -= G * dt;
      for (let k = 0; k < 3; k++) p.at[k] += p.v[k] * dt;
      p.turn[0] += p.spin[0] * dt; p.turn[1] += p.spin[1] * dt;
      if (p.at[1] < CAN.r) {
        p.at[1] = CAN.r;
        if (p.v[1] < -0.8) out.push({ land: true });
        p.v = [p.v[0] * 0.5, -p.v[1] * 0.3, p.v[2] * 0.5]; p.spin = p.spin.map(q => q * 0.5);
        if (Math.hypot(...p.v) < 0.3) { p.v = null; p.turn[0] = Math.PI / 2; }
      }
    }
  }
  if (S.down > 0 && (S.down -= dt) <= 0) {
    for (const p of S.parts) { p.down = false; p.at = p.v = null; }
    Object.assign(S, { down: 0, shots: 0, first: null }); out.push({ up: true });
  }
  return out;
}
// Where one goes, in front of somebody at (x, z) looking along yaw: { x, z, yaw } facing them, or null with no room. free(x, z): open, dry ground; height(x, z).
export function stakeSpot(x, z, yaw, free, height) {
  const sx = Math.sin(yaw), sz = Math.cos(yaw);
  for (const side of [0, 2.4, -2.4]) for (const d of [9, 8, 10, 7, 11, 6]) {            // straight ahead, or beside what is there already
    const px = x + sx * d + sz * side, pz = z + sz * d - sx * side, y = height(px, pz);
    if (![-0.9, 0, 0.9].every(k => free(px + sz * k, pz - sx * k) && Math.abs(height(px + sz * k, pz - sx * k) - y) < 0.3)) continue;
    if ([0.3, 0.6].every(k => free(x + sx * d * k, z + sz * d * k) && height(x + sx * d * k, z + sz * d * k) < Math.max(y, height(x, z)) + 0.6)) return { x: px, z: pz, y, yaw };
  }
  return null;
}
