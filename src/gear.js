// Gear for the games off the bike: golf discs and slingshots. Plain data, no rendering.
// Discs carry their real flight numbers (speed / glide / turn / fade, as printed on the disc), and
// those are what the game flies (throws.js says how each number moves the disc). The stock putter, the
// Nuthatch, is the disc the course was tuned with. Slingshots: speed scales the stone's speed, spread is how far a shot can
// wander off the aim (radians, either way). The discs' names are our own (Finn, 2026-12-28: "all new names for all items"; docs/golf.md,
// "The discs' own names"): by, who makes it, and mold, what people call it. The ids are the old ones, for the saves. A disc's colour is only how it looks.
import * as US from './units.js';
export const DISCS = {
  aviar: { by: 'Pie Tin', mold: 'Nuthatch', kind: 'putter', flight: '2 / 3 / 0 / 1', color: 0xf2c531 },
  buzzz: { by: 'Crockery', mold: 'Beeline', kind: 'midrange', flight: '5 / 4 / -1 / 1', color: 0xe0399a },
  leopard: { by: 'Pie Tin', mold: 'Freckle', kind: 'fairway driver', flight: '6 / 5 / -2 / 1', price: 12, color: 0x22b8cf },
  destroyer: { by: 'Pie Tin', mold: 'Icebreaker', kind: 'distance driver', flight: '12 / 5 / -1 / 3', price: 25, color: 0xf0612a },
  // Found only, lying in the woods (world.js finds): never sold.
  zone: { by: 'Crockery', mold: 'Tree Ring', kind: 'putter', flight: '4 / 3 / 0 / 3', found: true, color: 0xeeeeea },
  roc3: { by: 'Pie Tin', mold: 'Big Moth', kind: 'midrange', flight: '5 / 4 / 0 / 3', found: true, color: 0x8b5cf6 },
  river: { by: 'Northerly', mold: 'Riffle', kind: 'fairway driver', flight: '7 / 7 / -1 / 1', found: true, color: 0x84cc16 },
  // Sold only at the disc shops (clubs.js), which have the rest too. Flight numbers as the makers rate them (infinitediscs.com, 2026-12-21).
  pig: { by: 'Pie Tin', mold: 'Truffle', kind: 'putter', flight: '3 / 1 / 0 / 3', price: 9, shop: true, color: 0xf4a6b8 },
  envy: { by: 'Two Tone', mold: 'Side Eye', kind: 'putter', flight: '3 / 3 / 0 / 2', price: 10, shop: true, color: 0x14b8a6 },
  mako3: { by: 'Pie Tin', mold: 'Dogfish', kind: 'midrange', flight: '5 / 5 / 0 / 0', price: 11, shop: true, color: 0x3b82f6 },
  fox: { by: 'Pie Tin', mold: 'Henhouse', kind: 'midrange', flight: '5 / 6 / -2 / 1', price: 11, shop: true, color: 0xea7317 },
  eagle: { by: 'Pie Tin', mold: 'Old Baldy', kind: 'fairway driver', flight: '7 / 4 / -1 / 3', price: 13, shop: true, color: 0xdc2626 },
  thunderbird: { by: 'Pie Tin', mold: 'Storm Crow', kind: 'fairway driver', flight: '9 / 5 / 0 / 2', price: 16, shop: true, color: 0x6366f1 },
  saint: { by: 'Northerly', mold: 'Porch Light', kind: 'fairway driver', flight: '9 / 7 / -1 / 2', price: 18, shop: true, color: 0xf5f5f0 },
  wraith: { by: 'Pie Tin', mold: 'Bedsheet', kind: 'distance driver', flight: '11 / 5 / -1 / 3', price: 22, shop: true, color: 0xa21caf },
  // The one that finishes right (2026-12-28): every other long one hooks left. Turned over on a windy day it stands up and rolls. The maker's numbers, from memory.
  roadrunner: { by: 'Pie Tin', mold: 'Late Bird', kind: 'fairway driver', flight: '9 / 5 / -4 / 1', price: 15, shop: true, color: 0xff7f6b },
};
for (const g of Object.values(DISCS)) g.name = `${g.by} ${g.mold}`;
// ---- Plastics (Finn, 2026-12-28, of a drawn review of the discs: "I like everything that I saw in that note"): a disc you own, made again in another plastic, sold at the disc shops. Each is a disc of its own
// in the bag, `buzzz~glow`, kept in DISCS where nothing that lists the discs sees it (not enumerable). The disc as you first had it never changes. slick: how the ground grips it (throws.js). worn: a soft one
// beats in as you throw it, SOFT throws to each step, and turns more and fades less each time: three of the same disc end up flying three ways. All of it is a guess.
export const PLASTICS = {
  soft: { name: 'soft plastic', short: 'Soft', more: 2, slick: 1.35, note: `Cheap and grippy: it sits down where it lands, and beats in as you throw it until it turns right` },
  hard: { name: 'hard plastic', short: 'Hard', more: 6, slick: 0.6, note: 'Flies the same for ever, and skips on a long way after it lands' },
  glow: { name: 'glow plastic', short: 'Glow', more: 5, slick: 1, note: 'Lit up all night, so you can see where it went' },
};
export const SOFT = [40, 110, 220], WORN = ['', ', seasoned', ', beaten in', ', flippy'];
function inPlastics(id, g) {
  const [S, Gl, T, F] = g.flight.split('/').map(Number), model = g.mold, r1 = v => Math.round(v * 10) / 10;
  const make = (key, more) => Object.defineProperty(DISCS, `${id}~${key}`, { value: { ...g, mold: `${PLASTICS[more.plastic].short} ${model}`, found: false, shop: true, of: id, ...more }, enumerable: false });
  for (const k of ['hard', 'glow']) make(k, { plastic: k, slick: PLASTICS[k].slick, name: `${PLASTICS[k].short} ${model}`, price: (g.price ?? 8) + PLASTICS[k].more, ...(k === 'glow' ? { glow: true, color: 0xc9f2b4 } : {}) });
  WORN.forEach((w, n) => make(`soft${n}`, { plastic: 'soft', worn: n, slick: PLASTICS.soft.slick, name: `Soft ${model}${w}`, price: Math.max(4, Math.round((g.price ?? 8) / 2) + PLASTICS.soft.more), flight: [S, Gl, r1(T - 0.6 * n), r1(Math.max(0, F - 0.35 * n))].join(' / ') }));
}
for (const [id, g] of Object.entries(DISCS)) inPlastics(id, g);
// ---- A disc you design yourself, at the disc shops' bench (Finn, 2027-01-01: "there should be a disk builder ... pick the speed ... and then pick the flight path"; docs/golf.md, "Building a disc"; discbuild.js, discbench.js).
// Everything about it is in its id, `made.9.5.15.20.3.4`: speed, glide, turn and fade (in tenths, the turn without its minus), color, stamp. So the bag in the save holds all there is to know, and so does a throw seen on a friend's screen.
// DISCS makes one up the first time it is asked for it, in all its plastics, where nothing that lists the discs sees it. MADE: the least and most of each number, and how finely. Only add to the ends of the colors and the stamps: the ids count them.
export const MADE = { speed: [1, 13, 1], glide: [1, 7, 1], turn: [-5, 0, 0.5], fade: [0, 5, 0.5] };
export const MADE_COLORS = [['Butter', 0xf2d35a], ['Tomato', 0xe2472f], ['Peach', 0xffa66b], ['Bubblegum', 0xff7fb0], ['Plum', 0x8a3f8f], ['Denim', 0x3f6fb5], ['Sky', 0x7cc8ee], ['Mint', 0x8fdcb4], ['Fern', 0x4f9a4a], ['Lime', 0xb9e04a], ['Chalk', 0xf3f0e6], ['Ink', 0x2a3040]];
export const MADE_STAMPS = [['sun', 'Good Weather'], ['cat', 'Porch Cat'], ['egg', 'Runny Yolk'], ['boat', 'Paper Boat'], ['toadstool', 'Damp Log'], ['pine', 'Lone Pine'], ['moon', 'Slow Moon'], ['wheel', 'Wobbly Rim'], ['peaks', 'Far Hill'], ['fish', 'Creek Chub']];
export const mostGlide = S => S >= 13 ? 5 : S >= 11 ? 6 : 7;      // nothing that fast floats like a putter, or one disc would beat all of them
export const kindAt = S => S <= 4 ? 'putter' : S <= 5 ? 'midrange' : S <= 9 ? 'fairway driver' : 'distance driver';
export const madeId = d => `made.${[d.speed, d.glide, Math.round(-d.turn * 10), Math.round(d.fade * 10), d.color, d.stamp].map(Math.abs).join('.')}`;
// The disc an id stands for, or null: a number off the bench's own steps is nobody's disc (they come from other people's games too).
export function madeOf(id) {
  const m = /^made((?:\.\d{1,3}){6})$/.exec(id); if (!m) return null;
  const [speed, glide, t, f, c, n] = m[1].slice(1).split('.').map(Number), d = { speed, glide, turn: t ? -t / 10 : 0, fade: f / 10 }, color = MADE_COLORS[c], stamp = MADE_STAMPS[n];
  if (!color || !stamp || glide > mostGlide(speed) || Object.entries(MADE).some(([k, [lo, hi, by]]) => d[k] < lo || d[k] > hi || d[k] % by)) return null;
  return { by: 'Homemade', mold: stamp[1], name: `Homemade ${stamp[1]}`, pic: stamp[0], kind: kindAt(speed), flight: [speed, glide, d.turn, d.fade].join(' / '), color: color[1], price: 16 + speed, shop: true, made: true };
}
function learn(id) {
  const own = id.split('~')[0], g = madeOf(own); if (!g) return undefined;
  if (!Object.hasOwn(DISCS, own)) { Object.defineProperty(DISCS, own, { value: g, enumerable: false }); inPlastics(own, g); }
  return Object.hasOwn(DISCS, id) ? DISCS[id] : undefined;
}
Object.setPrototypeOf(DISCS, new Proxy(Object.prototype, { get: (t, id) => typeof id === 'string' && id.startsWith('made.') ? learn(id) : Reflect.get(t, id) }));
// The plastics a disc in the bag can be had in and you haven't: their ids.
export const plasticsFor = (discs, id) => DISCS[id]?.of ? [] : ['soft', 'hard', 'glow'].filter(k => !discs.some(q => DISCS[q]?.of === id && DISCS[q].plastic === k)).map(k => `${id}~${k}${k === 'soft' ? 0 : ''}`);
// A throw of the disc in hand: a soft one that has had enough of them becomes the next step of itself. Returns its new name then, or null.
export function threw(state) {
  const G = state.gear, g = DISCS[G.disc];
  if (g?.plastic !== 'soft' || g.worn >= SOFT.length) return null;
  const beat = G.beat ??= {}, n = beat[g.of] = (beat[g.of] ?? 0) + 1;
  if (n < SOFT[g.worn]) return null;
  const was = G.disc, id = `${g.of}~soft${g.worn + 1}`;
  G.discs = G.discs.map(q => q === was ? id : q); G.disc = id;
  if (state.fieldBest?.[was]) state.fieldBest[id] = state.fieldBest[was];
  return DISCS[id];
}
// Slingshots and BB guns ("slings" in the save, since slingshots came first). Each has a type, which says how it
// shoots on the range:
//   sling:  hold to draw (0.7 s to full), let go. A stone: slow and heavy, so it drops a lot; the aim drifts, more
//           as the arm tires at full draw. speed scales the stone's speed.
//   lever:  a lever-action BB gun. One press works the lever (cocks it), the next fires, always at full power.
//   pump:   a multi-pump gun. Hold to pump (pump s a stroke, up to pumps); let go to fire. More pumps, a faster BB;
//           sighted in at full pumps, so a short-pumped shot hits low.
//   pistol: a CO2 BB pistol. Each press fires; held out at arm's length, so it sways more.
//   auto:   a CO2 BB submachine gun. Held, it keeps firing.
//   crossbow: one press spans it (cocks it, slowly), the next looses the bolt.
//   blow:   a blowgun. Hold to fill your lungs (draw s), let go to blow.
// spread is how far the aim drifts (radians); scatter is a BB gun's random throw off the aim on each shot (a
// smooth bore and a round BB: they never group as tight as the drift alone would say). A BB gun's muzzle is the
// BB's speed in m/s at full power, from the maker's printed fps (Red Ryder 350, Buck 240, 760 Pumpmaster 625 at
// ten pumps, Powerline 15XT 480); drag is a 4.5 mm steel BB's (it loses a third of its speed over 30 m).
const BB = 0.0136;
export const SLINGS = {
  fork: { name: 'Forked stick and band', type: 'sling', speed: 1, spread: 0.006 },
  b52: { name: 'Tin Row Truant', type: 'sling', speed: 1.08, spread: 0.004 },
  rocket: { name: 'Elm & Rubber Wrist Brace', type: 'sling', speed: 1.15, spread: 0.0025, price: 14 },
  scout: { name: 'Elm & Rubber Pathfinder', type: 'sling', speed: 1.2, spread: 0.002, found: true },   // found only, in the woods
  widow: { name: 'Elm & Rubber Nightshade', type: 'sling', speed: 1.25, spread: 0.0015, price: 24 },
  // BB guns (2026-12-18). Faster and flatter than any stone, but they throw wider and take their time between shots.
  buck: { name: 'Tin Row Junior', type: 'lever', muzzle: 73, drag: BB, spread: 0.002, scatter: 0.004, cock: 0.45, found: true },
  ryder: { name: 'Tin Row Cowpoke', type: 'lever', muzzle: 107, drag: BB, spread: 0.0018, scatter: 0.003, cock: 0.45, price: 20 },
  xt15: { name: 'Tin Row Fifteen', type: 'pistol', muzzle: 146, drag: BB, spread: 0.005, scatter: 0.0035, cock: 0.25, found: true },
  pump760: { name: 'Tin Row Ten Pump', type: 'pump', muzzle: 190, drag: BB, spread: 0.0015, scatter: 0.0015, pump: 0.3, pumps: 10, price: 32 },
  // Bows (2026-12-21, Finn: "maybe a bow and arrow"), sold only at the shooting shops (clubs.js). Hold to draw, let go to loose. muzzle is a
  // hunting-weight arrow's speed at full draw (the Legit is rated 315 fps with a light one at 70 lb); hold: seconds at full draw before the
  // arm shakes, long on a compound, whose cams let off most of the weight; draw: seconds to full draw.
  sage: { name: 'Quiet Limb Sapling', type: 'bow', muzzle: 53, drag: 0.001, blown: true, spread: 0.0032, draw: 0.9, hold: 1.8, price: 18, shop: true },
  legit: { name: 'Quiet Limb Compound Interest', type: 'bow', muzzle: 82, drag: 0.001, blown: true, spread: 0.0013, draw: 1.1, hold: 7, compound: true, price: 38, shop: true },
  // More (2026-12-22, Finn: "various different weapons that could be just applied throughout the rest of the game"), sold only at the shooting
  // shops; the Peacemaker and the Recruit are also what a first win on the two bigger paintball courses gives (paintball.js). Speeds as the
  // makers print them, the BB guns' from CO2 (M1A1 435 fps, Peacemaker 410, Recruit about 300); the blowgun's is a guess at good lungs. look: how it is drawn.
  m1a1: { name: 'Matinee Chicago', type: 'auto', look: 'tommy', muzzle: 133, drag: BB, spread: 0.0035, scatter: 0.0075, cock: 0.08, price: 44, shop: true },
  peacemaker: { name: 'Matinee Six-Shooter', type: 'pistol', look: 'revolver', muzzle: 125, drag: BB, spread: 0.0034, scatter: 0.0022, cock: 0.55, price: 30, shop: true },
  recruit: { name: 'Quiet Limb Portcullis crossbow', type: 'crossbow', look: 'crossbow', muzzle: 91, drag: 0.0015, blown: true, spread: 0.0013, scatter: 0.0008, cock: 1.6, price: 42, shop: true },
  blowgun: { name: 'Long Lungs blowgun', type: 'blow', look: 'blowgun', muzzle: 85, drag: 0.008, blown: true, spread: 0.0022, scatter: 0.0015, draw: 0.6, price: 12, shop: true },
  // For shooting as you ride (2026-12-26, Finn: "a charming little variety of shooting devices"): one goes with each of the target runs, which gives it to you
  // the first time you earn a medal there (mountruns.js PRIZE); the shooting shops sell them too. toy: listed with the toys; hue, big: what flies out of it;
  // grip: held like that type; says: the shop's line. The bow is a short one, quick to draw. The toys are made faster than the real ones (a Super Soaker 50 or a
  // snowball blaster is good for about 50 ft), so that they reach what the game has to shoot at. Every number is a guess.
  skb: { name: 'Quiet Limb horse bow', type: 'bow', muzzle: 50, drag: 0.001, blown: true, spread: 0.0036, draw: 0.5, hold: 1.4, price: 20, shop: true, says: 'Horse bow: short enough to swing over a saddle, and at full draw in half a second' },
  soaker: { name: 'Backyard Monsoon', type: 'auto', look: 'soaker', muzzle: 44, drag: 0.004, blown: true, spread: 0.003, scatter: 0.007, cock: 0.11, price: 10, shop: true, toy: true, hue: 0x8fd8ff, big: 1.5, sound: 'puff', says: 'Water gun: hold it and it squirts. Aim high for anything far' },
  strongarm: { name: 'Backyard Flurry', type: 'pistol', look: 'dart', muzzle: 48, drag: 0.006, blown: true, spread: 0.0035, scatter: 0.006, cock: 0.22, price: 8, shop: true, toy: true, hue: 0xff7a1a, big: 1.3, sound: 'snap', says: 'Foam darts from a drum of six: a shot each press, as fast as you like' },
  snowblaster: { name: 'Backyard Snow Day', type: 'pistol', grip: 'auto', look: 'snow', muzzle: 40, drag: 0.002, blown: true, spread: 0.0025, scatter: 0.003, cock: 0.9, open: 0.02, price: 12, shop: true, toy: true, hue: 0xffffff, big: 3.4, sound: 'snap', says: 'Snowballs, one at a time, in any weather: slow and high, and near is often enough' },
  flare: { name: 'Mayday flare gun', type: 'pistol', look: 'flare', muzzle: 62, drag: 0.002, spread: 0.0035, scatter: 0.0025, cock: 1.5, price: 18, shop: true, toy: true, hue: 0xff3b1f, big: 3.2, bright: true, says: 'One red star at a time, and everybody sees where it went' },
  // Two from the drawn page (2026-12-28), plain names of our own, last so that nothing before them moves: one that is slow and dead true, for paper at 30 feet, and a marker of your own that shoots one ball at a time.
  target: { name: 'Target pistol', type: 'pistol', muzzle: 150, drag: BB, spread: 0.0013, scatter: 0.0004, cock: 1.3, price: 26, shop: true, says: 'Target pistol: one shot at a time, dead still, and as true as you are' },
  pumpmarker: { name: 'Pump paint marker', type: 'pistol', grip: 'auto', look: 'marker', muzzle: 62, drag: 0.003, blown: true, spread: 0.0022, scatter: 0.0025, cock: 0.75, price: 16, shop: true, toy: true, hue: 0xff5f9e, big: 1.6, sound: 'puff', says: 'Pump paint marker: one ball a pump, where the rentals spray. They respect it' },
  // Two cords and a pouch, whirled over your head and let go of (the drawn page: "Whirl it and let go. Hard to learn, and nothing throws farther"). whirl: seconds a turn; draw: seconds till it is up to speed.
  // Where the stone goes is when you let go (slip): as it comes round to the front it flies true, early goes one way and late the other.
  shepherd: { name: 'Shepherd’s sling', type: 'sling', whirl: 0.62, speed: 1.7, spread: 0.002, draw: 1.86, hold: 5, price: 12, shop: true },
};
// Rifles and shotguns (same ask: "a long distance rifle or two ... skeet shooting"; then "absolutely have the rifles travel with you too"),
// sold only at the shooting shops. One you own rides along and is used anywhere on foot: a rifle on whatever is out there (the brass in brass.js, cans),
// a shotgun on that close by, or on clays off a small trap. The first of each is also the clubs' loaner (loan), for their own ranges only. muzzle in m/s; drag per metre, from
// the round's ballistic coefficient (a .22 standard velocity load loses 12% in 100 yards, a .308 match 7%); zero: metres it is sighted in
// at; action: how the next round gets in (a bolt unless it says); bolt: seconds that takes; sway: how far the crosshair wanders (radians); scatter: what the rifle itself groups to.
export const RIFLES = {
  cz457: { name: 'Far Fence bolt action', round: '.22 LR', muzzle: 326, drag: 0.0015, blown: true, zero: 50, bolt: 0.9, sway: 0.0011, scatter: 0.0003, kg: 2.8, loan: true, price: 26 },
  t3x: { name: 'Far Fence North Ridge', round: '.308', muzzle: 808, drag: 0.00081, blown: true, zero: 100, bolt: 1.2, sway: 0.0009, scatter: 0.00015, kick: 3, kg: 3, price: 60 },
  // 2026-12-22, with the new slings above. The .22s shoot the same round as the CZ, quicker and a little looser; the Sharps throws a slow, heavy one in a high arc.
  henry: { name: 'Brass Fiddle lever action', round: '.22 LR', action: 'lever', muzzle: 326, drag: 0.0015, blown: true, zero: 50, bolt: 0.5, sway: 0.0012, scatter: 0.0005, kg: 3.1, price: 34 },
  r1022: { name: 'Far Fence Ten Shot', round: '.22 LR', action: 'semi', muzzle: 326, drag: 0.0015, blown: true, zero: 50, bolt: 0.16, sway: 0.0014, scatter: 0.0007, kg: 2.3, price: 30 },
  sharps: { name: 'Long Meadow 1874', round: '.45-70', action: 'single', muzzle: 405, drag: 0.0011, blown: true, zero: 100, bolt: 2.1, sway: 0.0008, scatter: 0.00025, kick: 3.6, kg: 4.6, price: 75 },
  ski: { name: 'Ski rifle', round: '.22 LR', action: 'pull', muzzle: 326, drag: 0.0015, blown: true, zero: 50, bolt: 0.32, sway: 0.0008, scatter: 0.0002, kg: 3.5, price: 58 },   // for the biathlon: the bolt goes straight back with one finger
};
// Shotguns: second: seconds between the two shots; open: how fast the pattern spreads (its radius, metres a metre).
export const SHOTGUNS = {
  r870: { name: 'Clay & Sons Pump', kind: 'pump', second: 0.55, open: 0.021, kg: 3.2, loan: true, price: 24 },
  citori: { name: 'Clay & Sons Over-under', kind: 'over-under', second: 0.12, open: 0.024, kg: 3.6, price: 55 },
  coach: { name: 'Clay & Sons Coach Gun', kind: 'side-by-side', second: 0.12, open: 0.028, kg: 2.95, price: 30 },
  m2: { name: 'Clay & Sons Harvest', kind: 'semi-auto', second: 0.22, open: 0.022, kg: 3.2, price: 62 },
};
export const PELLETS = { muzzle: 365, drag: 0.012 };         // a skeet load of nines: 1200 fps, and it slows fast
// How far to the side a stone goes for being let go of too early (-) or late (+), radians: none within SLIP.easy of a turn either way of the front, and SLIP.worst at most. Guesses.
export const SLIP = { easy: 0.09, rate: 1.5, worst: 0.6 };
export const turnOf = (g, m) => ((m.draw + m.full) / g.whirl) % 1;
export function slip(g, m) { if (!g.whirl) return 0; const t = turnOf(g, m), e = t > 0.5 ? t - 1 : t; return Math.sign(e) * Math.min(SLIP.worst, Math.max(0, Math.abs(e) - SLIP.easy) * SLIP.rate); }
// What you own (and, as rifle and shotgun, which of each is in use), and what there is to shoot with: at a club its loaners too.
export const locker = state => (state.gear.locker ??= { rifles: [], shotguns: [] });
export const longGuns = (state, all, club) => { const own = locker(state)[all === RIFLES ? 'rifles' : 'shotguns']; return Object.keys(all).filter(k => own.includes(k) || (club && all[k].loan)); };
export const inUse = (list, id) => list.includes(id) ? id : list.at(-1);
const ACTION = { bolt: 'Bolt-action rifle', lever: 'Lever-action rifle', semi: 'Semi-automatic rifle, a shot each press', single: 'Single-shot buffalo rifle: slow to load, a high arc', pull: 'Biathlon rifle, the bolt worked with one finger, light to hold still' };
export const rifleNote = g => `${ACTION[g.action ?? 'bolt']}, ${g.round}: ${Math.round(g.muzzle * 3.281)} fps, sighted in at ${US.yd(g.zero)} yards`;
export const shotgunNote = g => ({ pump: 'Pump shotgun: a slide of the hand between shots', 'over-under': 'Over-under shotgun: the second barrel is there at once, and a skeet choke throws a wider pattern',
  'side-by-side': 'Side-by-side shotgun, short barrels: the widest pattern there is, best up close', 'semi-auto': 'Semi-automatic shotgun: the next shell is there by itself' })[g.kind];
