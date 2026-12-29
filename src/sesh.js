// Seshing with the other riders (Finn, 2026-12-21: "smoking and drinking with npc's should have them smoking and drinking as well,
// and option to pass and trade brews smokes spliffs etc. make chilling and seshing well developed ... when you encounter someone.
// Mostly just being able to be like, offer spliff, offer cigarette, offer beer, etc. You know, compete at can shooting ...
// Develop the players a little bit more"). No rendering: activities.js runs a hang out with these rules, peopleMesh.js draws a rider's
// hand, main.js puts riders at your fire.
//
// Each rider has a profile: where they're from, what they're into, what they drink, smoke and eat (their favourite kind of each, or
// none), whether they smoke weed, a strain they carry, how good they are with a slingshot. What they carry is a little stock a
// restock (every 4 km you ride), less whatever they've given you since. You and each rider are mates by degrees (`state.mates`,
// the rider's save, since the riders are the same on every map): hanging out, things given and taken, joints passed and matches
// shot all count, and each level opens more: they hand things round unasked, turn up at your fire, and the named seven each hand
// over something of their own once you're best mates.
import { MAP_ID } from './maps.js';
import { BEERS, SMOKES, SNACKS, HOUSE_BEER, HOUSE_SMOKE, VAPES, STRAINS, JOINT_G, SPLIFF_G, kinds, takeOne, addBeer, addSmoke, addTo, pantry, addWeed } from './snacks.js';
import { PRIDE } from './localbook.js';
import * as US from './units.js';

