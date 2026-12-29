// "I'm going to go play paintball. Come with?" (Finn, 2026-12-29: "have some of the NPCs, like, if you talk to them, be like, I'm going to go play paintball, or I'm going to go play, like, horse paintball ...
// come with, and then it'll mark it on the mini-map, just so people can, like, discover stuff through the people who go around in the game"). Who asks, to what, in what words, and what comes of a yes.
// No drawing and no dice for the world: check.mjs runs it. main.js asks it when you talk to somebody, and puts its one mark on the map.
//
// They really go: a rider rides there over the trails (rounds.js send), a local or a walker walks (routines.js trip), and whoever it was is there when you are. One of these at a time.
// Places come from what each game already knows of itself, so a new island needs nothing here. state.along = { been: { place id: 1 } } goes with the rider.
import { MAP_ID, SECOND, BARE } from './maps.js';
import * as world from './world.js';
import { COURSES, GOLF_SITES, RANGE, WILD_RANGES, KENDAMA, TABLES, scoresOf } from './venues.js';
import { VENUES } from './riders.js';
import { CLUB } from './clubs.js';
import { FIELDS, spotOf, recKey } from './paintball.js';
import { WORKS } from './lightworks.js';
import { VIEWS } from './viewpoints.js';
import { HIKES } from './hikes.js';
import { anglers } from './fishing.js';
import { launches } from './boats.js';
import { holes } from './swim.js';
import { spotBy, facing } from './routines.js';
import { onTheNetwork, readyWay, wayLong, cutOff } from './riders.js';

export const REST = 300, FIRST = 90, ODDS = 0.5;                       // seconds between one asking and the next, before the first, and how often a chat that could be one is. Guesses
export const FAR = { walk: 420, ride: 1500 }, STAYS = 200, LASTS = 900;       // metres off, as the crow flies, and how long they stay once you are there or wait for you, s
const JOINS = 320, RIM = 76;                                          // the horse match (horsering.js): how near you are, m, when whoever asked you is got up on a horse for it, and how near its middle you are there. Guesses
const TRAIL = 2000, LATE = 420;                                       // how far a rider asks you to by the trails, m, however near it is as the crow flies; and when they are there if nobody has seen them on the way, s. Guesses
const SEE = 16;                                                       // metres from the place, or from them at it, that you have come

