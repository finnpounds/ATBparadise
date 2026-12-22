// The Wrenchberg Metro (Finn, 2026-12-21: "trains ... partly underground" with a camera that works there): the rules and the places,
// nothing drawn (metroMesh.js draws it and runs a ride). Four lines out of Wrenchberg Central, one to each side of the island, most
// of it under the hills. The Lake Line goes under Big Lake through a glass tunnel, through the little hill, and out over the water on a bridge that
// climbs over the trails on the far shore and into the hill there.
//
// Nothing of it touches the land: a tunnel is a tube of its own, seen only from inside. What stands on the ground is the way down at
// each station, and the Lake Line's open stretch. A line that is not mended yet is shut (machines.js: each station but Central is a
// machine, and Central is open once any of them is).
import * as world from './world.js';
import { MAP_ID } from './maps.js';

export const STEP = 4, HALL = 36, SPEED = 30;        // metres between a line's samples, of station at each end, and metres a second as ridden
export const RAILS_TO_ROOF = 4.6;                    // from the rails to the top of a tunnel
export const METRO = { stations: [], lines: [], piers: [] };

// The stations: where each wants its way down, the colour of its tiles and what is on its walls.
const STATIONS = [
  { id: 'central', name: 'Wrenchberg Central', x: -372, z: 104, tile: 0xf1e7cf, trim: 0xb8452e },
  { id: 'pier-station', name: 'The Pier', x: -622, z: 36, tile: 0xe4eef0, trim: 0x2f6f8f },
  { id: 'fog-shore-station', name: 'Fog Shore', x: -20, z: -800, tile: 0xdfe6da, trim: 0x44665a },
  { id: 'lantern-shore-station', name: 'Lantern Shore', x: 40, z: 815, tile: 0xf3dfc0, trim: 0xc9762b },
  { id: 'lighthouse-station', name: 'Lighthouse', x: 745, z: 60, tile: 0xf4f1ea, trim: 0x25406b },
];
// The lines out from Central. `pts`: [x, z, y of the rails]; a line bends smoothly through them. `parts`: [from, to, kind] in shares of
// its length where it is something other than plain tunnel. An 'open' part is out in the daylight,
// a 'mouth' the few metres where a tunnel comes out of its hillside.
const LINES = [
  { id: 'pier', name: 'The Harbour Line', to: 'pier-station', colour: 0x2f6f8f, pts: [[-348, 105, 10], [-440, 92, 8], [-545, 40, 7], [-640, 30, 7.5]], parts: [[0.34, 0.62, 'mural']] },
  { id: 'fog', name: 'The Fog Line', to: 'fog-shore-station', colour: 0x44665a, pts: [[-348, 105, 10], [-300, -90, 8], [-190, -330, 12], [-70, -560, 18], [-20, -800, 15]], parts: [[0.56, 0.74, 'cavern']] },
  { id: 'lantern', name: 'The Lantern Line', to: 'lantern-shore-station', colour: 0xc9762b, pts: [[-348, 105, 10], [-300, 290, 10], [-150, 520, 18], [-20, 690, 22], [40, 815, 17]], parts: [[0.42, 0.72, 'lanterns']] },
  { id: 'lake', name: 'The Lake Line', to: 'lighthouse-station', colour: 0x25406b, pts: [[-348, 105, 10], [-230, 108, 8], [-90, 100, 8], [30, 95, 11], [140, 90, 17], [222, 84, 20.4], [300, 82, 24], [385, 78, 28.2], [440, 75, 30.2], [580, 68, 30.2], [745, 60, 30.5]], parts: [] },
];
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

function lay(l, i) {
  // Fine points along the bends, then even steps along them; the height eases from point to point and never overshoots.
  const P = l.pts, fine = [];
  for (let k = 0; k < P.length - 1; k++) for (let j = 0; j < 40; j++) {
    const t = j / 40, [a, b, c, d] = [P[Math.max(0, k - 1)], P[k], P[k + 1], P[Math.min(P.length - 1, k + 2)]];
    const lo = Math.min(b[2], c[2]), hi = Math.max(b[2], c[2]);
    fine.push([cat(a[0], b[0], c[0], d[0], t), cat(a[1], b[1], c[1], d[1], t), Math.max(lo, Math.min(hi, cat(a[2], b[2], c[2], d[2], t)))]);
  }
  fine.push(P.at(-1));
  let len = 0;
  const run = fine.map((p, k) => { if (k) len += Math.hypot(p[0] - fine[k - 1][0], p[1] - fine[k - 1][1]); return len; });
  const n = Math.round(len / STEP), pts = [];
  for (let k = 0, j = 0; k <= n; k++) {
    const s = len * k / n;
    while (j < fine.length - 2 && run[j + 1] < s) j++;
    const f = (s - run[j]) / (run[j + 1] - run[j] || 1), at = q => fine[j][q] + (fine[j + 1][q] - fine[j][q]) * f;
    pts.push({ s, x: at(0), z: at(1), y: at(2) });
  }
  // What each step runs through: named parts first; then under a lake it is glass, under too little ground it is out in the open.
  for (const p of pts) {
    const g = world.height(p.x, p.z, false), wet = world.surfaceAt(p.x, p.z) === 'water', named = l.parts.find(([a, b]) => p.s >= a * len && p.s <= b * len);
    p.ground = g; p.wet = wet;
    p.kind = p.s < HALL || p.s > len - HALL ? 'hall' : named ? named[2] : l.id === 'lake' && p.y > 19 && g < p.y - 0.2 ? 'open' : l.id === 'lake' && p.y > 19 && g < p.y + 5.2 ? 'mouth' : wet && l.id === 'lake' ? 'glass' : 'tunnel';
  }
  return { ...l, i, len, pts };
}