export const isGun = g => g.type !== 'sling' && g.type !== 'bow';
export const isArrow = g => g.type === 'bow' || g.type === 'crossbow';           // what it looses is seen in the air, and stays where it sticks
export const reloads = g => g.type === 'pistol' || g.type === 'auto';            // the next shot is there by itself, cock seconds on
export const slingIcon = g => g?.type === 'sling' ? '🪨' : isArrow(g ?? {}) ? '🏹' : g?.type === 'blow' ? '💨' : { soaker: '💦', snow: '❄️', flare: '🎇' }[g?.look] ?? '🔫';
// The groups discs and things to shoot with are listed in (Finn, 2026-12-22: "inventory subcategories for disks and shooting"): the bag on foot,
// the Carried tab and the two clubs' counters all ask these. grouped(DISC_GROUPS, ids) is [[name, its ids], ...], groups with nothing in left out.
const discKind = kind => id => DISCS[id]?.kind === kind;
export const DISC_GROUPS = [['Putters', discKind('putter')], ['Midranges', discKind('midrange')], ['Fairway drivers', discKind('fairway driver')], ['Distance drivers', discKind('distance driver')]];
const quiet = g => isArrow(g) || g.type === 'blow';
export const ARM_GROUPS = [['Slingshots', id => SLINGS[id]?.type === 'sling'], ['BB guns', id => !!SLINGS[id] && SLINGS[id].type !== 'sling' && !quiet(SLINGS[id]) && !SLINGS[id].toy],
  ['Bows and blowguns', id => !!SLINGS[id] && quiet(SLINGS[id])], ['Toys and flares', id => !!SLINGS[id]?.toy], ['Rifles', id => id in RIFLES], ['Shotguns', id => id in SHOTGUNS]];
