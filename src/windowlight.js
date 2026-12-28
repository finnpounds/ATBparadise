// The light of windows on the street, for every town and house there is (Finn, 2026-12-26: "lights in windows at night spilling out onto the street, but implemented
// correctly, not like the train station that one time, in all the maps"). spill.js lays the shapes; this says which windows throw one, how far, and what stops it.
// Whoever draws a window says where it is. A shape begins at that window's own wall and nowhere else, only windows near the ground have one, and it ends
// at the next house, at a drop and in the fog. Whether it shines is read off the window: a dark window lays nothing.
import * as THREE from 'three';
import * as world from './world.js';
import { createSpill } from './spill.js';
import { createSmallLights } from './hygge.js';

// The light a building's ground floor lays on the street (spill.js): a patch for every window and door, out past whatever porch it looks over (a floor marked
// `open`, the station's platform, has it from the wall). Its colour and how bright it is are read off the window itself, so dusk, shutting time and whatever the story does to a window need nothing more.
export const AMBER = [1, 0.72, 0.42];      // laid over a blue evening the lamps' own colour came out white
export const spillOf = (g, floors = []) => {
  const list = (g.userData.windows ?? []).filter(w => w.y - w.h / 2 < 2.1 && w.y < 3.3 && w.w > 0.3).map(w => {
    const out = [Math.sin(w.face), Math.cos(w.face)], on = e => floors.some(f => f.y > 0.25 && f.y < 1.5 && !f.steps && !f.open && Math.abs(w.x + out[0] * e - f.x) < f.w / 2 && Math.abs(w.z + out[1] * e - f.z) < f.d / 2); let past = 0;
    while (past < 4 && on(past + 0.3)) past += 0.2;
    const far = w.shop ? Math.min(8.5, 2.4 + w.h * 2.4) : Math.min(5, 1.8 + w.h * 1.6);      // a shop's reaches the middle of the street
    return { at: [w.x + out[0] * past, w.z + out[1] * past], w: w.w, d: far - past * 0.4, turn: w.face, spread: w.shop ? 1.9 : 1.7, gain: (w.shop ? 0.6 : 0.42) * (past ? 0.7 : 1), cols: w.w > 0.8 ? Math.max(2, Math.round(w.w / 0.75)) : 0, rows: 2,
      get on() { return w.on ?? 0; }, get color() { return w.tint?.map((c, i) => c * AMBER[i]) ?? null; } };
  });
  Object.defineProperty(list, 'stamp', { get: () => g.userData.told ?? 0 });
  return list;
};
// It lies on the ground, or a porch, platform or dock up to 1.5 m over it or over the building's own foot (a dock's bed is far under it): never on a roof or the upper steps of a stair, which are floors too (the station's).
export const topOf = (x, z, base) => { const y = world.height(x, z), low = Math.max(world.height(x, z, false), base); if (y < low + 1.5) return y; const was = world.feetAt(low - 0.7), under = world.height(x, z); world.feetAt(was); return under; };

// A town's windows, as townMesh.js draws them: { x, y, z, w, h, face } in the world. b: what they are the windows of. live(): is it lit at all just now?
export function townSpill(b, foot, panes, live = () => 1) {
  const g = new THREE.Object3D(); g.position.set(b.x, foot, b.z); g.userData.b = b; g.updateMatrixWorld(true);
  const list = panes.filter(p => p.y - p.h / 2 - foot < 2.1 && p.y - foot < 3.3).map(p => { const shop = p.w > 1.45; return {
    at: [p.x - b.x, p.z - b.z], w: p.w, d: shop ? Math.min(8, 2.4 + p.h * 2.6) : Math.min(5, 1.8 + p.h * 1.6), turn: p.face, spread: shop ? 1.7 : 1.6, gain: shop ? 0.5 : p.w < 0.8 ? 0.22 : 0.34,
    cols: p.w > 0.8 ? Math.max(2, Math.round(p.w / 1.1)) : 0, rows: 1, color: GOLD, get on() { return live() ? 1 : 0; } }; });
  Object.defineProperty(list, 'stamp', { get: () => live() ? 1 : 0 });
  g.userData.spill = list; return g;
}
export const GOLD = [1, 0.44, 0.09];                         // the same lamp behind every window, and by every door, a candle's yellow (hygge.js)
export function lampSpill(points) {
  return points.map(([x, z]) => { const g = new THREE.Object3D(); g.position.set(x, world.height(x, z, false), z); g.updateMatrixWorld(true); g.userData.spill = Object.assign([{ at: [0, 0], r: 4.2, gain: 0.26, color: GOLD, on: 1 }], { stamp: 0 }); return g; });
}

