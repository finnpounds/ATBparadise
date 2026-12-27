// The tool roll in Story mode, and what you can't mend yet (docs/story-mode.md). Finn, 2026-12-26: "picking up tools as you go, and they let you fix different things. maybe certain things unlock later
// when you have the tools to fix them. like it will say "requires ___, get one by ____"". Which tools there are, who has them and what they do are Claude's. No browser in here; bag.js draws it.
// Kept in the save, and with the rider (RIDER in saves.js): state.roll, the ids of the tools you have; state.wants, the ids of the jobs that have turned you away; state.eaten, what was in your pockets and isn't now.
import { MAPS } from '../maps.js';

// In the order of the loops on the roll. a: as it is asked for; by: what you do to be handed one, and map, where. Add at the end: a loop keeps its place.
export const TOOLS = [
  { id: 'hex', name: 'Three hex keys', a: 'hex keys', does: 'Loose bolts, brakes and signs.' },
  { id: 'pump', name: 'Pump and tire levers', a: 'a pump and tire levers', by: 'helping Mo', map: 'tutorial', does: 'Flats. Anybody’s, anywhere.' },
  { id: 'wrench', name: 'Authority wrenches', a: 'the Authority’s wrenches', by: 'helping Hal at the station', map: 'tutorial', does: 'Lifts, lamp posts and gates.' },
  { id: 'splice', name: 'Cable splicing kit', a: 'a splicing kit', by: 'helping Wendell at the lifts', map: 'wheelhouse', does: 'Lift cables, rope bridges and phone lines.' },
  { id: 'welder', name: 'Welder', a: 'a welder', by: 'helping Ferris at the ironworks', map: 'wheelhouse', does: 'Cracked iron. Drawbridges, railings, old gates.' },
  { id: 'press', name: 'Bearing press', a: 'a bearing press', by: 'helping the board crew', map: 'highflange', does: 'Anything that ought to spin.' },
  { id: 'winch', name: 'Come-along', a: 'a come-along', by: 'helping the anglers', map: 'bridges', does: 'Anything stuck. Boats, trees, a leaning hut.' },
  { id: 'bender', name: 'Tube bender', a: 'a tube bender', by: 'helping the framebuilder', map: 'fourwinds', does: 'Rails and hoops, and your own handlebars.' },
];
export const tool = id => TOOLS.find(t => t.id === id);
// The jobs that ask for a tool. at: where, by its name in places.js. An id is in people's saves: add, never rename.
export const LOCKS = {
  bridge: { name: 'The harbor drawbridge', tool: 'welder', map: 'tutorial' },
};

export const has = (state, id) => !!state.roll?.includes(id);
export const shut = (state, lock) => !has(state, LOCKS[lock].tool);
// The two lines, the same wherever something turns you away.
export const requires = lock => { const t = tool(LOCKS[lock].tool); return { name: LOCKS[lock].name, needs: `Requires ${t.a}.`, how: `Get one by ${t.by} on ${MAPS[t.map].name}.` }; };
// It turned you away: the empty loop on the roll knows about it from then on.
export function turnedAway(state, lock) { const w = state.wants ??= []; if (!w.includes(lock)) w.push(lock); return requires(lock); }
// A tool is yours. What it opens of the things that turned you away, by name, for whoever hands it over to say.
export function give(state, id) { const r = state.roll ??= []; if (!r.includes(id)) r.push(id); return waiting(state, id); }
export const waiting = (state, id) => (state.wants ?? []).filter(l => LOCKS[l]?.tool === id).map(l => LOCKS[l].name);
// What the roll says of a loop: a tool you have, one that something has asked for, or only a worn place in the canvas.
export function loop(state, t) {
  if (has(state, t.id)) return { have: true, name: t.name, words: t.does };
  const asked = (state.wants ?? []).find(l => LOCKS[l]?.tool === t.id);
  return asked ? { asked: true, name: LOCKS[asked].name, needs: requires(asked).needs, words: requires(asked).how } : { name: 'An empty loop', words: 'Something was kept here for a long time.' };
}
