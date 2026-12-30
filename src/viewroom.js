// Room for a camera, and for whatever flies under something (Finn, 2026-12-30: "crazy camera glitches on chains when the helicopter gets stuck underneath something"; "camera loves to get stuck somewhere and glitch
// out"). The land answers `height` with whatever is underfoot, so a deck overhead was no part of it until you were near enough to its level, and then all at once it was the ground: the camera under it was thrown up on top.
// Here a deck is a slab, with a top and an underside. One rule for every camera that follows you: along the line from your head to where it would like to be it stops short of what is in the way, comes in quickly and goes
// back out slowly, and never crosses from under a deck to over it. With nothing in the way it is not touched at all, so out in the open it is as it was. Trees are left out on purpose: in the woods it would never sit still.
// No drawing. Everything here is measured from the world as it is laid; the numbers are guesses.
import * as world from './world.js';

export const SLAB = 0.4, HIGH = 0.7;                 // m: how thick a deck is taken to be, and how far over the land it is one
const ROOF = 1.2, SOLID = 3.5, NEAR = 0.3, STEP = 0.35, IN = [30, 20], OUT = [2.5, 5];       // a roof over its walls; a solid nobody gave a height; how far the view keeps off things; how close it looks along the line; how it comes in and goes out: how eagerly (a second), and never faster than (m/s)
export const isLand = w => w === world || Object.getPrototypeOf(w) === world;      // the real island, or what the bike's magic lays over it, and not a story's little set
let at = null;                                        // whose feet the world is told of (feetAt), to be put back
const back = was => world.feetAt(was, at?.x ?? 0, at?.z ?? 0);

// The decks over (x, z), highest first: how high the top of each is. None over open water, where the bed is far under what you wade on.
const NONE = [], CLIFF = 7;               // m: land this far over your head is a cliff, a wall to the view and not something to be lifted on top of (The Big Ring's are 500 ft)
let bare = 0;                                         // the land itself where decks() was last asked
export function decks(x, z) {
  const was = world.feetAt(1e4, x, z), low = bare = world.height(x, z, false);
  let y = world.height(x, z), out = NONE;
  if (y > low + HIGH && !(world.waterAt(x, z) >= 0 && Math.abs(y - world.WATERS[world.waterAt(x, z)].y) < 0.7)) {
    out = [y];
    for (let k = 0; k < 4; k++) { world.feetAt(y - 2.21, x, z); const next = world.height(x, z); if (next < low + HIGH || next > y - 1.5) break; out.push(y = next); }
  }
  back(was);
  return out;
}
// What stands about and is tall and broad enough to hide you: walls, huts, houses. Looked up afresh only once you have gone 3 m.
let near = [], houses = [], seen = [1e9, 1e9];
const LOOK = 24;
function about(x, z) {
  if (Math.abs(x - seen[0]) + Math.abs(z - seen[1]) < 3) return;
  seen = [x, z];
  near = world.solidsBy(x, z, LOOK).filter(s => Math.max(s.hw, s.hd) > 0.6).map(s => { const g = s.foot ?? world.height(s.x, s.z, false); return { ...s, y0: g - (s.foot === undefined ? 3 : 0), y1: Math.min(s.top, g + Math.min(s.low, SOLID)) }; }).filter(s => s.y1 - Math.max(s.y0, s.y1 - 9) > 1.2);
  houses = world.BUILDINGS.filter(b => !world.boxed(b) && !b.city && Math.abs(b.x - x) < b.w / 2 + LOOK && Math.abs(b.z - z) < b.d / 2 + LOOK).map(b => ({ x: b.x, z: b.z, w: b.w / 2, d: b.d / 2, top: world.height(b.x, b.z, false) + (b.h ?? 3) + ROOF }));
}
// Is (x, y, z) inside something, or nearer to it than `room`? The caller has said where it is looking from (about).
function inside(x, y, z, room, walls = true, head = Infinity) {
  for (const t of decks(x, z)) if (y < t + room && y > t - SLAB - room) return true;
  if (bare > head + CLIFF && y < bare) return true;
  if (!walls) return false;                            // you are in something yourself (the helicopter goes through houses): then only a deck counts
  for (const s of near) {
    if (y > s.y1 + room || y < s.y0 - room) continue;
    const dx = x - s.x, dz = z - s.z;
    if (Math.abs(dx * s.ux + dz * s.uz) < s.hd + room && Math.abs(dx * s.uz - dz * s.ux) < s.hw + room) return true;
  }
  for (const b of houses) if (y < b.top && Math.abs(x - b.x) < b.w + room && Math.abs(z - b.z) < b.d + room) return true;
  return !!world.CITY?.blocked(x, z, room, true);
}
// How much of the line from `from` to `to` is open: 1 all of it, else as far as the last point with room about it.
export function fit(from, to) {
  at = from; about(from.x, from.z); const walls = !inside(from.x, from.y, from.z, 0);
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, d = Math.hypot(dx, dy, dz), n = Math.ceil(d / STEP);
  let good = 0;
  for (let i = 1; i <= n; i++) {
    const t = i / n, room = Math.min(NEAR, 0.05 + t * d * 0.12);      // close by you less room will do: you may be against the wall yourself
    if (inside(from.x + dx * t, from.y + dy * t, from.z + dz * t, room, walls, from.y)) return good;
    good = t;
  }
  return 1;
}
// How high the land is under a camera at (x, y, z): the deck it is over, never one it is under.
export function landUnder(x, y, z, height = world.height) {
  const h = height(x, z);
  if (!(h > y + 0.05)) return h;
  const over = decks(x, z).filter(t => Math.abs(t - h) < 0.25);
  if (!over.length || y > h - SLAB * 0.5) return h;
  return Math.max(world.height(x, z, false), ...decks(x, z).filter(t => t < y));
}
// From k toward want, both parts of a line d long: quickly in, slowly out, and never in one jump.
export function toward(k, want, d, dt) {
  const [rate, most] = want < k ? IN : OUT, by = (want - k) * (1 - Math.exp(-rate * dt)), cap = most * dt / d;
  return want === 1 && k > 0.995 ? 1 : k + Math.max(-cap, Math.min(cap, by));
}
// Keeps a camera at p `clear` over the land, as seen from `from`, your head. A deck over your head is a ceiling and not the land; one you are coming up onto lifts it a little at a time, and so does a sudden step in the land; any slope lifts it at once, as ever.
const LIFT = 9;                                       // m/s, a guess
export function keepOver(p, from, clear, dt, height = world.height) {
  const h = height(p.x, p.z);
  if (p.y >= h + clear) return;
  const over = decks(p.x, p.z), deck = over.find(t => Math.abs(t - h) < 0.25);
  if (deck !== undefined && from.y >= deck - SLAB) { p.y = Math.min(h + clear, p.y + LIFT * dt); return; }
  const land = deck === undefined ? h : Math.max(bare, ...over.filter(t => from.y >= t - SLAB));
  if (land < from.y + CLIFF && p.y < land + clear) p.y += Math.min(land + clear - p.y, Math.max(0.35, 20 * dt));
}
// A camera that eases toward where it wants to be keeps that place in itself, so what is pulled in is put back first: begin() before it is moved, end() after. least: the nearest it comes, m.
export function createRoom(camera) {
  let own = null, k = 1, high = 0; const shown = { x: 0, y: 0, z: 0 };
  return {
    begin(from) { at = from; if (own && Math.hypot(camera.position.x - shown.x, camera.position.y - shown.y, camera.position.z - shown.z) < 0.5) camera.position.set(own.x, own.y, own.z); else { own = null; k = 1; high = 0; } },
    end(dt, from, least = 0.5, fresh = false) {
      const p = camera.position, want = fit(from, p);
      if (want === 1 && k > 0.995) { own = null; k = 1; high = 0; return; }
      const d = Math.hypot(p.x - from.x, p.y - from.y, p.z - from.z) || 1;
      k = fresh ? want : toward(k, want, d, dt);
      own = { x: p.x, y: p.y, z: p.z };
      const t = Math.min(1, Math.max(k, least / d));
      p.set(from.x + (p.x - from.x) * t, from.y + (p.y - from.y) * t, from.z + (p.z - from.z) * t);
      // No room behind you at all: over your head, looking down, if nothing is over it.
      const over = least < 1 ? Math.max(0, 1.8 - t * d) : 0, up = over && decks(p.x, p.z).some(q => q > p.y && q - SLAB - NEAR < p.y + over) ? 0 : over;
      high += Math.max(-5 * dt, Math.min(8 * dt, up - high)); p.y += high;
      shown.x = p.x; shown.y = p.y; shown.z = p.z;
    },
    get in() { return k; },
  };
}

