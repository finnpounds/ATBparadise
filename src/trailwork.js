// Trail work (Finn, 2026-12-19: "Trail work is phenomenal"): saw out deadfall lying across a trail, armour a mud hole
// with flat stone, dig a jump where the trail has a good straight run. Each job is done by hand, a stroke at a time,
// with a tool bought at any workshop; each pays a few caps once and stays done (state.trail). The places are in
// world.js (DEADFALL, MUD, DIGS); this file is the rules. No rendering; activities.js does the work, main.js draws it.
import * as world from './world.js';
import { DRAWS, freeDraw } from './drawbridges.js';
import { quest } from './pay.js';
import { LIMBS, applyOwn } from './ownTrail.js';

// The tools, sold with the supplies at every workshop. One of each does for good.
export const TOOLS = {
  saw: { name: 'Silky Pocketboy folding saw', price: 8, note: 'Saws out deadfall lying across a trail' },
  mcleod: { name: 'McLeod', price: 12, note: 'A trail crew’s rake and hoe in one: armours mud holes with stone and digs jumps' },
  hammer: { name: 'Estwing framing hammer', price: 9, note: 'And a pouch of nails: puts new planks on a broken bridge' },
  wrench: { name: 'Bahco adjustable wrench', price: 9, note: 'The big one, with a tin of grease: frees the machinery of a stuck drawbridge' },
  // Not for a trail job: carried on foot (the bag's Axe tile, or the hotbar), it fells a tree for firewood (camp.js, activities.js).
  axe: { name: 'Gränsfors Bruk Small Forest Axe', price: 10, note: 'Carried on foot: walk up to a tree, R2 or a click, and fell it for firewood' },
  // For a trail of your own (ownTrail.js, 2026-12-28).
  loppers: { name: 'Pair of long loppers', price: 7, note: 'Cut back what hangs into a trail, and it stays cut' },
  hatchet: { name: 'Splitting hatchet', price: 11, note: 'Splits the dead wood you pick up: your fires burn bigger and last till morning, and more sticks come home each time' },
  spade: { name: 'Digging spade', price: 8, note: 'On foot, from the bag: a kicker of your own, where you want it. Three to an island, and you can fill them in' },
};
// Each kind of job: the tool it takes, how many strokes, what it pays, and the words for it.
export const JOBS = {
  deadfall: { tool: 'saw', strokes: 16, pay: quest(3), verb: 'saw out the deadfall', doing: 'Sawing', done: 'Deadfall cleared', icon: '🪵' },
  mud: { tool: 'mcleod', strokes: 22, pay: quest(2), verb: 'armour the mud hole', doing: 'Laying stone', done: 'Mud hole armoured', icon: '🪨' },
  dig: { tool: 'mcleod', strokes: 36, pay: quest(5), verb: 'dig a jump', doing: 'Digging', done: 'Jump dug', icon: '⛏️' },
  // More digging (Finn, 2026-12-20: "Digging missions ... adding berms and logs and cool features on trails"): a banked turn
  // on a flagged bend, and three rollers to pump on a flagged straight.
  berm: { tool: 'mcleod', strokes: 30, pay: quest(5), verb: 'build a berm', doing: 'Shaping the berm', done: 'Berm built', icon: '⛏️' },
  rollers: { tool: 'mcleod', strokes: 26, pay: quest(4), verb: 'dig three rollers', doing: 'Digging', done: 'Rollers dug', icon: '⛏️' },
  // A bridge over a gap with half its planks gone (Finn, 2026-12-22: "in the fix-it spirit of things, you should be able to repair bridges").
  bridge: { tool: 'hammer', strokes: 28, pay: quest(6), verb: 'mend the bridge', doing: 'Nailing planks', done: 'Bridge mended', icon: '🔨' },
  // A drawbridge that has stuck, up or down (drawbridges.js; Finn, 2026-12-22: "bridges that raise and lower").
  draw: { tool: 'wrench', strokes: 24, pay: quest(8), verb: 'free the drawbridge', doing: 'Freeing the gears', done: 'Drawbridge working', icon: '🔧' },
  limb: { tool: 'loppers', strokes: 7, pay: quest(1), verb: 'cut the branch back', doing: 'Cutting it back', done: 'Branch cut back', icon: '✂️' },
};
const LIST = { deadfall: world.DEADFALL, mud: world.MUD, dig: world.DIGS, berm: world.BERM_SPOTS, rollers: world.ROLL_SPOTS, bridge: world.CROSSINGS, draw: DRAWS, limb: LIMBS };
const KEY = { deadfall: 'cleared', mud: 'armoured', dig: 'dug', berm: 'bermed', rollers: 'rolled', bridge: 'bridged', draw: 'drawn', limb: 'lopped' };
const DO = { deadfall: world.clearDeadfall, mud: world.armourMud, dig: world.digJump, berm: world.buildBerm, rollers: world.digRollers, bridge: world.mendCrossing, draw: freeDraw, limb: () => {} };