export const grouped = (groups, ids) => groups.map(([name, has]) => [name, ids.filter(has)]).filter(([, list]) => list.length);
export const bySpeed = (a, b) => parseFloat(DISCS[a].flight) - parseFloat(DISCS[b].flight);     // discs, slowest first
// What it says on a shop shelf or a found card.
export const slingNote = g => g.says ? g.says : g.type === 'bow' ? `${g.compound ? 'Compound' : 'Recurve'} bow: arrows at ${Math.round(g.muzzle * 3.281)} fps${g.compound ? ', and the cams hold the weight for you at full draw' : '; it wants letting go soon after full draw'}`
  : g.whirl ? 'Hold it to whirl, let go as it comes round to the front. Nothing throws a stone farther'
  : g.type === 'sling' ? `Slingshot: ${Math.round((g.speed - 1) * 100)}% faster stones, ${g.spread < 0.002 ? 'very steady' : g.spread < 0.005 ? 'steadier' : 'a wobbly'} aim`
  : `${g.look === 'revolver' ? 'CO2 BB revolver' : { lever: 'Lever-action BB gun', pump: 'Pump BB gun', pistol: 'CO2 BB pistol', auto: 'CO2 BB submachine gun', crossbow: 'Crossbow', blow: 'Blowgun, five feet of tube' }[g.type]}: ${Math.round(g.muzzle * 3.281)} fps, `
    + { lever: 'work the lever between shots', pump: `pump it up to ${g.pumps} times, more for a flatter shot`, pistol: g.look === 'revolver' ? 'the hammer to thumb back between shots, and true for a pistol' : 'a shot each press, but it sways',
      auto: 'hold it and it keeps going, all over the place', crossbow: 'slow to span, then dead steady', blow: 'a deep breath and a quiet puff' }[g.type];
