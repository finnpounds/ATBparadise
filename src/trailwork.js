// Trail work (Finn, 2026-12-19: "Trail work is phenomenal"): saw out deadfall lying across a trail, armour a mud hole
// with flat stone, dig a jump where the trail has a good straight run. Each job is done by hand, a stroke at a time,
// with a tool bought at any workshop; each pays a few caps once and stays done (state.trail). The places are in
// world.js (DEADFALL, MUD, DIGS); this file is the rules. No rendering; activities.js does the work, main.js draws it.
import * as world from './world.js';

// The tools, sold with the supplies at every workshop. One of each does for good.
export const TOOLS = {
  saw: { name: 'Silky Pocketboy folding saw', price: 8, note: 'Saws out deadfall lying across a trail' },
  mcleod: { name: 'McLeod', price: 12, note: 'A trail crew’s rake and hoe in one: armours mud holes with stone and digs jumps' },
};
// Each kind of job: the tool it takes, how many strokes, what it pays, and the words for it.
export const JOBS = {
  deadfall: { tool: 'saw', strokes: 16, pay: 3, verb: 'saw out the deadfall', doing: 'Sawing', done: 'Deadfall cleared', icon: '🪵' },
  mud: { tool: 'mcleod', strokes: 22, pay: 2, verb: 'armour the mud hole', doing: 'Laying stone', done: 'Mud hole armoured', icon: '🪨' },
  dig: { tool: 'mcleod', strokes: 36, pay: 5, verb: 'dig a jump', doing: 'Digging', done: 'Jump dug', icon: '⛏️' },
};
const LIST = { deadfall: world.DEADFALL, mud: world.MUD, dig: world.DIGS };
const KEY = { deadfall: 'cleared', mud: 'armoured', dig: 'dug' };

// What has been done, by index into each list. An old save has none.
export function trailState(state) {
  state.trail ??= { cleared: [], armoured: [], dug: [] };
  return state.trail;
}
export const isDone = (state, kind, i) => trailState(state)[KEY[kind]].includes(i);

// Puts the save's trail work into the world (on load).
export function applyTrailWork(state) {
  const t = trailState(state);
  t.cleared.forEach(world.clearDeadfall);
  t.armoured.forEach(world.armourMud);
  t.dug.forEach(world.digJump);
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
  return best;
}

// The job finished: into the save and the world. Returns the caps it pays.
export function finishJob(state, { kind, i }) {
  if (isDone(state, kind, i)) return 0;
  trailState(state)[KEY[kind]].push(i);
  ({ deadfall: world.clearDeadfall, mud: world.armourMud, dig: world.digJump })[kind](i);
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
export const tally = state => Object.fromEntries(Object.keys(JOBS).map(k => [k, [trailState(state)[KEY[k]].length, LIST[k].length]]));
