// Last Chair, the ski town on Wrenchberg (Finn, 2026-12-26: "the islands that go deep on the different hobbies should have all sorts of assets that are specific to the hobby ...
// skiing town ... all with their own fun architecture styles and quirky npc's"). Where everything in it stands, what stops a bike or a walker, who lives there and what they say.
// No rendering: lastchairMesh.js draws it, lastchairTown.js puts it up and works it. docs/ski-town.md.
//
// It stands on the open, level field at the north junction, between the four lifts that meet there and off every run and trail. `layLastChair()` (main.js and check.mjs, with the marinas,
// after everything else, no dice) adds only its own boxes and its one floor, so nothing placed before it moved. Metres; a heading of 0 looks along +z, Math.PI up the mountain.
import * as world from './world.js';
import { MAP_ID } from './maps.js';

export const HERE = MAP_ID === 'wheelhouse', NAME = 'Last Chair';
const UP = Math.PI, EAST = Math.PI / 2, WEST = -Math.PI / 2;
// Each place: its middle, the way its front looks, how wide and deep. The two wax sheds are the same shed.
export const PLACES = {
  bar: { x: 58.5, z: -411.5, a: UP, w: 11, d: 8.5 }, inge: { x: 48.4, z: -412.6, a: UP, w: 3.6, d: 4.2 }, tuva: { x: 68.6, z: -412.6, a: UP, w: 3.6, d: 4.2 },
  hut: { x: 87, z: -421, a: WEST, w: 6, d: 5 }, boots: { x: 50, z: -424, a: EAST, w: 6.4, d: 4.6 }, mug: { x: 50.5, z: -432.5, a: EAST, w: 2.7, d: 2.7 }, ropes: { x: 53.5, z: -441, a: 1.97, w: 4.4, d: 3.2 },
  groomer: { x: 79, z: -418.5, a: WEST, w: 3.2, d: 6.4 }, stop: { x: 78.6, z: -421.3, a: UP, w: 1.8, d: 0.5 }, fire: { x: 70, z: -428, a: 0 },
  map: { x: 61, z: -438, a: 0.73, w: 3.2, d: 0.3 }, gloves: { x: 63.6, z: -421.6, a: 2.4 }, stake: { x: 76.5, z: -437, a: 0 },
  cabin1: { x: 14.5, z: -434, a: EAST, w: 4, d: 5 }, cabin2: { x: 20.5, z: -427, a: 1.9, w: 4, d: 5 }, cabin3: { x: 13, z: -420.5, a: 1.25, w: 4, d: 5 },
};
// The rope tow along the main street, which is level. pace: metres a second.
export const TOW = { from: [24, -434.5], to: [45.5, -434.5], a: EAST, pace: 2.6 };
export const RUN_WAY = 1.96;                             // from the fire, up the East Run
export const FIRE = { x: 70, z: -428, r: 2.7 };
export const put = (P, u, v) => [P.x + Math.cos(P.a) * u + Math.sin(P.a) * v, P.z - Math.sin(P.a) * u + Math.cos(P.a) * v];