// ---- The helicopter under something: it stops against the underside, and is eased out from under by the nearest way, or up on top where it has come in just below the edge. ----
const TALL = 3, STEPUP = 1.2, AROUND = [[0, 0], ...Array.from({ length: 8 }, (_, k) => [5.5 * Math.sin(k * Math.PI / 4), 5.5 * Math.cos(k * Math.PI / 4)])], PROBES = [[0, 0], [0, 2.2], [0, -4.4], [1.5, 0], [-1.5, 0]];
const catches = (x, y, z, tall = TALL) => decks(x, z).find(t => t > y + 0.3 && t - SLAB < y + tall);
const open = (x, y, z) => AROUND.every(([a, b]) => !catches(x + a, y, z + b, TALL + 3));   // with 3 m to spare: a place where the same deck is an inch higher is no way out
// h: flight.js's helicopter, moved by it this frame already. floor: how high the ground is under it. True while it touches.
export function slip(h, dt, floor) {
  at = { x: h.x, z: h.z };
  const s = Math.sin(h.heading), c = Math.cos(h.heading), hit = PROBES.map(([a, b]) => catches(h.x + a * c + b * s, h.y, h.z - a * s + b * c)).filter(t => t !== undefined);
  if (!hit.length) { h.out = null; return false; }
  const top = Math.min(...hit);
  if (top - h.y < STEPUP) { h.y = Math.min(top, h.y + 5 * dt); h.vy = Math.max(0, h.vy); }
  else { h.y = Math.max(Math.min(h.y, floor), h.y - Math.min(h.y + TALL - top + SLAB, 5 * dt)); h.vy = Math.min(0, h.vy); }
  if (!h.out || Math.hypot(h.out[0] - h.x, h.out[1] - h.z) < 0.5) {
    h.out = null;
    for (let r = 1; r < 30 && !h.out; r += 1.5) for (let k = 0; k < 12 && !h.out; k++) { const x = h.x + r * Math.sin(k * Math.PI / 6), z = h.z + r * Math.cos(k * Math.PI / 6); if (open(x, h.y, z)) h.out = [x, z]; }
  }
  h.v *= Math.exp(-4 * dt);
  if (h.out) { const dx = h.out[0] - h.x, dz = h.out[1] - h.z, d = Math.hypot(dx, dz) || 1, go = Math.min(d, 4 * dt); h.x += dx / d * go; h.z += dz / d * go; }
  return true;
}