// beer, smoke, snack: their favourite of each (an id in snacks.js), or null for one who doesn't drink or smoke. weed: they smoke it;
// carry: what they have on them to share ('beer', 'smoke', 'weed', 'snack'). strain: the one they carry (an index in STRAINS).
// shoot: 0 to 1 with a slingshot. no: what they say turning a beer or a smoke down. fave: said when handed their favourite.
// friend: what they talk about once you're friends. keep: [slot, part id], handed over once you're best mates.
const NAMED = {
  kai: { from: 'Somerville', into: 'racing, intervals and every segment on the map', beer: null, smoke: null, weed: false, snack: 'clif', coffee: true, carry: ['snack'], shoot: 0.7,
    no: "Can't, I'm in a training block. I'll have a bar though.", fave: 'Clif bar. Fuel. You get it.',
    friend: ["Don't tell anyone, but I took a rest day last week. Felt amazing.", 'I time myself to the café. Every time. It is a sickness.', 'You climb better than you think. Stop sitting down so much.'],
    keep: ['pedals', 'time-atac'], about: 'Rides the Summit race bike flat out everywhere and is weirdly nice about it.' },
  june: { from: 'Hartwell, born and raised', into: 'the café, the geese and her basket', beer: 'genny', smoke: null, weed: false, snack: 'whoopie', coffee: true, carry: ['beer', 'snack'], shoot: 0.3,
    no: "Oh, not for me, love. Never took it up.", fave: 'A Genny Cream! My dad drank these. Cheers.',
    friend: ['I put a whoopie pie in the basket every ride. For emergencies.', 'My granddaughter says I should get a new bike. I said this one has a basket.', 'The geese bit the mailman. I was so proud.'],
    keep: ['bell', 'crane-karen'], about: 'Rides to the café and back on a basket bike and knows everyone.' },
  dez: { from: 'Worcester', into: 'barn finds, coaster brakes and the old klunker days', beer: 'pbr', smoke: 'camel', weed: true, snack: 'jerky', carry: ['beer', 'smoke', 'weed'], strain: 10, shoot: 0.6,
    fave: "Pabst! Now you're talking.",
    friend: ["Got my first klunker for a case of beer. Best trade I ever made.", "I roll 'em fat. Life's short.", 'Somebody should build a jump over the creek. Somebody being us.'],
    keep: ['pedals', 'onza-ho'], about: 'Rides a forty-dollar barn-find klunker with a coaster brake. Always has a Camel going.' },
  ola: { from: 'Bergen, by way of Burlington', into: 'touring, the coast and sleeping out', beer: 'allagash', smoke: null, weed: true, snack: 'trailmix', coffee: true, carry: ['beer', 'snack'], shoot: 0.5,
    no: 'No thanks, never smoked. Pass me the other thing though, if it comes round.', fave: 'Allagash, oh, that is lovely. Thank you.',
    friend: ['I carry a little stove everywhere. Coffee by a pond beats any café.', 'In Norway we call this kos. Sitting about, warm, with friends.', 'Next summer I go to the coast and keep going. You should come.'],
    keep: ['saddle', 'brooks-b17'], about: 'Tours on a drop-bar bike with wool socks and a stove, and is always going somewhere far.' },
  remy: { from: 'Burlington', into: 'the park lines, big drops and tubeless everything', beer: 'heady', smoke: null, weed: true, snack: 'chips', carry: ['weed'], strain: 17, shoot: 0.75,
    no: "Nah, smokes wreck my lungs for the climbs. Got anything green?", fave: 'Heady Topper?! Where did you even find this?',
    friend: ['I cased the big table five times before I cleared it. Worth it.', 'Ride the flow lap with me sometime. I will not wait. Kidding.', 'Endo Kush. Named after me, basically.'],
    keep: ['grips', 'odi-ruffian-blue'], about: 'Rides a modern 1×12 ripper and hits everything in the park.' },
  bea: { from: 'Kingdom Trails country', into: 'kendama, blueberries and the same bike since high school', beer: null, smoke: 'spirit', weed: true, snack: 'banana', carry: ['smoke', 'weed', 'snack'], strain: 25, shoot: 0.55,
    no: "I don't really drink. I'll smoke with you though.", fave: 'American Spirits! My brand. Thank you.',
    friend: ["I'll teach you the lunar. It's all wrist.", "Don't tell anyone, but the best blueberries are up by the second summit.", 'This Cordillera has seen things. Mostly me crashing it.'],
    keep: ['pedals', 'suntour-xc-ii'], about: "Has ridden the same '92 Cordillera since high school; kendama is her whole personality." },
  sam: { from: 'Lowell', into: 'monstercross, gravel and frames found in the woods', beer: 'samadams', smoke: null, weed: false, snack: 'chips', carry: ['beer', 'snack'], shoot: 0.65,
    no: "Never smoked. Can't stand the stuff, no offence.", fave: 'Sam Adams. A man of taste. Cheers.',
    friend: ['I keep a list of every frame I find. Forty-one. Mostly rust.', 'Drop bars off-road is a lifestyle, not a choice.', "That gravel climb out of town? I've got it down to a slow crawl now."],
    keep: ['collar', 'salsa-flip-lock'], about: 'Rides a disc monstercross everywhere and finds frames in the woods.' },
};
// The crowd's profiles, made from these lists the same way every load (by their place in riders.js's ROSTER).
const FROM = ['Medford', 'Malden', 'Stoneham', 'Winchester', 'Melrose', 'Arlington', 'Jamaica Plain', 'Brattleboro', 'Northampton', 'Portsmouth', 'Providence', 'Montpelier', 'Gloucester', 'Keene'];
const INTO = ['fixing up old bikes', 'night rides', 'birding from the saddle', 'disc golf', 'fishing the ponds', 'trail work', 'photography', 'the café scene', 'kendama', 'camping out', 'mixtapes for the party', 'hunting race plates', 'free bins', 'cats'];
const CROWD_BEERS = ['pbr', 'gansett', 'highlife', 'genny', 'samadams', 'allagash', 'heady'];
const CROWD_SMOKES = ['marlboro', 'newport', 'parliament', 'spirit', 'camel', 'rollie'];
// Some of the crowd have moved on (2026-12-21, with the new drinks and the vapes): every fourth smoker vapes, every sixth drinker has a
// seltzer, a hard tea or a cider. Taken off the lists above after they pick, so the rest of the crowd still have what they had.
const CROWD_CANS = ['whiteclaw', 'twisted', 'downeast'];
const CROWD_SNACKS = ['snickers', 'chips', 'donut', 'slice', 'trailmix', 'jerky', 'banana'];
const CROWD_FRIEND = [
  ["Next party night, I'm bringing the speaker.", 'You ride like you mean it. I like that.', 'Come find me at the fire sometime.'],
  ['I left a six-pack in the creek to keep cold. Somewhere.', "You're alright, you know that?", 'I mapped every free bin on this map. Ask me.'],
  ["My knees and I have an agreement. They don't talk, I don't climb.", 'Best day ever, every day. That is the rule.', 'Ever slept out on the summit? Do it once.'],
];

