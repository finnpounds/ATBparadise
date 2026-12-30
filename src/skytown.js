// Topcap, the town in the sky (Finn, 2026-12-29: "some floating island town ... that you can get to from the seaplanes. passages through the clouds into the sky town. town in the middle of a perpetual
// weather system with gates"): a slab of country hanging over the sea, a storm that goes round it and never stops, and four gates through that, each a bicycle rim as wide as a field, each opened by itself.
// The land up there is the map's own (tools/chainstay.mjs, `places.sky`). Rules and places here, for the drawing (skytownMesh.js), whatever flies (planesky.js) and the story; all placement is Claude's. No dice.
import * as world from './world.js';
import { yaw } from './plane.js';

export const SKY = world.SKY;                                                           // { n, x, z, y, rim: how far the edge is, every 5 degrees from east by south } or null
export const STORM = { r: 330, wide: 95, low: 150, high: 420, out: 1 };                         // m: the middle of the ring, how thick, from what height to what; out: how many times as far out it stands (the story lets it go)
export const OUT = 4.2;                                                                 // STORM.out once the story has let it go: thin cloud out over the sea, and no wind in it
export const RIM = 21, GATE_Y = 288, D = Math.PI / 180;                                 // half across the way through a gate, and how high its middle is
export const GATES = [{ n: 'Woods', a: 270 }, { n: 'Presta', a: 0 }, { n: 'Schrader', a: 90 }, { n: 'Tubeless', a: 180 }].map(g => ({ ...g, open: 1, want: 1, x: SKY ? SKY.x + Math.cos(g.a * D) * STORM.r : 0, z: SKY ? SKY.z + Math.sin(g.a * D) * STORM.r : 0 }));
// The valve in the middle of Topcap, and what goes round it on a bike.
export const VALVE = SKY && { x: SKY.x, z: SKY.z - 8, r: 3.6, tall: 34 };
export const rimAt = (x, z) => { const a = ((Math.atan2(z - SKY.z, x - SKY.x) / D + 360) % 360) / 5, i = Math.floor(a) % 72; return SKY.rim[i] + (SKY.rim[(i + 1) % 72] - SKY.rim[i]) * (a - Math.floor(a)); };
export const overhead = (x, z, by = 0) => !!SKY && Math.hypot(x - SKY.x, z - SKY.z) < rimAt(x, z) + by;
// A gate by its name: shut it or open it (the story calls; Explore's all stand open). It takes `SLOW` seconds to clear or close.
export const SLOW = 5;
export function setGate(n, open) { const g = GATES.find(q => q.n === n); if (g) g.want = open ? 1 : 0; return g; }
export const holdGates = open => { for (const g of GATES) g.open = g.want = open ? 1 : 0; };                 // all four at once, with no waiting: Story mode keeps them shut till the four winds blow
export function stepGates(dt) { for (const g of GATES) g.open = g.want > g.open ? Math.min(1, g.open + dt / SLOW) : Math.max(g.want, g.open - dt / SLOW); }
export const inGate = (x, z, y) => GATES.find(g => { const c = Math.cos(g.a * D), s = Math.sin(g.a * D), dx = x - SKY.x, dz = z - SKY.z; return dx * c + dz * s > 0 && Math.hypot(dz * c - dx * s, y - GATE_Y) < RIM + 3; }) ?? null;
// For a plane at (x, z) and height y. Under the town: the sea it flies over there, or null where the town itself is what is below. How deep the rock hangs: `hang`.
export const hang = (x, z) => { const u = Math.hypot(x - SKY.x, z - SKY.z) / rimAt(x, z); return u >= 1 ? 0 : 8 + 92 * (1 - u) ** 1.1; };
const air = { x: 0, y: 0, z: 0, rough: 0 };
export const sky = SKY && {
  under: (x, z, y) => overhead(x, z) && y < SKY.y - hang(x, z) - 1 ? world.WATERS.find(w => w.sky)?.y ?? SKY.sea : null,
  // The storm's wind: round and round it, hardest in the middle of the wall, and none in a gate that stands open.
  wind(x, z, y) {
    const dx = x - SKY.x, dz = z - SKY.z, r = Math.hypot(dx, dz) || 1, k = Math.min(1 - Math.abs(r - STORM.r) / (STORM.wide * 0.62), (y - STORM.low) / 25, (STORM.high - y) / 25);
    if (k <= 0 || STORM.out > 2) return null;
    const g = inGate(x, z, y), f = Math.min(1, k * 2) * (g ? 1 - g.open : 1); if (f <= 0) return null;
    const out = Math.sign(r - STORM.r || 1) * 5;                                       // and whatever is in it is thrown out the way it came
    air.x = (-dz / r * 15 + dx / r * out) * f; air.z = (dx / r * 15 + dz / r * out) * f; air.y = Math.sin(x * 0.05 + z * 0.04) * 4 * f; air.rough = f; return air;
  },
};
// Story mode, before the way in is open: the storm lets nothing through, over the top of it or out of a gate. Whatever flies (p: x, y, z, heading) is put back outside the ring and brought round to face away. Whether it was.
export function turnBack(p, dt) {
  const dx = p.x - SKY.x, dz = p.z - SKY.z, r = Math.hypot(dx, dz) || 1, R = STORM.r + STORM.wide * 0.5; if (r > R || p.y < STORM.low) return false;
  const k = Math.min(1, dt * 2.5), out = Math.atan2(dx, dz), a = Math.atan2(Math.sin(out - p.heading), Math.cos(out - p.heading)); yaw(p, a * k);
  p.x += dx / r * Math.min(R - r, 60 * dt); p.z += dz / r * Math.min(R - r, 60 * dt); return true;
}
let done = false;
export function laySky() { if (!SKY || done) return SKY; done = true; world.addSolid(VALVE.x, VALVE.z, 0, 1, VALVE.r, VALVE.r); return SKY; }
export const skyBoxes = () => SKY ? [[VALVE.x, VALVE.z, 0, 6, 6, VALVE.tall]] : [];
// Ground meshes run down a cliff as one sheet: takes out of an indexed one (positions `pos`) each triangle that goes from the town to the sea floor, so that it hangs.
export function float(index, pos, off = 3) {
  const up = i => Math.hypot(pos[i * off] - SKY.x, pos[i * off + 2] - SKY.z) > 290 ? 0 : pos[i * off + 1] > SKY.y - 7 ? 1 : pos[i * off + 1] > 60 ? 9 : 0, kept = [];     // (9: partway down)
  for (let i = 0; i < index.length; i += 3) { const n = up(index[i]) + up(index[i + 1]) + up(index[i + 2]); if (n === 0 || n === 3) kept.push(index[i], index[i + 1], index[i + 2]); }
  return kept;
}
export const nearSky = (x0, z0, x1, z1) => !!SKY && x1 > SKY.x - 290 && x0 < SKY.x + 290 && z1 > SKY.z - 290 && z0 < SKY.z + 290;
