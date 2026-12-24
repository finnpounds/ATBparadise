// Biomes (Finn, 2026-12-20: "Consider little biomes and transitions between those biomes, make each place even more distinctive"):
// a made-up map can give `biomes`, patches of country each with its own trees and ground. Looks only: nothing here moves a
// tree, a stash or the land, it only says how what is already there is drawn (main.js: tree colours and shapes, the ground's
// tint). A biome is an ellipse (x, z, rx, rz), optionally only between two heights (lo, hi), fading out over its `edge`; its rim
// wobbles, and trees near it are dealt to one side or the other one at a time, so one country thins out into the next.
//   grass, floor: meadow and forest-floor colours.    needles: conifer colours.    larch: conifers turn gold in autumn.
//   summer, autumn: broadleaf colours.    evergreen: broadleaves keep their leaves and colour all year.
//   tall, wide: how the trees are drawn against their usual shape (collisions keep the trunk as it was).
//   gravel, rock, dirt, road, mud: that surface's colour here (Volcano Isle's black sand, lava and red cinder).
//   strata: the colours of the rock's layers, bottom to top and round again: cliffs are striped with them and bare rock is swirled
//   faintly (strataAt), as in the Badlands and on Navajo sandstone, instead of grey ledges.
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

// Four of the older maps have no biomes: each still has its own colours over the whole of it (Finn, 2026-12-21, of a pitch for
// more natural beauty: "each island its own palette"). Colours only, and only main.js asks: birds, flowers and herds go by biomeAt.
// ledge: a map whose woods stand on steep hillsides shows bare rock only here and there on them, from a slope of `from` to one of `to`
// by the place (main.js tileSteps's rule for the rest was written for the Fells' low ledges: it drew whole ridges here as grey rock).
const HOMES = {
  paradise: { grass: 0x9aa650, floor: 0x8a6c42, needles: [0x35675a, 0x2f5e55, 0x3f7262], summer: [0x7d9a48, 0x88a552, 0x71903f], autumn: [0xe8c040, 0xf0cc50, 0xdcae30, 0xe6b838, 0xc9b045] },   // aspen gold and blue spruce
  ridgegap: { ledge: { hex: 0x7f7b68, from: 0.75, to: 1.75 }, grass: 0x7d8f48, floor: 0x7e5134, needles: [0x2c5a40, 0x264f3a, 0x34644a], summer: [0x4b7538, 0x557f3c, 0x416b36], autumn: [0xa8432a, 0xc05a2a, 0x8e3a2c, 0xcc7a30, 0xb8862e, 0x9a5a2c] },   // oak russet and red maple
  bridges: { grass: 0x7aa84a, floor: 0x86583a, needles: [0x2f6b48, 0x3a7850, 0x2a6042], summer: [0x5c9440, 0x68a048, 0x528a3c], autumn: [0xe0662a, 0xe8892c, 0xd0432e, 0xf0b040, 0xe8a030, 0xb8b040] },   // sugar maple orange over green pasture
  tutorial: { grass: 0xa3ab62, floor: 0x86704a, needles: [0x4a6b40, 0x527448, 0x43623c], summer: [0x6f8f4c, 0x7a9a54, 0x648446], autumn: [0xb8783a, 0xa84a3c, 0xc79a48, 0x94803e, 0x8a4a44] },   // pitch pine, beach grass and huckleberry
};
export const HOME = BIOMES.length ? null : HOMES[MAP_ID] ?? null;
export const groundAt = (x, z, h) => HOME ? [HOME, 0.75] : biomeAt(x, z, h);

// The layer of rock showing at a height, for a biome with strata: writes [colour below, colour above, how far between] into `out`. Each layer is about
// `thick` metres, some half that and some twice, a little tilted and folded over the country, with a soft edge.
export function strataAt(b, x, y, z, thick, out) {
  const n = b.strata.length, u = (y + x * 0.012 - z * 0.008 + 1.1 * Math.sin(x * 0.021 + z * 0.013) + 0.5 * Math.sin(z * 0.047 - x * 0.03)) / thick;
  const v = u + 0.32 * Math.sin(u * 2.1) + 0.2 * Math.sin(u * 0.9 + 2), i = Math.floor(v), f = v - i;
  out[0] = b.strata[((i % n) + n) % n]; out[1] = b.strata[(((i + 1) % n) + n) % n]; out[2] = f < 0.45 ? 0 : (f - 0.45) / 0.55;
  return out;
}
