// Favours and errands for the people round town (Finn, 2026-12-20: "Brainstorm more NPC quests"; he picked all of these but
// walking a newbie round). Most are asked for at the bar (world.BAR): the bartender sells a rumour for a beer, the regulars want
// a part, a photo, a bike for the day, a sunset ride or ice for the party, Kai wants a hill climb, and the board by the door has
// what was lost on the trails. Now and then someone runs out of food on a summit and texts you. No rendering: main.js draws
// what is out in the world (the lost thing, the people waiting) and runs the cards; check.mjs checks the places.
//
// state.quests (the map's save): { on: [quest...], at: { kind: odo when it may be asked again }, done: { kind: n } }.
// A quest: { kind, who, ... } with what each kind needs below. state.lent (the rider's save) is a garage bike out on loan.
import { STASHES, SUMMITS, PATHS, BAR, STORE, POST, GRAILS, rarity, blocked, surfaceAt, height, HALF } from './world.js';
import { PARTS, title } from './catalogue.js';
import { tradeIn } from './economy.js';
import { cut } from './loot.js';
import { routeBetween, raceSpeed, ROSTER } from './riders.js';
import { SNACKS, addBeer, addTo } from './snacks.js';
import { quest } from './pay.js';

export const BARKEEP = { 'The Sheepfold Tap': 'Sal', 'The Lucky Spoke': 'Dottie', 'The Gap Tavern': 'Hal', 'The Kingpost': 'Mags', 'The Four Winds Tap': 'Lefty', 'The Uff Da Tap': 'Arlene', 'The Last Depot': 'Bea', 'The Puddingstone': 'Ruthie', 'The Stag': 'Fiona', 'The Sawdust Tap': 'Merle', 'Enoteca del Corso': 'Marisa', 'The Slipped Chain': 'Mabel' };
export const barkeep = () => BAR ? BARKEEP[BAR.name] ?? 'the bartender' : 'the bartender';
// What each kind is called, what it pays, and how far you ride (metres) before it is asked again once done or given up.
export const KINDS = {
  rumour:  { name: 'A rumour', again: 1500 },
  part:    { name: 'Find me a part', again: 2000 },
  party:   { name: 'Party run', pay: quest(5), again: 6000 },
  lend:    { name: 'Lend a bike', again: 1500 },
  bonk:    { name: 'Bonk rescue', pay: quest(5), again: 0 },
  photo:   { name: 'Photo request', again: 2000 },
  sunset:  { name: 'Sunset ride', pay: quest(5), again: 3000 },
  lost:    { name: 'Lost and found', pay: quest(5), again: 2000 },
  climb:   { name: "Kai's hill climb", again: 800 },
};
export const book = state => {
  const q = state.quests ??= {};
  q.on ??= []; q.at ??= {}; q.done ??= {};
  return q;
};
export const onNow = (state, kind) => book(state).on.find(q => q.kind === kind);
// May this kind be asked now: none on, and ridden far enough since the last one.
export const ready = (state, kind) => !onNow(state, kind) && (state.odo ?? 0) >= (book(state).at[kind] ?? 0);
export function start(state, quest) { book(state).on.push(quest); return quest; }
// Done (paid or not) or given up: off the list, and not asked again for a while.
export function end(state, quest, done = true) {
  const b = book(state);
  b.on = b.on.filter(q => q !== quest);
  b.at[quest.kind] = (state.odo ?? 0) + KINDS[quest.kind].again;
  if (done) b.done[quest.kind] = (b.done[quest.kind] || 0) + 1;
}
// A name from the crowd for whoever asks, the same for a while (seed: how far you've ridden, by the kilometre).
const CROWD = ROSTER.filter(r => r.crowd).map(r => r.name);
export const someoneFor = (state, k = 0) => CROWD[(Math.floor((state.odo ?? 0) / 1000) * 7 + k * 5) % CROWD.length];
const near = (a, x, z) => Math.hypot(a.x - x, a.z - z);
const hash = n => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

// ---- Rumours: the bartender's tip for a beer. The best thing in a box not opened yet and not already marked: a grail first, then a
// rare part, then anything, nearest the bar first within each. -1 if there is none.
const TIER = { legendary: 3, heirloom: 2.5, rare: 2, common: 1, kit: 0.5, iced: 0 };
export function rumour(state) {
  let best = -1, score = -1;
  STASHES.forEach((s, i) => {
    if (state.found.includes(i) || state.revealed?.includes(i) || (state.tips ?? []).some(t => t.i === i)) return;
    const t = TIER[rarity(s)] ?? 1, d = BAR ? near(s, BAR.x, BAR.z) : 0;
    if (!t || d < 150) return;
    const v = t * 10 - d / 1000;
    if (v > score) { score = v; best = i; }
  });
  return best;
}

