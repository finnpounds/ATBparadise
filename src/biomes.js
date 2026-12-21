// Biomes (Finn, 2026-12-20: "Consider little biomes and transitions between those biomes, make each place even more distinctive"):
// a made-up map can give `biomes`, patches of country each with its own trees and ground. Looks only: nothing here moves a
// tree, a stash or the land, it only says how what is already there is drawn (main.js: tree colours and shapes, the ground's
// tint). A biome is an ellipse (x, z, rx, rz), optionally only between two heights (lo, hi), fading out over its `edge`; its rim
// wobbles, and trees near it are dealt to one side or the other one at a time, so one country thins out into the next.
//   grass, floor: meadow and forest-floor colours.    needles: conifer colours.    larch: conifers turn gold in autumn.
//   summer, autumn: broadleaf colours.    evergreen: broadleaves keep their leaves and colour all year.
//   tall, wide: how the trees are drawn against their usual shape (collisions keep the trunk as it was).
//   gravel, rock, dirt, road, mud: that surface's colour here (Volcano Isle's black sand, lava and red cinder).
import { MAPS, MAP_ID } from './maps.js';

const { default: MAP } = await import(MAPS[MAP_ID].file);
export const BIOMES = MAP.biomes || [];

const clamp01 = v => Math.max(0, Math.min(1, v));
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const wobble = (x, z) => 0.07 * Math.sin(x * 0.013 + z * 0.007) + 0.05 * Math.sin(x * 0.031 - z * 0.023) + 0.03 * Math.sin(x * 0.071 + z * 0.057);

// How much of biome b there is at a place, 0 to 1 (h: the ground's height there).
function weight(b, x, z, h) {
  const dx = (x - b.x) / b.rx, dz = (z - b.z) / b.rz;
  if (dx * dx + dz * dz > 1.5) return 0;
  let w = clamp01((1 + wobble(x, z) - Math.sqrt(dx * dx + dz * dz)) / (b.edge ?? 0.3));
  if (w && b.lo != null) w *= clamp01((h - b.lo) / 30 + 0.5);
  if (w && b.hi != null) w *= clamp01((b.hi - h) / 30 + 0.5);
  return w;
}
// The strongest biome at a place and how strong: [biome or null, 0-1]. Later biomes in the list win ties, so list small ones last.
const none = [null, 0];
export function biomeAt(x, z, h) {
  if (!BIOMES.length) return none;
  let best = null, top = 0;
  for (const b of BIOMES) { const w = weight(b, x, z, h); if (w >= top && w > 0) { best = b; top = w; } }
  return best ? [best, top] : none;
}
// The biome one tree (or bush) at a place belongs to: near a rim, some do and some don't.
export function biomeOf(x, z, h) {
  const [b, w] = biomeAt(x, z, h);
  return b && speckle(x * 1.7 + 3, z * 0.9) < w * 1.15 ? b : null;
}
