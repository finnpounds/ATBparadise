// Decks, trucks, wheels and bearings you can buy for the boards (Finn, 2026-12-28: "have boards and wheels and stuff you can buy"): what there is, which board it
// goes on, what it costs, what is on each board, and what that changes. No rendering and nothing of the rest of the game: board.js puts the changes on a board,
// boardlook.js draws them, boardbench.js is the screen. docs/board-parts.md has the sources and says which numbers are guesses.
//
// What a part changes is a share of the board as it came (1 is no change), never a number of its own, so when board.js is tuned every part follows. A part never
// touches how the hands reach the board (the lean's speed, the stick's curve, the twist, the feel dials): how twitchy a board is, is board.js's business alone.
// The one near it is `turn`, how fast it comes round when slow: a little quicker at most (TURN_MOST), and never quicker out of a slide (`swing` in board.js).
// The longboard's own thread set the span (2026-12-28), that of the four stock sets: ease 0.9 to 2.8, peak 5.5 to 9 degrees, grip 0.9 to 1.66 (0.87 to 1.6 until 2026-12-31), slide 0.52 to 1.0 and at most 0.65 of the grip.

export const SLOTS = [
  { id: 'deck', name: 'Deck' }, { id: 'front', name: 'Front truck' }, { id: 'rear', name: 'Rear truck' }, { id: 'wheels', name: 'Wheels' }, { id: 'bearings', name: 'Bearings' },
];
const STOCK_ANGLE = { downhill: 46, cruiser: 43, park: 48 };      // degrees: Finn's 46/46; the cruiser's 50/35 is a truck near 43 on a wedge each end; the park board's (guess)
const STOCK_WEDGE = { downhill: [0, 0], cruiser: [7, -8], park: [0, 0] };

// kinds: the boards it goes on. price: caps, a quarter of the price in dollars on the page read on 2026-12-28 (`~`: no price on that page, a guess).
// Decks: size [long, wide] and wb in inches; wedge, degrees put on the front truck and the back one; loose, snap (how readily it is thrown into a slide), pop: shares.
// Trucks: angle in degrees; hanger in mm by board. One buy is a pair: the same truck may go on the front, the back or both.
// Wheels: like, the set in board.js it is a share of; mm [across, wide]; duro; grip, slide, ease, roll: shares.
const TURN_MOST = { downhill: 1.07, cruiser: 1.18, park: 1.1 }, STOCK_WB = { downhill: 27, cruiser: 20, park: 14.25 };