// kind: what: the thing you'd be meeting them for. icon: the mark. act: what they do there (ACTS in routineMesh.js). day: not after dark. story: there from the start in Story mode.
// ask: how it is said, a different one each time until they have all been said. PLACE is the place by name. here: said when you turn up.
export const KINDS = {
  paint: { what: 'paintball', icon: '🎨', act: 'stretch', day: 1, ask: ['I’m going to go play paintball. Come with?', 'There’s a game of paintball on, and it’s better with one more. You any good?', 'Paintball in a bit. I’m wearing my worst shirt. You could wear yours.', 'I’m off to lose at paintball. It’s more fun with two.', 'You ever play paintball out here? I’m heading over now.', 'I owe somebody a splat. Paintball. You in?'],
    here: ['You came! The sign by the field gets us a game.', 'There you are. Start us off at the sign. I’ll try not to aim at you first.', 'Good, you made it. Pick a side at the sign.'] },
  horse: { what: 'horse paintball', icon: '🐴', act: 'stretch', day: 1, ask: ['I’m going to go play paintball. On horses. I’m not kidding. Come along?', 'You know paintball? You know horses? Somebody put the two together. I’m heading over.', 'Horse paintball. The horse is better at it than I am. Want to see?', 'There’s a field where they play paintball on horseback. I’ve got to have another go. Coming?', 'I fell off a horse at paintball last week, and I’m going straight back. Come with me?'],
    here: ['This is the field. Get up on a horse and ride to the flag.', 'You came! A sugar cube gets you a horse, and the game starts at the flag.', 'Pick a horse. A calm one. Then over to the flag.'] },
  ducks: { what: 'the duck run', icon: '🦆', act: 'skim', day: 1, wet: 1, ask: ['I’m taking a canoe out to shoot at the yellow ducks. Toy ones! Come along?', 'There’s a duck run on the water. You paddle, you shoot, nobody gets hurt. Coming?', 'A canoe, a slingshot and eight toy ducks. That’s my plan for today. Want in?'], here: ['There’s the canoe, and there’s the flag. The ducks are waiting.', 'You came! Take a canoe out by the flag and you’ll see them.'] },
  pies: { what: 'the pie tin sprint', icon: '🥧', act: 'stretch', day: 1, ask: ['Somebody’s hung pie tins all along a trail. You ride, you shoot, they ring. Coming?', 'I’m going to go ride past some pie tins and miss most of them. Come with?', 'You can shoot and ride at the same time, right? No? Me neither. Let’s go try.'], here: ['It starts at the flag. Ride it, and get the tins as you go by.', 'You came! Off from the flag, and listen for the ringing.'] },
  disc: { what: 'disc golf', icon: '🥏', act: 'look', day: 1, venue: 'disc', ask: ['I’m going to throw a round of disc golf. Come with?', 'Disc golf? I’ve got spares. You’ll only lose one or two.', 'I’m off to throw plastic at chains. It’s very soothing. Coming?', 'There’s a disc golf course over there, and I’ve never once beaten it. Come and help.', 'You throw? You don’t need to be good. I’m walking proof. Disc golf, now, let’s go.'], here: ['First tee’s right here. You throw first, I’ll pretend I’m not nervous.', 'You made it! Grab a disc. Aim for the chains.'] },
  golf: { what: 'mini golf', icon: '⛳', act: 'look', venue: 'golf', ask: ['I’m going to go play mini golf. Come along?', 'Mini golf. I take it far too seriously. Want to see?', 'There’s one hole at the mini golf that hates me. Come and watch.', 'You look like somebody with a good putt. Mini golf?', 'I’m off to mini golf. I’ll even let you keep score.'], here: ['You came! After you. No, really, I want to see where it rolls.', 'Here we are. Pick a ball. I’m always yellow.'] },
  kendama: { what: 'kendama', icon: '🪀', act: 'kendama', venue: 'kendama', ask: ['I’m going to go play some kendama. Come with?', 'A few of us throw kendama over there. You should jam with us.', 'I nearly landed a new kendama trick this morning. Come and watch me nearly land it again.', 'Kendama? No good at it is the best time to start.', 'My hands are bored. I’m going to go play kendama. You?'], here: ['You came! Get your ken out. Show me something.', 'There you are. Big cup first, then we get silly.'] },
  range: { what: 'the slingshot range', icon: '🎯', act: 'look', day: 1, venue: 'range', ask: ['I’m going over to the range to knock some cans down. Come with?', 'You’ve got a slingshot. I’ve got cans. Well, the range has cans. Coming?', 'Bet I knock down more cans than you. The range, now.', 'I’ve been practicing on cans. They’ve no idea what’s coming. Come along?'], here: ['Five cans, there. After you.', 'You came! Stand on the mat. Aim a bit high.'] },
  skeet: { what: 'skeet', icon: '🏹', act: 'cheer', day: 1, ask: ['I’m going to go shoot some clays. Come with?', 'You ever tried skeet? They throw it, you miss it, everybody claps. Coming?', 'They’ve got a skeet field, and bows too, over that way. I’m going now. You?', 'There’s a sound a clay makes when you hit it. I’m going to go hear it, I hope. Come along?'], here: ['They’ll sort you out at the counter. Clays are out the back.', 'You came! Ask inside, they lend you everything.'] },
  cans: { what: 'a wild range', icon: '🎯', act: 'look', day: 1, ask: ['Somebody’s set up targets in the woods. I’m going to go have a look. Come with?', 'There’s a spot called PLACE with things to shoot at. Not a soul there, usually. Coming?', 'I found targets out in the trees. Nobody knows who put them up. I’ll show you.'], here: ['See them? Out there. Slingshot ready.', 'Told you. Who does this? I love them.'] },
  hole: { what: 'a lone disc golf hole', icon: '🥏', act: 'look', day: 1, ask: ['There’s one disc golf hole out in the woods, all by itself. I’m going to go play it. Coming?', 'You know there’s a basket out in the trees? Just one. I’ll show you.', 'I’m off to PLACE. It’s a whole course with one hole. Come along?'], here: ['There’s the tee. The basket’s out there, honest.', 'One hole. No waiting. After you.'] },
  swim: { what: 'the rope swing', icon: '🏊', act: 'stretch', day: 1, warm: 1, ask: ['I’m going swimming. There’s a rope swing. Come with?', 'It’s warm, there’s water, somebody tied a rope to a tree. What are we doing here?', 'You haven’t seen anybody belly-flop till you’ve seen me. The rope swing. Come on.', 'I’m going to go jump off something into something. Come along?'], here: ['There’s the rope. You go. I’ll score it.', 'You came! It’s cold for one second. Then it’s the best thing ever.'] },
  canoe: { what: 'a canoe', icon: '🛶', act: 'skim', day: 1, wet: 1, story: 0, ask: ['I’m going down to the canoes. They’re free to take out. Come with?', 'It’s a good day to be in a boat. There are canoes over there. Coming?', 'You can paddle right across from there, you know. I’ll show you where they keep the canoes.'], here: ['Take whichever one you like. They always come back.', 'You came! Paddles are in the boat. Go on, it’s flat as a plate.'] },
  fish: { what: 'some fishing', icon: '🎣', act: 'fish', wet: 1, story: 1, ask: ['I’m going fishing. Come with? You don’t have to talk. That’s the good part.', 'I know a bank where they’re biting. Or they were. Coming?', 'I’m off to stand by some water with a stick. You could bring a stick.', 'Come fishing. If we catch nothing, we’ve still been fishing.'], here: ['You came. Shh. There, see the ring on the water?', 'Plenty of bank for two. Cast out past the weeds.'] },
  dominoes: { what: 'dominoes', icon: '🎲', act: 'coffee', ask: ['I’m going over for a game of dominoes. Come with?', 'There’s a table with dominoes on it and a chair going spare. Coming?', 'You play dominoes? They’ll beat you, but they’re nice about it.'], here: ['There’s your chair. Watch out, they count everything.', 'You came! Sit down, it’s your turn before you know it.'] },
  party: { what: 'the party', icon: '🎶', act: 'dance', story: 0, ask: ['There’s a party on at PLACE. I’m going right now. Come with?', 'Hear that? No? You will. There’s a party at PLACE. Come on!', 'I’m going dancing. You don’t have to be good. You’ll see that when I start.'], here: ['You came! No standing. Standing’s for tomorrow.', 'This is it! I love this one. I say that every time.'] },
  meet: { what: 'the get-together', icon: '🚲', act: 'look', day: 1, ask: ['Everybody’s over at PLACE. I’m going now. Come with?', 'There’s a crowd at PLACE today. Bikes everywhere. Coming?', 'You’ll like this. PLACE, right now. I’m headed there.'], here: ['See? Everybody. Go have a look round.', 'You came! Have a wander. Everybody’s friendly.'] },
  light: { what: 'the light room', icon: '🔆', act: 'sit', story: 1, ask: ['There’s a room over there that’s only for looking at the sky. I’m going to go sit in it. Come with?', 'I’m off to PLACE. You go in and look up. That’s all. It’s enough. Coming?', 'Somebody built a room just for the light. It sounds silly till you’re in it. Come and see.', 'Want to see something quiet? I’m walking over there now.'], here: ['Go on in. Don’t say anything for a minute.', 'You came. Go in and look up. I’ll be out here.'] },
  view: { what: 'the view', icon: '🔭', act: 'sit', story: 1, ask: ['I’m going up to look at the view. Come with?', 'There’s a bench up there with the best seat on the island. Room for two. Coming?', 'I’ve got nothing to do, and I know a very good place to do it. Come along?', 'You can see everything from up there. I’m going to check it’s all still there. Coming?'], here: ['There. Look at that. Sit down, there’s no rush.', 'You came! See? I told you. All still there.'] },
  hike: { what: 'a walk', icon: '🥾', act: 'stretch', day: 1, story: 1, ask: ['I’m going for a walk up to a lookout. On foot! Come with?', 'There’s a footpath over there that bikes can’t do. It’s worth getting off for. Coming?', 'I’m going to go climb some stairs to look at some trees from above. Come along?'], here: ['It starts here. Leave the bike, it’ll wait.', 'You came! Up we go. There’s a book to sign at the top.'] },
  sight: { what: 'something to see', icon: '👀', act: 'look', story: 1, ask: ['You been to PLACE yet? I’m heading that way. Come with?', 'I’m going to go look at PLACE. Again. You coming?', 'There’s a thing out there you ought to see. PLACE. I’ll show you.', 'I pass PLACE every day and I still stop. Come and see why.'], here: ['Here it is. I never get tired of it.', 'There you go. PLACE. Isn’t that something?'] },
};
// The thirteen you see on every island say it their own way for the thing they love most.
export const OWN = {
  kai: { pies: 'Pie tin sprint. My record’s good, and I need somebody to see it. Coming?', view: 'I’m going up to the view. Easy pace. My easy pace. Come with?' },
  june: { golf: 'I’m off to mini golf, love. I play it with my basket on. Come along?', dominoes: 'Dominoes and a coffee. That’s the whole afternoon, love. Join me?' },
  dez: { range: 'Going to go knock some cans over. The whole art of it is not caring. Come with?', paint: 'Paintball, man. I hide behind the same barrel every time. Nobody’s learned. Come on.' },
  ola: { fish: 'I’m riding over to fish for my dinner. I also packed dinner. Come along?', canoe: 'I want to see it from the water once. I’m going to borrow a canoe. Coming?' },
  remy: { swim: 'Dude. Rope swing. Now. I’m doing a backflip. Or a back-something.', horse: 'Paintball. On a HORSE. How are we still standing here?' },
  bea: { kendama: 'Kendama session. I’m on a streak and I need a witness. Come with?', golf: 'Mini golf! I bank it off everything. Come and see.' },
  sam: { disc: 'I’m off to play disc golf. I have a list of what I did wrong last time. Come with?', hole: 'There’s a single disc golf hole out in the woods. I’ve got it on my list. Coming?' },
  femke: { view: 'I’m going up for the view. I’ll go at your speed. I’ll try. Come with?', swim: 'I run to the rope swing, I jump, I run home. Come along?' },
  osgood: { fish: 'Dumpling wants to go and see some fish. I just hold the leash. Coming?', view: 'We’re off to the bench, Dumpling and me. There’s room for a third.' },
  hettie: { sight: 'I cleared the path to PLACE. Come and walk on it with me.', view: 'I’m going up to look at my trail from above. It looks finished from there. Come with?' },
  alastair: { light: 'There’s a little room for looking at the sky. A swift went over it once. Come and wait with me?', fish: 'I’m going to the water. You fish, I’ll watch the heron fish. We’ll see who’s better.' },
  imke: { light: 'I’m going to look at a square of sky. It’s the best painting here, and nobody painted it. Come with?', sight: 'I want to look at PLACE before I get it wrong again. Come along?' },
  teodor: { canoe: 'I have never been in a canoe. Today, I think. Come with me? You can hold the camera.', sight: 'It’s in my guidebook. PLACE. I’ve been four times. Come with me?' },
};
export const RING = ['Here we are. The spare horse is yours. Ride in with your marker up, and I’ll shout for you from here.', 'Look at them go! Hop on the spare one and get in there. I’ll have the next one.'];
export const YES = ['Yes! Come on, then.', 'Good. I hoped you’d say that.', 'Great. I’ll see you over there, or come along with me.', 'Really? Oh, this’ll be good.', 'Perfect. I’m going right now.', 'Ha! Knew it. Let’s go.', 'You won’t be sorry. It’s this way.'];
// What each is for, by what they do in a day (routinebook.js) or are into (likes.js, sesh.js); the riders' own games are in `does` (riders.js).
const BY_ACT = { fish: ['fish', 'canoe'], skim: ['swim', 'fish', 'canoe', 'ducks'], birds: ['view', 'light'], look: ['view', 'sight', 'hike'], sit: ['view', 'light', 'dominoes'], read: ['light', 'dominoes'], write: ['light', 'sight'], listen: ['light'], dance: ['party', 'kendama'], cheer: ['paint', 'skeet', 'horse'], feed: ['horse', 'fish'], water: ['light'], stretch: ['swim', 'paint'], taichi: ['light'], pick: ['hole', 'cans'], sweep: ['golf', 'dominoes'], dig: ['hole', 'pies'], coffee: ['dominoes', 'golf', 'meet'], photo: ['sight', 'view'], nap: ['view'], paint: ['light', 'sight'] };
const BY_INTO = [[/kendama/, 'kendama'], [/barn|saws|squeak/, 'cans'], [/rac|segment/, 'pies'], [/drops|corner/, 'paint'], [/café|cafe/, 'dominoes'], [/tour|coast|fishing/, 'fish'], [/gravel|home a new way|trains/, 'sight'], [/dogs|feather/, 'horse'], [/dress|sing|mixtape|whistl/, 'party'], [/moss|tree|apple/, 'hike'], [/rocks|weather/, 'view'], [/photograph|word a day|swept/, 'light']];

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), code = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const the = n => n.replace(/^The /, 'the ');
// Everywhere on this island there is something to come along to: { id, kind, x, z, name, tried(state) }. more: what only the running game knows: runs (mountruns.js courses).
export function everywhere({ runs = [] } = {}) {
  const out = [], add = (kind, key, x, z, name, tried = () => false) => out.push({ id: `${MAP_ID}:${kind}:${key}`, kind, x, z, name, tried });
  for (const F of FIELDS) { const s = spotOf(F); add('paint', F.c.id, s.x, s.z, F.name, st => ['ffa', 'team'].some(m => st.club?.paint?.[recKey(m, F.c)]?.played)); }
  const ran = (st, c) => Object.keys(st.club?.mounts?.runs ?? {}).some(k => k.startsWith(`${MAP_ID}.${c.id}:`));
  for (const c of runs) if (c.ring) { add('horse', c.id, c.x, c.z, 'the horse field', st => !!st.club?.mounts?.paint?.horse?.played); Object.assign(out.at(-1), { ring: true, stand: c.stand }); } else if (c.kind === 'horse') add('horse', c.id, c.x, c.z, 'the horse field', st => !!st.club?.mounts?.paint?.horse?.played); else if (c.kind === 'boat') add('ducks', c.id, c.x, c.z, 'the duck run', st => ran(st, c)); else if (c.kind === 'bike') add('pies', c.id, c.x, c.z, 'the pie tins', st => ran(st, c));
  COURSES.forEach((c, i) => { const h = c.holes[0]; if (!h) return; if (c.wild) add('hole', c.key, ...h.tee, the(c.name), st => !!st.wild?.[c.key]); else if (!i && VENUES.disc) add('disc', i, ...h.tee, 'the disc golf course', st => scoresOf(st, i).discBest != null); });
  GOLF_SITES.forEach((g, i) => { if (!i && VENUES.golf) add('golf', i, ...VENUES.golf.spots[0], the(g.course.name), st => (st.golf?.[g.course.id]?.best ?? (g.course.id === 'fells' ? st.golfBest : null)) != null); });
  if (KENDAMA && VENUES.kendama) add('kendama', 0, KENDAMA.x, KENDAMA.z, 'the kendama spot', st => (st.kendamaDone?.length ?? st.kendama ?? 0) > 0);
  if (RANGE && VENUES.range) add('range', 0, RANGE.mat[0], RANGE.mat[1], 'the slingshot range', st => st.biathlonBest != null);
  for (const r of WILD_RANGES) add('cans', r.key, r.mat[0], r.mat[1], the(r.name), st => !!st.wild?.[r.key]);
  if (CLUB.shop && CLUB.skeet) add('skeet', 0, CLUB.shop.x, CLUB.shop.z, the(CLUB.shop.name), st => Object.keys(st.club?.skeet ?? {}).length > 0);
  for (const h of holes()) add('swim', h.name, h.x, h.z, the(h.name), st => !!st.swim?.holes.includes(h.name));
  launches().forEach((l, i) => add('canoe', i, l.x, l.z, the(l.name)));
  anglers().forEach((a, i) => add('fish', i, a.x, a.z, the(a.body.name), st => st.fishing?.total > 0));
  TABLES.forEach((t, i) => add('dominoes', i, t.x, t.z, the(t.name), st => !!st.dominoes));
  for (const o of WORKS) if (o.k !== 'ride') add('light', o.id, o.x, o.z, the(o.n ?? 'the light room'), st => !!st.lights?.seen?.[o.id]);
  VIEWS.forEach((v, i) => add('view', i, v.x, v.z, the(v.n)));
  for (const h of HIKES) if (h.deck) add('hike', h.id, h.pts[0][0], h.pts[0][1], the(h.n), st => !!st.hikes?.signed?.[h.id]);
  for (const s of world.SIGHTS) add('sight', s.n, s.x, s.z, the(s.n), st => !!st.sights?.includes(s.n));
  return out;
}

