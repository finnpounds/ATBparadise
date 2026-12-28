// More ways through the country (Finn, 2026-12-28: "the maps still could use a little more detail and world building, more trails, desire paths, etc"):
//   lines: new dirt trails through ground nothing had, linked bends with a bank round each and something to ride over where they run straight. Trails like any other: world.PATHS, a sprint each.
//   cuts:  short cuts worn by people who couldn't be bothered to go round. Not on any map, no sign; ride one from end to end and it is yours: its board goes up, and it is on your map.
//   spurs: the worn bit of grass from a trail to a landmark, a camp or a boat that nobody ever built a path to.
// wayspots/ says where they go, a file an island so that each loads only its own (tools/wayspots.mjs finds them). A line: `at` its points 2 m apart, dm, `y` their heights, cm, `jumps` as in world.js;
// a cut: `p` [x, z...], m, `saves` how much shorter than going round, m (0: over 400). Never find an island's again without need: a cut that moves is a new one to whoever had found it. Laid last of all, after the hobby towns (main.js, check.mjs), with no dice: a line clears the trees off its own tread, a cut goes round
// them, nothing else moves. Rules only: wayMesh.js draws the boards. The rider's own: state.ways { found: { 'map:name': 1 }, all: { map: 1 } }.
import { MAP_ID, MAPS, BARE } from './maps.js';
import { eased } from './hikes.js';
import * as US from './units.js';
import { quest } from './pay.js';
import { WALKS } from './outPlaces.js';

const HAS = ['paradise', 'ridgegap', 'bridges', 'fourwinds', 'tutorial', 'driftless', 'fellsisland', 'highland', 'redwood', 'volcano', 'strade', 'fattire', 'wheelhouse', 'homespoke', 'harvard', 'dropout', 'highflange'];
export const WAYS = HAS.includes(MAP_ID) ? (await import(`./wayspots/${MAP_ID}.js`)).default : null;

export const LINES = [], SHORT = [], SPURS = [];      // SHORT: { n, id, pts: [[x, z]...], parts, len, saves, box }
// Story mode has the footpaths and these too, but on Homespoke, where it borrows another story's scenes; the told stories were written without them.
export const IN_STORY = BARE && MAP_ID !== 'homespoke';
const HALF = 1.5, DRAWN = 0.82, REACH = 3, END = 3.5;             // m: half a line's tread, half a cut as drawn (hikes.js), how far off a cut you may stray, how near its end counts

export function layWays(world, W = WAYS) {
  if (!W || LINES.length || SHORT.length) return LINES;
  const before = world.CARVED.length;
  const keep = [...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.SIGHTS, ...world.DROP_SPOTS, ...world.WORKSHOPS].map(o => [o.x ?? o[0], o.z ?? o[1]]);
  world.carveRock(W.lines.map(({ name, at, y }) => ({ name, keep, surface: 'dirt', half: HALF, pts: y.map((_, i) => [at[2 * i] / 10, at[2 * i + 1] / 10]), T: y.map(v => v / 100) })));
  LINES.push(...world.CARVED.slice(before));
  world.addFills({ jumps: W.lines.flatMap(l => l.jumps), sprints: LINES.map(({ name, pts }) => ({ name: `${name} run`, trail: name, at: pts[4], length: 2 * (pts.length - 12) })) });
  const way = (n, p) => { const pts = eased(p).map(([x, z]) => [x, z]), xs = pts.map(q => q[0]), zs = pts.map(q => q[1]); let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return { n, id: `${MAP_ID}:${n}`, pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }], len, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }; };
  SHORT.push(...W.cuts.map(c => ({ ...way(c.n, c.p), saves: c.saves }))); SPURS.push(...[...W.spurs, ...WALKS[MAP_ID] ?? []].map(p => way('', p)));
  world.treadHikes([...SHORT, ...SPURS]);
  return LINES;
}
// As the ground is drawn with them (groundlook.js).
export const wayTreads = () => [...SHORT, ...SPURS].map(w => ({ surface: 'dirt', half: DRAWN, pts: w.pts.flat() }));

// Which short cuts you have ridden, walked or trotted from one end to the other, either way.
export function createWays({ state, toast, earn, save, sound }) {
  const S = () => { const s = state.ways ??= {}; s.found ??= {}; s.all ??= {}; return s; }, has = w => !!state.ways?.found?.[w.id];
  let on = null, wait = 0;                                        // the one you are on: { w, to: the end you are going to, at: how far along you are }
  const near = (w, x, z, from = 0, to = w.pts.length - 1) => { let b = [1e9, 0]; for (let i = Math.max(0, from); i <= Math.min(w.pts.length - 1, to); i++) { const d = Math.hypot(w.pts[i][0] - x, w.pts[i][1] - z); if (d < b[0]) b = [d, i]; } return b; };
  function found(w) {
    const s = S(); s.found[w.id] = 1; const n = SHORT.filter(has).length, last = n === SHORT.length && !s.all[MAP_ID]; if (last) s.all[MAP_ID] = 1;
    sound.pickup?.();
    earn(quest(last ? 11 : 1), `${w.n}: ${US.feet(w.len)}${w.saves ? ` instead of ${US.feet(w.len + w.saves)}` : ', and a long way round without it'}. ${last ? `That is every short cut on ${MAPS[MAP_ID].name}.` : `${n} of ${SHORT.length} short cuts on this island.`}`);
    save();
  }
  return {
    has, count: () => [SHORT.filter(has).length, SHORT.length],
    frame(dt, x, z) {
      if (on) {
        const [d, i] = near(on.w, x, z, on.at - 3, on.at + 3); if (d > REACH) { on = null; return; }
        on.at = i; const e = on.w.pts[on.to]; if (Math.hypot(e[0] - x, e[1] - z) < END && Math.abs(i - on.to) < 3) { const { w } = on; on = null; wait = 1; if (!has(w)) found(w); }
        return;
      }
      if ((wait -= dt) > 0) return; wait = 0.1;
      for (const w of SHORT) {
        const [x0, x1, z0, z1] = w.box; if (has(w) || x < x0 - END || x > x1 + END || z < z0 - END || z > z1 + END) continue;
        const n = w.pts.length - 1; for (const [a, b] of [[0, n], [n, 0]]) if (Math.hypot(w.pts[a][0] - x, w.pts[a][1] - z) < END) { on = { w, to: b, at: a }; return; }
      }
    },
  };
}