// The profile of rider r (from riders.js ROSTER; i its place there).
export function profile(r, i = 0) {
  if (r.prof) return r.prof;
  if (NAMED[r.id]) return (r.prof = { ...NAMED[r.id] });
  const k = i * 7 + r.id.length, drinks = r.has.includes('beer'), smokes = r.has.includes('smoke'), tokes = (i % 3 === 0) || (smokes && i % 2 === 0);
  return (r.prof = {
    from: FROM[k % FROM.length], into: INTO[(i * 5 + 3) % INTO.length],
    beer: drinks || i % 5 === 1 ? (i % 6 === 5 ? CROWD_CANS[Math.floor(i / 6) % CROWD_CANS.length] : CROWD_BEERS[(i * 3) % CROWD_BEERS.length]) : null,
    smoke: smokes ? (i % 4 === 2 ? VAPES[Math.floor(i / 4) % VAPES.length] : CROWD_SMOKES[(i * 5) % CROWD_SMOKES.length]) : null,
    weed: tokes, snack: CROWD_SNACKS[(i * 2 + 1) % CROWD_SNACKS.length], coffee: i % 2 === 0,
    carry: [...r.has, ...(tokes && i % 2 === 0 ? ['weed'] : []), ...(i % 4 === 3 ? ['snack'] : [])], strain: (i * 11 + 5) % STRAINS.length,
    shoot: 0.3 + ((i * 29) % 55) / 100, friend: CROWD_FRIEND[i % CROWD_FRIEND.length],
    no: ['Not for me, thanks.', "I'm good, cheers.", 'Nah, I quit. Doing well, actually.'][i % 3],
    fave: ['Oh, my favourite! Cheers.', 'You remembered! Legend.', 'That is exactly what I wanted.'][i % 3],
  });
}

// Mates: points and the levels they open.
export const LEVELS = [[0, 'Stranger'], [1, 'Met'], [6, 'Friend'], [14, 'Good friend'], [28, 'Best mates']];
export const FRIEND = 2, GOOD = 3, BEST = 4;                       // levels by their place in LEVELS
export const mate = (state, id) => (state.mates ??= {})[id] ??= { n: 0, met: 0, given: 0, got: 0, passed: 0, shot: 0, won: 0 };
export const level = (state, id) => { const n = mate(state, id).n; let l = 0; LEVELS.forEach(([at], k) => { if (n >= at) l = k; }); return l; };
export const levelName = (state, id) => LEVELS[level(state, id)][1];
// Points for a mate; says the new level's name when it goes up (and the keepsake handed over at best mates is left to the caller).
export function bond(state, id, pts) {
  const was = level(state, id);
  mate(state, id).n += pts;
  const now = level(state, id);
  return now > was ? LEVELS[now][1] : null;
}

// What a rider carries this restock (restock: economy.js's count), less what they've given you since it.
export function stock(state, r, restock, i = 0) {
  const P = profile(r, i), m = mate(state, r.id);
  if (m.at !== restock) { m.at = restock; m.out = {}; }
  const has = w => P.carry.includes(w);
  const full = { beer: has('beer') ? 2 + (i % 3) : 0, smoke: has('smoke') ? 4 + (i % 4) : 0, weed: has('weed') ? 1 + (i % 2) * 0.5 : 0, snack: has('snack') ? 1 + (i % 2) : 0 };
  return Object.fromEntries(Object.entries(full).map(([w, n]) => [w, Math.max(0, n - (m.out[w] || 0))]));
}

