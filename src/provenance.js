// Frame provenance (Finn, 2026-12-19: "I really like frame provenance as well"): every frame you own has a serial
// number, the marks of its years, and a short history of the people who had it before you, ending with how it
// came to you. Grails get better stories. No rendering, so check.mjs runs it.
//
// The record kept in the save is small: state.papers[frame id] = { seed, how, date }. The history itself is
// made again from the seed each time, so it never changes for that frame in that save, and the tables below can
// be improved without breaking anyone's papers. Old saves get papers made up for the frames they already own.
//
// Made up: every person, price and serial number. Serial formats are plausible, not any maker's real scheme.
// Real: the places and the events, with the years they ran, so a story never has a frame at a race before it
// was made or after the race ended (Repack 1976-79; the Pearl Pass tour from 1976; the Kamikaze at Mammoth
// 1985-99; the first mountain bike world championships, Durango, 1990; the 24 Hours of Canaan from 1992;
// Kingdom Trails from 1994; D2R2 from 2005; the Tour Divide from 2008; Rasputitsa from 2013).

import { madeBy } from './makers.js';

const BUILDERS = ['Fat Chance', 'Ritchey', 'Yeti', 'Salsa', 'Merlin', 'Bontrager', 'Breezer', 'Ibis', 'Black Mountain Cycles', 'Tumbleweed'];

