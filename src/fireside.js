// What you have for an evening by a fire: other stoves, a skillet and a stew pot, marshmallows, a pocket knife, a harmonica and a ukulele, and
// lights for the camp (Finn, 2026-12-28, of the drawn pages: "keep going, your ideas here are all the right ones"). Rules only, no drawing, so
// check.mjs runs them; firesideMesh.js draws them and activities.js has the seat they are used from. All the prices, times and effects are guesses.
const P = s => { const p = s.pantry ??= {}; p.snack ??= {}; p.meal ??= {}; s.now ??= {}; return p; };

// ---- Stoves. The first one you get is `state.stove`; which it is, and any since, is in the pantry (`stoves`, and `burner` for the one in use). A
// save from before there were kinds has the gas one. time: how long things take on it, against the gas one's. roar: how loud, 0 none.
export const STOVES = {
  gas:   { name: 'Gas stove', price: 18, time: 1, roar: 1 },
  can:   { name: 'Soda can stove', price: 3, time: 1.7, roar: 0, note: 'Cut from a can, and it burns a splash of alcohol. Slow, and it makes no sound at all' },
  twig:  { name: 'Twig stove', price: 12, time: 1.2, roar: 0.25, flame: true, note: 'Burns what lies about, so you can toast over it too. Under trees, or with wood in the bag, and not in the rain' },
  white: { name: 'White gas stove', price: 34, time: 0.5, roar: 2, note: 'It roars like a small jet, and everything is done in half the time' },
};
export const stovesOf = s => !s.stove ? [] : s.pantry?.stoves ?? ['gas'];
export const hasStove = (s, id) => stovesOf(s).includes(id);
export function giveStove(s, id) { const had = stovesOf(s); P(s).stoves = [...new Set([...had, id])]; s.stove = true; s.pantry.burner = id; }
export const burnerOf = s => { const l = stovesOf(s); return l.includes(s.pantry?.burner) ? s.pantry.burner : l[0] ?? null; };
// The one that will light here. Twigs want to be dry and near; when they are not, another you own is used, and with none it is null.
export function lights(s, { woods = true, rain = false } = {}) {
  const id = burnerOf(s);
  if (id !== 'twig' || !rain && (woods || s.wood > 0)) return id;
  return stovesOf(s).find(k => k !== 'twig') ?? null;
}

// ---- What goes on them. ----
export const PANS = {
  skillet: { name: 'Iron skillet', price: 14, note: 'Heavy. A fish done in it keeps you going half as long again' },
  stewpot: { name: 'Stew pot', price: 16, note: 'Two things from the bag make four bowls: one for you, and one each for whoever is there' },
};
export const BOWLS = 4;
// What goes into a stew, best first: a fish, then camp food; or null with less than two things. edible: what was picked that can go in (forage.js).
export function potLuck(s, edible = () => false) {
  const p = P(s), all = [...['fish', ...Object.keys(p.meal).filter(k => k !== 'fish')].map(id => [p.meal, id]), ...(p.forage ? Object.keys(p.forage).filter(edible).map(id => [p.forage, id]) : [])].filter(([box, id]) => box[id] > 0);
  const out = all.slice(0, 2);                      // two different things if there are, else two of one
  if (out.length === 1 && out[0][0][out[0][1]] > 1) out.push(out[0]);
  return out.length === 2 ? out : null;
}
// Made: one bowl is in your hand (snacks.js sets that), the rest go round to `folk` people and what is over is kept. How many were handed out.
export function stewOut(s, folk = 0) { const given = Math.min(BOWLS - 1, folk), kept = BOWLS - 1 - given; if (kept) P(s).snack.stew = (s.pantry.snack.stew ?? 0) + kept; return given; }

// ---- Marshmallows: held over the coals, going pale, gold, brown, then alight. Any of them makes a s'more. ----
export const SMORES = { n: 6, price: 4 };
export const TOAST = { gold: 6, brown: 9.5, fire: 11.5, burnt: 15 };     // s over a fire: gold from the first to the second, alight at the third, black at the last
// A forked stick you carved holds it steadier: longer in the gold.
export const toastAt = (t, fork = false) => { const more = fork ? 2.5 : 0; return t < TOAST.gold ? 'smorepale' : t < TOAST.brown + more ? 'smore' : 'smoreburnt'; };
export const alight = (t, fork = false) => t >= TOAST.fire + (fork ? 2.5 : 0);

// ---- The pocket knife: held to carve, as slowly as you like. s: seconds of carving. ----
export const KNIFE = { name: 'Pocket knife', price: 9, note: 'Sat down, it carves what lies about: a forked stick, a spoon, a small bird' };
export const CARVINGS = {
  fork:  { name: 'Forked stick', one: 'a forked stick', secs: 9, icon: '🥢', note: 'For toasting: a marshmallow stays gold longer on it' },
  spoon: { name: 'Wooden spoon', one: 'a spoon', secs: 16, icon: '🥄', note: 'What comes out of a pot keeps you going a quarter longer, eaten with it' },
  bird:  { name: 'Small bird', one: 'a small bird', secs: 24, icon: '🐦' },          // the bird of the island you are on: one of each
};
export const SPOON = 1.25;
export const carvedOf = s => P(s).carved ??= {};
export const hasCarved = (s, id) => !!s.pantry?.carved?.[id];
// Finished: true if it is a new one. isle: whose bird.
export function carve(s, id, isle = null) {
  const c = carvedOf(s);
  if (id === 'bird') { const l = c.birds ??= []; if (l.includes(isle)) return false; l.push(isle); return true; }
  const had = !!c[id]; c[id] = true; return !had;
}