// ---- Find me a part: one real part someone needs, for more than trade-in. Half the time one you have spare (seed odd).
const WANT = ['pedals', 'saddle', 'grips', 'stem', 'bars', 'tyres', 'light', 'bell', 'kickstand', 'levers', 'brakes', 'rearMech', 'cranks'];
const findable = (s, p) => p.id !== 'none' && !p.late && !p.winter && !p.custom && !p.base && !GRAILS.includes(p.id) && !(s === 'light' && p.mount === 'head');
export const spare = (state, s, id) => id in (state.owned[s] ?? {}) && !Object.keys(state.build).some(t => t === s && state.build[t] === id);
export function wantedPart(state, seed) {
  const pool = [];
  for (const s of WANT) for (const p of cut(state, null, s, PARTS[s] ?? [])) if (findable(s, p)) pool.push([s, p.id]);
  const mine = pool.filter(([s, id]) => spare(state, s, id));
  const from = seed % 2 && mine.length ? mine : pool;
  const [slot, id] = from[Math.floor(hash(seed) * from.length)];
  return { slot, id, pay: partPay(slot) };
}
export const partPay = slot => quest(3 + 2 * tradeIn(slot, 1));
export const partName = (slot, id) => title(PARTS[slot].find(p => p.id === id));

// ---- Photo requests: a picture with one of these in it, big enough (lens.js MIN_FILL). A cat counts any cat; deer any deer.
export const PHOTO = {
  deer: { name: 'a deer', is: s => ['buck', 'doe', 'fawn'].includes(s.kind), pay: quest(5) },
  goose: { name: 'a goose', is: s => s.kind === 'goose', pay: quest(4) },
  rabbit: { name: 'a rabbit', is: s => s.kind === 'rabbit', pay: quest(4) },
  squirrel: { name: 'a squirrel', is: s => s.kind === 'squirrel', pay: quest(5) },
  cat: { name: 'a cat', is: s => s.kind === 'cat', pay: quest(3) },
  kai: { name: 'Kai out riding', is: s => s.kind === 'person' && s.name === 'Kai', pay: quest(4) },
};
export const photoWant = seed => Object.keys(PHOTO)[Math.floor(hash(seed + 3) * Object.keys(PHOTO).length)];
export const photoMatches = (want, seen, fill = 0.06) => seen.some(s => (s.fill ?? 1) >= fill && PHOTO[want].is(s));

// ---- Lost and found: a kendama or a disc dropped beside a trail 300 to 1100 m from the bar. The board says which trail and
// roughly where; it lies 1.6 m off the trail's middle. seed picks the spot.
export const LOST = { kendama: 'a green kendama', disc: 'a pink Nuthatch putter' };
export function lostSpot(seed) {
  if (!BAR) return null;
  const tries = [];
  PATHS.forEach((p, i) => {
    if (p.groomed || !['dirt', 'gravel', 'rock'].includes(p.surface) || !p.name) return;
    for (let k = 2; k < p.pts.length - 2; k += 6) {
      const d = Math.hypot(p.pts[k] - BAR.x, p.pts[k + 1] - BAR.z);
      if (d > 300 && d < 1100) tries.push([i, k]);
    }
  });
  for (let n = 0; n < 12 && tries.length; n++) {
    const [i, k] = tries[Math.floor(hash(seed + n * 17) * tries.length)], P = PATHS[i].pts;
    const dx = P[k + 2] - P[k], dz = P[k + 3] - P[k + 1], l = Math.hypot(dx, dz) || 1, side = PATHS[i].half + 0.8;
    for (const sd of [side, -side]) {
      const x = P[k] - dz / l * sd, z = P[k + 1] + dx / l * sd;
      if (!blocked(x, z) && surfaceAt(x, z) !== 'water' && Math.abs(x) < HALF - 20 && Math.abs(z) < HALF - 20)
        return { x, z, trail: PATHS[i].name, what: hash(seed + 5) < 0.5 ? 'kendama' : 'disc',
          // the board's guess: somewhere within 60 m of here
          near: { x: x + (hash(seed + 7) - 0.5) * 80, z: z + (hash(seed + 9) - 0.5) * 80 } };
    }
  }
  return null;
}

// ---- Summits: where a bonked rider sits, the sunset is watched from, and Kai's climb ends.
// A summit you can ride to: the path point nearest it, within 80 m.
export function topOf(i) {
  const s = SUMMITS[i];
  if (!s) return null;
  let best = null, d = 80;
  for (const p of PATHS) for (let k = 0; k < p.pts.length; k += 2) {
    const e = Math.hypot(p.pts[k] - s.x, p.pts[k + 1] - s.z);
    if (e < d) { d = e; best = [p.pts[k], p.pts[k + 1]]; }
  }
  return best && { i, x: best[0], z: best[1], asl: s.asl };
}
export const TOPS = SUMMITS.map((s, i) => topOf(i)).filter(Boolean);
// Bonk rescue: a summit 350 to 1600 m from you (the nearest past 350 m if none), or null.
export function bonkTop(x, z, seed) {
  const ok = TOPS.filter(t => near(t, x, z) > 350 && near(t, x, z) < 1600);
  return ok.length ? ok[Math.floor(hash(seed) * ok.length)] : TOPS.filter(t => near(t, x, z) > 350).sort((a, b) => near(a, x, z) - near(b, x, z))[0] ?? null;
}
export const BONK_PAY = quest(5);