// ---- Where to sit: { x, z, y over the ground, a, n }. Four old lift chairs round the fire, with a gap to see up the run through.
export const SEATS = [];
{
  for (let i = 0; i < 4; i++) { const h = RUN_WAY + Math.PI / 4 + i * Math.PI / 2; for (const e of [-0.31, 0.31]) SEATS.push({ x: FIRE.x + Math.sin(h) * FIRE.r + Math.cos(h) * e, z: FIRE.z + Math.cos(h) * FIRE.r - Math.sin(h) * e, y: 0.46, a: h + Math.PI, n: 'the fire at Last Chair', k: 'fire' }); }
  const sit = (P, u, v, y, a, n, k) => { const [x, z] = put(P, u, v); SEATS.push({ x, z, y, a: P.a + a, n, k }); };
  for (const u of [-1.71, -1.09, 1.09, 1.71]) sit(PLACES.bar, u, 5.3, 0.62, Math.PI, 'the bar', 'bar');
  for (const u of [-1.9, -0.7, 0.7, 1.9]) sit(PLACES.boots, u, -1.05, 0.6, 0, 'the boot room', 'boots');
  for (const u of [-0.45, 0.45]) sit(PLACES.stop, u, 0, 0.46, 0, 'the bus stop', 'stop');
  for (const u of [3.75, 4.55]) sit(PLACES.hut, u, 2.4, 0.46, 0, 'the ski hut', 'hut');
}
const spot = (P, u, v, a, more) => { const [x, z] = put(P, u, v); return { x, z, a: P.a + a, ...more }; };
// ---- Named spots, for stories: where to stand (x, z) and which way that looks (a).
export const SPOTS = {
  fire: { x: FIRE.x, z: FIRE.z, a: RUN_WAY, seats: SEATS.filter(s => s.k === 'fire') },
  hutDoor: spot(PLACES.hut, 0, 3.3, 0), frank: spot(PLACES.hut, -1.6, 4.4, 0), hutRack: spot(PLACES.hut, 1.9, 3.4, Math.PI), lend: spot(PLACES.hut, -1.45, 3.5, Math.PI),
  ropes: spot(PLACES.ropes, 0, 5, Math.PI), splice: spot(PLACES.ropes, 0.65, 3.6, Math.PI), wendell: spot(PLACES.ropes, -0.6, 3.6, Math.PI),
  bar: spot(PLACES.bar, 0, 5.6, Math.PI), inge: spot(PLACES.inge, 0, 3.3, Math.PI), tuva: spot(PLACES.tuva, 0, 3.3, Math.PI), boots: spot(PLACES.boots, 0, 3.4, Math.PI), mug: spot(PLACES.mug, 0, 2.5, Math.PI),
  stop: spot(PLACES.stop, 0, 1, 0), map: spot(PLACES.map, 0, 1.8, Math.PI), gloves: spot(PLACES.gloves, 0, 1.3, Math.PI), tow: { x: TOW.from[0] - 1.2, z: TOW.from[1], a: TOW.a },
};

// ---- What is solid of each, in its own frame: { x, z, w, d, h }.
const box = (x, z, w, d, h) => ({ x, z, w, d, h });
const CABIN = [box(0, 0, 4.2, 5, 3), box(1.2, 2.9, 0.5, 0.5, 2)], SHED = [box(0, 0, 3.8, 4.2, 3), box(0, 2.35, 1.7, 0.5, 1.1)];
export const SOLID = {
  bar: [box(0, 0, 11.3, 8.5, 6), box(0, 4.45, 6.2, 0.4, 1.15), box(-5.1, 5.2, 1.1, 1.9, 2), box(5.1, 5.2, 1.1, 1.9, 2)], inge: SHED, tuva: SHED,
  hut: [box(0, 0, 6.3, 5, 4), box(1.95, 2.85, 1.7, 0.5, 1.6), box(-1.45, 2.65, 1.5, 0.3, 1.1), box(4.15, 2.2, 1.5, 0.4, 0.5)],
  boots: [box(0, -2.15, 6.4, 0.3, 3), box(-3.1, 0, 0.25, 4.6, 3), box(3.1, 0, 0.25, 4.6, 3), box(0, -1.25, 5.4, 0.4, 0.5)], mug: [box(0, 0, 2.6, 2.6, 3), box(0, 1.35, 1.5, 0.3, 1.1)],
  ropes: [box(0, -1.45, 4.4, 0.3, 2.8), box(-2.1, 0, 0.2, 3.2, 2.6), box(2.1, 0, 0.2, 3.2, 2.6), box(0, 2.7, 2.5, 0.7, 0.9), box(-1.1, -0.6, 1.4, 1.2, 1.4)],
  groomer: [box(0, 0, 3.1, 4.9, 2.6), box(0, 3, 4, 0.5, 0.9), box(0, -2.9, 3.8, 0.6, 0.6)], stop: [box(0, -0.1, 1.8, 0.35, 0.5), box(-1.7, 0.1, 0.12, 0.12, 2.6)],
  map: [box(0, 0, 3.2, 0.25, 2.6)], gloves: [box(0, 0, 0.3, 0.3, 3)], stake: [box(0, 0, 0.2, 0.2, 6)], cabin1: CABIN, cabin2: CABIN, cabin3: CABIN,
};
// Old skis stood in the snow for a fence: lines [x, z, x, z].
export const FENCES = [[46.9, -429.8, 46.9, -420.4], [85.2, -416.6, 90.4, -416.6], [16.6, -430.4, 11.2, -429.6]];
// The poles the lights hang from, [x, z, how tall], and what hangs between: poles by number, or a place in the air [x, y over the ground, z].
export const POLES = [[62.4, -420.2, 4.6], [55.6, -428.6, 4.6], [81.6, -424.6, 4.6], [74.6, -420.8, 4.6]];
export const WIRES = [[[61.6, 4.9, -417.7], 0], [0, 1], [1, [53.4, 2.5, -427.3]], [0, 3], [3, 2], [2, [83.7, 5.9, -421.85]]];