export const PARTS = [
  { id: 'rayne-darkside', slot: 'deck', kinds: ['downhill'], brand: 'Wet Coast', name: 'Back of the Hill 36', price: 60, size: [36, 9.25], wb: 24.5, snap: 1.25, belly: 0xc79a55,
    says: 'Bamboo and fiberglass, the truck holes two and a half inches closer in. Comes round into a slide sooner.' },
  { id: 'rayne-libido', slot: 'deck', kinds: ['downhill'], brand: 'Wet Coast', name: 'Hot Shoe 31', price: 60, size: [31, 9], wb: 22.5, snap: 1.6, belly: 0x8f4a5c,
    says: 'A short, stiff topmount with a pocket for each foot. The quickest downhill deck to throw sideways.' },
  { id: 'landyachtz-evo', slot: 'deck', kinds: ['downhill'], brand: 'Land Barge', name: 'Swayback 36', price: 58, size: [36, 9.5], wb: 27.75, wedge: [4, -8], snap: 0.75, drop: 0.03, belly: 0x5d7f8f,      // ~ (and its wedges, width and drop are guesses: the page says "wedged-nose and de-wedged-tail" and no angle)
    says: 'Sits low, ten plies of maple, the nose wedged and the tail de-wedged: the front steers and the back follows. Built to go straight.' },
  { id: 'landyachtz-tugboat', slot: 'deck', kinds: ['cruiser'], brand: 'Land Barge', name: 'Harbor Pilot', price: 22, size: [30, 9], wb: 15, wedge: [0, 0], loose: 0.95, snap: 1.25, pop: 1.12, belly: 0x3f7f86,      // ~
    says: 'Thirty inches, wide, with a proper kick. Pops higher than the cruiser it came as, and turns in less road.' },
  { id: 'landyachtz-dinghy', slot: 'deck', kinds: ['cruiser'], brand: 'Land Barge', name: 'Rowboat', price: 20, size: [28.5, 8], wb: 14.5, wedge: [0, 0], loose: 0.97, snap: 1.5, pop: 1.2, belly: 0xd0783a,      // ~
    says: 'Fits under a cafe chair. The liveliest cruiser there is, and the first to shake if you point it down something.' },
  { id: 'powell-flight', slot: 'deck', kinds: ['park'], brand: 'Bone Orchard', name: 'Thin Air 8.25', price: 30, size: [31.95, 8.25], wb: 14.25, pop: 1.12, belly: 0x23262b,
    says: 'Thin as a phone, epoxy and fiber through the maple. Snaps harder, so it pops higher, and it stays that way.' },
  { id: 'powell-candy-cane', slot: 'deck', kinds: ['park'], brand: 'Bone Orchard', name: 'Red Belly 8.25', price: 14, size: [31.95, 8.25], wb: 14.25, belly: 0xc8323a,      // ~
    says: 'Seven plies of hard rock maple and a red belly. Rides like the one you have. It is about the red belly.' },

  { id: 'caliber-44', slot: 'truck', kinds: ['downhill'], brand: 'Plumb', name: 'Two 44°', price: 14, angle: 44, hanger: { downhill: 184 }, loose: 1.03, hue: 0x3a3d42,
    says: 'Ten inches wide on the 44 degree baseplate. Steady, holds its line. On the back it calms the whole board down.' },
  { id: 'caliber-50', slot: 'truck', kinds: ['downhill'], brand: 'Plumb', name: 'Two 50°', price: 14, angle: 50, hanger: { downhill: 184 }, loose: 1.03, hue: 0x3a3d42,
    says: 'The same truck on the 50 degree baseplate: more turn for the same tip of the deck.' },
  { id: 'paris-43', slot: 'truck', kinds: ['downhill', 'cruiser'], brand: 'Lisbon', name: 'Third Try 43°', price: 15, angle: 43, hanger: { downhill: 165, cruiser: 150 }, hue: 0xc4c8cc,
    says: 'Polished, on the 43 degree baseplate. Smooth through the middle and calmer than the 50.' },
  { id: 'paris-50', slot: 'truck', kinds: ['downhill', 'cruiser'], brand: 'Lisbon', name: 'Third Try 50°', price: 15, angle: 50, hanger: { downhill: 165, cruiser: 150 }, hue: 0x8b6f3c,
    says: 'The carving one. On the front with a 44 behind it, that is a split: it still turns, and the back stays put.' },
  { id: 'rogue-43', slot: 'truck', kinds: ['downhill'], brand: 'Ten Thou', name: 'Billet 43°', price: 111, angle: 43, hanger: { downhill: 165 }, loose: 1.12, hue: 0xc9a23f,
    says: 'Machined, not cast, so nothing in it is a little bit out. The steadiest turn money buys.' },
  { id: 'rogue-30', slot: 'truck', kinds: ['downhill'], brand: 'Ten Thou', name: 'Billet 30°', price: 111, angle: 30, hanger: { downhill: 165 }, loose: 1.12, hue: 0xc9a23f,
    says: 'For the back of a race board. It barely steers, which is the point.' },
  { id: 'independent-149', slot: 'truck', kinds: ['park'], brand: 'Stubborn', name: 'Eleventh 149', price: 15, angle: 50, hanger: { park: 140 }, hue: 0xb4b9bd,
    says: 'The truck on half the boards at any park. Turns a touch more than the ones you have.' },
  { id: 'independent-ti', slot: 'truck', kinds: ['park'], brand: 'Stubborn', name: 'Forged Titanium 149', price: 26, angle: 50, hanger: { park: 140 }, pop: 1.03, hue: 0x8d949c,
    says: 'The same truck, forged, with titanium in it. Lighter under your feet: a pair of them is worth an inch and a half of ollie.' },

  { id: 'stimulus', slot: 'wheels', kinds: ['downhill', 'cruiser'], brand: 'Marmalade Monkey', name: 'Second Coffee 80a', price: 17, like: 'freeride', mm: [70, 49], duro: '80a', color: 0xf08a24, ease: 1.12,
    says: 'Round lips, stone-ground, a 42 mm patch. Lets go smoothly and slides a long way.' },
  { id: 'snakes', slot: 'wheels', kinds: ['downhill', 'cruiser'], brand: 'Bone Orchard', name: 'Garter Snakes 75a', price: 16, like: 'freeride', mm: [69, 48], duro: '75a', color: 0xf3f1ea, grip: 0.9, slide: 0.94, ease: 1.16,      // ~
    says: 'Poured soft: they break loose easily and hook up more smoothly than anything else here. If a hook-up has ever thrown you, these.' },
  { id: 'fat-free', slot: 'wheels', kinds: ['downhill', 'cruiser'], brand: 'Marmalade Monkey', name: 'Half Coffee 80a', price: 16, like: 'freeride', mm: [65, 45], duro: '80a', color: 0xf08a24, grip: 0.94, slide: 0.94, ease: 1.12, roll: 1.05,
    says: 'Smaller and narrower than a Second Coffee, with less rubber on the road. Slides for the asking.' },
  { id: 'kegel', slot: 'wheels', kinds: ['downhill'], brand: 'Marmalade Monkey', name: 'Tenpin 80a', price: 20, like: 'race', mm: [80, 56], duro: '80a', color: 0xf08a24, grip: 0.94, slide: 0.96, ease: 1.1, roll: 0.84,
    says: 'Eighty millimeters across, sharp lips. Rolls over anything, keeps its speed, and grips hard.' },
  { id: 'speed-vent', slot: 'wheels', kinds: ['downhill'], brand: 'Fault Line', name: 'Crosswind 73 78.5a', price: 16, like: 'race', mm: [73, 54], duro: '78.5a', color: 0xf5a13c, grip: 0.98, slide: 0.94, ease: 1.05, roll: 0.86,
    says: 'Sharp lips, made for grip and for speed. The fastest roll here for its size.' },
  { id: 'cuei-killers', slot: 'wheels', kinds: ['downhill'], brand: 'Hushpuppy', name: 'Loud Ones 77a', price: 22, like: 'race', mm: [74, 65.5], duro: '77a', color: 0x4fae5b,
    says: 'Fast urethane, square lips, the whole width on the road. The most grip there is, and slides that stop you now. Ease them home.' },
  { id: 'dragons', slot: 'wheels', kinds: ['park'], brand: 'Bone Orchard', name: 'Salamander 93a', price: 12, like: 'park', mm: [54, 32], duro: '93a', color: 0xf2f0e6, grip: 1.08, roll: 0.66,      // ~
    says: 'Park sized, softer than they look. They keep rolling on rough road where a hard wheel stops, and still slide.' },
  { id: 'spitfire-101', slot: 'wheels', kinds: ['park'], brand: 'Pilot Light', name: 'Fourth Batch 101a', price: 11, like: 'park', mm: [54, 32], duro: '101a', color: 0xf6e9e0, roll: 0.86,      // ~
    says: 'Hard, and it slides like the one you have. On smooth ground it keeps going longer.' },

  { id: 'bronson-g3', slot: 'bearings', kinds: ['downhill', 'cruiser', 'park'], brand: 'Free Spin', name: 'Threes', price: 7, roll: 0.86, says: 'A freer roll: every push goes further.' },
  { id: 'zealous', slot: 'bearings', kinds: ['downhill', 'cruiser', 'park'], brand: 'Humdinger', name: 'Bearings', price: 5, roll: 0.91, says: 'Spacers and speed rings built in, so nothing to lose in the grass. Rolls a bit further than what you have.' },      // ~
];
const BY = Object.fromEntries(PARTS.map(p => [p.id, p]));
// What each board comes with, by slot: the names on the bench. Always yours.
export const STOCK = {
  downhill: { deck: ['Maple topmount', '27 inch wheelbase, 37 inches long.'], front: ['165 mm, 46°', 'What it came with.'], rear: ['165 mm, 46°', 'What it came with.'], wheels: ['Freeride 80a', '70 mm, round lips, stone-ground. Lets go early and gently.'], bearings: ['Shop bearings', 'They go round.'] },
  cruiser: { deck: ['Cruiser 33', 'A kicktail, a 20 inch wheelbase, a wedge under each truck.'], front: ['150 mm, 43°', 'With the deck’s wedge, 50.'], rear: ['150 mm, 43°', 'With the deck’s wedge, 35.'], wheels: ['Cruiser 78a', '65 mm. Soft and grippy, rolls over anything.'], bearings: ['Shop bearings', 'They go round.'] },
  park: { deck: ['Shop deck 8.25', 'Seven plies, 32 inches, no graphic.'], front: ['Shop trucks', 'What it came with.'], rear: ['Shop trucks', 'What it came with.'], wheels: ['Park 99a', '54 mm. Small, hard, quick to slide.'], bearings: ['Shop bearings', 'They go round.'] },
};
export const part = id => BY[id] ?? null;
const kindOf = slot => slot === 'front' || slot === 'rear' ? 'truck' : slot;
export const fits = (kind, slot, id) => { const p = BY[id]; return !!p && p.slot === kindOf(slot) && p.kinds.includes(kind); };
export const partsFor = (kind, slot) => PARTS.filter(p => fits(kind, slot, p.id));

