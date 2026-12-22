// Chapter one, First Day (Finn, 2026-12-22: "it should start for everyone with a new account on starling with the initial missions"):
// Starling Island's eight work orders, their words, and the pages of Wren's logbook. The rules they run on are repairs.js's, the
// places world.REPAIRS's. Nothing is drawn here. The whole story is in the project's story doc; what this chapter sets down for the
// later ones is that Wren, the last Chief, rode off one morning; that her own bike light used to be in the signal; and the 4:10.
// How it is told: nothing odd surprises anyone, Hal never chases, nothing has a deadline. Every theory of Murph's is wrong and has one true thing in it.
import * as world from './world.js';
import { PARTS, title } from './catalogue.js';
import { STATION, CATS } from './venues.js';
import { gain, lose } from './spares.js';
import { person } from './people.js';
import { anglers } from './fishing.js';
import { VIEWS } from './viewpoints.js';

const R = world.REPAIRS, coop = world.WORKSHOPS[0];
const keeper = w => ({ x: w.keeper[0], z: w.keeper[1] });
const at = q => ({ x: q.at[0], z: q.at[1] });
const stand = q => [q.at[0], q.at[1], Math.atan2(q.x - q.at[0], q.z - q.at[1])];
const B = (pad, touch, p, t, k) => touch ? t : pad ? p : k;
const near = (list, p) => [...list].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
const LIFT = world.LIFTS.find(l => l.name === 'Lookout Chair') ?? null;
const HUT = (() => { const l = world.WORKSHOPS.filter(w => !w.kind && !w.hidden); return l.find(w => /hut/i.test(w.name)) ?? l[0]; })();
export const THIEF = R?.phone && CATS.length ? near(CATS.filter(c => c.home != null), { x: coop.x, z: coop.z }) : null;
export const BRIDGE = 'The Footbridge';
const crossing = () => world.CROSSINGS.findIndex(c => c.name === BRIDGE);
const lit = s => s.free || ['light', 'headlamp'].some(k => (s.build[k] ?? 'none') !== 'none');
const J = (strokes, doing, tool = 'hammer') => ({ tool, strokes, doing, pay: 0 });
// A new part, straight into My parts.
function give(s, slot, id) {
  gain(s, slot, id, 1);
  s.got = [...(s.got ?? []).filter(g => g.slot !== slot || g.id !== id), { slot, id, at: s.odo ?? 0 }].slice(-30);
}
const TRAY = 'mks-sylvan-touring', WHITE = 'lezyne-macro-drive-1100xl';
const left = (list, had = []) => list.map((q, i) => ({ ...q, i })).filter(q => !had.includes(q.i));
const next = (list, had, from) => near(left(list, had).map(q => ({ ...q, ...at(q) })), from ?? keeper(coop));

