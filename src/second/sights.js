// What grows in front of the camera in the scenes of Second Best Day Ever is taken out before the ground is planted, in the story only (Finn, 2026-12-25:
// "when you watch the sun go down by the pond, there's a tree in the way of the view": a winterberry five feet in front of the lens). Only bushes and plants:
// a tree that has to go is world.js's business, since people ride into those. No browser in here.
// A line for each camera: where it stands and what it looks at, [x, z, x, z] in the map's own meters. A new scene with something in the way gets a line.
const LINES = {
  homespoke: [
    [367.1, 268, 354.1, 264.6],                                             // seven: kenlord9000 by the pond, from behind him on the bike
  ],
};
const NEAR = 7;   // m in front of the lens that are kept open, wider the farther out; past that a bush is part of the view
export function clearSights(world, map) {
  const lines = (LINES[map] ?? []).map(([x, z, tx, tz]) => { const d = Math.hypot(tx - x, tz - z); return { x, z, s: (tx - x) / d, c: (tz - z) / d, far: Math.min(NEAR, d * 0.7) }; });
  const inWay = ([x, z]) => lines.some(l => { const a = (x - l.x) * l.s + (z - l.z) * l.c, o = Math.abs((x - l.x) * l.c - (z - l.z) * l.s); return a > -0.8 && a < l.far && o < 1.3 + 0.5 * Math.max(0, a); });
  let gone = 0;
  for (const list of [world.PLANTS, world.BUSHES]) { let n = 0; for (const p of list) if (!inWay(p)) list[n++] = p; gone += list.length - n; list.length = n; }
  return gone;
}