// ---- What is yours, and what is on which board: state.boardParts { own: [ids], on: { kind: { slot: id } } }. It goes with the rider (saves.js). ----
export const owns = (state, id) => !!state.boardParts?.own?.includes(id);
// The parts on a board, only those that are yours and go there: what board.js and boardlook.js are given. Nothing in a slot is what it came with.
export function setupOf(state, kind) {
  const on = state?.boardParts?.on?.[kind] ?? {}, out = {};
  for (const { id: slot } of SLOTS) if (fits(kind, slot, on[slot]) && owns(state, on[slot])) out[slot] = on[slot];
  return out;
}
// Puts a part of yours on a board; null puts back what it came with. False if it is not yours or does not go there.
export function fit(state, kind, slot, id) {
  if (id && !(owns(state, id) && fits(kind, slot, id))) return false;
  const on = ((state.boardParts ??= { own: [], on: {} }).on[kind] ??= {});
  if (id) on[slot] = id; else delete on[slot];
  return true;
}
// Buys it: 'got', 'have' or 'caps' (not enough of them).
export function buy(state, id) {
  const p = BY[id]; if (!p) return 'none';
  if (owns(state, id)) return 'have';
  if (!((state.caps ?? 0) >= p.price)) return 'caps';
  state.caps -= p.price; (state.boardParts ??= { own: [], on: {} }).own.push(id);
  return 'got';
}