// What has been done, by index into each list. An old save has none.
export function trailState(state) {
  state.trail ??= { cleared: [], armoured: [], dug: [] };
  for (const k of Object.values(KEY)) state.trail[k] ??= [];   // a save from before berms and rollers
  return state.trail;
}
export const isDone = (state, kind, i) => trailState(state)[KEY[kind]].includes(i);

// Puts the save's trail work into the world (on load).
export function applyTrailWork(state) {
  const t = trailState(state);
  for (const k in KEY) t[KEY[k]].forEach(i => DO[k](i));
  applyOwn(state);
}

// The job to hand at (x, z), not yet done: { kind, i, at: [x, z], trail }, or null. Deadfall within 4.5 m of where
// it crosses the trail; a mud hole from its edge; a jump's spot within 7 m of the middle of the run.
export function jobHere(state, x, z) {
  let best = null, far = Infinity;
  const consider = (kind, i, px, pz, reach, trail) => {
    const d = Math.hypot(px - x, pz - z);
    if (d < reach && d < far && !isDone(state, kind, i)) { far = d; best = { kind, i, at: [px, pz], trail }; }
  };
  world.DEADFALL.forEach((d, i) => consider('deadfall', i, d.x, d.z, 4.5, d.trail));
  world.MUD.forEach((m, i) => consider('mud', i, m.x, m.z, m.r + 1.5, m.trail));
  world.DIGS.forEach((g, i) => consider('dig', i, g.x, g.z, 7, g.trail));
  world.BERM_SPOTS.forEach((g, i) => consider('berm', i, g.x, g.z, 7, g.trail));
  world.ROLL_SPOTS.forEach((g, i) => consider('rollers', i, g.x, g.z, 7, g.trail));
  if (state.tools?.loppers) LIMBS.forEach((l, i) => consider('limb', i, l.x, l.z, 3.5, l.trail));      // only asked of somebody who has them
  world.CROSSINGS.forEach((c, i) => { if (c.broken && !c.order) for (const lip of [c.a, c.b]) consider('bridge', i, ...lip, 5, c.name); });   // from either side
  DRAWS.forEach((D, i) => { if (D.stuck && !D.id) for (const u of D.gates) consider('draw', i, D.br.a[0] + Math.sin(D.br.heading) * u, D.br.a[1] + Math.cos(D.br.heading) * u, 7, D.name); });   // at either barrier
  return best;
}

// Every job still to do here, wherever it is: [{ kind, i, x, z }]. What the story asks for is cut down to these (story.js).
export function openJobs(state) {
  const out = [], add = (kind, i, x, z) => { if (!isDone(state, kind, i)) out.push({ kind, i, x, z }); };
  for (const kind of ['deadfall', 'mud', 'dig', 'berm', 'rollers']) LIST[kind].forEach((o, i) => add(kind, i, o.x, o.z));
  world.CROSSINGS.forEach((c, i) => { if (c.broken && !c.order) add('bridge', i, ...c.a); });
  DRAWS.forEach((D, i) => { if (D.stuck && !D.id) add('draw', i, D.br.a[0] + Math.sin(D.br.heading) * D.gates[0], D.br.a[1] + Math.cos(D.br.heading) * D.gates[0]); });
  return out;
}

// The job finished: into the save and the world. Returns the caps it pays.
export function finishJob(state, { kind, i }) {
  if (isDone(state, kind, i)) return 0;
  trailState(state)[KEY[kind]].push(i);
  if (kind === 'draw') freeDraw(i, true); else DO[kind](i);
  return JOBS[kind].pay;
}

export const hasTool = (state, kind) => !!state.tools?.[JOBS[kind].tool];
export function buyTool(state, id) {
  const t = TOOLS[id];
  if (!t || state.tools?.[id] || state.caps < t.price) return false;
  state.caps -= t.price;
  (state.tools ??= {})[id] = true;
  return true;
}

// How much is done, for the Book tab: [done, of] for each kind.
export const tally = state => Object.fromEntries(Object.keys(JOBS).map(k => [k, [trailState(state)[KEY[k]].length, LIST[k].filter(o => o.broken !== false && !o.order).length]]));