// How you get each one that you don't start with. Lost discs lie in the rough by the course (LOST in
// venues.js); the B52 is the prize for the first clean five at the range; the rest are sold at every
// other workshop (sellsGear). Those marked found lie in the woods on every map (world.js, after the stashes).
export const LOST_DISCS = ['buzzz', 'leopard'];
export const PRIZE_SLING = 'b52';
export const sellsGear = shop => shop % 2 === 0;
// What a new save holds: the disc in hand, the discs and slingshots owned, and which lost discs have been picked
// up (by place in LOST). gear.sling, once set, is the slingshot or gun in hand (△ or 2 changes it at the range);
// without one it is the best slingshot owned.
export const freshGear = () => ({ discs: ['aviar'], slings: ['fork'], disc: 'aviar', lost: [] });
// Cameras (Finn, 2026-12-19: "have a camera also and like set your bike up and take pictures ... of animals"): taken out
// off the bike like the other gear (photo.js). Real names, as text only. mm: the lens (two numbers for a zoom), on 35 mm film;
// look: the film's colour (photo.js's LOOKS). Everyone starts with the disposable; the rest are sold where discs are.
export const CAMERAS = {
  funsaver: { name: 'Good Times disposable', kind: 'disposable, 30 mm', mm: [30], look: 'disposable' },
  epic: { name: 'Ottway Pebble', kind: 'point and shoot, 35 mm f/2.8, Soft Evening film', mm: [35], look: 'portra', price: 15 },
  k1000: { name: 'Ottway Student', kind: 'SLR, 50 mm f/2, Coal Smoke black and white', mm: [50], look: 'trix', price: 22 },
  fm2: { name: 'Ottway Field', kind: 'SLR, 70-210 mm zoom, Parade slide film', mm: [70, 210], look: 'velvia', price: 40 },
  // Four that make another kind of picture (2026-12-28, the drawn page; plain names of our own). ratio: the picture's width over its height (3:2 without); print: it comes out of the front, and whoever is in it keeps it;
  // waist: held low and looked down into; slow: seconds the light takes, so water goes to silk and whoever walks through is not there. shape: how it looks in the hand (activities.js).
  pinhole: { name: 'Pinhole box', kind: 'no lens, five seconds a picture: water goes soft and people disappear', mm: [22], look: 'pinhole', price: 6, slow: 5, shape: 'box' },
  instant: { name: 'Instant camera', kind: 'the print comes out of the front, square, for whoever is in it', mm: [38], look: 'instant', price: 18, ratio: 1, print: true, shape: 'instant' },
  wide: { name: 'Wide camera', kind: 'a whole ridgeline in one picture, slide film', mm: [38], look: 'velvia', price: 34, ratio: 2.6, shape: 'wide' },
  twin: { name: 'Twin lens camera', kind: 'square pictures, held at the waist and looked down into, black and white', mm: [34], look: 'trix', price: 48, ratio: 1, waist: true, shape: 'twin' },
};
export const camerasOf = state => (state.gear.cams ??= ['funsaver']);
export const cameraOf = state => { const own = camerasOf(state); return CAMERAS[own.includes(state.gear.cam) ? state.gear.cam : own.at(-1)]; };
// Binoculars for birding (Finn, 2026-12-20: "You could put a little birding in the game as well"): taken out from the bag on foot
// like the camera (photo.js). fov: the view through them (degrees, up the screen); hold: seconds a bird must stay in the middle to
// be named; shake: how much the view sways in the hands. Everyone starts with an old pair; the rest are sold where cameras are.
export const BINOCULARS = {
  tasco: { name: 'Attic 7x35', kind: 'an old pair, 7x', fov: 6.4, hold: 1.3, shake: 1.6 },
  bushnell: { name: 'Fieldfare 8x42', kind: '8x, sharp and bright', fov: 5.6, hold: 0.9, shake: 1.1, price: 12 },
  monarch: { name: 'Fieldfare Kinglet 8x42', kind: '8x, a wide, crisp view', fov: 6, hold: 0.6, shake: 0.9, price: 25 },
  swaro: { name: 'Fernblick 10x42', kind: '10x, the best glass there is', fov: 4.6, hold: 0.45, shake: 0.8, price: 45 },
  // Three that aren't a pair of binoculars. one: one round view; legs: it stands on its own, so nothing shakes and you don't walk with it, and zoom is how far in and out it goes.
  opera: { name: 'Opera glasses', kind: '3x, gilt and pearl. Hopeless in the woods, perfect at the movies', fov: 15, hold: 2.4, shake: 0.35, price: 4, shape: 'opera' },
  mono: { name: 'Pocket monocular', kind: '8x, one eye and one hand', fov: 5.6, hold: 1, shake: 1.9, price: 5, one: true, shape: 'mono' },
  scope: { name: 'Spotting scope', kind: '20x to 60x on its own legs: the far cliffs, and the moon', fov: 2, hold: 0.4, shake: 0.03, price: 60, one: true, legs: true, zoom: [0.8, 2.4], shape: 'scope' },
};
export const glassesOf = state => (state.gear.glass ??= ['tasco']);
export const glassOf = state => { const own = glassesOf(state); return BINOCULARS[own.includes(state.gear.bino) ? state.gear.bino : own.at(-1)]; };

