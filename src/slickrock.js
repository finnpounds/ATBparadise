// Bare sandstone, where a biome is `slick` (Homespoke's desert): the thin level beds it was laid down in, wandering a little, which is what shows an eye how the
// ground rises and falls round a bank; and the dusky stripe tires leave along a line, as on the slickrock at Moab. Colors a corner of the ground, looks only.
import { Color } from 'three';

const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 977, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ease(x - i), v = ease(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
// [color, how thick (m)], from the bottom up, over and over.
const BEDS = [[0xdba071, 0.9], [0xeccda0, 0.35], [0xd08f66, 0.75], [0xbf7657, 0.3], [0xe0ac7e, 0.8], [0xf0d8b2, 0.3], [0xd89c74, 0.6], [0xb86d55, 0.25]].map(([c, t]) => [new Color(c), t]);
const THICK = BEDS.reduce((a, b) => a + b[1], 0), SOFT = 0.12, RUBBER = new Color(0x6f5145), TRACK = 0.62;
// gap: how far it is to the nearest tread's edge, less than nothing on one. k: how much of it shows.
export function sandstone(x, z, y, gap, out, k = 1) {
  let h = y + 1.3 * noise(x / 31, z / 31) + 0.35 * noise(x / 9 + 7, z / 9) + 0.012 * x; h = ((h % THICK) + THICK) % THICK;
  let i = 0; while (i < BEDS.length - 1 && h >= BEDS[i][1]) h -= BEDS[i++][1];
  const [a, thick] = BEDS[i], b = BEDS[(i + 1) % BEDS.length][0], t = 0.5 * ease((h - thick + SOFT) / SOFT) ;
  const r = mix(a.r, b.r, t), g = mix(a.g, b.g, t), bl = mix(a.b, b.b, t), w = 0.8 * k;
  out.r = mix(out.r, r, w); out.g = mix(out.g, g, w); out.b = mix(out.b, bl, w);
  if (gap < 0.5) out.lerp(RUBBER, TRACK * k * ease((0.5 - gap) / 0.9));
  return out;
}