let laid = false;
export const boxesOf = k => SOLID[k].map(s => { const P = PLACES[k], [x, z] = put(P, s.x, s.z); return { x, z, s: Math.sin(P.a), c: Math.cos(P.a), hw: s.w / 2, hd: s.d / 2, h: s.h, k }; });
export function layLastChair() {
  if (!HERE || laid) return false; laid = true;
  world.asLaidOut(() => {
    const all = Object.keys(SOLID).flatMap(boxesOf);
    for (const s of SEATS) if (s.k === 'fire') all.push({ x: s.x - Math.sin(s.a) * 0.15, z: s.z - Math.cos(s.a) * 0.15, s: Math.sin(s.a), c: Math.cos(s.a), hw: 0.3, hd: 0.2, h: 0.5, k: 'fire' });
    all.push({ x: FIRE.x, z: FIRE.z, s: 0, c: 1, hw: 0.45, hd: 0.45, h: 0.4, k: 'fire' });
    for (const [x, z] of [...POLES, TOW.from, TOW.to]) all.push({ x, z, s: 0, c: 1, hw: 0.1, hd: 0.1, h: 3, k: 'pole' });
    for (const [x0, z0, x1, z1] of FENCES) { const l = Math.hypot(x1 - x0, z1 - z0); all.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, s: (x1 - x0) / l, c: (z1 - z0) / l, hw: 0.1, hd: l / 2, h: 1.2, k: 'fence' }); }
    for (const b of all) world.addSolid(b.x, b.z, b.s, b.c, b.hw, b.hd, b.h, world.height(b.x, b.z, false) + b.h);
    const P = PLACES.boots; world.setFloors([{ k: 'boots', x: P.x, z: P.z, s: Math.sin(P.a), c: Math.cos(P.a), hw: P.w / 2, hd: P.d / 2, y: world.height(P.x, P.z, false) + 0.14, stone: false }]);
    // What grows where a house stands now.
    for (const list of [world.PLANTS, world.BUSHES]) { let n = 0; for (const p of list) if (!all.some(b => { const dx = p[0] - b.x, dz = p[1] - b.z; return Math.abs(dx * b.s + dz * b.c) < b.hd + 0.4 && Math.abs(dx * b.c - dz * b.s) < b.hw + 0.4; })) list[n++] = p; list.length = n; }
  });
  return true;
}