// The courses, with the horse match (horsering.js) in the place of the old targets where the island has one. They stand by the spare horse, and out of the way.
export const ringed = (runs, ring) => !ring?.post ? runs : [...runs.filter(c => c.kind !== 'horse'), { kind: 'horse', id: 'ring', ring: true, x: ring.ground.x, z: ring.ground.z, stand: (([x, z]) => { const d = Math.hypot(x - ring.ground.x, z - ring.ground.z); return { x: x + (x - ring.ground.x) / d * 7, z: z + (z - ring.ground.z) / d * 7 }; })(ring.post) }];

// from: { state, riders, rounds, routines, runs(), now() { hour, warm, frozen }, extra() [{ kind, key, x, z, name }] (what is on just now), play(p) (puts them in the horse match; false if you'd see it happen), open() (asking is all right just now), rand, keep }
export function createComeAlong(from) {
  const { state, rounds, routines } = from, rand = from.rand ?? (() => Math.random()), spots = new Map(), jobs = [], said = new Map(), askedBy = new Map();
  let places = null, clock = 0, last = FIRST - REST, plan = null, out = null, invited = null, look = 0, turns = 0;
  const been = () => state.along?.been ?? {}, isRider = p => !!p.does && 'pace' in p && 'rig' in p, at = p => isRider(p) && p.at ? { x: p.at.walk[0], z: p.at.walk[1] } : p;
  const likes = p => isRider(p) ? [...p.does.map(d => d === 'coffee' ? 'dominoes' : d), ...BY_INTO.filter(([re]) => re.test(p.prof?.into ?? '')).map(([, k]) => k)] : [...new Set(p.stops.flatMap(s => BY_ACT[s.act] ?? []))];
  const all = () => places ??= everywhere({ runs: from.runs?.() ?? [] });
  const fits = (q, t) => { const K = KINDS[q.kind]; return !(q.ring && t.dark) && !(K.day && (t.hour < 6.5 || t.hour > 19.5)) && !(K.warm && !t.warm) && !(K.wet && t.frozen) && (!BARE || K.story); };
  // Where they'd like to go, the best first: something of theirs, somewhere you haven't been, not too far.
  function wish(p) {
    const o = at(p), t = from.now(), mine = likes(p), own = OWN[p.id] ?? {}, most = isRider(p) ? FAR.ride : FAR.walk, seen = been();
    const extra = (from.extra?.() ?? []).map(q => ({ id: `${MAP_ID}:${q.kind}:${q.key}`, tried: () => false, ...q })), score = q => (q.kind in own ? 4 : mine.includes(q.kind) ? 3 : 0) + (seen[q.id] ? 0 : 2) + (q.tried(state) ? 0 : 3) + (['party', 'meet'].includes(q.kind) ? 1.5 : 0) - (['sight', 'view', 'hike', 'cans', 'hole'].includes(q.kind) ? 1 : 0) - 2 * far(q, o) / most + (code(p.id + q.id) % 100) / 60 - (said.has(q.id) ? 4 : 0);
    return [...extra, ...all()].filter(q => fits(q, t) && far(q, o) < most && far(q, o) > 55 && spots.get(q.id) !== null).map(q => [score(q), q]).sort((a, b) => b[0] - a[0]).slice(0, isRider(p) ? 10 : 5).map(q => q[1]);
  }
  // A spot by it to stand, and whether the trails go there: looked for once a place.
  function* spotAt(q) {
    if (spots.has(q.id)) return spots.get(q.id);
    const s = yield* spotBy(q.stand ?? q, [], 3, from.keep ?? []), K = KINDS[q.kind];
    const spot = s ? { x: s[0], z: s[1], face: facing(...s, q, K.act === 'kendama' ? 'look' : K.act, 12), rides: yield* onTheNetwork(...s) } : null;
    spots.set(q.id, spot); return spot;
  }
  function* findFor(p, P) {
    for (const q of wish(p)) {
      const s = yield* spotAt(q); if (!s) continue;
      const K = KINDS[q.kind];
      if (isRider(p)) { if (!s.rides || cutOff(p)) continue; const id = `day:along:${q.id}`; if (!K.venue) { yield* readyWay(id, [s.x, s.z]); if (VENUES[id]?.lost) continue; } if (wayLong(K.venue || id, at(p)) > TRAIL) continue; Object.assign(P, { q, stop: { ...s, id, act: K.act, name: q.name, say: null }, ready: true }); return; }
      const stop = { ...s, act: K.act === 'kendama' ? 'look' : K.act, name: q.name, say: '', trip: true, i: p.i }, way = yield* routines.wayTo(p.stops[p.i], stop);
      if (!way || way.long > FAR.walk * 2) continue;
      Object.assign(P, { q, stop: { ...stop, way }, ready: true }); return;
    }
    P.none = true;
  }
  const idle = p => isRider(p) ? !!p.at && !p.at.leaving && p.at.venue === 'hang' && (!p.at.joined || !p.at.hub) && !p.broken && !p.group && !p.race && !p.quest && !p.school && !p.trip : p.ready && p.begun && !p.gone && !p.stilled && !p.way && !p.moved;
  const free = p => idle(p) && !(clock - (askedBy.get(p.id) ?? -1e9) < 1500);
  const words = (q, p) => {
    const mine = OWN[p.id]?.[q.kind], L = KINDS[q.kind].ask, used = said.get(q.kind) ?? said.set(q.kind, []).get(q.kind);
    if (mine && !used.includes(mine)) { used.push(mine); return mine; }
    let left = L.filter(l => !used.includes(l)); if (!left.length) { used.length = 0; left = L; }
    const l = left[code(p.id) % left.length]; used.push(l); return l;
  }, named = (l, q) => l.replaceAll('PLACE', q.name).replace(/(^|[.?!] )the /g, (m, a) => `${a}The `);
  const active = () => !SECOND || BARE;
  function stop(quiet = true) {
    if (!out) return; const o = out; out = null;
    if (o.rider) rounds.done(o.p, !!o.venue); else routines.home(o.p);
    if (!quiet) from.toast?.(`${o.p.name} went on without you. Another time.`, 4);
  }
  const api = {
    get out() { return out; }, all, spotAt, wish, findFor, stop,
    // Every frame of play. you: { x, z }; near: who you might be about to talk to, nearest first (riders off their bikes, locals, walkers).
    frame(dt, you, near) {
      if (!active()) return null;
      clock += dt;
      if (jobs.length) { const t = performance.now(); while (jobs.length && performance.now() - t < 0.6) if (jobs[0].next().done) jobs.shift(); }
      if (invited && (clock > invited.until || far(at(invited.p), you) > 14 || !idle(invited.p))) invited = null;
      if (out) return this.go(dt, you);
      if ((look -= dt) > 0 || jobs.length || clock - last < REST - 20 || !from.open()) return null;
      look = 1;
      const p = near().find(p => free(p));
      if (p && !(plan?.p === p && (isRider(p) || plan.i === p.i) && clock - plan.t < 90)) { plan = { p, i: p.i, t: clock }; jobs.push(findFor(p, plan)); }
      return null;
    },
    // You are talking to p: what they say if they are off somewhere and would like company, or null, which is what it mostly is.
    ask(p) {
      if (!active() || out || invited || !p || !from.open() || clock - last < REST || plan?.p !== p || !plan.ready || !free(p) || (!isRider(p) && plan.i !== p.i)) return null;
      if (rand() > ODDS) { last = clock - REST + 60; return null; }                 // this time it is only a chat
      const { q, stop: s } = plan; if (!fits(q, from.now())) { plan = null; return null; }
      last = clock; askedBy.set(p.id, clock); said.set(q.id, 1); plan = null;
      invited = { p, q, s, until: clock + 45, say: named(words(q, p), q) };
      return invited.say;
    },
    asking: p => invited?.p === p ? invited : null,
    what: q => KINDS[q.kind].what, no() { invited = null; },
    // Yes: off they go.
    yes() {
      if (!invited) return null;
      const { p, q, s } = invited, K = KINDS[q.kind], rider = isRider(p); invited = null; last = clock;
      out = { p, q, s, rider, venue: rider && K.venue, t: 0, there: 0, met: false };
      if (rider) { p.at.snap = true; p.at.joined = false; rounds.send(p, s, K.venue && { id: K.venue, x: q.x, z: q.z }); } else routines.trip(p, s);
      return YES[(code(p.id) + turns++) % YES.length];
    },
    // One that is on. What came of it, for main.js: { p, q, say } as you turn up.
    go(dt, you) {
      const o = out, { p, q, s } = o, me = at(p), gap = far(you, q), theirs = far(me, you);
      o.t += dt;
      const there = o.rider ? (o.venue ? p.at?.venue === o.venue : rounds.there(p)) : routines.there(p);
      // The horse match: they are one of the four on a horse as it comes in sight, and off the trail. With you all the way, or there already in your sight, and they watch this one.
      if (q.ring && !o.plays && !o.met && gap < JOINS && theirs > 90 && from.play?.(p)) { o.plays = true; if (o.rider) rounds.away(p, q, you); else routines.back(p, you); }
      if (o.plays) {
        if (gap < RIM) { out = null; ((state.along ??= {}).been ??= {})[q.id] = 1; return { p, q, say: null }; }       // the first of them to call out to you is this one
        if (o.t > LASTS) { out = null; } return null;
      }
      if (!there && !o.there) {
        const lost = o.rider ? !p.at && (p.broken || (p.goal !== (o.venue || s.id) && o.t > 5)) || !p.trip : p.stilled || p.gone;
        if (lost || o.t > LASTS) { stop(false); return null; }
        // You are quicker than they are, or it has been a long way round: nobody is looking, so they are there already.
        if (!o.met && gap > 60 && (gap < 190 || o.t > LATE) && theirs > 90 && far(me, q) > 40) { if (o.rider) rounds.put(p, s, o.venue); else routines.arrive(p); }
        return null;
      }
      o.there += dt;
      if (!there) { out = null; if (p.trip) p.trip = null; return null; }                                     // been, and gone on
      if (!o.met && (gap < (q.ring ? RIM : SEE) || theirs < 9)) {
        o.met = true; o.there = 0; ((state.along ??= {}).been ??= {})[q.id] = 1;
        const L = q.ring ? RING : KINDS[q.kind].here; return { p, q, say: named(L[(code(p.id) + turns) % L.length], q), at: me };
      }
      if (o.there > STAYS && theirs > (o.met ? 9 : 40) && !p.at?.joined) stop(o.met);
      return null;
    },
    // The one mark, till you are there: { x, z, icon, label }.
    mark: () => out && !out.met ? { x: out.q.x, z: out.q.z, icon: KINDS[out.q.kind].icon, label: `Meet ${out.p.name} at ${out.q.name}` } : null,
    line: () => out && !out.met ? { title: `Meet ${out.p.name} ${/^the /.test(KINDS[out.q.kind].what) ? 'at' : 'for'} ${KINDS[out.q.kind].what}`, note: `At ${out.q.name}. On the way already`, at: { x: out.q.x, z: out.q.z } } : null,
  };
  return api;
}
