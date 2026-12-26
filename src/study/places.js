// Where Independent Study happens (meters; face is a heading, 0 along +z, away from a wall or a door). The Harvard Square island says where its own places
// are (MAP.places.study, made by its tool), so nothing here has to follow when a street moves (but `green`, the open grass April wants, found here). On Four Winds they stand in, for trying a scene before that island was up.
import { STUDY } from '../world.js';
import { MAP_ID } from '../maps.js';
import { PIT } from '../city.js';

const avenue = (x0, x1, z = 0, n = 12) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z]);
const STANDIN = {
  kiosk: { x: -32, z: 12, face: Math.PI }, chess: { x: -60, z: 9.4, face: 0 }, yard: { x: 63, z: -236, face: 0 }, statue: { x: 0, z: -40, face: 0 }, library: { x: 62, z: -8, face: 0 }, cellarwall: { x: 62, z: -8, face: 0 },
  dorm: { x: -20.5, z: -10.2, face: 0 }, registrar: { x: 40.5, z: 11.4, face: Math.PI }, lawn: { x: 143.6, z: 339.7, face: 0 }, green: { x: 143.6, z: 339.7, face: 0 }, footbridge: { x: 138, z: 382, face: 0 }, halldoor: { x: -18, z: -62, face: 0 }, woods: { x: -190, z: 140, face: 0.6 }, roadend: { x: -731, z: 1056, face: 1.2 },
  cross: { route: avenue(60, -150) }, home: { route: avenue(200, 4) }, fetch: { route: avenue(-10, 240, 0, 14) }, river: { route: avenue(-240, 235, 0, 26) }, rowing: null,
  hallstreet: { route: [[2, -4], [0, -14], [0, -60], [0, -94], [0, -128], [0, -160], [0, -196], [4.9, -203.4], [19.8, -213.6], [39.6, -227.1], [57, -239]] },
  round: { route: avenue(-150, 60) }, pit: { x: -32, z: 12, face: 0 },
  track: { route: [...avenue(-200, -10), [0, -12], [0, -60], [0, -94]] }, rush: { route: avenue(240, 45, 0, 14) }, longway: { route: avenue(-240, 235, 0, 26) },
};
// The island's ways are whole streets; a scene wants only the end of some of them (m: how many meters), and the race is rowed toward the footbridge.
const last = (p, m) => { let i = p.route.length - 1; for (let d = 0; i > 0 && d < m; i--) d += Math.hypot(p.route[i][0] - p.route[i - 1][0], p.route[i][1] - p.route[i - 1][1]); return { ...p, route: p.route.slice(i) }; };
const out = (p, m) => ({ ...p, x: p.x + Math.sin(p.face) * m, z: p.z + Math.cos(p.face) * m });   // the dorm has a fence before it: its scenes are this side of that
// A way that turns into a side path and comes straight back out of it goes past instead.
const past = p => { const r = [...p.route]; for (let i = 0; i < r.length; i++) for (let j = Math.min(r.length - 1, i + 16); j > i + 1; j--) if (Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1]) < 5) { r.splice(i + 1, j - i - 1); break; } return { ...p, route: r }; };
// A way drawn too near the end of a fence or a trunk leans away from it: what stands at x, z, and how far to go round it.
const round = (p, x, z, dx, dz) => ({ ...p, route: p.route.map(([a, b]) => { const k = Math.max(0, 1 - Math.hypot(a - x, b - z) / 9); return [a + dx * k, b + dz * k]; }) });
const clear = (p, x, z, by) => { const r = p.route, near = r.map(([a, b], i) => Math.hypot(a - x, b - z) < 6.5 ? i : -1).filter(i => i >= 0); return { ...p, route: [...r.slice(0, near[0]), ...by, ...r.slice(near.at(-1) + 1)] }; };   // or goes round it by these points
// April's ride through the Square, off the Common's grass, through the Yard and out by its gate, past the chess to the rim of the Pit (found over the finished map by tools/harvard_ways.mjs's own search).
const ROUND = [[0, -214], [2.4, -204.3], [4.8, -194.7], [7.3, -185], [9.7, -175.3], [12.8, -171.2], [17.6, -168], [19.8, -163.6], [22.4, -154.4], [26.2, -145.3], [28.7, -135.7], [31.2, -126], [33.6, -116.4], [36.8, -109], [36.3, -98.3], [38.2, -93.8], [41.4, -91], [43.4, -88], [42.8, -80.5], [39.3, -70.7], [37.5, -60.8], [35, -51], [34.4, -42], [34.6, -37], [37.6, -32.4], [43.2, -23.7], [48.1, -15], [52.7, -6.2], [56.5, 3], [58.6, 11], [56.3, 19.5], [50.4, 27.6], [43.4, 34.6], [36.3, 41.2], [31.6, 41.4], [26.6, 40.7], [21.8, 39], [18, 34], [15, 29]];
const own = STUDY && { ...STUDY, rowing: null, green: { x: 12, z: -214, face: 4.71 }, round: { route: ROUND }, pit: { x: PIT.x, z: PIT.z, face: 0.55 }, dorm: out(STUDY.dorm, 2.6), cellarwall: out(STUDY.cellarwall, -3.4), fetch: clear(last(STUDY.fetch, 480), 110, 472, [[110.5, 467], [113.5, 469], [115, 472], [113.5, 475], [110, 476.5]]), hallstreet: last(STUDY.hallstreet, 480), home: last(STUDY.home, 230), track: clear(last(STUDY.track, 270), 140, -19, [[137.4, -24.6], [137, -20.5], [137.6, -17], [141, -15.2], [144.5, -14.5]]), rush: past(STUDY.rush), cross: past(STUDY.cross), longway: round(past(STUDY.longway), -38, -796, 1.8, 1.8), river: last({ ...STUDY.river, route: [...STUDY.river.route].reverse() }, 385) };
export const STUDY_PLACES = { [MAP_ID]: { ...STANDIN, ...own } };
for (const p of Object.values(STUDY_PLACES)) p.gate = p.kiosk;