// ---- Who lives there. Plain clothes, one colour that stands out at most. at: where they are, in the frame of a place; sit: [seat height, how far ahead the feet go].
const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
// says: winter (snow lies), bare (none), and `night` after dark; they go round their list. `asks`: what else the card offers (lastchairTown.js).
export const FOLK = {
  sixten: { name: 'Sixten', at: ['bar', 1.71, 5.3], face: Math.PI, sit: [0.62, 0.46], boots: true, kit: kit({ head: 'beanie', top: 'wool-sweater', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 181 }),
    says: { winter: ['November ninth. That’s when I buckled them.', 'My feet are fine. I assume.', 'I danced at a wedding in these. Everybody made room.'],
      bare: ['Yes, it’s summer. I’ve only just got them right.', 'Swimming was a mistake.'], night: ['I sleep on my back now.'] } },
  inge: { name: 'Inge', at: ['inge', 0, 0.9], face: 0, kit: kit({ top: 'thermal', bottoms: 'overalls' }), look: look({ skin: 1, hair: 'bun', hairColor: 'blond', height: 170 }), asks: 'wax',
    says: { winter: ['Blue tin. It’s the tin.', 'My sister’s? Never tried it. It’s awful.', 'Mom taught us both the recipe.'], bare: ['No snow. So I wax the door.'], night: ['Her light’s still on. So mine is.'] } },
  tuva: { name: 'Tuva', at: ['tuva', 0, 0.9], face: 0, kit: kit({ top: 'thermal', bottoms: 'overalls' }), look: look({ skin: 1, hair: 'bun', hairColor: 'blond', height: 170 }), asks: 'wax',
    says: { winter: ['Red tin. Don’t let anybody sell you blue.', 'My sister’s? Never tried it. It’s awful.', 'Same price as hers. I checked. She checked first.'], bare: ['No snow. So I wax the door.'], night: ['I’ll go home when she does.'] } },
  berit: { name: 'Berit', at: ['hut', -1.45, 1.25], face: 0, kit: kit({ head: 'none', top: 'flannel-green', bottoms: 'work-pants' }), look: look({ skin: 4, hair: 'curly', hairColor: 'grey', height: 164 }), asks: 'skis',
    says: { winter: ['Shoe size? Now the real one.', 'Lean forward. That’s the whole lesson.', 'If they come back wet, you had a good day.'], bare: ['I can lend you skis. I can’t lend you snow.'], night: ['Bring them back whenever. I live upstairs.'] } },
  nils: { name: 'Nils', at: ['groomer', 0.42, 0.95], up: 1.02, face: 0, sit: [0.42, 0.5], kit: kit({ head: 'cap-green', top: 'thermal', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 5, hairColor: 'black', beard: 'goatee', height: 179 }),
    says: { winter: ['It isn’t a bus. I’ve told her.', 'I draw lines on a mountain at four in the morning. By nine they’re gone.', 'Two people got on last week. I drove them home.'], bare: ['I groomed the grass once. There was a letter.'], night: ['I’m asleep. I just do it sitting up.'] } },
  ulla: { name: 'Ulla', at: ['stop', 0.45, 0], face: 0, sit: [0.46, 0.42], kit: kit({ head: 'beret', top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'docs' }), look: look({ skin: 3, hair: 'long', hairColor: 'white', height: 160 }),
    says: { winter: ['It’ll be along.', 'The driver’s right there. It can’t be long now.', 'I’m not going anywhere. I like the stop.'], bare: ['Summer timetable.'], night: ['The last one’s the nicest.'] } },
  ebba: { name: 'Ebba', at: ['mug', 0, 0.45], face: 0, kit: kit({ top: 'wool-sweater', bottoms: 'jeans-rolled' }), look: look({ skin: 5, hair: 'ponytail', hairColor: 'black', height: 168 }), asks: 'cocoa',
    says: { winter: ['I asked for a kiosk. The builder heard mug.', 'Careful, it’s hot. Nobody ever listens.'], bare: ['Cold cocoa. It’s just brown milk.'], night: ['Last pot. It’s the thick one.'] } },
  pelle: { name: 'Pelle', at: ['bar', 0, 2.9], face: 0, kit: kit({ top: 'rugby', bottoms: 'dickies-khaki' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'auburn', beard: 'stubble', height: 184 }), asks: 'bar',
    says: { winter: ['Those seats are off the old lift. They still stop for no reason.', 'In on the left, out on the right. There was an incident.', 'You come in for the last chair up. That’s how you end up living here.'], bare: ['Quiet till the snow. Then loud till May.'], night: ['Take it out to the fire. Bring the glass back.'] } },
};
export const lineFor = (id, n, { snow, dark }) => { const S = FOLK[id].says, list = [...(snow ? S.winter : S.bare)]; if (dark) list.splice(1, 0, ...S.night); return list[n % list.length]; };

// ---- Wax: a fifth less friction on snow for the next two miles (guesses, both). The same in either tin.
export const WAX = { grip: 0.8, lasts: 3200, price: 3 };
export const TINS = { inge: { name: 'Inge’s blue tin', done: 'Blue wax, ironed in. These will run for a couple of miles.' }, tuva: { name: 'Tuva’s red tin', done: 'Red wax, ironed in. These will run for a couple of miles.' } };
export function wax(state, who) { const k = (state.ski ??= { runs: 0, fell: 0, top: 0, best: {} }); (k.tins ??= {})[who] = 1; k.wax = { who, left: WAX.lasts }; return k; }
export const waxed = state => state.ski?.wax?.left > 0 ? WAX.grip : 1;
export function wearWax(state, metres) { const w = state.ski?.wax; if (w && (w.left -= metres) <= 0) delete state.ski.wax; }

// ---- What there is to read.
export const MAP_WORDS = ['A painted map of the mountain, as big as a door. A red dot says YOU ARE HERE. Somebody has added: SO IS EVERYBODY.', 'Every run is on it, and every lift. There’s a dragon at the top. Nobody will say who painted that.'];
export const GLOVES = ['Everybody’s lost glove. All left hands.', 'A tag on the smallest one: “I am coming back for this.” 1994.', 'You try one on. It’s warm. You put it back.'];
export const STAKE = ['Eleven feet is marked “last year.” Nineteen is marked “that one time.”'];
