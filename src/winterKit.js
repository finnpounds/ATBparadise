// For the water and the snow (Finn, 2026-12-28, of the drawn page these come from: "keep going, your ideas here are all the right ones"): a raft that rolls up on the bars, an inner tube, a sled of your own,
// snowshoes, ice skates. Rules and what is for sale, no rendering; boats.js moves the raft and the tube, winterPlay.js is you with the rest. Every number here is a guess.
//
// Kept in the rider's save: state.pantry.winter = [ids], .shoesOff (the snowshoes left in the bag); state.boats.raft, .tube.
export const WINTER = {
  shoes:  { icon: '🥾', name: 'Snowshoes', price: 9, note: 'Over deep snow instead of through it, and quicker uphill. They go on by themselves' },
  sled:   { icon: '🛷', name: 'Wooden sled', price: 8, note: 'Any hill with snow on it. It pulls back up on a rope' },
  skates: { icon: '⛸️', name: 'Ice skates', price: 14, note: 'For any pond or lake that has frozen. Your line stays on the ice behind you' },
};
export const FLOATS = {
  raft: { icon: '🛶', name: 'Packraft', price: 40, note: 'Rolls up on your bars. Any lake is a shortcut now, with the bike on the bow' },
  tube: { icon: '🛟', name: 'Inner tube', price: 4, note: 'Sit in it and let the river take you. The bike gets one of its own' },
};
const P = s => s.pantry ??= {}, boats = s => s.boats ??= { oru: false, paddled: 0, sailed: 0 };
export const hasWinter = (s, id) => !!s.pantry?.winter?.includes(id);
export function giveWinter(s, id) { const l = P(s).winter ??= []; if (WINTER[id] && !l.includes(id)) l.push(id); }
export const hasFloat = (s, id) => !!s.boats?.[id];
export const WATER_SNOW_STORE = [
  ...Object.entries(FLOATS).map(([id, f]) => ({ key: `float.${id}`, group: 'On the water', name: f.name, note: f.note, price: f.price, icon: f.icon, give: s => { boats(s)[id] = true; }, once: s => hasFloat(s, id) })),
  ...Object.entries(WINTER).map(([id, f]) => ({ key: `winter.${id}`, group: 'On the snow', name: f.name, note: f.note, price: f.price, icon: f.icon, give: s => giveWinter(s, id), once: s => hasWinter(s, id) })),
];
export const SNOW = 0.25;                              // of a season's snow (0 to 1), for there to be any use in all this: the skis' own number

// ---- The snowshoes: how much quicker you go in them, by the snow there is and what is under it (a road or a trail is packed already). ----
export const shoePace = (snow, surface) => snow < SNOW || /road|trail|gravel|water|ice|plank|wood/.test(surface) ? 1 : 1 + 0.25 * Math.min(1, snow / 0.6);

// ---- The sled. b: { x, y, z, h (heading), v, vy, air, w (how fast it turns) }. land: { height(x, z), blocked(x, z) }. ----
export const SLED = { slide: 0.045, bare: 0.3, air: 0.0125, turn: 1.7, push: 2.8, foot: 4.2, pull: 3.4, g: 9.81 };
export const newSled = (x, z, h, y = 0) => ({ x, y, z, h, v: 0, vy: 0, air: 0, w: 0, top: 0, down: 0, far: 0, y0: y, hit: 0 });
// One step; says 'bump' (into something), 'land' (down off a jump, b.hit how hard) or null.
export function stepSled(b, { steer = 0, brake = 0 }, dt, land) {
  const s = Math.sin(b.h), c = Math.cos(b.h), e = 0.7, grade = (land.height(b.x + s * e, b.z + c * e) - land.height(b.x - s * e, b.z - c * e)) / (2 * e), side = (land.height(b.x + c * e, b.z - s * e) - land.height(b.x - c * e, b.z + s * e)) / (2 * e);
  const off = b.air > 0; let said = null;
  if (!off) {
    b.v += dt * (-SLED.g * grade / Math.hypot(1, grade) - Math.sign(b.v) * (SLED.g * (land.rough?.(b.x, b.z) ? SLED.bare : SLED.slide) + SLED.foot * brake) - SLED.air * b.v * Math.abs(b.v) - 0.5 * Math.abs(steer) * Math.sign(b.v) * Math.min(1, Math.abs(b.v) / 3));
    if (Math.abs(b.v) < 0.06 && Math.abs(grade) < 0.06 + 0.4 * brake || brake && b.v < 0.15 && Math.abs(grade) < 0.45) b.v = 0;
    b.v = Math.max(-0.6, b.v);
    // The runners take the way you lean; across a hill the nose falls off down it.
    const want = -steer * SLED.turn * Math.min(1, b.v / 2.5) / (1 + 0.05 * b.v) - Math.max(-0.5, Math.min(0.5, side)) * 0.9 * Math.min(1, b.v / 3);
    b.w += (want - b.w) * Math.min(1, dt * 6);
  }
  b.h += b.w * dt * (off ? 0.3 : 1);
  const nx = b.x + Math.sin(b.h) * b.v * dt, nz = b.z + Math.cos(b.h) * b.v * dt;
  if (land.blocked(nx, nz)) { b.hit = Math.abs(b.v); b.v = -0.25 * b.v; b.w = 0; return 'bump'; }
  b.far += Math.hypot(nx - b.x, nz - b.z); b.x = nx; b.z = nz;
  const g = land.height(b.x, b.z);
  if (!off) { const rise = (g - b.y) / Math.max(dt, 1e-3); if (b.v > 3.5 && rise < b.vy - SLED.g * dt - 1.1) { b.air = dt; b.vy = Math.max(-1, b.vy); b.y += b.vy * dt; } else { b.y = g; b.vy = Math.max(-8, Math.min(5, rise)); } }
  else { b.air += dt; b.vy -= SLED.g * dt; b.y += b.vy * dt; if (b.y <= g) { b.hit = Math.max(0, -b.vy); b.y = g; b.air = 0; b.vy = 0; b.v *= 0.97; said = 'land'; } }
  b.top = Math.max(b.top, b.v); b.down = Math.max(b.down, b.y0 - b.y);
  return said;
}

