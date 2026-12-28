// Who makes the sculptures and who comes to look at them, and what you can do at one: read its plate, push what turns, ring what rings, sit. Where everything is: art.js; how it looks: artMesh.js. docs/art.md.
// All of it is by the way. Nothing here asks for anything, nothing is locked, and in Story mode the people are only about while you are free to ride (frame's `free`).
import { ART, WORKS } from './art.js';
import { createArtMesh } from './artMesh.js';
import { person, live, act } from './peopleMesh.js';
import { MAP_ID, OPEN } from './maps.js';
import { quest } from './pay.js';
import * as world from './world.js';

const kit = (top, bottoms, shoes, more = {}) => ({ top, bottoms, shoes, cleats: 'none', socks: 'crew-white', head: 'none', eyes: 'none', hands: 'none', wrist: 'none', carry: 'none', mouth: 'none', over: 'none', layer: 'on', ...more });
const look = (skin, hair, hairColor, beard, height) => ({ skin, hair, hairColor, beard, height });
export const MAKERS = {
  Thora: { kit: kit('thermal', 'overalls', 'work-boots', { hands: 'none' }), look: look(1, 'short', 'bleached', 'none', 181) }, Florian: { kit: kit('breton', 'work-pants', 'boston-clogs', { over: 'chore-coat' }), look: look(2, 'curly', 'dark', 'moustache', 176) },
  Ndidi: { kit: kit('tee-rust', 'dickies-khaki', 'boots', { head: 'bucket' }), look: look(5, 'afro', 'black', 'none', 170) }, Odette: { kit: kit('tank-white', 'denim-overalls', 'chucks-red'), look: look(2, 'bun', 'auburn', 'none', 166) },
  Magnus: { kit: kit('wool-sweater', 'cords', 'boots'), look: look(1, 'bald', 'brown', 'big', 193) }, Saskia: { kit: kit('flannel-red', 'jeans-rolled', 'samba', { eyes: 'none' }), look: look(3, 'long', 'black', 'none', 161) },
  Fen: { kit: kit('tee-sky', 'baggies-navy', 'teva', { head: 'mill-cap' }), look: look(4, 'ponytail', 'dark', 'stubble', 173) }, Cyrus: { kit: kit('tee-cream', 'cords', 'vans-old-skool', { over: 'cardigan' }), look: look(5, 'buzz', 'black', 'goatee', 184) },
};
// What each says at their own yard: first when you meet; then, by how many of their works you have stood in front of (none, some, all), and whatever comes to mind.
const SAID = {
  Thora: { hi: 'Thora. Steel. Mind the edges, the rust comes off on your shirt.', none: 'There are a few of mine about. You can’t miss them. One of them you ride through.', some: ['You found %. Did you touch it? You’re meant to touch it.', 'Rust is just steel relaxing.'], all: 'You’ve seen every one. Then you know they’re all the same idea. Don’t tell anybody.',
    more: ['I had the afternoon off, so I came to work.', 'People ask what it means. It means it’s heavy.', 'Half of this job is deciding which way it falls over.', 'I was going to stop at five. Then the light did that.'] },
  Florian: { hi: 'Florian! Hold this. No, higher. Thank you. I make them, the wind does the rest.', none: 'Go and find one on a day with some air in it. Give it a push, it doesn’t mind.', some: ['% was four pounds too heavy on one side for a year. I hung a spoon on it.', 'Did it turn? They only turn for people who wait.'], all: 'All of them! And you watched? Really watched? Then you’ve seen more of them than I have.',
    more: ['Everything in it leans on everything else. Like my family.', 'If I move this one, nine others have an opinion.', 'I’m late for lunch. I have been since April.', 'No wind today. I’ll sit here till there is. What a shame.'] },
  Ndidi: { hi: 'Ndidi. It’s sticks. I just haven’t stopped putting them down yet.', none: 'They fall apart after five winters or so. So go and see them now, and again in a bit.', some: ['A fox had her cubs in %. Best review I ever got.', 'No glue, no wire. They hold on to each other.'], all: 'You’ve sat in all of them? Good. That’s all they’re for.',
    more: ['You bend it till it complains, then you stop.', 'I took the long way here and picked up tomorrow’s work on the road.', 'When it goes, it’ll be a very nice pile of sticks.', 'I could go home. But look at it out here.'] },
  Odette: { hi: 'Odette. Wet paint. Everything here is wet paint.', none: 'Look for the loud ones. I like a thing you can see from the next hill and be cheered up by.', some: ['Everybody asks which end % starts at.', 'I painted that one three times. The first two were also red.'], all: 'You’ve seen the lot? Which was your favorite? Mine too. I change my mind on Tuesdays.',
    more: ['A field’s fine. A field with a red thing in it is a place.', 'I did it on a phone call. The call was dull.', 'Yellow’s the hard one. Too much and it’s a digger.', 'I meant to be done by noon. Then it got nice out.'] },
  Magnus: { hi: 'Magnus.', none: 'They’re out there. No hurry. They’re stone.', some: ['%. Took a winter. Found the stone in an afternoon.', 'No pin in it.'], all: 'All of them. Hm. Sit down a minute.',
    more: ['You don’t carve much off. It mostly knows.', 'Good day.', 'Somebody asked how long it’ll stand. I said, look around.', 'Heard you coming a mile off. Nice hub.'] },
  Saskia: { hi: 'Saskia. Careful, that one’s still soft.', none: 'Mine are small. Go slow, or you’ll ride past. Most people have.', some: ['You found %! I hide them badly, on purpose.', 'Everybody in them is somebody. I won’t say who.'], all: 'Every one? On a bike? You must be the slowest rider on the islands. That’s a compliment.',
    more: ['I had somebody sit for me once and they were so happy I nearly couldn’t do the face.', 'People stand still for me best when they’ve somewhere else to be.', 'Eight inches is plenty. Look how much room it leaves.', 'I’ve done nothing all day but look at people’s elbows.'] },
  Fen: { hi: 'Fen. Say something. No, louder. Good, that’s an F.', none: 'Mine you’ll hear first. Ride along the pipes, you’ll be playing them.', some: ['% sounds best in the rain. Everything does.', 'That one’s a bit flat. So’s the valley, so it fits.'], all: 'You’ve rung the lot. I heard some of it from here.',
    more: ['I tune them, then I leave them out, then the weather tunes them.', 'That gate over there is a B. Listen.', 'Best part’s the bit after it stops.', 'I came out for ten minutes this morning.'] },
  Cyrus: { hi: 'Cyrus. Look all you like, it’s mostly you.', none: 'You’ll think there’s nothing there. Then the hill bends.', some: ['% took nine weeks to polish. A bird sat on it the first day.', 'It’s never the same twice. That’s the sky doing the work.'], all: 'You’ve looked in all of them. So have I. We’ve aged very well.',
    more: ['Four more grits and then a coffee.', 'I don’t make a shape. I make a place for the weather to be in.', 'Breathe on it and I’ll cry. Go on, it’s fine.', 'You should see it at six. I should go home at six. I never do.'] },
};
// People who like art: seventeen lots of them go round the islands, one on each every day, and Hester is always on The Big Ring.
export const LOOKERS = [
  { who: ['Hester'], fixed: 'fourwinds', way: 'sit' }, { who: ['Linnea'], way: 'sketch' }, { who: ['Faye', 'Leopold'], way: 'argue' }, { who: ['Anouk'], way: 'stand' }, { who: ['Teodor'], way: 'sit' }, { who: ['Imogen', 'Isolde'], way: 'stand' }, { who: ['Zadie'], way: 'sketch' }, { who: ['Ignatius'], way: 'stand' }, { who: ['Casimir'], way: 'sit' },
  { who: ['Lucinda', 'Petra'], way: 'argue' }, { who: ['Orson'], way: 'stand' }, { who: ['Delphine'], way: 'sketch' }, { who: ['Beatrix', 'Sylvie'], way: 'stand' }, { who: ['Maren'], way: 'sit' }, { who: ['Ottilie'], way: 'sketch' }, { who: ['Cosima'], way: 'stand' }, { who: ['Osgood'], way: 'sit' }, { who: ['Minna'], way: 'sketch' },
];
const WEAR = [['breton', 'cords', 'docs', { head: 'beret' }], ['tee-cream', 'baggies-teal', 'chaco', { head: 'straw-hat' }], ['wool-sweater', 'work-pants', 'boots', { carry: 'daypack' }], ['flannel-red', 'jeans-rolled', 'samba'], ['aloha', 'dickies-khaki', 'teva'], ['thermal', 'g-shorts', 'boots', { head: 'mill-cap' }], ['tee-sky', 'jeans-rolled', 'chucks-red', { over: 'cardigan' }]];
const HAIRS = ['curly', 'long', 'short', 'bun', 'shaggy', 'afro', 'ponytail', 'bald', 'mullet'], TINT = ['dark', 'ginger', 'black', 'blond', 'brown', 'auburn'];
const LOOKING = Object.fromEntries(LOOKERS.flatMap(p => p.who).map((n, i) => { const [t, b, s, m] = WEAR[i % 7]; return [n, { kit: kit(t, b, s, m), look: look(i * 3 % 6, HAIRS[i * 4 % 9], TINT[i * 5 % 6], 'none', 158 + i * 7 % 33) }]; }));
export const FOLK = { ...MAKERS, ...LOOKING };
// What they say of the piece in front of them, by its kind, and of nothing much.
const OF = {
  bend: ['Go through the middle slowly. Now go back and do it fast.', 'It leans in just when you do.'], fold: ['One sheet! I counted twice.', 'It’s the shade I came for, really.'], stack: ['It’s been about to fall down for eleven years.', 'Go round the back, it’s a different one from there.'], arch: ['You can stand right under it. It doesn’t mind.', 'I keep thinking it’s just shifted its weight.'],
  mobile: ['Wait. Wait. There.', 'I came for ten minutes. That was before lunch.', 'The little one at the end has the best life.'], vanes: ['They never touch. I’ve been holding my breath.', 'I tell the time by it. I’m always late.'], flock: ['See them all turn? That’s the wind, before it gets to you.', 'One of them goes the wrong way. I like that one.'],
  nest: ['Get in. Everybody gets in.', 'I had a nap in there. I’d do it again.'], spires: ['Go inside and look up.', 'They lean together like they’re talking about us.'], swirl: ['I keep waiting for it to land.', 'It’s only sticks. I had to sit down.'], ribbon: ['I followed it round with my finger and ended up where I started. Same as my whole week.', 'You can see it from the train!'], sticks: ['Don’t sneeze.', 'I’ve worked out which one you’d take first.'], noodle: ['It goes under! It just goes under!', 'I’ve been looking for the other end since Tuesday.'],
  poise: ['No pin. I asked. He just looked at me.', 'A crow landed on it and I nearly died.'], split: ['Put your hand on the inside. It’s cold as a lake.', 'It’s been dark in there since before there were people. And now there’s me.'], coil: ['Walk it. It takes longer than it looks.', 'There’s a mouse lives in the fourth bend.'],
  hare: ['We don’t talk much, that one and me.', 'I moved over for it. I actually moved over.'], bather: ['I don’t know who it is. Somebody having a very good day.'], stair: ['He’s nearly there. He’s been nearly there for years.', 'I looked for the door and there is one!'], queue: ['I asked the one at the back what it’s for.', 'One of them has given up and sat down. That’s me.'],
  pipes: ['Ride along it. Go on, that’s a tune.', 'It’s better badly.'], bowls: ['Listen to the end of it. Further. There.', 'I ring it, and then the hill does.'], horn: ['Put your ear right in. It’s like somebody else’s ocean.', 'I heard you coming in there before I heard you.'], posts: ['I walked round and lost my own legs.', 'Half of those trees are trees.'], drop: ['That’s you, that’s me, and that’s the whole sky.', 'It rained on it once and I thought it was crying. It was just raining.'], dish: ['Come back at sunset. It fills right up.', 'I leaned in and there was a whole cloud in it.'], blades: ['Walk past it slowly. You get handed along.', 'There’s a deer in the fourth one. No, behind you.'], willow: ['Look at the grass, not the tree.', 'On a bright day I can’t get anything done.'],
  float: ['Sit still a while. They come over.', 'I’ve named them. I won’t say what.'],
};
const ANY = ['I was on my way somewhere. I’ll think of it.', 'Is it Thursday? It feels like a Thursday.', 'I should head back. In a bit.', 'I come out every week. It’s different every week. It isn’t, but it is.', 'Have you got a favorite? Don’t say it in front of this one.'];
const NOTES = Array.from({ length: 11 }, (_, i) => 261.6 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i] / 12)), BOWLS = [98, 130.8, 165];

