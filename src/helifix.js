// The helicopter in a story game (Finn, 2026-12-22: "you should have to fix it or explore some percentage of the island before being
// able to fix it and use it"): grounded until enough of the island's land has cleared on the full map (fog.js `share`), then mended at
// its pad, and it flies from then on. Outside a story game, and in one that has already flown it here, it is as it always was.
// state.glides.fixed (the map's save) is all that is kept; `looked` and `told` are whether you have been told. No rendering.
import { HELIPAD, blocked, surfaceAt, height } from './world.js';
import { MAP_ID } from './maps.js';
import { story } from './loot.js';
import { quest } from './pay.js';

// How much of an island it takes: a third. The Big Ring is four times the size of the others, so a fifth of it.
export const NEED = MAP_ID === 'fourwinds' ? 0.2 : 1 / 3;
export const PAY = quest(6);
export const JOB = { tool: 'wrench', strokes: 24, verb: 'fix the rotor', doing: 'Putting the rotor head right' };

// Second Best Day Ever finds it in a snowdrift (src/second/ch9.js): grounded while held, whatever the save says, and mended there, not by the map.
let held = false;
export const hold = on => { held = on; };
export const buried = () => held;
export const grounded = s => !!HELIPAD && (held || story(s) && !s.glides?.fixed && !s.glides?.heli);
export const ready = (s, share) => !held && grounded(s) && share >= NEED;
export const fix = s => { (s.glides ??= { n: 0, far: 0, long: 0, spot: 0 }).fixed = 1; };

// Called as the map loads, before anything of it is seen. An island you had been to before there was any fixing to do keeps its helicopter
// flying: the save can't say you had never used it, since being set down at a launch was not kept (Finn, 2026-12-23: "I'm back on
// wrenchberg and I can't use the heli anymore"). `rule`: this has been settled here.
export function settle(s) {
  if (!HELIPAD || s.glides?.rule) return;
  if (s.seen) fix(s);
  (s.glides ??= { n: 0, far: 0, long: 0, spot: 0 }).rule = 1;
}

// Whole percent, never saying it is enough a moment before it is.
export const percent = share => Math.floor(share * 100 + 1e-9);
export const needed = Math.ceil(NEED * 100 - 1e-9);
export const why = share => `The rotor head has shaken loose, and the flight chart in the cabin is blank but for where you've been: ${percent(share)}% of the island. Nobody flies off the edge of a chart. Get it to ${needed}% and it's worth the mending.`;

// Where you stand to mend it: beside the cabin, on whichever side is clear. spot: where it stands on its pad (flying.js), nose along heading.
export function standBy({ x, z, heading: h }) {
  const at = side => [x + 1.9 * side * Math.cos(h) + 0.3 * Math.sin(h), z - 1.9 * side * Math.sin(h) + 0.3 * Math.cos(h), h - side * Math.PI / 2];
  const clear = ([a, b]) => !blocked(a, b) && surfaceAt(a, b) !== 'water', level = ([a, b]) => Math.abs(height(a, b) - height(x, z));
  return [at(1), at(-1)].sort((a, b) => clear(b) - clear(a) || level(a) - level(b))[0];
}