const ORDERS = !R ? [] : [
  { id: 'shed', name: 'The shed', pay: 3, on: 'Your shed, a tool roll, and the order wall',
    say: `The Authority has a shed. It's yours now, along with everything it's ever been asked to do. The door sticks. It doesn't mean anything by it.`,
    goal: () => 'Get the shed door open', where: () => at(R.shed),
    spots: (s, p) => [{ id: 'door', ...at(R.shed), label: 'work the shed door loose', job: J(6, 'Working the door loose'), stand: stand(R.shed), do: () => { p.open = true; } }],
    done: (s, p) => p.open, then: s => { (s.tools ??= {}).hammer = true; },
    page: `Signal lamp again. Used my own light. Went for a swim after.`,
    theory: `That door wasn't stuck. It was HELD. There's a tide chart on the inside of it. Why would a transit chief need a tide chart? She was moving the sea. Here, take a pamphlet.` },
  { id: 'stand', name: 'The repair stand', pay: 3, on: 'Free fixes at the stand, for anyone',
    say: (pad, touch) => `The public stand fell over in a wind. I've been walking round it. Bolt it back up, then put something on your bike: ${B(pad, touch, 'tap Create', 'Parts, along the top', 'press I')} for your parts. If you've found nothing yet, look in the stand's tray. People leave things.`,
    goal: (s, p) => p.up ? 'Fit a part to your bike' : 'Bolt the repair stand back up', where: () => at(R.stand),
    spots: (s, p) => p.up ? [] : [{ id: 'bolt', ...at(R.stand), label: 'bolt the repair stand up', job: J(8, 'Bolting it down'), stand: stand(R.stand), do(s, p, ev) {
      p.up = true;
      give(s, 'pedals', TRAY);
      p.was = { ...s.build };
      ev.push({ kind: 'find', name: title(PARTS.pedals.find(q => q.id === TRAY)), note: 'Left in the tray. Old, straight, and yours: fit them on the Cockpit tab, or anything else you have found.' });
    } }],
    done: (s, p) => p.up && (s.free || Object.keys(p.was).some(k => typeof s.build[k] === 'string' && s.build[k] !== p.was[k] && s.build[k] !== 'none')),
    page: `Stand came loose. Eight bolts, found seven. It holds on seven. Most things do.`,
    theory: `Seven bolts. Did you count? Where's the EIGHTH? That's how it starts. One bolt. Then a lamp. Then a whole person.` },
  { id: 'lamps', name: 'The path lamps', pay: 4, count: p => [(p.had ?? []).length, R.lamps.length], on: 'The lamps, and day and night',
    say: (pad, touch) => `The path lamps are out. Bulbs are fine, wiring's fine. It's the sensors: they come on for a bike light, and nobody's been past with one. Get yourself one: two on my Shop tab, bars or head, and ${B(pad, touch, 'Cross', 'tap', 'click')} it on the Cockpit tab to put it on. Then ride past them. Slowly, if you can.`,
    goal: (s, p) => lit(s) ? `Ride past the path lamps with your light on (${(p.had ?? []).length}/${R.lamps.length})` : `Buy a light at ${coop.name} and fit it`,
    where: (s, p, from) => lit(s) ? next(R.lamps, p.had, from) ?? at(R.lamps[0]) : keeper(coop), spots: () => [],
    frame(s, p, from, ev) {
      if (!from || !lit(s)) return;
      p.had ??= [];
      for (const q of left(R.lamps, p.had)) if (Math.hypot(q.x - from.x, q.z - from.z) < 8) { p.had.push(q.i); ev.push({ kind: 'lamp' }); }
    },
    done: (s, p) => (p.had ?? []).length >= R.lamps.length,
    page: `Lamps wouldn't start for a ladder. Rode past with my light on and they came up one after another, like geese. Did it again to check. Did it again.`,
    theory: `You see how they all face the path? They're not lamps. They're COUNTING. She knew exactly who came home at night, every one of us. Every night! Who does that?` },
  { id: 'signs', name: 'The trail signs', pay: 4, count: p => [(p.had ?? []).length, R.signs.length], on: 'Trail names, and a map with less fog on it',
    say: `Three signs are down, and nobody's been sure where they are since. They'll be lying about where they stood. Stand them up. While you're out there, look about: old riders hid parts all over this island and forgot where.`,
    goal: (s, p) => `Stand up the fallen trail signs (${(p.had ?? []).length}/${R.signs.length})`, where: (s, p, from) => next(R.signs, p.had, from) ?? at(R.signs[0]),
    spots: (s, p) => left(R.signs, p.had).map(q => ({ id: `sign${q.i}`, i: q.i, ...at(q), label: `stand up the ${q.name} sign`, job: J(5, 'Standing it up'), stand: stand(q), do(s, p, ev) {
      (p.had ??= []).push(q.i);
      ev.push({ kind: 'reveal', x: q.x, z: q.z, r: 170 }, { kind: 'tip', x: q.x, z: q.z, who: 'The sign', title: `By the ${q.name} sign` });
    } })),
    done: (s, p) => (p.had ?? []).length >= R.signs.length,
    page: `Signs down after the wind. Put them back. Got lost on purpose on the way home.`,
    theory: `The wind. THE WIND blew them down. All three? She turned them. I saw her turn one, once, to point the long way round. Now who gains from people going the long way round?` },
  { id: 'bridge', name: 'The footbridge', pay: 5, count: p => [p.laid ?? 0, R.planks.length], on: 'The short cut over the water',
    say: `The footbridge has gone swimming. The planks are still about, in the shallows. You'll want to get off the bike, they're longer than they look. One at a time. It's warm in.`,
    goal: (s, p) => p.carry != null ? 'Carry the plank to the footbridge' : (p.got ?? []).length ? `Fetch the planks (${(p.laid ?? 0)}/${R.planks.length} laid)` : 'Fetch the planks out of the shallows',
    where: (s, p, from) => p.carry != null ? lip(from) : next(R.planks, p.got, from ?? lip()) ?? lip(from),
    spots: (s, p) => p.carry != null
      ? [lip(), lip(null, 1)].map((q, k) => ({ id: `lay${k}`, ...q, r: 4.5, foot: true, label: 'nail the plank down', job: J(5, 'Nailing the plank down'), stand: q.stand, do() { p.laid = (p.laid ?? 0) + 1; p.carry = null; } }))
      : left(R.planks, p.got).map(q => ({ id: `plank${q.i}`, i: q.i, ...at(q), foot: true, label: 'pick up the plank', do() { (p.got ??= []).push(q.i); p.carry = q.i; } })),
    done: (s, p) => (p.laid ?? 0) >= R.planks.length, then: (s, ev) => ev.push({ kind: 'mend', crossing: crossing() }),
    page: `Bridge planks out. Carried them over one at a time. Water was warm. Nobody waiting on me.`,
    theory: `That pond has no bottom. I've measured it with a rope and I ran out of rope. She went IN there, most afternoons. With a towel. Think about it.` },
  LIFT && { id: 'lift', name: 'The little lift', pay: 5, on: `The ${LIFT.name}: the hill without the climb`,
    say: `The lift. One chair, then the next, that's all it's ever wanted to be. Throw the breaker at the bottom and see how far it gets.`,
    goal: (s, p) => [`Throw the breaker at the ${LIFT.name}`, 'Put the chain back on, at the top of the lift', 'Throw the breaker again, at the bottom', `Ride the ${LIFT.name} up`][p.step ?? 0],
    where: (s, p) => (p.step ?? 0) === 1 ? top : foot,
    spots: (s, p) => [
      [{ id: 'breaker', ...foot, r: 6, label: 'throw the breaker', do(s, p, ev) { p.step = 1; ev.push({ kind: 'clunk' }, { kind: 'say', who: 'The lift', chapter: '', goal: 'The motor turns, the chairs don’t', text: 'The motor is fine. The chain has come off its wheel, and that wheel is at the top.' }); } }],
      [{ id: 'chain', ...top, r: 6, label: 'put the chain back on its wheel', job: J(8, 'Working the chain on'), do(s, p, ev) { p.step = 2; ev.push({ kind: 'say', who: 'The lift', chapter: '', goal: 'The chain is on', text: 'Down at the bottom the breaker wants throwing again. There is a good way down.' }); } }],
      [{ id: 'again', ...foot, r: 6, label: 'throw the breaker again', do(s, p, ev) { p.step = 3; ev.push({ kind: 'clunk' }); } }], []][p.step ?? 0],
    done: (s, p, from) => p.step === 3 && !!from && Math.hypot(from.x - LIFT.to[0], from.z - LIFT.to[1]) < 16,
    page: `Chain off at the top. Climbed up once, so nobody has to climb it twice.`,
    theory: `I've watched that lift go up EMPTY. For years. Except once a week there was a sandwich on it. One sandwich, one chair. What's up there that eats sandwiches?` },
  { id: 'phone', name: 'The phone box', pay: 4, on: 'The bike messenger, and parcels on the notice board',
    say: `The phone box has no handset. ${HUT ? `Whoever's at ${HUT.name} was the last to ring anybody, ask there.` : 'Ask about.'} It'll be with a cat. It's usually with a cat.`,
    goal: (s, p) => p.got ? 'Fit the handset in the phone box' : p.asked ? `Get the handset back from ${THIEF?.name ?? 'the cat'}` : `Ask at ${HUT?.name ?? coop.name} about the handset`,
    where: (s, p) => p.got ? at(R.phone) : p.asked && THIEF ? { x: THIEF.x, z: THIEF.z } : keeper(HUT ?? coop),
    spots: (s, p) => p.got ? [{ id: 'fit', ...at(R.phone), label: 'fit the handset', job: J(5, 'Fitting the handset'), stand: stand(R.phone), do() { p.fitted = true; } }]
      : p.asked && THIEF ? [{ id: 'cat', x: THIEF.x, z: THIEF.z, r: 5, label: `ask ${THIEF.name} for the handset`, do(s, p, ev) { p.got = true; ev.push({ kind: 'say', who: THIEF.name, chapter: '', goal: 'You have the handset', text: `${THIEF.name} looks at you for some time, gets up off it, and walks away as if that had been the plan.` }); } }]
      : [{ id: 'ask', ...keeper(HUT ?? coop), r: 5, label: 'ask about the handset', do(s, p, ev) { p.asked = true; if (!THIEF) p.got = true; ev.push({ kind: 'say', who: HUT?.name ?? coop.name, chapter: '', goal: `Ask ${THIEF?.name ?? 'the cat'}`, text: `“The handset? ${THIEF?.name ?? 'The cat'} has it, down by the co-op. Been sitting on it since spring. I think there was a call.”` }); } }],
    done: (s, p) => p.fitted, then: (s, ev) => ev.push({ kind: 'ring' }),
    page: `Handset gone again. The cat wanted it more. When it came back I rang the box from the hut, to say good morning to it.`,
    theory: `The cats have the handset. The cats have HAD the handset. Every morning it rang, and every morning a cat picked up. So who was giving her the orders?` },
  { id: 'signal', name: 'The station signal', pay: 5, last: true, on: 'The train',
    say: `That's seven. There's only the signal left. The lamp in it is a bike light, always has been. It wants one that's been somewhere. You've got one.`,
    goal: s => lit(s) ? 'Put your bike light in the station signal' : 'Get a light for the station signal', where: s => lit(s) ? at(R.signal) : keeper(coop),
    spots: s => lit(s) ? [{ id: 'lamp', ...at(R.signal), label: 'put your light in the signal', job: J(5, 'Fitting your light'), stand: stand(R.signal), do(s, p, ev) {
      const k = (s.build.light ?? 'none') !== 'none' ? 'light' : 'headlamp', id = s.build[k];
      if (!s.free && id && id !== 'none') { lose(s, k, id); s.build[k] = 'none'; }
      p.gave = id ?? 'none'; p.green = true;
      ev.push({ kind: 'refit' }, { kind: 'say', who: 'The signal', chapter: '', goal: 'Green', text: `The first time in years. You can see it from the dock. You can see it from the co-op.` });
    } }] : [],
    done: (s, p) => p.green, then: (s, ev) => ev.push({ kind: 'train' }),
    page: `Signal green. Hung my keys on the hook. Took my light. Lovely morning. Going for a ride.`,
    theory: `It was red ON PURPOSE. She was keeping someone out. Or IN. And where's the old lamp? Gone! She took it with her! What does a person want with a light, unless she's going somewhere DARK?` },
].filter(Boolean);