// ---- Playing. Both are in G and hold no wrong note: the harmonica has eight notes of the pentatonic, the ukulele eight chords that belong together. ----
// Hz from semitones over the A at 440.
const hz = n => 440 * 2 ** (n / 12);
export const HARP = [-2, 0, 2, 5, 7, 10, 12, 14].map(hz);               // G4 A4 B4 D5 E5 G5 A5 B5
const CH = (name, l) => ({ name, notes: l.map(hz) });
// As fingered on a soprano (g C E A), so the first string is higher than the second.
export const CHORDS = [CH('G', [-2, -7, -2, 2]), CH('D', [0, -7, -3, 0]), CH('Em', [-2, -5, -2, 2]), CH('C', [-2, -9, -5, 3]), CH('Am', [0, -9, -5, 0]), CH('Bm', [2, -7, -3, 2]), CH('G7', [-2, -7, -4, 2]), CH('Cmaj7', [-2, -9, -5, 2])];
export const TUNES = {
  harp: { name: 'Harmonica', icon: '🎶', price: 11, keys: HARP.map((_, i) => String(i + 1)), note: 'In G. Eight notes, and none of them is wrong' },
  uke:  { name: 'Ukulele', icon: '🎸', price: 32, keys: CHORDS.map(c => c.name), note: 'Straps to anything. Eight chords that belong together' },
};
export const tunesOf = s => Object.keys(TUNES).filter(id => s.pantry?.tunes?.includes(id));
export function giveTune(s, id) { const l = P(s).tunes ??= []; if (!l.includes(id)) l.push(id); }
// Which of the eight the stick is held toward, up first and round to the right; -1 in the middle.
export const toward = (x, y) => Math.hypot(x, y) < 0.45 ? -1 : (Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8;
// Somebody joins in once you have played JOIN of them, and then answers about half of what you play: a note that goes with it, a little after. dice: 0 to 1.
export const JOIN = 7;
export function answer(what, i, dice) {
  if (dice > 0.55) return null;
  const at = 0.28 + 0.3 * dice;
  if (what === 'uke') { const n = CHORDS[i].notes; return { at, hz: n[Math.floor(dice * 97) % n.length] * 2 }; }
  return { at, hz: HARP[Math.max(0, Math.min(7, i + (dice < 0.28 ? 2 : -2)))] / (i > 4 ? 2 : 1) };
}

// ---- Lights for the camp (pitch.js puts them down). reach: how much ground they light, against the first one's. ----
export const LAMPS = {
  lantern: { name: 'Lantern', reach: 1 },
  candle:  { name: 'Candle lantern', price: 6, reach: 0.7, note: 'A small warm light. It moves when the air does' },
  gaslamp: { name: 'Gas lantern', price: 22, reach: 2.1, note: 'White and bright: it lights the whole camp' },
};
export const STRING = { name: 'String lights', price: 12, note: 'Two poles and nine small bulbs, over wherever you sit' };
export const lampsOf = s => ['lantern', ...(s.pantry?.lamps ?? []).filter(k => LAMPS[k])];
export const lampOf = s => lampsOf(s).includes(s.pantry?.lamp) ? s.pantry.lamp : 'lantern';
export function giveLamp(s, id) { const l = P(s).lamps ??= []; if (!l.includes(id)) l.push(id); if (LAMPS[id]) s.pantry.lamp = id; }
export const hasString = s => !!s.pantry?.lamps?.includes('string');

// What the corner store sells of it (snacks.js STORE).
export const FIRESIDE_STORE = [
  ...['can', 'twig', 'white'].map(id => ({ key: `stove.${id}`, group: 'Stoves and pans', name: STOVES[id].name, note: STOVES[id].note, price: STOVES[id].price, once: s => hasStove(s, id), give: s => giveStove(s, id) })),
  ...Object.entries(PANS).map(([id, k]) => ({ key: id, group: 'Stoves and pans', name: k.name, note: k.note, price: k.price, once: s => s.pantry?.[id], give: s => { P(s)[id] = true; } })),
  ...['candle', 'gaslamp'].map(id => ({ key: `lamp.${id}`, group: 'Lights for the camp', name: LAMPS[id].name, note: LAMPS[id].note, price: LAMPS[id].price, once: s => lampsOf(s).includes(id), give: s => giveLamp(s, id) })),
  { key: 'string', group: 'Lights for the camp', name: STRING.name, note: STRING.note, price: STRING.price, once: hasString, give: s => giveLamp(s, 'string') },
  { key: 'smores', group: 'For the evening', name: "S'mores for six", note: `Marshmallows, chocolate and crackers: ${SMORES.n}, toasted yourself over any fire`, price: SMORES.price, give: s => { P(s).smores = (s.pantry.smores ?? 0) + SMORES.n; } },
  { key: 'knife', group: 'For the evening', name: KNIFE.name, note: KNIFE.note, price: KNIFE.price, once: s => s.pantry?.knife, give: s => { P(s).knife = true; } },
  ...Object.entries(TUNES).map(([id, k]) => ({ key: `tune.${id}`, group: 'For the evening', name: k.name, note: k.note, price: k.price, once: s => s.pantry?.tunes?.includes(id), give: s => giveTune(s, id) })),
];