const HOURS = [7, 20.5], hash = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); }, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function createArt(d) {
  const { scene, state, sound } = d, S = (state.art ??= { seen: {}, met: {} }), mesh = createArtMesh({ scene, all: ART.all, layer: d.layer, mirror: d.mirror }), folk = {}, turn = {};
  let t = 0, day = 0, clock = 12, free = false, along = null; const beside = new Map();
  const mine = by => WORKS.filter(w => w.by === by), seenOf = by => mine(by).filter(w => S.seen[w.id]);
  const say = (f, words) => { f.talk = 1.2 + words.length * 0.05; d.toast(`${f.name}: “${words}”`, 1.8 + words.length * 0.055); }, next = (key, list) => { const i = turn[key] = (turn[key] ?? Math.floor(hash(day + key.length) * list.length)) + 1; return list[i % list.length]; };
  function meet(name, more) { const me = person(FOLK[name]); scene.add(me); return folk[name] = { name, me, want: {}, t: hash(name.length + day) * 20, n: 0, ...more }; }
  function part(f) { f.me.removeFromParent(); f.me.geometry?.dispose?.(); delete folk[f.name]; }
  const at = (o, u, v) => { const [x, z] = o.at(u, v); return { x, z }; }, foot = p => world.height(p.x, p.z);
  // Walk toward a spot at an easy pace; true once there.
  function go(f, p, dt, face) { const w = f.want, dx = p.x - w.x, dz = p.z - w.z, l = Math.hypot(dx, dz); if (l < 0.06) { w.face = face; return true; } const k = Math.min(1, 0.95 * dt / l); w.x += dx * k; w.z += dz * k; w.face = Math.atan2(dx, dz); w.y = world.height(w.x, w.z); return false; }
  const towards = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

  // ---- The makers, at work ----
  // A while at the piece, a few steps back to look at it, a while on the stump.
  function work(f, dt, you) {
    const o = f.yard, w = f.want, job = at(o, 2.6, 0.4), near = far(w, you) < 5; f.t += dt; const part = f.t % 46, spot = part < 24 ? at(o, 1.75, 1.35) : part < 34 ? at(o, 1.2, 3.1) : at(o, -0.6, 2.4); Object.assign(w, { hands: undefined, sit: undefined, seat: undefined, squat: 0, look: undefined });
    const there = go(f, spot, dt, part < 34 ? towards(spot, job) : o.a); if (there) { if (part < 24) { const q = f.t * 5.5, beat = f.name === 'Magnus' || f.name === 'Thora'; w.hands = beat ? [[-0.12, 1.15 + 0.16 * Math.max(0, Math.sin(q)), 0.42], [0.16, 1.05, 0.46]] : [[-0.2, 1.1 + 0.1 * Math.sin(q * 0.4), 0.42], [0.18, 1.18 + 0.1 * Math.cos(q * 0.33), 0.44]]; w.look = near && f.talk > 0 ? [you.x, you.y + 1.5, you.z] : [job.x, o.y + 0.9, job.z]; if (beat && far(w, you) < 26 && Math.sin(q) < 0 && f.beat) sound.tock?.(0.12); f.beat = Math.sin(q) >= 0; } else if (part >= 34) Object.assign(w, { sit: 1, seat: 0.42 }); else w.look = [job.x, o.y + 0.9, job.z]; }
    if (near && part >= 24) w.look = [you.x, you.y + 1.5, you.z];
  }
  function chat(f) {
    const L = SAID[f.name], all = mine(f.name), had = seenOf(f.name); act(f.me, 'nod'); if (!S.met[f.name]) { S.met[f.name] = 1; d.save(); return say(f, L.hi); }
    if (!had.length && !f.told) { f.told = 1; return say(f, L.none); } if (had.length === all.length && S.met[f.name] < 2) { S.met[f.name] = 2; d.save(); act(f.me, 'laugh'); return say(f, L.all); }
    f.n++; if (had.length && f.n % 3 === 1) return say(f, next(f.name + 'some', L.some).replace('%', `“${had[f.n % had.length].n}”`)); say(f, next(f.name, L.more));
  }

  // ---- The ones who look ----
  const here = () => { const i = OPEN.indexOf(MAP_ID), rest = LOOKERS.filter(p => !p.fixed); return LOOKERS.filter(p => p.fixed === MAP_ID || !p.fixed && (rest.indexOf(p) + day) % OPEN.length === i); };
  const pieceOf = (p, slot) => { const L = ART.works.filter(o => !['bather'].includes(o.k)); return L[Math.floor(hash(day * 3.7 + slot * 5.3 + LOOKERS.indexOf(p) * 17) * L.length)]; };
  function spotFor(o, p, i) {
    const see = o.bench ? o.K.see : 0; if (p.way === 'sit' && o.bench) { const b = o.bench, c = Math.cos(b.a), s = Math.sin(b.a); return { x: b.x + 0.55 * c, z: b.z - 0.55 * s, sit: 1, seat: 0.45, face: b.a }; }
    const pair = p.who.length > 1, tries = o.K.site === 'trail' ? [[-(o.half + 3.2), 5 + i * 1.1], [o.half + 3.2, 5 + i * 1.1], [o.half + 3.2, -5 - i * 1.1]] : [[(pair ? i - 0.5 : -0.9) * 1.3, Math.max(o.K.r * 0.75, see * 0.58)], [2.2 + i, o.K.r + 1], [-2.2 - i, o.K.r + 1], [o.K.r + 1.4, i]];
    for (const [u, v] of tries) { const q = at(o, u, v); if (!world.blocked(q.x, q.z, 0) && world.waterAt(q.x, q.z) < 0) return { ...q, face: towards(q, o) }; } return null;
  }
  function gaze(f, dt, you) {
    const { o, p, i, spot } = f, w = f.want; f.t += dt; Object.assign(w, { x: spot.x, z: spot.z, sit: spot.sit, seat: spot.seat, face: spot.face, hands: undefined, squat: 0 }); w.y = foot(spot); const near = far(w, you) < 5, high = o.y + Math.min(4, o.K.r * 0.7) + 0.5 * Math.sin(f.t * 0.2);
    if (p.way === 'sketch' && !spot.sit) { w.sit = 'cross'; w.hands = [[-0.06 + 0.05 * Math.sin(f.t * 3), 0.52, 0.34 + 0.03 * Math.cos(f.t * 4.1)], [0.14, 0.46, 0.32]]; } const mate = p.way === 'argue' && folk[p.who[1 - i]], turnTo = mate && f.t % 14 < 6;
    if (turnTo) { w.face = towards(w, mate.want); w.look = [mate.want.x, mate.want.y + 1.5, mate.want.z]; if (f.t % 14 < dt * 1.5) act(f.me, ['shrug', 'offer', 'laugh'][Math.floor(f.t / 14) % 3]); } else w.look = near ? [you.x, you.y + 1.5, you.z] : p.way === 'sketch' && f.t % 7 > 4 ? [w.x + Math.sin(w.face) * 0.5, w.y + 0.4, w.z + Math.cos(w.face) * 0.5] : [o.x, high, o.z];
    if (near && !f.waved && d.riding?.() !== false) { f.waved = true; act(f.me, 'nod'); }
  }
  const ask = f => { act(f.me, 'nod'); f.n++; say(f, f.n % 3 === 0 ? next('any', ANY) : next(f.o.k, OF[f.o.k])); };

  // ---- What you do ----
  function read(o) {
    const first = !S.seen[o.id]; S.seen[o.id] ??= 1; const pay = first && !d.story ? quest(1) : 0; d.toast(`“${o.n}”. ${o.by}. ${o.K.what}.`, 5.5); if (pay) d.earn(pay, `${o.n}:`); else if (first) d.save();
  }
  function strike(o, i, vol = 0.16) { if (o.k === 'pipes') sound.ting?.(NOTES[i], vol); else sound.ting?.(BOWLS[i], vol * 1.5, false); }
  function ring(o) {
    if (o.k === 'pipes') { const up = turn[o.id] = !turn[o.id]; for (let i = 0; i < 11; i++) later.push([t + i * 0.13, () => strike(o, up ? i : 10 - i)]); return; }
    if (o.k === 'bowls') { const i = turn[o.id] = ((turn[o.id] ?? -1) + 1) % 3; strike(o, i, 0.2); later.push([t + 1.7, () => strike(o, i, 0.05)], [t + 3.2, () => strike(o, i, 0.02)]); return; }
    sound.whoosh?.(0.5); for (let i = 1; i < 4; i++) later.push([t + i * 1.6, () => sound.whoosh?.(0.4)]); d.toast(['You can hear the sea in it. The sea’s right there, but this is a different one.', 'A gull, a long way off. A bell. Somebody laughing.', 'Your own tires, a little while ago.'][turn[o.id] = ((turn[o.id] ?? -1) + 1) % 3], 4);
  }
  const later = [];

  const api = {
    mesh, folk, FOLK, art: ART,
    frame(dt, { eye, wind, month, night, clock: hour, free: open, day: year, snowAt, light }) {
      t += dt; const you = d.me(); clock = hour; day = Math.floor((year ?? 0) * 30); free = open; for (let i = later.length; i--;) if (later[i][0] <= t) later.splice(i, 1)[0][1]();
      mesh.frame(dt, { eye, wind, month, night, snowAt, iceAt: d.ice, light, when: Math.floor(hour * 5) + Math.floor(month * 4) * 1000 + Math.round((light?.strong ?? 0) * 3) * 1e5, you: { x: you.x, z: you.z, sat: d.sat() } });
      const up = free && hour > HOURS[0] && hour < HOURS[1]; let made = false;
      for (const o of ART.yards) { const f = folk[o.by], l = far(o, you); if (!f && up && l < 95 && !made) { made = true; const q = at(o, 1.75, 1.35); meet(o.by, { yard: o, want: { ...q, y: foot(q), face: towards(q, at(o, 2.6, 0.4)) } }); } else if (f && (!up || l > 125)) part(f); }
      for (const p of here()) {
        const slot = Math.floor(hour / 2.2), had = folk[p.who[0]], o = had && far(had.want, you) < 130 ? had.o : pieceOf(p, slot); if (!o) continue; const l = far(o, you);
        if (had) { if (!up || l > 130 || had.o !== o) for (const n of p.who) if (folk[n]) part(folk[n]); continue; }
        if (up && l < 100 && l > (d.story ? 30 : 0) && !made) { made = true; const spots = p.who.map((_, i) => spotFor(o, p, i)); if (spots.every(Boolean)) p.who.forEach((n, i) => { const f = meet(n, { o, p, i, spot: spots[i] }); Object.assign(f.want, { ...spots[i], y: foot(spots[i]) }); }); }
      }
      for (const f of Object.values(folk)) { f.yard ? work(f, dt, you) : gaze(f, dt, you); f.want.talk = (f.talk = (f.talk ?? 0) - dt) > 0; live(f.me, dt, f.want); }
      // Riding along the pipes plays them: whichever you have just gone by.
      for (const o of ART.works) if (o.k === 'pipes') { const dx = you.x - o.x, dz = you.z - o.z, s = Math.sin(o.a), c = Math.cos(o.a), u = dx * c - dz * s, v = dx * s + dz * c, was = beside.get(o), i = Math.max(-1, Math.min(11, Math.floor((u + 2.75) / 0.5))); if (Math.abs(v) < 8 && Math.abs(u) < 6) { if (was !== undefined && was !== i) for (let k = was, g = Math.sign(i - was); k !== i; k += g) { const n = g > 0 ? k : k - 1; if (n >= 0 && n < 11) strike(o, n, 0.13); } beside.set(o, i); } else if (was !== undefined) beside.delete(o); }
    },
    here(x, z) {
      const out = [], p = { x, z }, add = (name, label, say, go) => out.push({ name, label, say, go }); if (free) for (const f of Object.values(folk)) if (far(f.want, p) < 2.6) add(f.name, f.yard ? `talk to ${f.name}` : `ask ${f.name} about it`, f.yard ? 'has a word' : 'asks about it', () => f.yard ? chat(f) : ask(f));
      for (const o of ART.works) { const l = far(o, p); if (l > 22) continue; if (o.plate && far(o.plate, p) < 1.7) add(o.n, 'read the plate', 'reads the plate', () => read(o)); if (l < o.K.r + 1.6) { if (o.K.push) add(o.n, o.K.push, o.K.push.replace(/^give/, 'gives'), () => { mesh.push(o); sound.creak?.(0.25); }); if (o.K.ring) add(o.n, o.K.ring, o.K.ring.replace(/^(\w+)/, '$1s'), () => ring(o)); } }
      return out;
    },
    // On the big map, once you have read its plate. Whoever is on the rock isn't on it.
    marks: () => [...ART.works.filter(o => S.seen[o.id] && o.k !== 'bather').map(o => ({ x: o.x, z: o.z, color: '#c9382a', kind: 'places', icon: '◆', label: o.n })), ...ART.yards.filter(o => S.met[o.by]).map(o => ({ x: o.x, z: o.z, color: '#8d6a45', kind: 'places', icon: '⚒', label: o.n }))],
  };
  return api;
}
