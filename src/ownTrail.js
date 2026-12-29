// A trail of your own making (Finn, 2026-12-28, of the drawn page: "keep going, your ideas here are all the right ones"): a kicker dug with a spade wherever you want it, a sign
// with your own words on it, and the branches that hang into the trails, which loppers cut back for good. Rules only: ownTrailMesh.js draws them, trailwork.js has the loppers' job.
// Kept with the map's trail work (state.trail). Every number is a guess, and nobody has felt the kickers yet.
import * as world from './world.js';

// ---- Kickers. len and h, m: a small one to pop off, a middling one, and one to think about. Shaped as a flagged jump is (world.js jumpHeight): up to a lip, a short deck, a long landing. ----
export const KICKERS = {
  pop:  { name: 'A small one', len: 7, h: 0.45, strokes: 14, says: 'about knee high. Good for a hop' },
  kick: { name: 'A proper kicker', len: 9.5, h: 0.75, strokes: 22, says: 'to the thigh, with a landing' },
  send: { name: 'A big one', len: 13, h: 1.15, strokes: 34, says: 'to the ribs. You will want some speed' },
};
export const MOST = 3, WIDE = 0.8;                  // how many of yours an island holds at once
const T = s => { const t = s.trail ??= {}; t.mine ??= []; t.signs ??= []; return t; };
export const kickers = s => T(s).mine;
const lay = o => { const K = KICKERS[o.k]; world.OWN_JUMPS.push([o.x, o.z, o.a, K.len, K.h, 'table', WIDE]); };
export function applyOwn(s) { world.OWN_JUMPS.length = 0; for (const o of kickers(s)) if (KICKERS[o.k]) lay(o); }
const HARD = ['water', 'road', 'mud', 'rock', 'slick', 'sand', 'ice', 'boards', 'brick'];
// Why one of kind k can't go at (x, z), ridden along `a`, or ''. on: what is laid on the land that a kicker would lie under or through (main.js knows the lifts and rails).
export function noKicker(s, k, x, z, a) {
  const K = KICKERS[k], fx = Math.sin(a), fz = Math.cos(a), H = world.height;
  if (kickers(s).length >= MOST) return `You have ${MOST} on this island already. Fill one in first`;
  if (Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 30) return 'Too near the edge of the map';
  if (kickers(s).some(o => Math.hypot(o.x - x, o.z - z) < 14)) return 'Too near another of yours';
  if (world.BUILDINGS.some(b => Math.hypot(b.x - x, b.z - z) < 14) || world.WORKSHOPS.some(w => Math.hypot(w.x - x, w.z - z) < 25)) return 'Not this close to a building';
  if ((world.JUMPS ?? []).some(j => Math.hypot(j[0] - x, j[1] - z) < j[3] / 2 + 8) || world.DIGS.some(d => Math.hypot(d.x - x, d.z - z) < 16)) return 'There is a jump here, or a place for one';
  for (let u = -K.len / 2 - 3; u <= K.len / 2 + 3; u += 0.8) for (let v = -2.4; v <= 2.4; v += 0.8) {
    const px = x + fx * u + fz * v, pz = z + fz * u - fx * v;
    if (world.blocked(px, pz) || world.rockUnder(px, pz)[1] > 0) return 'Something is in the way';
    if (HARD.includes(world.surfaceAt(px, pz))) return 'You can’t dig here';
    if (Math.abs(H(px + 0.8, pz) - H(px - 0.8, pz)) > 0.72 || Math.abs(H(px, pz + 0.8) - H(px, pz - 0.8)) > 0.72) return 'Too steep or too rough here';
  }
  const g = (H(x + fx * 6, z + fz * 6) - H(x - fx * 6, z - fz * 6)) / 12;
  if (g > 0.12) return 'That faces uphill. Turn round';
  if (g < -0.3) return 'Too steep to land on';
  // Ground kept level (a station's yard) flattens whatever is dug on it: heaped up for a moment, does it stand?
  const was = H(x, z); lay({ k, x, z, a }); const up = H(x, z) - was; world.OWN_JUMPS.pop();
  return up < K.h * 0.95 ? 'The ground here is kept level' : '';
}
export function digOne(s, k, x, z, a) { if (noKicker(s, k, x, z, a)) return null; const o = { k, x: +x.toFixed(2), z: +z.toFixed(2), a: +a.toFixed(3) }; kickers(s).push(o); lay(o); return o; }
export const kickerBy = (s, x, z, r = 7) => kickers(s).find(o => Math.hypot(o.x - x, o.z - z) < r) ?? null;
export function fillIn(s, o) { const i = kickers(s).indexOf(o); if (i < 0) return false; kickers(s).splice(i, 1); applyOwn(s); return true; }