// ---- Shooting one ----
// What pulling the trigger does, by the kind of thing in hand (gear.js types), for the range and the club alike. m keeps draw, full,
// armed, cocked and cockT; pull: the trigger is held; press: it just went down; loose: it was just let go; ready: there is a shot to take.
// Returns { fire (0..1, or null), drawn }.
export const DRAW = 0.7;                        // seconds to draw a slingshot
export function trigger(g, m, { pull, press, loose, ready }, dt, sound) {
  if (m.cockT > 0 && (m.cockT -= dt) <= 0) m.cocked = true;
  let fire = null, drawn = 1; m.slip = 0;
  if (g.type === 'sling' || g.type === 'bow' || g.type === 'pump' || g.type === 'blow') {
    const pump = g.type === 'pump', T = pump ? g.pump * g.pumps : g.draw ?? DRAW;
    if (press && ready) m.armed = true;
    if (pull && m.armed) {
      const was = m.draw;
      m.draw = Math.min(T, m.draw + dt);
      if (m.draw >= T) m.full += dt;
      if (pump && Math.floor(m.draw / g.pump + 1e-6) > Math.floor(was / g.pump + 1e-6)) sound.pumpStroke();
    }
    drawn = pump ? Math.floor(m.draw / g.pump + 1e-6) / g.pumps : m.draw / T;
    if (loose && m.armed) {
      if (drawn > (pump ? 0 : g.type === 'bow' || g.type === 'blow' ? 0.4 : 0.15)) fire = drawn;   // a bow barely drawn is eased back down
      if (fire) m.slip = slip(g, m);
      m.armed = false; m.draw = 0; m.full = 0;
    }
  } else {
    if ((press || (pull && g.type === 'auto')) && ready) {
      if (m.cocked) fire = 1;
      else if ((g.type === 'lever' || g.type === 'crossbow') && !(m.cockT > 0)) { m.cockT = g.cock; g.type === 'lever' ? sound.lever() : sound.pumpStroke(); }
    }
    drawn = m.cocked ? 1 : m.cockT > 0 ? 1 - m.cockT / (g.cock ?? g.bolt) : 0;
  }
  return { fire, drawn };
}
// How far the aim drifts with g in hand (radians), before a beer, a cigarette or the dark: a drawn arm tires.
export const drift = (g, m, drawn, hold = 1.5) => g.type === 'sling' || g.type === 'bow'
  ? g.spread * (m.armed ? (drawn < 1 ? 1.4 : 0.8) : 1.2) + Math.max(0, m.full - (g.hold ?? hold)) * 0.007 : g.spread;