// What a setup does to a board, for board.js: { wheelbase (m), front, rear (degrees), loose, snap, pop, turn (shares), roll (a share), wheels (the part, or null) }, only what
// is changed. null for a board as it came, or with nothing on it that board has heard of.
export function changes(kind, setup) {
  if (!setup) return null;
  const at = slot => fits(kind, slot, setup[slot]) ? BY[setup[slot]] : null, deck = at('deck'), front = at('front'), rear = at('rear'), wheels = at('wheels'), bearings = at('bearings');
  if (!deck && !front && !rear && !wheels && !bearings) return null;
  const out = { loose: 1, snap: deck?.snap ?? 1, pop: (deck?.pop ?? 1) * (front?.pop ?? 1) * (rear?.pop ?? 1), roll: bearings?.roll ?? 1, wheels }, wedge = deck?.wedge ?? STOCK_WEDGE[kind];
  out.loose = (deck?.loose ?? 1) * Math.sqrt((front?.loose ?? 1) * (rear?.loose ?? 1));
  if (deck?.wb) out.wheelbase = deck.wb * 0.0254;
  if (front || deck?.wedge) out.front = (front?.angle ?? STOCK_ANGLE[kind]) + wedge[0];
  if (rear || deck?.wedge) out.rear = (rear?.angle ?? STOCK_ANGLE[kind]) + wedge[1];
  // How hard a tip of the deck steers: the two trucks' tangents over the wheelbase, against the board as it came. Half of it is felt (a guess), or a Dinghy is a top.
  const tan = d => Math.tan(d * Math.PI / 180), w0 = STOCK_WEDGE[kind], a0 = STOCK_ANGLE[kind];
  const steers = (tan(out.front ?? a0 + w0[0]) + tan(out.rear ?? a0 + w0[1])) / (tan(a0 + w0[0]) + tan(a0 + w0[1])) * STOCK_WB[kind] / (deck?.wb ?? STOCK_WB[kind]);
  out.turn = Math.max(0.88, Math.min(TURN_MOST[kind], Math.sqrt(steers)));
  return out;
}