// A thing handed over: { what: 'beer' | 'smoke' | 'weed' | 'snack', id, n } (weed: n grams, id the strain's index).
export function word(t) {
  if (t.what === 'weed') return `${t.n} g of ${STRAINS[t.id]?.name ?? 'weed'}`;
  const K = t.what === 'beer' ? BEERS[t.id] : t.what === 'smoke' ? SMOKES[t.id] : SNACKS[t.id];
  if (t.what === 'beer') return K.fizz ? `${t.n > 1 ? t.n : 'a'} bottle${t.n > 1 ? 's' : ''} of ${K.short}` : t.n > 1 ? `${t.n} ${K.short}s` : `a ${K.short}`;
  if (t.what === 'smoke' && K.vape) return `a few hits' worth of ${K.one.replace(/^the /, '')}`;
  if (t.what === 'smoke') return K.weed || K.rolled ? K.one : t.n > 1 ? `${t.n} ${K.name}` : K.one;
  return t.n > 1 ? `${t.n} × ${K.name}` : `a ${K.name}`;
}
// The same without 'a' in front, for after 'your' or a name's.
export const bare = t => word(t).replace(/^an? /, '');
// How keen a rider is on t: 2 their favourite, 1 happy to, 0 no thanks.
export function keen(P, t) {
  if (t.what === 'beer') return !P.beer ? 0 : t.id === P.beer || BEERS[t.id]?.fizz ? 2 : 1;   // nobody who drinks says no to bubbly
  if (t.what === 'snack') return t.id === P.snack ? 2 : 1;
  if (t.what === 'weed') return P.weed ? 2 : 0;
  const K = SMOKES[t.id];
  if (K?.weed) return P.weed ? ((K.base ?? t.id) === 'joint' || (K.base ?? t.id) === 'spliff' && P.smoke ? 2 : 1) : 0;
  return !P.smoke ? 0 : t.id === P.smoke ? 2 : 1;
}

// What you have to offer, one of each kind (rolled joints and spliffs are smoke kinds; loose weed half a gram at a time).
export function yours(state) {
  const out = [];
  for (const [id] of kinds(state, 'beer')) if (!BEERS[id]?.flask) out.push({ what: 'beer', id, n: 1 });
  for (const [id] of kinds(state, 'smoke')) if (!SMOKES[id]?.pipe) out.push({ what: 'smoke', id, n: 1 });
  if ((pantry(state).weed || 0) >= JOINT_G - 1e-9) out.push({ what: 'weed', id: STRAINS.findIndex(s => s.name === pantry(state).strain), n: JOINT_G });
  for (const [id] of kinds(state, 'snack')) out.push({ what: 'snack', id, n: 1 });
  return out;
}
const take = (state, t) => {
  if (t.what === 'weed') { const p = pantry(state); p.weed = Math.max(0, (p.weed || 0) - t.n); return; }
  for (let k = 0; k < t.n; k++) takeOne(state, t.what, t.id);
};
const give = (state, t) => {
  if (t.what === 'beer') addBeer(state, t.id, t.n);
  else if (t.what === 'smoke') addSmoke(state, t.id, t.n);
  else if (t.what === 'weed') addWeed(state, t.n, t.id);
  else addTo(state, 'snack', t.id, t.n);
};