export const shotSound = (g, sound) => g.sound ? sound[g.sound](1) : g.type === 'sling' ? sound.snap() : isArrow(g) ? sound.twang() : g.type === 'blow' ? sound.puff(1) : g.type === 'rifle' ? sound.rifle(g.kick ?? 1) : g.type === 'shotgun' ? sound.shotgun() : sound.pop(reloads(g));

// ---- Dyed discs (2026-12-28, the drawn page's "hand dyed, no two alike"): Tilda, in High Flange's disc town (hobbyTown.js), dyes the one in your hand. gear.dyes: a number for each disc dyed, which
// makes its colors and its swirl (activities.js discLook). How it flies does not change. ----
export const DYE = { price: 14 };
const INKS = [0x1b2c7a, 0xe5195f, 0xffb02e, 0x3fc7c0, 0x7a2fb0, 0xf26a1b, 0x2f8f5a, 0x111827, 0xf7f3e8, 0xd4145a];
export const dyeOf = s => s.gear?.dyes?.[s.gear.disc] ?? null;
export function dyeDisc(s, dice = Math.random()) { if (!s.gear || s.caps < DYE.price) return null; s.caps -= DYE.price; return (s.gear.dyes ??= {})[s.gear.disc] = 1 + Math.floor(dice * 1e6); }
// The tour stamp (the drawn page: "One color a year, given out at the weekend round"): a whole round of disc golf played while a weekend meet is on stamps the disc in your hand with the year's color. gear.stamps: { disc: year }. Looks only.
export const stampOf = s => s.gear?.stamps?.[s.gear.disc] ?? null;
export const STAMPS = [0xe5195f, 0x3fc7c0, 0xffb02e, 0x7a2fb0, 0x2f8f5a, 0xf26a1b, 0x1b2c7a];
export const STAMP_NAMES = ['rose', 'sea green', 'gold', 'violet', 'forest green', 'orange', 'navy'];
export function giveStamp(s) { const y = Math.max(0, Math.floor((s.year ?? 0) / 12)), had = s.gear.stamps ??= {}; if (Object.values(had).includes(y)) return null; had[s.gear.disc] = y; return y; }
// Four different inks, how tightly it turns, and how many arms it has.
export function inksOf(n) { const l = [], at = k => (n * (k * 2 + 3) + (n >> (k + 2))) % INKS.length; for (let k = 0; l.length < 4 && k < 40; k++) { const c = INKS[(at(k) + (k > 12 ? k : 0)) % INKS.length]; if (!l.includes(c)) l.push(c); } return { inks: l, turn: 2 + (n % 7) * 0.7, arms: 2 + n % 4 }; }