// ---- The skates. b: { x, z, f (the way you face), vx, vz, hop }. want: { x, z (the way the stick points in the world, up to 1 long), brake, spin }. ice(x, z): is it there. ----
export const SKATE = { push: 2.6, glide: 0.05, air: 0.03, edge: 2.4, turn: 3.0, brake: 6, spin: 9.5, hop: 0.62 };
export const newSkate = (x, z, f) => ({ x, z, f, vx: 0, vz: 0, hop: 0, spun: 0, turned: 0, loops: [], beat: 0, foot: 1 });
// says 'edge' (the bank), 'eight' (a loop one way and then one the other), 'land', or null.
export function stepSkate(b, want, dt, ice) {
  let said = null; const v = Math.hypot(b.vx, b.vz), m = Math.min(1, Math.hypot(want.x, want.z)), up = b.hop > 0;
  if (up) { b.hop -= dt; if (b.hop <= 0) { b.hop = 0; said = 'land'; } }
  if (want.spin) { b.f += SKATE.spin * dt; b.spun += SKATE.spin * dt; } else {
    b.spun = 0;
    if (m > 0.12) { const to = Math.atan2(want.x, want.z), d = Math.atan2(Math.sin(to - b.f), Math.cos(to - b.f)), most = SKATE.turn * dt * (up ? 0.4 : 1) / (1 + 0.22 * v), t = Math.max(-most, Math.min(most, d)); b.f += t; }
    if (!up) {
      const s = Math.sin(b.f), c = Math.cos(b.f), on = b.vx * s + b.vz * c, across = b.vx * c - b.vz * s, k = Math.exp(-SKATE.edge * 1.6 * dt), a = on + (m > 0.12 && !want.brake ? SKATE.push * m : 0) * dt, l = across * k, keep = Math.hypot(on, across) > 0.2 ? Math.min(1, Math.hypot(on, across) / Math.max(0.01, Math.hypot(on, l))) : 1;
      b.vx = (a * s + l * c) * (1 + (keep - 1) * 0.9); b.vz = (a * c - l * s) * (1 + (keep - 1) * 0.9);         // an edge turns your speed more than it spends it
      // A figure eight: right round one way, then right round the other.
      if (v > 0.8) { const way = Math.atan2(b.vx, b.vz), d = b.way == null ? 0 : Math.atan2(Math.sin(way - b.way), Math.cos(way - b.way)); b.way = way; if (Math.sign(d) !== Math.sign(b.turned) && Math.abs(d) > 1e-4) b.slack = (b.slack ?? 0) + Math.abs(d); if ((b.slack ?? 0) > 0.7) { b.turned = 0; b.slack = 0; } b.turned += d; if (Math.abs(b.turned) > 5.9) { const e = Math.sign(b.turned); if (b.loops.at(-1) === -e) { said = 'eight'; b.loops = []; } else b.loops = [e]; b.turned = 0; b.slack = 0; } }
    }
  }
  const w = Math.hypot(b.vx, b.vz), slow = up ? 0 : (want.brake ? SKATE.brake : want.spin ? 0.35 : SKATE.glide) + SKATE.air * w * w, n = Math.max(0, w - slow * dt);
  if (w > 1e-4) { b.vx *= n / w; b.vz *= n / w; }
  const x = b.x + b.vx * dt, z = b.z + b.vz * dt;
  if (ice(x, z)) { b.x = x; b.z = z; } else if (ice(x, b.z)) { b.x = x; b.vz *= -0.2; said ??= 'edge'; } else if (ice(b.x, z)) { b.z = z; b.vx *= -0.2; said ??= 'edge'; } else { b.vx *= -0.3; b.vz *= -0.3; said ??= 'edge'; }
  b.v = Math.hypot(b.vx, b.vz); b.beat += dt * (m > 0.12 && !want.spin ? 1.5 + 0.1 * b.v : 0);
  return said;
}