// You hand rider r one of `t`. Returns { ok, line, up } (up: the new level's name, if it went up).
export function offer(state, r, t, i = 0) {
  const P = profile(r, i), k = keen(P, t);
  if (!k) return { ok: false, line: P.no ?? 'No thanks.' };
  take(state, t);
  const m = mate(state, r.id);
  m.given++;
  const line = t.what === 'beer' && BEERS[t.id]?.fizz ? ["Champagne?! What are we celebrating?", 'Bubbles in the woods. Fancy.', 'Oh, we are popping bottles now. Love it.'][m.given % 3] : k === 2 ? P.fave : t.what === 'weed' ? "Oh, nice. I'll roll this up later." : t.what === 'snack' ? 'Starving, actually. Thanks!' : ['Cheers!', 'Oh, legend. Thanks.', "Don't mind if I do."][m.given % 3];
  return { ok: true, line, up: bond(state, r.id, k === 2 ? 2 : 1), k };
}
// You ask rider r for one of what they carry. A stranger hands one over only if you're out of that; mates always.
export function ask(state, r, what, restock, i = 0) {
  const P = profile(r, i), s = stock(state, r, restock, i);
  if (!(s[what] > 0)) return { ok: false, line: what === 'weed' ? "I'm all out, sorry." : `That was my last ${what === 'beer' ? 'one' : what === 'smoke' ? 'smoke' : 'one'}.` };
  const t = theirs(P, what, i);
  const out = what === 'weed' ? Math.min(s.weed, 0.5) : 1;
  t.n = out;
  give(state, t);
  const m = mate(state, r.id);
  m.out[what] = (m.out[what] || 0) + out; m.got++;
  return { ok: true, t, line: level(state, r.id) >= FRIEND ? 'For you? Anything.' : ['Here you go.', 'Sure, take one.', 'Yeah, course.'][m.got % 3] };
}
// The kind of `what` a rider carries.
export function theirs(P, what, i = 0) {
  if (what === 'beer') return { what, id: P.beer ?? HOUSE_BEER, n: 1 };
  if (what === 'smoke') return { what, id: P.smoke ?? HOUSE_SMOKE, n: 1 };
  if (what === 'weed') return { what, id: P.strain ?? i % STRAINS.length, n: 0.5 };
  return { what: 'snack', id: P.snack ?? 'clif', n: 1 };
}
// Trades they'd make: one of what they carry for one of yours that they'd like, never like for like. Up to three, best first.
export function trades(state, r, restock, i = 0) {
  const P = profile(r, i), s = stock(state, r, restock, i), mine = yours(state).filter(t => keen(P, t) > 0);
  const out = [];
  for (const what of ['weed', 'beer', 'smoke', 'snack']) {
    if (!(s[what] > 0)) continue;
    const get = theirs(P, what, i);
    if (what === 'weed') get.n = Math.min(s.weed, 1);
    if (what === 'beer' && s.beer >= 2) get.n = 2;                // a beer's worth more to someone carrying a few
    const swap = mine.filter(t => t.what !== what && !(t.what === 'smoke' && SMOKES[t.id]?.weed && what === 'weed')).sort((a, b) => keen(P, b) - keen(P, a))[0];
    if (swap) out.push({ give: swap, get });
  }
  return out.slice(0, 3);
}
export function trade(state, r, deal, i = 0) {
  take(state, deal.give);
  give(state, deal.get);
  const m = mate(state, r.id);
  m.out[deal.get.what] = (m.out[deal.get.what] || 0) + deal.get.n;
  return bond(state, r.id, 1);
}

// What a rider says to you while you talk (a line at a time, shuffled): who they are the first time, what they've been up to, what's
// about you both (now: { night, rain, fire }), your riding, and more of themselves once you're friends.
const FIRE_SAYS = ['Best telly there is, a fire.', "Shift over, the smoke's following me.", "I could sit out here till the coffee's on.", "Somebody always says one more log. Tonight it's me."];
export function talk(state, r, i = 0, now = {}) {
  const P = profile(r, i), l = level(state, r.id), ridden = Math.round((state.odo ?? 0) / US.MI), out = [...r.chat, `Lately it's all ${P.into} with me.`];
  if (PRIDE[MAP_ID]) out.push(...PRIDE[MAP_ID].riders);   // proud of where they live
  if (now.fire) out.push(...FIRE_SAYS);
  if (now.night) out.push('Look up. You never see that many stars from the road.', 'I like the ride home in the dark. Just you and the lamp.');
  if (now.rain) out.push("It's only water. That's what I keep telling myself.");
  // The big island was called Four Winds until it was The Big Ring; the name lives on as its weather (Finn, 2026-12-22).
  if (MAP_ID === 'fourwinds') out.push(now.rain ? "That's the four winds arguing over whose rain it is." : 'Snow off the north, sand off the south, blossom off the east, salt off the west. The four winds, we call them. They all meet in the square.');
  if (ridden >= 12) out.push(`${ridden} miles on that bike of yours? It shows, in a good way.`);
  if (l >= FRIEND) out.push(...(P.friend ?? []), 'Good to see you again. Pull in close.');
  out.sort(() => Math.random() - 0.5);
  if (now.wear) out.unshift(now.wear);                     // what you turned up in (apparel.js remarkOn)
  if (now.sky) out.unshift(now.sky);                       // last night's (skytalk.js)
  if (!mate(state, r.id).met) out.unshift(`I'm ${r.name}. ${P.from}, originally. Mostly into ${P.into}.`);
  return out;
}

