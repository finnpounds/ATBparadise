// Where what you can do still has room to grow, on the map (docs/story-mode.md, "Small trees on the map"). Finn, 2026-12-29: "On the map for missions, there should be place to go if there's still like disc golf quests or other types
// of quests you can use to build your skill tree up, and that should just like kind of like become obvious at some point in the story when you set it free." A line in the missions for each branch of the big tree somebody will
// teach you more of, and one for each small tree that is open and not all lit, at a place on this island to do it. Nothing the story hasn't opened is said to be there. The places are the lessons' own (treespot.js) and the
// small trees' (KEEPERS). No drawing here: main.js puts them on the maps. Whatever else grows a tree (a quest with `grow` on its line) gets the same mark.
import { BOUGHS, SKILL, looks, learning } from '../skills.js';
import { openTrees, treeOf, lit, soFar, aheadOf } from '../thingtrees.js';
import { MAP_ID } from '../maps.js';
import { placeFor, TREE } from '../treespot.js';
import { SPAWN } from '../world.js';
import { label } from '../pad.js';
import { TEACH } from './learn.js';
import { KEEPERS, SIDES } from './sidelist.js';
import { GROW } from './words.js';

// The mark of each branch of the big tree; the small trees have their own.
export const LOOK = { riding: ['🚵', '#e0722e'], bikes: ['🔧', '#8a8f98'], tricks: ['🤸', '#d8567f'], camp: ['⛺', '#a16207'], aim: ['🥏', '#a78bfa'], slow: ['🍂', '#c8862e'], air: ['🎣', '#4f9f78'], kendama: ['🪀', '#e05a5a'] };
// Where on the land a skill of a small tree is best done: one of treespot.js's kinds of place. One that isn't here can be done anywhere, or only where somebody shows it (keepers.js), and has no line; but a board and a horse are at the place their tree grows (HOME).
export const WHERE = {
  bike: { ride: 'sprint', man: 'path', bar: 'jump', tail: 'jump', spin: 'jump', over: 'jump', air: 'roll', hop2: 'jump', flip: 'jump', wheelie: 'path', manual: 'path', line: 'path', fast: 'sprint', skim: 'sprint' },
  disc: { throw: 'disc', putt: 'disc', fore: 'disc', round: 'disc', long: 'disc', arm1: 'disc', arm2: 'disc', arm3: 'disc' },
  rod: { one: 'water', kinds: 'water', fly: 'water', lamp: 'water', five: 'water', big: 'water', night: 'water' },
  wing: { fly: 'launch', far: 'launch', five: 'launch', mile: 'launch', roll: 'launch', long: 'launch' },
  sling: { can: 'range', far: 'range', warp: 'range', row: 'range', farther: 'range', many: 'range', eight: 'range' },
  ken: Object.fromEntries(treeOf('ken').skills.map(q => [q.id, 'kendama'])),
  horse: { trick: 'jump', cloud: 'jump', far: 'jump' },
  you: { bones: 'jump', run: 'jump' },
};
const HOME = ['board', 'horse'];
const LINES = Object.fromEntries([...Object.values(SIDES).flat().map(q => [q.id, q.grow]), ...Object.values(KEEPERS).flat().map(k => [k.id, k.tree])]);
export const growsOf = id => LINES[id];                 // what a quest or a keeper grows, if anything
export const markOf = id => LOOK[id] ?? (t => t && [t.icon, t.color])(treeOf(id));

// How main.js draws one on the maps: a small tree with the thing in its leaves.
export const mark = m => { const l = m.grow && markOf(m.grow); return l ? { shape: 'sapling', icon: l[0], color: l[1], kind: 'grow', pulse: m.pulse, guide: m.guide } : null; };

// The lines. from: [x, z], near where; why(skill): why it can't be learned, or ''. at(x, z): whether you can get there.
export function growing(state, { from: [x, z], why, reach = () => true }) {
  const out = [], on = learning(state)?.skill.bough.id, put = p => p && reach(p.x, p.z) ? { x: p.x, z: p.z } : null, spot = kind => put(placeFor({ at: kind }, x, z, state));
  for (const b of BOUGHS) {
    if (b.id === on) continue;                            // (the lesson you are on has its own line)
    const left = b.skills.filter(q => !looks(state, q) && !why(q)), far = q => { const p = spot(q.at); return p && !out.some(m => Math.hypot(m.at.x - p.x, m.at.z - p.z) < 25); }, q = left.find(far) ?? left.find(q => spot(q.at)); if (!q) continue;      // each somewhere of its own, where it can be
    out.push({ id: `grow:${b.id}`, grow: b.id, group: GROW.group, title: GROW.lesson(q.name, TEACH[b.id].who), note: GROW.left(b.name, left.length), at: spot(q.at), lesson: q.id });
  }
  for (const t of openTrees(state)) {
    const home = HOME.includes(t.id) && (KEEPERS[MAP_ID] ?? []).find(k => k.tree === t.id && !k.dry)?.at, at = q => WHERE[t.id]?.[q.id] && spot(WHERE[t.id][q.id]), next = t.skills.filter(q => !lit(state, t, q.id) && !aheadOf(state, t, q) && q.needs.every(n => lit(state, t, n))), q = next.find(at) ?? (home ? next[0] : null);
    if (q) out.push({ id: `grow:tree-${t.id}`, grow: t.id, group: GROW.group, title: q.say, note: GROW.tree(t.name, soFar(state, q)), at: at(q) ?? { x: home[0], z: home[1] } });
  }
  return out;
}
// All the missions as main.js lists them: each that grows something with its mark, and no line for a small tree somebody already has something for.
export const tidy = list => list.filter(m => !m.id.startsWith('grow:tree-') || !list.some(o => o !== m && o.grow === m.grow)).map(m => m.grow ? { ...m, mark: mark(m) } : m);
export const lessonOf = m => m.lesson ? SKILL[m.lesson] : null;

// Beside a free stretch (sides.js besides): nothing on the first evening, nor while the second day still has somewhere to be. Then, the first time, you notice; and from there on they are on the map. D.grown: the lines.
export const FIRST = 30, SHOWN = 45;                      // s of riding about before you notice, and how long the marks ring after (guesses)
const free = c => c.part !== 'dusk' && !(c.part === 'day' && c.step !== 'rest');
export function* mapped(D, { c, hush, keep }) {
  const { S, state, input } = D, home = TREE ?? SPAWN, from = [home.x, home.z], lines = () => growing(state, { from, why: q => window.school?.why(q) ?? 'no' });
  while (!free(c) || !window.school?.shows?.() || !openTrees(state).length || !lines().length) yield* S.wait(2);
  let ring = 0, was = null, at = -1;
  const show = () => { D.grown = () => { const now = performance.now(); if (now - at > 900) { at = now; was = lines(); if (ring > 0) { const m = D.me(), d = q => Math.hypot(q.at.x - m.x, q.at.z - m.z); let first = was[0]; for (const q of was) { q.pulse = true; if (d(q) < d(first)) first = q; } if (first) first.guide = true; } } return was; }; };
  if (state.things.mapped) return show();
  yield* S.wait(FIRST); yield* hush();
  state.things.mapped = 1; ring = SHOWN; show(); keep(); D.sound.page(); for (const l of GROW.said) yield* S.line(l);
  S.say(label(GROW.where[input.using] ?? GROW.where.keys), 7);
  while (ring > 0) ring -= yield;
}