// Called once everything else stands (main.js, check.mjs), before the machines: no dice; the only things that go are trees and plants
// right where a way down stands or a train runs in the open.
export function layMetro() {
  METRO.stations.length = METRO.lines.length = METRO.piers.length = 0;
  if (MAP_ID !== 'wheelhouse') return METRO;
  METRO.lines.push(...LINES.map(lay));
  for (const s of STATIONS) {
    const spot = wayDown(s);
    if (!spot) continue;
    METRO.stations.push({ ...s, ...spot, y: world.height(spot.x, spot.z) });
    world.addSolid(spot.x, spot.z, Math.sin(spot.yaw), Math.cos(spot.yaw), ENTRANCE.w / 2, ENTRANCE.d / 2);
  }
  // The bridge over the lake: a pier every 24 m, stood off the trails, and nothing gets under the deck where it is too low to.
  const out = METRO.lines.flatMap(l => l.pts.filter(p => p.kind === 'open' || p.kind === 'mouth')), off = (p, r) => { const [d, q] = world.nearestPath(p.x, p.z); return d > q.half + r; };
  let last = -99;
  for (const p of out) {
    const h = along(METRO.lines.at(-1), p.s).heading, u = [Math.sin(h), Math.cos(h)];
    if (p.kind === 'mouth' || !p.wet && p.y - 1.3 - p.ground < 2.4) world.addSolid(p.x, p.z, ...u, 2.2, STEP / 2 + 0.1);
    else if (p.s - last >= 24 && off(p, 2)) { METRO.piers.push({ x: p.x, z: p.z, y: p.y, ground: p.ground, heading: h }); world.addSolid(p.x, p.z, ...u, 1.2, 0.8); last = p.s; }
  }
  world.clearTrees((x, z) => METRO.stations.some(s => Math.hypot(s.x - x, s.z - z) < 5) || out.some(p => Math.hypot(p.x - x, p.z - z) < 5));
  return METRO;
}
// A way down is 3.4 m across and 5.6 long, open at the front, where its stairs start.
export const ENTRANCE = { w: 3.4, d: 5.6 };
function wayDown(s) {
  const fits = (x, z, yaw) => {
    const ux = Math.sin(yaw), uz = Math.cos(yaw), hs = [];
    for (let a = -5; a <= 7; a += 1.5) for (let v = -3; v <= 3; v += 1.5) {
      const px = x + ux * a + uz * v, pz = z + uz * a - ux * v, [d, p] = world.nearestPath(px, pz);
      if (world.surfaceAt(px, pz) === 'water' || d < p.half + (a > 3.5 ? 0 : 1.2) || world.blocked(px, pz) && !world.TREES.some(t => Math.hypot(t[0] - px, t[1] - pz) < 1.6)) return false;
      hs.push(world.height(px, pz));
    }
    return Math.max(...hs) - Math.min(...hs) < 1 && !world.SIGHTS.some(q => Math.hypot(q.x - x, q.z - z) < 6) && !world.STASHES.some(q => Math.hypot(q.x - x, q.z - z) < 6);
  };
  for (let r = 0; r < 45; r += 1.5) for (let k = 0, n = Math.max(1, Math.round(r * 2)); k < n; k++) {
    const x = s.x + r * Math.cos(k / n * 6.2832), z = s.z + r * Math.sin(k / n * 6.2832), [d, p, j] = world.nearestPath(x, z), yaw = Math.atan2(p.pts[j] - x, p.pts[j + 1] - z);
    if (d - p.half < 22 && fits(x, z, yaw)) return { x, z, yaw, door: [x + Math.sin(yaw) * (ENTRANCE.d / 2 + 0.2), z + Math.cos(yaw) * (ENTRANCE.d / 2 + 0.2)], stand: [x + Math.sin(yaw) * (ENTRANCE.d / 2 + 2), z + Math.cos(yaw) * (ENTRANCE.d / 2 + 2)] };
  }
  return null;
}

// A point on a line `s` metres out from Central: { x, y, z, heading (out), pitch, kind }.
export function along(l, s) {
  const n = l.pts.length - 1, step = l.len / n, q = Math.max(0, Math.min(l.len, s)), k = Math.min(n - 1, Math.floor(q / step)), f = q / step - k;
  const a = l.pts[k], b = l.pts[k + 1], dir = (p, r) => Math.atan2(r.x - p.x, r.z - p.z), h = dir(a, b), h0 = k ? dir(l.pts[k - 1], a) : h, h1 = k < n - 1 ? dir(b, l.pts[k + 2]) : h;
  const turn = (u, v) => Math.atan2(Math.sin(v - u), Math.cos(v - u));
  const heading = f < 0.5 ? h + turn(h, h0) * (0.5 - f) : h + turn(h, h1) * (f - 0.5);      // eased from one step to the next, so a bend doesn't tick
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, heading, pitch: Math.atan2(b.y - a.y, step), kind: (f < 0.5 ? a : b).kind };
}
const lineTo = id => METRO.lines.find(l => l.to === id);
// The legs of a ride between two stations, by id: in to Central, then out.
export function legs(from, to) {
  const a = lineTo(from), b = lineTo(to);
  return [...(a ? [{ line: a, from: a.len, to: 0 }] : []), ...(b && b !== a ? [{ line: b, from: 0, to: b.len }] : [])];
}
// Whether a station is open, `works` saying which are mended (machines.js).
export const open = (id, works) => id === 'central' ? METRO.stations.some(s => s.id !== 'central' && works(s.id)) : works(id);
export const stationAt = (x, z, r = 4.5) => METRO.stations.find(s => Math.hypot(s.stand[0] - x, s.stand[1] - z) < r) ?? null;