// What a rider has going while you hang out: their own beer or smoke (or a joint, if they toke and you've weed going), else nothing
// in hand. { hold: 'beer' | 'smoke' | 'joint' | 'snack' | 'coffee', id, left: 1 }.
export function having(P, { beer = false, smoke = false, weed = false } = {}) {
  if (weed && P.weed) return { hold: 'joint', id: 'joint', left: 1 };
  if (smoke && P.smoke) return { hold: 'smoke', id: P.smoke, left: 1 };
  if (beer && P.beer) return { hold: 'beer', id: P.beer, left: 1 };
  if (P.smoke) return { hold: 'smoke', id: P.smoke, left: 1 };
  if (P.beer) return { hold: 'beer', id: P.beer, left: 1 };
  return P.coffee ? { hold: 'coffee', id: 'coffee', left: 1 } : null;
}
// One frame of a rider having theirs: every so often the hand comes up for a sip or a drag (up 0.5 s, 1.1 s at the mouth, down
// 0.5 s); a sip or drag is a share of it. Returns how far up the hand is (0 to 1); `h.puffAt` is when the last drag ended.
const GAP = { beer: [6, 11], smoke: [7, 12], joint: [5, 9], snack: [4, 7], coffee: [7, 12] }, TAKES = { beer: 7, smoke: 9, joint: 8, snack: 4, coffee: 6 };
export function sip(h, dt, rand = Math.random) {
  if (!h?.hold) return 0;
  h.t = (h.t ?? 0) + dt;
  h.next ??= 1 + rand() * 3;
  if (h.t < h.next) return 0;
  const u = h.t - h.next;
  if (u > 2.1) { h.left -= 1 / TAKES[h.hold]; if (h.hold === 'smoke' || h.hold === 'joint') h.puffAt = h.clock ?? 0; h.next = h.t + GAP[h.hold][0] + rand() * (GAP[h.hold][1] - GAP[h.hold][0]); h.takes = (h.takes || 0) + 1; return 0; }
  const s = u < 0.5 ? u / 0.5 : u < 1.6 ? 1 : (2.1 - u) / 0.5;
  return s * s * (3 - 2 * s);
}

// What a rider hands round unasked while you hang out (a friend and up, or anyone at a hub's fire): a beer, a smoke, or the joint
// they have going (`hit`). null if nothing.
export function handRound(state, r, restock, i, { going = {}, hub = false } = {}) {
  const P = profile(r, i), s = stock(state, r, restock, i), l = level(state, r.id);
  if (l < FRIEND && !hub) return null;
  const list = [];
  if (P.weed && s.weed > 0 && !going.smoke) list.push({ what: 'hit', label: `${r.name} holds out the joint`, say: 'Here, hit this.' });
  if (s.beer > 0 && !going.beer) list.push({ what: 'beer', label: `${r.name} holds out a ${BEERS[P.beer ?? HOUSE_BEER].short}`, say: 'Want one? Still cold.' });
  if (s.smoke > 0 && !going.smoke) { const K = SMOKES[P.smoke ?? HOUSE_SMOKE]; list.push({ what: 'smoke', label: K.vape ? `${r.name} holds out ${K.one}` : `${r.name} offers you ${K.one}`, say: K.vape ? `Want a hit? It's ${K.flavour}.` : 'Smoke?' }); }
  if (s.snack > 0) list.push({ what: 'snack', label: `${r.name} offers you some ${SNACKS[P.snack].name}`, say: 'Want some?' });
  return list.length ? list[Math.floor(Math.random() * list.length)] : null;
}

// A can shooting match: how many of `shots` a rider knocks down, from their shoot (0 to 1).
export const MATCH_SHOTS = 8;
export const hitChance = P => 0.3 + 0.55 * (P.shoot ?? 0.5);