// ---- Signs: a board on a post, and a line of your own. ----
export const SIGN = { long: 22, most: 6 };
export const signs = s => T(s).signs;
export const clean = t => String(t ?? '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, SIGN.long);
export function putSign(s, text, x, z, a) { const t = clean(text); if (!t || signs(s).length >= SIGN.most || !(s.pantry?.boards > 0)) return null; s.pantry.boards--; const o = { t, x: +x.toFixed(2), z: +z.toFixed(2), a: +a.toFixed(3) }; signs(s).push(o); return o; }
export const signBy = (s, x, z, r = 2.5) => signs(s).find(o => Math.hypot(o.x - x, o.z - z) < r) ?? null;
export function takeSign(s, o) { const i = signs(s).indexOf(o); if (i < 0) return false; signs(s).splice(i, 1); (s.pantry ??= {}).boards = (s.pantry.boards ?? 0) + 1; return true; }

// ---- Branches hanging into a trail: { x, z, a (along the trail), side, y (over the ground), trail }. No dice: every dirt trail through woods is walked, and each place far enough from
// the last and clear of the other work gets one. They are in nobody's way: they brush you, that is all. Laid last of all (layLimbs, in main.js and check.mjs): the trails' own lines
// move as they are opened out (world.js openTrails), and a branch goes where the trail is in the end. ----
const APART = 130, EACH = 14;
export const LIMBS = [];
export function layLimbs() {
  const out = [], far = (l, x, z, r) => (l ?? []).every(d => Math.hypot(d.x - x, d.z - z) > r);
  for (const p of world.PATHS) {
    if (p.surface !== 'dirt' || p.groomed || !p.name) continue;
    for (let i = 12; i < p.pts.length - 12 && out.length < 400; i += 6) {
      const x = p.pts[i], z = p.pts[i + 1], a = Math.atan2(p.pts[i + 4] - p.pts[i - 4], p.pts[i + 5] - p.pts[i - 3]), side = (i / 6) % 2 ? 1 : -1;
      if (!far(out, x, z, APART) || Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 40 || world.surfaceAt(x, z) !== 'dirt' || world.blocked(x, z)) continue;
      const q = [x + Math.cos(a) * side * (p.half + 1.6), z - Math.sin(a) * side * (p.half + 1.6)], w = world.surfaceAt(...q);
      if (!world.woodsAt(...q) || ['water', 'road', 'rock', 'slick', 'dirt', 'gravel'].includes(w) || Math.abs(world.height(...q) - world.height(x, z)) > 1 || !far(world.DEADFALL, x, z, 25) || !far(world.DIGS, x, z, 30) || !far(world.BUILDINGS, x, z, 40)
        || (world.JUMPS ?? []).some(j => Math.hypot(j[0] - x, j[1] - z) < j[3] / 2 + 18)) continue;
      out.push({ x, z, a, side, half: p.half, y: 1.25 + 0.35 * ((i * 7) % 5) / 4, trail: p.name });
    }
  }
  // Spread over the island: the same number of each stretch of the list.
  LIMBS.length = 0; LIMBS.push(...(out.length <= EACH ? out : Array.from({ length: EACH }, (_, i) => out[Math.floor(i * out.length / EACH)])));
  return LIMBS;
}