// The bridge's ends: where you stand to nail, and which way you face. k: the far end; from: the nearer of the two.
function lip(from, k = 0) {
  const c = world.CROSSINGS[crossing()] ?? { a: R.planks[0].at, b: R.planks[0].at, heading: 0 };
  const end = i => { const [x, z] = i ? c.b : c.a, t = i ? -1 : 1, h = c.heading ?? 0, X = x - Math.sin(h) * 1.2 * t, Z = z - Math.cos(h) * 1.2 * t; return { x: X, z: Z, stand: [X, Z, h + (i ? Math.PI : 0)] }; };
  return from ? near([end(0), end(1)], from) : end(k);
}
const foot = LIFT && { x: LIFT.from[0], z: LIFT.from[1] }, top = LIFT && { x: LIFT.to[0], z: LIFT.to[1] };

// ---- Who moves, order by order (repairs.js) ----
// Clear, level, dry ground r0 to r1 m from (x, z), off the trails if it can be, looking at it: [x, z, yaw].
function beside(x, z, r0 = 3, r1 = 14, ok = () => true) {
  const dry = (u, v) => !world.blocked(u, v) && !['water', 'ice'].includes(world.surfaceAt(u, v));
  for (const grass of [true, false]) for (let r = r0; r <= r1; r += 0.5) for (let k = 0; k < 24; k++) {
    const a = k * 2.4, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r, y = world.height(u, v);
    if (grass && world.surfaceAt(u, v) !== 'grass') continue;
    if ([[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([i, j]) => dry(u + i, v + j) && Math.abs(world.height(u + i, v + j) - y) < 0.45) && ok(u, v)) return [u, v, Math.atan2(x - u, z - v)];
  }
  return null;
}
// Dry ground at the water's edge 9 to 26 m from the bridge's far end, facing the water.
function farBank() {
  const b = world.CROSSINGS[crossing()]?.b, wet = (x, z) => world.surfaceAt(x, z) === 'water';
  if (b) for (let r = 9; r <= 26; r += 1) for (let k = 0; k < 24; k++) {
    const a = k * Math.PI / 12, x = b[0] + Math.sin(a) * r, z = b[1] + Math.cos(a) * r;
    if (wet(x, z) || world.blocked(x, z)) continue;
    for (let j = 0; j < 12; j++) { const f = j * Math.PI / 6, at = d => [x + Math.sin(f) * d, z + Math.cos(f) * d]; if (wet(...at(1.6)) && wet(...at(6)) && wet(...at(9)) && !wet(...at(0.7)) && Math.abs(world.height(...at(-0.6)) - world.height(x, z)) < 0.25) return [x, z, f]; }
  }
  return null;
}
// The bench that looks most nearly west: the yellow glove is on it.
export const westBench = () => [...VIEWS].sort((a, b) => Math.sin(a.a) - Math.sin(b.a))[0] ?? null;
const who = id => person(id) ?? anglers().find(a => a.name === id) ?? { x: 0, z: 0 };
const walt = anglers().find(a => a.name === 'Walt'), waltWas = walt && { x: walt.x, z: walt.z };   // before he goes anywhere
const back = (id, label, say) => ({ where: () => who(id), r: 4.5, label, say });
const MOVES = !R ? [] : [
  { order: 'stand', who: 'rosa', spot: () => beside(R.stand.x, R.stand.z, 2.6, 12, (x, z) => Math.hypot(x - R.stand.at[0], z - R.stand.at[1]) > 2.2), line: 'Rosa has been at the repair stand all morning, looking for a squeak.', leaves: 'rag',
    ask: { id: 'squeak', goal: 'Find Rosa’s squeak', pay: 3,
      say: `I came down as soon as I heard the stand was up. There's a squeak. I've greased everything on it that turns, and one thing that doesn't. Could you listen? You've got ears.`,
      steps: [
        { where: () => at(R.stand), label: 'listen to Rosa’s bike', job: J(5, 'Turning the pedals, listening', 'hand'), stand: stand(R.stand), head: 'It isn’t the bike', say: `There! No, wait. The wheels aren't turning. It squeaks when it's standing still. That's worse, isn't it? Or is it coming from your shed?` },
        { where: () => at(R.shed), label: 'oil the shed door', job: J(4, 'Oiling the hinges', 'hand'), stand: stand(R.shed), head: 'Quiet', say: `It was your door. In the wind. I've had this bike to bits four times. Well. It's a very clean bike.` }] } },
  { order: 'lamps', who: 'priya', spot: () => { const q = R.lamps[2]; return beside(q.x, q.z, 1.6, 9); }, line: 'Priya reads under the third lamp now.', leaves: 'reading', litter: [['bar', 1.1, 0.8]],
    ask: { id: 'page', goal: 'Find the last page of Priya’s book', pay: 3,
      say: `I can sit out as late as I like, now there's a light to sit under. I'm two pages from the end of this, and there's only one page. The wind had it. It went off down the path from lamp to lamp, as if it was reading them.`,
      steps: [
        { where: () => { const q = R.lamps.at(-1); return { x: q.at[0], z: q.at[1] }; }, label: 'pick up the page', prop: 'page' },
        back('priya', 'give Priya the page', `Don't tell me. Right. “And then they went home the long way.” Oh, that's good. I'm going to start it again.`)] } },
  { order: 'signs', who: 'mo', spot: () => { const q = R.signs[1]; return beside(q.x, q.z, 3, 14); }, line: 'Mo has chalked a start line across Signpost Trail.', leaves: 'chalk', litter: [['gel', 1.4, 0.6], ['gel', -1.7, 1.1], ['soda', 0.5, -1.2]],
    ask: { id: 'lap', goal: 'Ride a sprint for Mo, start to finish', pay: 3, count: true,
      say: `Now there's a sign, there's a start line. Can't have a race from “round about here”. Ride one of the sprints for me, any of them: green gate to red gate. I'll say go. I'll say it now, so you've got it with you. Go.` } },
  { order: 'bridge', who: 'Walt', spot: farBank, line: 'Walt fished the far bank.', leaves: 'bucket', litter: [['can', 1.3, -0.8], ['can', 1.6, -1.1], ['bar', -1.2, -0.7]],
    ask: { id: 'tin', goal: 'Fetch Walt’s tin from his old spot', pay: 3,
      say: `Eleven years I've looked at this bank from the other one. It's just as good. The other one looks nice from here, mind. I've left my tin over there, with the flies in. No rush. I'm only looking at it.`,
      steps: [{ where: () => waltWas ?? at(R.planks[0]), label: 'pick up Walt’s tin', prop: 'tin' }, back('Walt', 'give Walt his tin', `That's the one. There's a biscuit in it too. Had you looked? You could have had the biscuit.`)] } },
  LIFT && { order: 'lift', who: 'Dee', spot: () => { const b = westBench(); return b && beside(b.x + Math.sin(b.a + 0.9) * 3.2, b.z + Math.cos(b.a + 0.9) * 3.2, 0, 8, (x, z) => Math.hypot(x - b.x, z - b.z) > 1.8)?.slice(0, 2).concat(b.a); }, line: 'Dee took two chairs up on the lift.', leaves: 'chairs', litter: [['bottle', -1.2, -0.6], ['bar', 1.3, -0.4]],
    ask: { id: 'sitdown', goal: 'Sit on the bench at the top with Dee', pay: 3,
      say: `Two chairs, one lift, no carrying. I've lived here all my life and only ever come up with a bike on my back, looking at my feet. Have the bench. Go on, sit down. That's all, there isn't a second part.`,
      steps: [{ where: () => { const b = westBench(); return { x: b.x, z: b.z }; }, sit: true, head: 'Sitting down', say: `See that dark bit of water? Comes and goes. I don't know what it is. I could find out. I'm not going to.` }] } },
  { order: 'phone', who: 'pete', spot: () => beside(R.phone.x, R.phone.z, 9, 26), line: 'Pete rang from the phone box and lit a fire on the beach.', leaves: 'fire', litter: [['can', 1.5, 1.2], ['bottle', -1.6, 0.9], ['bar', 0.9, 2.3]],
    ask: { id: 'call', goal: 'Bring Pete’s parcel from the post office', pay: 4,
      say: `First thing I did when it rang again was ring somebody. My sister. We talked about nothing for an hour, it was marvellous. She's sent a parcel. It's at the post office, if you're going by. If you're not going by, it'll wait. It isn't alive. I did ask.`,
      steps: [{ where: () => ({ x: world.POST?.x ?? coop.x, z: world.POST?.z ?? coop.z }), r: 9, label: 'collect Pete’s parcel' }, back('pete', 'give Pete the parcel', `Marshmallows. Four kilos of marshmallows. Sit down, sit down. This is going to take all of us.`)] } },
  STATION && { order: 'signal', who: 'odile', new: { name: 'Odile', look: [0x3a6ea5, 0x4a4038, 0xc98d62, 0x2a1a12, 0xe9d8a6], line: 'First off the first train. I thought there would be more of a queue.' }, spot: () => beside(STATION.x, STATION.z, 4, 16), line: 'Odile came in on the first train.', leaves: 'bags',
    ask: { id: 'luggage', goal: 'Find Odile’s suitcase', pay: 4,
      say: `Is this Starling? Good. I got on the wrong train and I'm so pleased. My suitcase got off before me, by the harbour somewhere. It's green. It knows where it's going better than I do.`,
      steps: [{ where: () => { const s = world.SIGHTS?.find(q => q.k === 'anchor') ?? coop; const q = beside(s.x, s.z, 2.5, 12); return q ? { x: q[0], z: q[1] } : { x: s.x, z: s.z }; }, label: 'pick up the green suitcase', prop: 'case' }, back('odile', 'give Odile the suitcase', `There you are. No, it's empty. I like to have the room. You never know what you'll want to bring back.`)] } },
].filter(Boolean);

export const FIRST_DAY = {
  map: 'tutorial', name: 'First Day', who: 'Hal', orders: ORDERS, moves: MOVES, lift: LIFT?.name ?? null,
  letter: { who: 'A letter', chapter: '', goal: 'Island Transit Authority, Starling office', text: `“Dear trainee. You have the job. It comes with a shed. Bring a bike. Things have stopped, one at a time, and nobody minds, but it would be nice. Ask for Hal.” It isn't signed.` },
  meet: { who: '', chapter: 'First Day', goal: `Take the letter to Hal at ${coop.name}`, where: () => keeper(coop), pay: 12,
    say: `Hal runs the co-op, and what's left of the Island Transit Authority, which is Hal.`,
    then: (s, ev) => ev.push({ kind: 'say', who: 'Hal', chapter: '', goal: 'You have a multitool', text: `Hal reads the letter twice. “Huh. That's my handwriting.” Here's a multitool. There are eight things want fixing, and the last is the station signal: it's been red since before I had a beard. No hurry. Do them how you like.` }) },
  after: [
    { id: 'hal', who: 'Hal', chapter: 'The rail pass', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 5,
      say: `Green, is it? I can see it from here. Come by, you'll want a light, and I've got something with your name on it. Well, it's got a name on it.`,
      then: (s, ev) => {
        s.pass = true;
        s.chapter = 2;             // the bike town is next (thetech.js)
        give(s, 'light', WHITE);
        if ((s.build.light ?? 'none') === 'none') s.build.light = WHITE;
        ev.push({ kind: 'refit' }, { kind: 'find', name: 'Your Authority badge, and a light', note: `The badge is your rail pass: every train, every ferry. The light is a ${title(PARTS.light.find(q => q.id === WHITE))}, already on the bars.` });
      } },
    ...(STATION ? [{ id: 'station', who: 'Hal', goal: `Ride to ${STATION.name}`, where: () => STATION, near: () => STATION, reach: 6,
      say: `That's the first day done. There's an island over the water that's all bicycles, with a good deal more wrong with it. Ask for Wrenchberg. The train goes when you do. Or have a swim first. She always did.` }] : [])],
  last: { who: 'Hal', goal: 'The first day is done', say: `The train to Wrenchberg is at the platform whenever you want it. Anything you've not done here will keep.` },
  // Which order a side quest waits for, where the older story's step isn't one of these.
  after4side: { back1: 'stand', coffee: 'lamps', cat: 'phone', summits: LIFT ? 'lift' : 'signs', hut: 'tin' },
  // The older story's steps that are side quests here, and what each waits for.
  sides: { chain: 'stand', sprint: 'shed', coffee: 'lamps', stashes: 'signs', parcels: 'phone', hidden: 'signs', hang: 'phone' },
};