const rng = seed => () => {
  let t = seed = (seed + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
// A whole number from a string, for frames whose papers were drawn up before there was a seed.
export const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

const NAMES = ['Dave', 'Kim', 'Rich', 'Lisa', 'Tom', 'Jen', 'Steve', 'Gail', 'Rob', 'Sue', 'Doug', 'Karen', 'Ned', 'Wendy', 'Theo', 'Ana',
  'Marcus', 'Priya', 'Sam', 'Jo', 'Eli', 'Mara', 'Jamal', 'Ruth', 'Hector', 'Bev', 'Walt', 'Nina', 'Carl', 'Deb', 'Luis', 'Holly'];
const NEAR = ['Medford, Massachusetts', 'Somerville, Massachusetts', 'Northampton, Massachusetts', 'Jamaica Plain, Massachusetts', 'Burlington, Vermont',
  'Brattleboro, Vermont', 'Portland, Maine', 'Keene, New Hampshire', 'Providence, Rhode Island', 'New Haven, Connecticut', 'Stoneham, Massachusetts'];
const FAR = ['Fairfax, California', 'Durango, Colorado', 'Crested Butte, Colorado', 'Moab, Utah', 'Boulder, Colorado', 'Bend, Oregon',
  'Missoula, Montana', 'Asheville, North Carolina', 'Mammoth Lakes, California', 'Ithaca, New York'];

// What an owner did with it. from/to: the years it could happen (an owner must have the frame for some of them);
// kind: 'mtb' (26" and other mountain wheels), 'road' (700c and 650b: touring, gravel) or 'any'; grail: only the grails.
const DID = [
  { t: 'raced the Repack downhill on Mount Tamalpais on it, the hub smoking', from: 1976, to: 1979, kind: 'mtb', grail: true, at: 'Fairfax, California' },
  { t: 'raced it at the first world championships, at Purgatory', from: 1990, to: 1990, kind: 'mtb', grail: true, at: 'Durango, Colorado' },
  { t: 'raced the Kamikaze down Mammoth Mountain on it', from: 1985, to: 1999, kind: 'mtb', grail: true, at: 'Mammoth Lakes, California' },
  { t: "raced it for a shop's team, expert class, three seasons", from: 1983, to: 2003, kind: 'mtb', grail: true },
  { t: 'rode it over Pearl Pass from Crested Butte to Aspen', from: 1976, to: 2026, kind: 'mtb' },
  { t: 'raced it in the sport class all over New England', from: 1983, to: 2005, kind: 'mtb', near: true },
  { t: 'rode the 24 Hours of Canaan on it, in the mud', from: 1992, to: 2026, kind: 'mtb' },
  { t: 'rode the Fells on it every Sunday', from: 1980, to: 2026, kind: 'mtb', near: true },
  { t: 'took it up to Kingdom Trails every fall', from: 1994, to: 2026, kind: 'mtb', near: true },
  { t: 'rode D2R2 on it, the long loop', from: 2005, to: 2026, kind: 'road', near: true },
  { t: 'rode the Tour Divide on it, Banff to the border', from: 2008, to: 2026, kind: 'road' },
  { t: 'rode Rasputitsa on it, in the April mud', from: 2013, to: 2026, kind: 'road' },
  { t: 'toured the Maine coast on it with panniers', from: 1970, to: 2026, kind: 'road', near: true },
  { t: 'rode it to work every day, winters too', from: 1970, to: 2026, kind: 'any' },
  { t: 'rode it all through college', from: 1970, to: 2026, kind: 'any' },
  { t: 'put slicks and a milk crate on it and rode it round town', from: 1970, to: 2026, kind: 'any' },
  { t: 'lent it to a nephew for a summer and got it back with a bent wheel', from: 1970, to: 2026, kind: 'any' },
  { t: 'rode it twice and hung it from the garage rafters', from: 1970, to: 2026, kind: 'any' },
  { t: 'kept it in the barn under a tarp', from: 1970, to: 2026, kind: 'any' },
  { t: 'rode it on the rail trails with the kids', from: 1990, to: 2026, kind: 'any' },
];
// How it went to the next owner.
const PASSED = ['sold it at a yard sale for $40', 'sold it on Craigslist', 'left it at the town swap shed', 'sold it at an estate sale',
  'traded it for a guitar amp', 'gave it to a neighbour', 'sold it at a bike swap', 'put it on the porch with a FREE sign, then took $20 for it', 'sold it on eBay'];
// How the last owner parted with it, by how it came to you.
const LOST = ['left it in the woods after a crash and never came back for it', 'hid it in the woods to walk home on a flat, and never found the spot again',
  'stashed it in the trees on a ride and moved away that summer'];
const lastHand = how => /^found/.test(how ?? '') ? LOST : /free bin/.test(how ?? '') ? ['left it in a free bin, no note']
  : /^bought/.test(how ?? '') ? ['traded it in at the shop for store credit', 'sold it to the shop'] : /^won/.test(how ?? '') ? ['left it out there as a prize for whoever earned it'] : null;
const MARKS = ['the original decals', 'a sticker from a long-gone bike shop on the seat tube', 'a zip code engraved on the bottom bracket shell',
  'a respray in a colour close to the first', 'chainsuck scars on the drive-side chainstay', 'paint rubbed through by cable housing on the head tube',
  'a faded race number sticker on the top tube', 'touch-up paint on the chainstays'];
const HURT = ['a ding in the top tube', 'surface rust in the bottom bracket shell', 'a scuffed and scratched down tube', 'a seized seatpost freed with heat'];

const pick = (r, list) => list[Math.floor(r() * list.length)];   // undefined from an empty list
const kindOf = f => ['700c', '650b', '20'].includes(f.wheel) ? 'road' : 'mtb';
const money = n => '$' + n.toLocaleString('en-US');

// The papers for a frame: { serial, owners: how many had it before you, lines: [the history, oldest first],
// lore: something people say about frames like it, if they do (worldframes.js). marks: what the years left on it, short: a line for its tile }.
// f: the frame (catalogue.js); rec: its record in state.papers; grail: one of world.GRAILS; condition: 0 to 1.
export function papers(f, rec = {}, grail = false, condition = 1) {
  const r = rng((rec.seed ?? 0) ^ hash(f.id)), made = f.year ?? 2000, now = Math.max(made, +(rec.date ?? '').slice(0, 4) || 2026);
  const yy = String(made).slice(2), builder = BUILDERS.includes(madeBy(f));
  const serial = builder ? `${yy}-${String(100 + Math.floor(r() * 900)).padStart(4, '0')}`
    : `${String.fromCharCode(65 + r() * 26 | 0)}${String.fromCharCode(65 + r() * 26 | 0)}${String(Math.floor(r() * 9e6) + 1e6)}`;
  const where = builder && r() < 0.5 ? 'on the left dropout' : pick(r, ['under the bottom bracket', 'under the bottom bracket', 'on the head tube, under the badge']);
  // How many had it before you: none for a frame bought new, one for most frames a few years old, up to four for the oldest.
  const age = now - made, bought = /^bought (it )?new/i.test(rec.how ?? '');
  const owners = bought || age < 1 ? 0 : Math.max(age >= 2 ? 1 : 0, Math.min(4, Math.round(age / 14 + r() * 2)));
  // When each one had it: the years from new to now, cut at random places.
  const cuts = [made, ...Array.from({ length: Math.max(0, owners - 1) }, () => made + Math.ceil(r() * (now - made))).sort((a, b) => a - b), now];
  const used = new Set(), lines = [];
  for (let k = 0; k < owners; k++) {
    const from = cuts[k], to = Math.max(from, cuts[k + 1]);
    const who = `${pick(r, NAMES)} ${String.fromCharCode(65 + r() * 26 | 0)}.`, near = r() < (grail ? 0.4 : 0.65), far = pick(r, FAR), home = pick(r, NEAR);
    // What they did: a grail's first owner gets a grail story if one fits its years; anyone else, anything that fits.
    const fits = DID.filter(d => !used.has(d) && d.from <= to && d.to >= from && (d.kind === 'any' || d.kind === kindOf(f)) && (!d.grail || (grail && k === 0)));
    const best = grail && k === 0 && fits.filter(d => d.grail).length ? fits.filter(d => d.grail) : fits.filter(d => !d.grail);
    const did = pick(r, best.length ? best : fits);
    if (did) used.add(did);
    const town = did?.at ?? (near || did?.near ? home : far);
    const price = Math.round((made < 1990 ? 450 + r() * 450 : made < 2005 ? 550 + r() * 850 : 900 + r() * 1500) * (grail ? 2.2 : 1) / 10) * 10;
    const start = k === 0 ? `bought it new for ${money(price)}` : null;
    const end = pick(r, (k < owners - 1 ? PASSED : lastHand(rec.how) ?? []).filter(e => !used.has(e)));
    used.add(end);
    const what = [start, did?.t].filter(Boolean).join(' and ');
    lines.push(`${from === to ? from : `${from}–${to}`} · ${who}, ${town}: ${what}.${end ? ` ${end[0].toUpperCase()}${end.slice(1)}.` : ''}`);
  }
  lines.push(`${now} · You: ${rec.how ?? 'it came to you somewhere along the way'}.`);
  // The marks of its years: a grail keeps its original decals; a rough frame shows it.
  const marks = [];
  if (bought && age < 2) marks.push("the shop's hang tag, still on the top tube");
  else if (grail) marks.push('the original decals, never resprayed');
  for (let k = grail ? 1 : 0; k < (bought && age < 2 ? 0 : age > 10 ? 2 : 1); k++) { const m = pick(r, MARKS); if (!marks.includes(m) && !(grail && /respray|decals/.test(m))) marks.push(m); }
  if (condition < 0.6) marks.push(pick(r, HURT));
  return { serial, where, owners, lines, marks, lore: f.lore?.[(rec.seed ?? 0) % f.lore.length], short: `Serial ${serial} · ${owners ? `${owners} owner${owners > 1 ? 's' : ''} before you` : 'yours from new'}` };
}

// Write the papers for a frame as it comes to you, if it has none: how ('found by the water off the Cross Fells Trail',
// 'bought new at Main Street Cycles'), and today's date (it ends the history). Returns the record.
export function note(state, id, how, seed = Math.floor(Math.random() * 2 ** 31), date = new Date().toISOString().slice(0, 10)) {
  state.papers ??= {};
  return state.papers[id] ??= { seed, how, date };
}

// How a stash's spot reads after "found it".
export function foundAt(spot, trail) {
  const at = { summit: 'on a summit', 'spit of land': 'on a spit of land in the water', 'deep woods': 'in the deep woods', 'giant tree': 'under a giant tree',
    'trail end': 'past the end of a trail', 'far from town': 'far out in the woods' }[spot] ?? spot ?? 'in the woods';
  return `found it ${at}${trail ? ` near ${trail}` : ''}`;
}