// The windows Square Taper's shader paints, { at, w, n: the way it looks, dice } (squareMesh.js), and its shopfronts (shop: how many panes).
export function citySpill(panes, foot) {
  const g = new THREE.Object3D(); g.position.y = foot; g.updateMatrixWorld(true);
  g.userData.spill = Object.assign(panes.map(p => ({ at: p.at, w: p.w, d: p.shop ? 6.5 : 4.4, turn: Math.atan2(...p.n), spread: p.shop ? 1.35 : 1.7, gain: p.shop ? 0.4 : 0.32, cols: p.shop ?? 2, rows: p.shop ? 1 : 2, color: GOLD, on: 1, dice: p.dice, step: 0.5, grid: p.shop ? [3, 13] : [2, 6] })), { stamp: 0 });
  return g;
}

// groups: everything with `userData.spill`, or with windows made by Kit (homeMesh.js).
// Lamps by the doors of houses, as small lights (hygge.js), and the pool each lays on the ground.
function byDoors(groups) {
  const out = [], v = new THREE.Vector3();
  for (const g of groups) { const list = []; for (const l of g.userData.lamps ?? []) { if (!l.at || l.at.y > 3) continue; g.updateMatrixWorld(true); g.localToWorld(v.copy(l.at)); out.push({ x: v.x, y: v.y + 0.1, z: v.z, r: 0.9 }); list.push({ at: [l.at.x, l.at.z + 0.7], r: 2.3, gain: 0.22, color: GOLD, on: 1 }); }
    if (list.length) { const was = g.userData.spill ?? [], all = [...was, ...list]; Object.defineProperty(all, 'stamp', { get: () => was.stamp ?? 0 }); g.userData.spill = all; } }
  return out;
}
// glints: small lights that towns hand over, { x, y, z, r, k, jar, pool: how far it lights the ground }.
export function createWindowLight(groups, glints = []) {
  for (const g of groups) if (!g.userData.spill && g.userData.windows?.length) g.userData.spill = spillOf(g);
  const small = createSmallLights([...glints, ...byDoors(groups.filter(g => g.userData.b))]);
  groups = [...groups, ...glints.filter(q => q.pool).map(q => { const g = new THREE.Object3D(); g.position.set(q.x, q.ground ?? q.y, q.z); g.updateMatrixWorld(true); g.userData.spill = Object.assign([{ at: [0, 0], r: q.pool, gain: 0.3, color: GOLD, on: 1 }], { stamp: 0 }); return g; })];
  const tiles = new Map(), T = 24, key = (i, j) => i * 8192 + j;
  for (const b of world.BUILDINGS) if (!b.city) for (let i = Math.floor((b.x - b.w / 2) / T); i <= Math.floor((b.x + b.w / 2) / T); i++) for (let j = Math.floor((b.z - b.d / 2) / T); j <= Math.floor((b.z + b.d / 2) / T); j++) { const k = key(i, j); tiles.has(k) ? tiles.get(k).push(b) : tiles.set(k, [b]); }
  const wall = (x, z, g) => (tiles.get(key(Math.floor(x / T), Math.floor(z / T))) ?? []).some(b => b !== g.userData.b && Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) || world.CITY?.kindAt(x, z) === 7;      // 7: HOUSE (city.js)
  const spill = createSpill({ groups, top: topOf, wall, lift: 0.045, from: [0.27, 0.6] }), frame = spill.frame;
  spill.small = small; spill.frame = (night, snow, wet, eye, fog) => { frame(night, snow, wet, eye, fog); small.frame(night, fog); };
  return spill;
}
