// A small skill tree for each thing you use (Finn, 2026-12-28: "skill trees for individual items"; "with enough horse progression you should
// unlock like a flaming steed"; "disc you should unlock teleport (maybe not after a ton of play)"). Rules only: thingview.js draws them, as a
// second page of the skill tree screen. The apple tree (skills.js) teaches and locks nothing; these are where something magic is unlocked.
//
// A tree is plain data, twelve skills at most: { id, name, icon, color, magic, skills: [{ id, name, say, needs, got, gives, unit }] }.
//   needs: the skills under it, which must be lit first. got(state): [have, need], read off the save, so what you have done already counts.
//   gives: what it unlocks, in a few words; most only lead on. magic: the id of the one at the top. unit: said after the numbers.
//   own: the thing itself says when this one is unlocked, so no card here.
// Earned by doing it, never bought. Explore only: hasTeleport and the like are open in the told stories, which don't come through here.
import { FT } from './units.js';
import { DISCS } from './gear.js';

const feet = m => Math.floor(m * FT + 0.5);
const times = (s, id) => s.skills?.n?.[id] ?? 0;                          // how often the apple tree has counted something done (skills.js)
const longest = s => feet(Math.max(0, ...Object.entries(s.fieldBest ?? {}).filter(([id]) => DISCS[id]).map(([, m]) => +m || 0), times(s, 'back') ? 45.7 : 0));

const DISC = { id: 'disc', name: 'Disc', icon: '🥏', color: '#a78bfa', magic: 'steer', skills: [
  { id: 'throw', name: 'A good throw', say: 'Throw a disc 100 ft', needs: [], got: s => [longest(s), 100], unit: 'ft' },
  { id: 'putt', name: 'Chains', say: 'Sink a putt from 30 ft or more, on any course', needs: ['throw'], got: s => [times(s, 'putt'), 1] },
  { id: 'warp', name: 'Teleport', say: 'Throw a disc 150 ft', needs: ['throw'], got: s => [longest(s), 150], unit: 'ft', gives: 'Throw it, and you are where it stops', how: (p, t) => `On foot with a disc in hand, ${p ? 'R1' : t ? 'Can' : 'X'} switches it on` },
  { id: 'fore', name: 'Forehand', say: 'Throw a forehand 120 ft, on any course', needs: ['throw'], got: s => [times(s, 'fore'), 1] },
  { id: 'round', name: 'A whole round', say: 'Play a disc golf course from the first hole to the last', needs: ['putt'], got: s => [s.discBest || Object.values(s.discCourses ?? {}).some(c => c?.discBest) ? 1 : 0, 1] },
  { id: 'long', name: 'All the way', say: 'Throw a disc 300 ft. A driver helps, and so does a hill', needs: ['fore'], got: s => [longest(s), 300], unit: 'ft' },
  { id: 'steer', name: 'Steer it in the air', say: 'Light the three under it', needs: ['round', 'warp', 'long'], got: () => [1, 1], gives: 'On teleport, the stick bends the disc as it flies, with you behind it', how: p => `Left and right to turn it, ${p ? 'up and down' : 'W and S'} to climb and dive` } ] };

export const TREES = [DISC];
export const treeOf = id => TREES.find(t => t.id === id);
const skillOf = (t, id) => t.skills.find(q => q.id === id);

export function lit(state, tree, id) {
  const t = typeof tree === 'string' ? treeOf(tree) : tree, q = t && skillOf(t, id);
  if (!q) return false;
  const [have, need] = q.got(state);
  return have >= need && q.needs.every(n => lit(state, t, n));
}
export const litCount = (state, t) => t.skills.filter(q => lit(state, t, q.id)).length;
// The next thing to do in a tree: the first skill not lit whose own needs are. Null when all of it is.
export const nextIn = (state, t) => t.skills.find(q => !lit(state, t, q.id) && q.needs.every(n => lit(state, t, n))) ?? null;
// How far along a skill is, in words: '120 of 150 ft', or '' where there is nothing to count.
export function soFar(state, q) {
  const [have, need] = q.got(state);
  return need > 1 ? `${Math.min(need, Math.floor(have)).toLocaleString('en-US')} of ${need.toLocaleString('en-US')}${q.unit ? ` ${q.unit}` : ''}` : '';
}

// What has been lit since last asked: [{ tree, skill }]. The first time, what a save already holds is only noted, not said one by one.
export function news(state) {
  const old = state.things, said = (state.things ??= { said: [] }).said, out = [];
  for (const t of TREES) for (const q of t.skills) {
    const key = `${t.id}.${q.id}`;
    if (said.includes(key) || !lit(state, t, q.id)) continue;
    said.push(key);
    if (old && !q.own) out.push({ tree: t, skill: q });
  }
  return out;
}

// Where each skill stands in its tree: { id: [x, row] }, x from -1 to 1 and row from 0 at the ground. Each row keeps the order of what it
// grows from; one alone in its row stands in the middle.
export function placed(t) {
  const row = id => { const n = skillOf(t, id).needs; return n.length ? 1 + Math.max(...n.map(row)) : 0; }, at = {}, rows = [];
  for (const q of t.skills) (rows[row(q.id)] ??= []).push(q);
  rows.forEach((list, r) => {
    const from = q => q.needs.reduce((a, n) => a + at[n][0], 0) / (q.needs.length || 1);
    const by = list.map((q, i) => ({ q, i, x: r ? from(q) : 0 })).sort((a, b) => a.x - b.x || a.i - b.i);
    const apart = by.every((o, i) => !i || o.x - by[i - 1].x > 0.4);
    by.forEach((o, i) => { at[o.q.id] = [by.length === 1 ? (r === rows.length - 1 ? 0 : o.x) : apart ? o.x : by.length === 2 ? i * 1.5 - 0.75 : i * 2 / (by.length - 1) - 1, r]; });
  });
  return { at, rows: rows.length };
}