// Sunset ride: the highest top you can get to from the bar before 18:00, given `metres` you might ride by then.
export function sunsetTop(metres) {
  if (!BAR) return null;
  const ok = TOPS.filter(t => near(t, BAR.x, BAR.z) * 1.4 < metres && near(t, BAR.x, BAR.z) > 200);
  return ok.sort((a, b) => b.asl - a.asl)[0] ?? null;
}

// Party run: ice and a six-pack from the corner store, or the DJ's speaker from the post office, to the bar before the party.
export const RUNS = { ice: { name: 'ice and a six-pack', from: () => STORE, where: () => STORE?.name ?? 'the corner store' },
  speaker: { name: "the DJ's speaker", from: () => POST, where: () => POST?.name ?? 'the post office' } };

// ---- Kai's hill climb: from the foot of the biggest climb on the way from the bar to a summit, to the top, against Kai, who
// rides it flat out (riders.js race) on KAI_WKG, a little more each time you beat him. Worked out the first time it's asked.
export const KAI_WKG = [8.6, 9.2, 9.8, 10.4];   // over 600 m of 10% the game's rider makes about 30 km/h seated; Kai first about 34, then quicker
export const kaiWkg = state => KAI_WKG[Math.min(KAI_WKG.length - 1, book(state).done.climbWon || 0)];
let climbs = null;
export function climb() {
  if (climbs) return climbs[0] ?? null;
  climbs = [];
  if (!BAR) return null;
  for (const t of TOPS) {
    const way = routeBetween(BAR.x, BAR.z, t.x, t.z);
    if (!way || way.length < 4) continue;
    // From the lowest point in the last 1.8 km to the top.
    let run = 0, low = way.length - 1;
    for (let k = way.length - 1; k > 0 && run < 1800; k--) {
      run += Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1]);
      if (height(way[k - 1][0], way[k - 1][1]) < height(way[low][0], way[low][1])) low = k - 1;
    }
    const pts = way.slice(low), gain = height(t.x, t.z) - height(pts[0][0], pts[0][1]);
    let len = 0;
    for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (gain > 20 && len > 300) climbs.push({ top: t, pts, gain, len });
  }
  climbs.sort((a, b) => b.gain - a.gain);
  return climbs[0] ?? null;
}
// How long Kai takes, worked out the way riders.js rides it (for the card and for check.mjs).
export function kaiTime(c, wkg) {
  let t = 0, v = 0;
  for (let k = 1; k < c.pts.length; k++) {
    const a = c.pts[k - 1], b = c.pts[k], len = Math.max(0.5, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const want = raceSpeed(wkg, (height(b[0], b[1]) - height(a[0], a[1])) / len, a[2]);
    v = v < want ? Math.min(want, Math.sqrt(v * v + 4 * len)) : want;
    t += len / Math.max(0.5, v);
  }
  return t;
}
export const CLIMB_PAY = [quest(8), quest(3)];           // a win: the first time, after

// ---- Lend a bike: a kept bike goes off with a regular for LEND_KM of your riding, and comes back a little worn, with a gift.
export const LEND_KM = 4000;
export function lend(state, i, who) {
  const bike = state.garage.splice(i, 1)[0];
  state.lent = { bike, who, back: (state.odo ?? 0) + LEND_KM };
  return bike;
}
// Back yet? Puts it back in the garage, its parts a little worn, and gives the gift. Returns what to say, or null.
const GIFTS = [
  s => { addBeer(s, 'pbr', 6); return 'a six-pack of Honorable Mention'; },
  s => { addTo(s, 'snack', 'whoopie', 2); return 'two whoopie pies'; },
  s => { s.beans = (s.beans || 0) + 3; return 'a bag of good coffee beans'; },
  s => { s.caps += quest(6); return `${quest(6)} caps`; },
  s => { s.treats = (s.treats || 0) + 10; return 'a bag of cat treats'; },
];
export function lentBack(state) {
  const L = state.lent;
  if (!L || (state.odo ?? 0) < L.back) return null;
  for (const p of L.bike.parts) if (p[2] != null) p[2] = Math.max(0.15, p[2] - 0.04 - 0.04 * hash(p[1].length + L.back));
  (state.garage ??= []).push(L.bike);
  const gift = GIFTS[Math.floor(hash(L.back) * GIFTS.length)](state);
  state.lent = null;
  return { who: L.who, name: L.bike.name, gift };
}
export { SNACKS };
