// Chapter one, First Day (Finn, 2026-12-22: "it should start for everyone with a new account on starling with the initial missions"):
// Little Ringham's eight work orders, their words, and the pages of Wren's logbook. The rules they run on are repairs.js's, the
// places world.REPAIRS's. Nothing is drawn here. The whole story is in the project's story doc; what this chapter sets down for the
// later ones is that Wren, the last Chief, rode off one morning; that her own bike light used to be in the signal; and the 4:10.
// How it is told: nothing odd surprises anyone, Hal never chases, nothing has a deadline. Every theory of Murph's is wrong and has one true thing in it.
import * as world from './world.js';
import { MAPS } from './maps.js';
import { PARTS, title } from './catalogue.js';
import { prize } from './loot.js';
import { STATION, CATS, CAFE, KENDAMA } from './venues.js';
import { gain, lose } from './spares.js';
import { person } from './people.js';
import { anglers } from './fishing.js';
import { VIEWS } from './viewpoints.js';
import { LINES, PAIRS } from './ringhamlines.js';

// The names, in one place each: the town is the island's own name, less its “Island” (maps.js), and every little store on it is a depot of
// some sort (Finn's joke; nobody in the game explains it).
export const TOWN = MAPS.tutorial.name.replace(/ Island$/, '');
export const DEPOT = { shed: 'Transit Depot', tools: 'Spare Screw Depot', bait: 'Bait Depot', snack: 'Day-Old Bun Depot', lost: 'Lost Depot' };
const R = world.REPAIRS, coop = world.WORKSHOPS[0];
const keeper = w => ({ x: w.keeper[0], z: w.keeper[1] });
const at = q => ({ x: q.at[0], z: q.at[1], mark: [q.x, q.z] });   // mark: the thing itself, which the pin hangs over once you are close (main.js)
// Where you stand to work on it: up at it. `at` is where you come to, 2 to 2.6 m off, and from there the hammer met only air.
const stand = (q, off = 1.1) => { const d = Math.hypot(q.x - q.at[0], q.z - q.at[1]), k = Math.min(1, off / d); return [q.x + (q.at[0] - q.x) * k, q.z + (q.at[1] - q.z) * k, Math.atan2(q.x - q.at[0], q.z - q.at[1])]; };
const DOOR = R?.shed && [R.shed.x + Math.sin(R.shed.yaw) * 0.85, R.shed.z + Math.cos(R.shed.yaw) * 0.85, R.shed.yaw + Math.PI];   // at the shed's door itself: from its `at`, 2 m off, the hammer met only air
const B = (pad, touch, p, t, k) => touch ? t : pad ? p : k;
const near = (list, p) => [...list].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
const LIFT = world.LIFTS.find(l => l.name === 'Lookout Chair') ?? null;
const HUT = (() => { const l = world.WORKSHOPS.filter(w => !w.kind && !w.hidden); return l.find(w => /hut/i.test(w.name)) ?? l[0]; })();
export const THIEF = R?.phone && CATS.length ? near(CATS.filter(c => c.home != null), { x: coop.x, z: coop.z }) : null;
export const BRIDGE = 'The Footbridge';
const crossing = () => world.CROSSINGS.findIndex(c => c.name === BRIDGE);
const boughtLight = s => ['light', 'headlamp'].some(k => Object.keys(s.owned[k] ?? {}).some(id => id !== 'none'));   // one is yours, on the bike or not
const lit = s => s.free || ['light', 'headlamp'].some(k => (s.build[k] ?? 'none') !== 'none');
// The harbour's drawbridge, stuck half up: it has an order only on an island that has one ({ id: 'bascule', crank: { x, z, yaw }, dry?: [x, z, yaw] } in
// places.drawbridges), and nobody lists it. The order is in a drawer in your shed (Finn, 2026-12-22: "things should like tell you that the work order for
// the Little Harbor drawbridge is sitting in a drawer"), filed there by Wren, with her logbook's page under it.
const BASCULE = (world.DRAWBRIDGE_SPOTS ?? []).find(q => q.id === 'bascule' && q.crank) ?? null;
export const DRAWER = R && { x: world.GARAGE.shed.bench[0], z: world.GARAGE.shed.bench[1], yaw: Math.atan2(world.GARAGE.face[0], world.GARAGE.face[1]),
  stand: [world.GARAGE.shed.bench[0] + world.GARAGE.face[0] * 0.95, world.GARAGE.shed.bench[1] + world.GARAGE.face[1] * 0.95, Math.atan2(-world.GARAGE.face[0], -world.GARAGE.face[1])] };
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
    spots: (s, p) => [{ id: 'door', ...at(R.shed), label: 'work the shed door loose', job: J(6, 'Working the door loose'), stand: DOOR, do: () => { p.open = true; } }],
    done: (s, p) => p.open, then: s => { (s.tools ??= {}).hammer = true; },
    wall: `Transit Depot. Yours. Mind the step.`, book: `Got a shed. It has a kettle and a smell. Both fine.`, leaf: { where: () => at(R.shed), label: `look behind the shed door` },
    page: `Signal lamp again. Used my own light. Went for a swim after.`,
    pamphlet: 'WHO PINS A NOTE ON THE INSIDE', theory: `A note on the INSIDE of a door is a note for somebody who already has the key. She knew you were coming. I'm not saying you're in on it. I'm saying I've written your name down.` },
  { id: 'stand', name: 'The repair stand', pay: 3, on: 'Free fixes at the stand, for anyone',
    say: (pad, touch) => `The public stand fell over in a wind. I've been walking round it. Bolt it back up, then put something on your bike: ${B(pad, touch, 'tap Create', 'Parts, along the top', 'press I')} for your parts. If you've found nothing yet, look in the stand's tray. People leave things.`,
    goal: (s, p) => p.up ? 'Fit a part to your bike' : 'Bolt the repair stand back up', where: () => at(R.stand),
    spots: (s, p) => p.up ? [{ id: 'fit', ...at(R.stand), label: 'put a part on your bike', do: (s, p, ev) => ev.push({ kind: 'parts' }) }] : [{ id: 'bolt', ...at(R.stand), label: 'bolt the repair stand up', job: J(8, 'Bolting it down'), stand: stand(R.stand), do(s, p, ev) {
      p.up = true;
      give(s, 'pedals', TRAY);
      p.was = { ...s.build };
      ev.push({ kind: 'find', name: title(PARTS.pedals.find(q => q.id === TRAY)), note: 'Left in the tray. Old, straight, and yours: they are under Bike, This bike, with anything else you have found.' });
    } }],
    done: (s, p) => p.up && (s.free || p.was.pedals === TRAY || Object.keys(p.was).some(k => typeof s.build[k] === 'string' && s.build[k] !== p.was[k] && s.build[k] !== 'none')),
    wall: `Stand, yard. Bolts: some.`, leaf: { where: () => at(R.stand), label: `look under the stand's tray` },
    page: `Stand's loose. Three bolts. Did two. The third can wait for somebody who wants to learn bolts.`,
    pamphlet: 'TWO BOLTS OF THREE', theory: `Three holes. Two bolts, till you came along. A person who leaves one bolt out is coming back. Or is NEVER coming back. It's one of those. I've narrowed it down.` },
  { id: 'lamps', name: 'The path lamps', pay: 4, count: p => [(p.had ?? []).length, R.lamps.length], on: 'The lamps, and day and night',
    say: (pad, touch) => `The path lamps are out. Bulbs are fine, wiring's fine. It's the sensors: they come on for a bike light, and nobody's been past with one. Get yourself one: two on my Shop tab, bars or head, and ${B(pad, touch, 'Cross', 'tap', 'click')} it under Bike, Accessories to put it on. Then ride past them. Slowly, if you can.`,
    goal: (s, p) => lit(s) ? `Ride past the path lamps with your light on (${(p.had ?? []).length}/${R.lamps.length})` : boughtLight(s) ? 'Put your light on: Parts, then Bike, Accessories' : `Buy a light at ${coop.name} and fit it`,
    where: (s, p, from) => lit(s) || boughtLight(s) ? next(R.lamps, p.had, from) ?? at(R.lamps[0]) : keeper(coop), spots: () => [],
    frame(s, p, from, ev) {
      if (!from || !lit(s)) return;
      p.had ??= [];
      for (const q of left(R.lamps, p.had)) if (Math.hypot(q.x - from.x, q.z - from.z) < 8) { p.had.push(q.i); ev.push({ kind: 'lamp' }); }
    },
    done: (s, p) => (p.had ?? []).length >= R.lamps.length,
    wall: `Lamps, harbour. Dark since.`, leaf: { where: () => at(R.lamps.at(-1)), label: `look in the last lamp's switch box` },
    page: `Lamps on at dusk. Dot says they're too bright for dominoes. Walt says he can finally see her cheating. Left them on.`,
    pamphlet: 'THEY WERE NEVER BROKEN', theory: `The lamps go out the season she leaves. Lamps don't grieve. Somebody wanted it DARK. Who sees in the dark? Take your time.` },
  { id: 'signs', name: 'The trail signs', pay: 4, count: p => [(p.had ?? []).length, R.signs.length], on: 'Trail names, and a map with less fog on it',
    say: `Three signs are down, and nobody's been sure where they are since. They'll be lying about where they stood. Stand them up. While you're out there, look about: old riders hid parts all over this island and forgot where.`,
    goal: (s, p) => `Stand up the fallen trail signs (${(p.had ?? []).length}/${R.signs.length})`, where: (s, p, from) => next(R.signs, p.had, from) ?? at(R.signs[0]),
    spots: (s, p) => left(R.signs, p.had).map(q => ({ id: `sign${q.i}`, i: q.i, ...at(q), label: `stand up the ${q.name} sign`, job: J(5, 'Standing it up'), stand: stand(q), do(s, p, ev) {
      (p.had ??= []).push(q.i);
      ev.push({ kind: 'reveal', x: q.x, z: q.z, r: 170 }, { kind: 'tip', x: q.x, z: q.z, who: 'The sign', title: `By the ${q.name} sign` });
    } })),
    done: (s, p) => (p.had ?? []).length >= R.signs.length,
    wall: `Signs, loop. Three down.`, leaf: { where: () => at(R.signs.at(-1)), label: `look at the back of the sign` },
    page: `Put the signs up. Mo took one down to see if I was paying attention. I was having lunch.`,
    pamphlet: 'ALL THREE POINT ONE WAY', theory: `Three signs down. All three fell pointing north-east. What's north-east? Wrenchberg. What's IN Wrenchberg? Her name. On the station. They want you to think this is just the starting area. It's nice, I'll give it that. Suspiciously nice.` },
  { id: 'bridge', name: 'The footbridge', pay: 5, count: p => [p.laid ?? 0, R.planks.length], on: 'The short cut over the water',
    say: `The footbridge has gone swimming. The planks are still about, in the shallows. You'll want to get off the bike, they're longer than they look. One at a time. It's warm in.`,
    goal: (s, p) => p.carry != null ? 'Carry the plank to the footbridge' : (p.got ?? []).length ? `Fetch the planks (${(p.laid ?? 0)}/${R.planks.length} laid)` : 'Fetch the planks out of the shallows',
    where: (s, p, from) => p.carry != null ? lip(from) : next(R.planks, p.got, from ?? lip()) ?? lip(from),
    spots: (s, p) => p.carry != null
      ? [lip(), lip(null, 1)].map((q, k) => ({ id: `lay${k}`, ...q, r: 4.5, foot: true, label: 'nail the plank down', job: J(5, 'Nailing the plank down'), stand: q.stand, do() { p.laid = (p.laid ?? 0) + 1; p.carry = null; } }))
      : left(R.planks, p.got).map(q => ({ id: `plank${q.i}`, i: q.i, ...at(q), foot: true, label: 'pick up the plank', do() { (p.got ??= []).push(q.i); p.carry = q.i; } })),
    done: (s, p) => (p.laid ?? 0) >= R.planks.length, then: (s, ev) => ev.push({ kind: 'mend', crossing: crossing() }),
    wall: `Footbridge, pond. Planks: in pond.`, leaf: { where: () => lip(null, 1), label: `look under the last plank` },
    page: `Fourteen planks. Counted them in. Counted them again from the far side with my feet in the water. Fourteen is the right number of planks.`,
    pamphlet: 'FOURTEEN', theory: `Fourteen planks. Four-ten. Fourteen. Four, one, nought. One, four. I haven't finished this one, but it's BIG.` },
  LIFT && { id: 'lift', name: 'The little lift', pay: 5, scene: false, on: `The ${LIFT.name}: the hill without the climb`,
    say: `The lift. One chair, then the next, that's all it's ever wanted to be. Throw the breaker, that's the yellow box at the bottom, and see how far it gets.`,
    goal: (s, p) => ['Throw the breaker, in the yellow box by the lift', 'Put the chain back on its wheel, at the top of the lift', 'Throw the breaker again, in the yellow box at the bottom', `Ride the ${LIFT.name} up`][p.step ?? 0],
    where: (s, p) => [BREAKER, WHEEL, BREAKER][p.step ?? 0] ?? foot,
    spots: (s, p) => [
      [{ id: 'breaker', ...BREAKER, r: 5, label: 'throw the breaker', job: J(2, 'Throwing the breaker', 'hand'), do(s, p, ev) { p.step = 1; ev.push({ kind: 'clunk' }, { kind: 'say', who: 'The lift', chapter: '', goal: 'The motor turns, the chairs don’t', text: 'The motor is fine. The lever drops back. The chain has come off its wheel, and that wheel is at the top.' }); } }],
      [{ id: 'chain', ...WHEEL, r: 5, label: 'put the chain back on its wheel', job: J(8, 'Working the chain on'), do(s, p, ev) { p.step = 2; ev.push({ kind: 'say', who: 'The lift', chapter: '', goal: 'The chain is on', text: 'The breaker wants throwing again, at the yellow box at the bottom. There is a good way down.' }); } }],
      [{ id: 'again', ...BREAKER, r: 5, label: 'throw the breaker again', job: J(2, 'Throwing the breaker', 'hand'), do(s, p, ev) { p.step = 3; ev.push({ kind: 'clunk' }, { kind: 'scene', id: 'lift' }); } }], []][p.step ?? 0],
    done: (s, p, from) => p.step === 3 && !!from && Math.hypot(from.x - LIFT.to[0], from.z - LIFT.to[1]) < 16,
    wall: `Lift, hill. Chain off.`, leaf: { where: () => top, label: `look in the lift’s hut` },
    page: `Chain off again. Rode up the slow way to put it back. Forgot why I'd come. Sunset. Remembered at dark. Came down with one glove.`,
    pamphlet: 'THE HILL IS SHRINKING', theory: `This hill used to be higher. I've a photograph. I've a memory of a photograph. Lifts take people up, people wear the top off. Boots, tyres, PICNICS. She's taking it down one sunset at a time.` },
  { id: 'phone', name: 'The phone box', pay: 4, on: 'The bike messenger, and parcels on the notice board',
    say: `The phone box has no handset. ${HUT ? `Whoever's at ${HUT.name} was the last to ring anybody, ask there.` : 'Ask about.'} It'll be with a cat. It's usually with a cat.`,
    goal: (s, p) => p.got ? 'Fit the handset in the phone box' : p.asked ? `Get the handset back from ${THIEF?.name ?? 'the cat'}` : `Ask at ${HUT?.name ?? coop.name} about the handset`,
    where: (s, p) => p.got ? at(R.phone) : p.asked && THIEF ? { x: THIEF.x, z: THIEF.z } : keeper(HUT ?? coop),
    spots: (s, p) => p.got ? [{ id: 'fit', ...at(R.phone), label: 'fit the handset', job: J(5, 'Fitting the handset'), stand: stand(R.phone), do() { p.fitted = true; } }]
      : p.asked && THIEF ? [{ id: 'cat', x: THIEF.x, z: THIEF.z, r: 5, label: `ask ${THIEF.name} for the handset`, do(s, p, ev) { p.got = true; ev.push({ kind: 'say', who: THIEF.name, chapter: '', goal: 'You have the handset', text: `${THIEF.name} looks at you for some time, gets up off it, and walks away as if that had been the plan.` }); } }]
      : [{ id: 'ask', ...keeper(HUT ?? coop), r: 5, label: 'ask about the handset', do(s, p, ev) { p.asked = true; if (!THIEF) p.got = true; ev.push({ kind: 'say', who: HUT?.name ?? coop.name, chapter: '', goal: `Ask ${THIEF?.name ?? 'the cat'}`, text: `“The handset? ${THIEF?.name ?? 'The cat'} has it, down by the co-op. Been sitting on it since spring. I think there was a call.”` }); } }],
    done: (s, p) => p.fitted, then: (s, ev) => ev.push({ kind: 'ring' }),
    wall: `Phone box. No handset. Ask around.`, leaf: { where: () => at(R.phone), label: `look in the coin tray` },
    page: `Line's fine. Recorded the message. “Back by four.” Didn't say which four.`,
    pamphlet: 'WHICH FOUR', theory: `“Back by four.” Every day, for years, on a tape. Four what? O'clock? Islands? CATS? There was a cat on the handset when I got here. I'm only reporting.` },
  { id: 'signal', name: 'The station signal', pay: 5, last: true, on: 'The train',
    say: `That's seven. There's only the signal left. The lamp in it is a bike light, always has been. It wants one that's been somewhere. You've got one.`,
    goal: s => lit(s) ? 'Put your bike light in the station signal' : boughtLight(s) ? 'Put your light on: Parts, then Bike, Accessories' : 'Get a light for the station signal', where: s => lit(s) || boughtLight(s) ? at(R.signal) : keeper(coop),
    spots: s => lit(s) ? [{ id: 'lamp', ...at(R.signal), label: 'put your light in the signal', job: J(5, 'Fitting your light'), stand: stand(R.signal), do(s, p, ev) {
      const k = (s.build.light ?? 'none') !== 'none' ? 'light' : 'headlamp', id = s.build[k];
      if (!s.free && id && id !== 'none') { lose(s, k, id); s.build[k] = 'none'; }
      p.gave = id ?? 'none'; p.green = true;
      ev.push({ kind: 'refit' }, { kind: 'say', who: 'The signal', chapter: '', goal: 'Green', text: `The first time in years. You can see it from the dock. You can see it from the co-op.` });
    } }] : [],
    done: (s, p) => p.green, then: (s, ev) => ev.push({ kind: 'train' }),
    wall: `Signal, station. Red.`, leaf: { where: () => at(R.signal), label: `look inside the lamp housing` },
    page: `Took my light back. I'll need it. Signal's dark. Somebody will notice, sooner or later. That's rather the idea.`,
    pamphlet: 'RED MEANS SOMETHING', theory: `Red for how long? Years. You don't leave a light red by accident. She was keeping someone OUT. Or in. Which side of a signal are we on? Exactly.` },
  BASCULE && { id: 'bascule', name: 'The harbour drawbridge', pay: 5, extra: true, ready: s => !!s.work.drawer, on: 'The drawbridge, and the way out for boats', wall: 'Bascule, harbour. Crank. Oil?',
    by: BASCULE.dry && { x: BASCULE.dry[0], z: BASCULE.dry[1] }, book: 'Freed the bridge. A boat went round the island.',
    say: 'Bascule, harbour. Crank. Oil?',
    goal: (s, p) => p.oiled ? 'Turn the drawbridge’s crank' : s.free || s.lube > 0 ? 'Oil the drawbridge’s crank' : `Get a bottle of chain oil at ${coop.name}, for the drawbridge’s crank`,
    where: (s, p) => p.oiled || s.free || s.lube > 0 ? BASCULE.crank : keeper(coop),
    spots: (s, p) => p.oiled ? [{ id: 'crank', ...BASCULE.crank, stand: [BASCULE.crank.x, BASCULE.crank.z, BASCULE.crank.yaw], label: 'turn the crank', job: J(9, 'Turning the crank', 'hand'), do() { p.free = true; } }]
      : s.free || s.lube > 0 ? [{ id: 'oil', ...BASCULE.crank, stand: [BASCULE.crank.x, BASCULE.crank.z, BASCULE.crank.yaw], label: 'oil the crank', job: J(4, 'Oiling the crank', 'hand'), do() { p.oiled = true; if (!s.free) s.lube--; } }] : [],
    done: (s, p) => p.free,
    page: `Bascule sticks at half. Half is a good height to sit at. Leaving it. Don't tell Hal. (Hal knows.)`,
    pamphlet: 'HALF', theory: `A bridge half up has decided nothing. That's a MESSAGE. The message is “half”. I'm working on the other half.` },
].filter(Boolean);
const FINDS = !BASCULE ? [] : [{ id: 'drawer', ok: s => s.work.done.includes('shed') && !s.work.drawer, where: () => DRAWER, r: 3, label: 'try the drawer that sticks', job: J(4, 'Working the drawer open', 'hand'),
  near: 'Something papery rattles in the workbench.',
  do(s, ev) {
    s.work.drawer = true;
    ev.push({ kind: 'scene', id: 'drawer' }, { kind: 'paper', head: 'A work order, with a coffee ring on it', goal: 'Filed in a drawer', text: '“Bascule, harbour. Crank. Oil?” It is in the logbook’s handwriting. It was never put on the wall. You put it on the wall.' });
  } }];

// The bridge's ends: where you stand to nail, and which way you face. k: the far end; from: the nearer of the two.
function lip(from, k = 0) {
  const c = world.CROSSINGS[crossing()] ?? { a: R.planks[0].at, b: R.planks[0].at, heading: 0 };
  const end = i => { const [x, z] = i ? c.b : c.a, t = i ? -1 : 1, h = c.heading ?? 0, X = x - Math.sin(h) * 1.2 * t, Z = z - Math.cos(h) * 1.2 * t; return { x: X, z: Z, stand: [X, Z, h + (i ? Math.PI : 0)] }; };
  return from ? near([end(0), end(1)], from) : end(k);
}
const foot = LIFT && { x: LIFT.from[0], z: LIFT.from[1] }, top = LIFT && { x: LIFT.to[0], z: LIFT.to[1] };
// What there is to work on at the lift (repairMesh.js draws them): the breaker's yellow box in front of the bottom deck, facing whoever rides up to
// it, and the wheel the chain comes off, at the side of the top one. `along` the line and `across` it from a station's middle; yaw: the way it faces.
// (Until 2026-12-26 there was nothing there at all: Finn, "Throw the breaker on the first chairlift ... should be more obvious".)
function liftThing(end, along, across, turn) {
  const h = Math.atan2(top.x - foot.x, top.z - foot.z), s = Math.sin(h), c = Math.cos(h), x = end.x + s * along + c * across, z = end.z + c * along - s * across, yaw = h + turn;
  return { x, z, yaw, stand: [x + Math.sin(yaw) * 0.72, z + Math.cos(yaw) * 0.72, yaw + Math.PI] };
}
export const BREAKER = LIFT && liftThing(foot, -4.7, 2.2, Math.PI), WHEEL = LIFT && liftThing(top, 0, 5.4, Math.PI / 2);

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
const PETE = (p => p && { x: p.x, z: p.z })(person('pete'));   // where he starts out
const who = id => person(id) ?? anglers().find(a => a.name === id) ?? { x: 0, z: 0 };
const walt = anglers().find(a => a.name === 'Walt'), waltWas = walt && { x: walt.x, z: walt.z };   // before he goes anywhere
const back = (id, label, say) => ({ where: () => who(id), r: 4.5, label, say });
const MOVES = !R ? [] : [
  { order: 'stand', who: 'rosa', spot: () => beside(R.stand.x, R.stand.z, 2.6, 12, (x, z) => Math.hypot(x - R.stand.at[0], z - R.stand.at[1]) > 2.2), line: 'Rosa has been at the repair stand all morning, looking for a squeak.', leaves: 'rag',
    ask: { id: 'squeak', goal: 'Find Rosa’s squeak', pay: 3,
      say: `I came down as soon as I heard the stand was up. There's a squeak. I've greased everything on it that turns, and one thing that doesn't. Could you listen? You've got ears.`,
      steps: [
        { where: () => at(R.stand), label: 'listen to Rosa’s bike', job: J(5, 'Turning the pedals, listening', 'hand'), stand: stand(R.stand), head: 'It isn’t the bike', say: `There! No, wait. The wheels aren't turning. It squeaks when it's standing still. That's worse, isn't it? Or is it coming from your shed?` },
        { where: () => at(R.shed), label: 'oil the shed door', job: J(4, 'Oiling the hinges', 'hand'), stand: DOOR, head: 'Quiet', say: `It was your door. In the wind. I've had this bike to bits four times. Well. It's a very clean bike.` }] } },
  { order: 'lamps', who: 'priya', spot: () => { const q = R.lamps[2]; return beside(q.x, q.z, 1.6, 9); }, line: 'Priya reads under the third lamp now.', leaves: 'reading', litter: [['bar', 1.1, 0.8]],
    ask: { id: 'page', goal: 'Find the last page of Priya’s book', pay: 3,
      say: `I can sit out as late as I like, now there's a light to sit under. I'm two pages from the end of this, and there's only one page. The wind had it. It went off down the path from lamp to lamp, as if it was reading them.`,
      steps: [
        { where: () => { const q = R.lamps.at(-1); return { x: q.at[0], z: q.at[1] }; }, ride: { kind: 'chase', thing: 'page', pace: 3.4, from: () => { const q = R.lamps[0]; return { x: q.at[0], z: q.at[1] }; }, goal: 'Catch the last page of Priya’s book: ride right up to it' }, who: '', head: 'Got it', say: `It lets you. It turns over once in your hand, so as to be the right way up. You don't read it. You see the word “home”.` },
        back('priya', 'give Priya the page', `Don't tell me. Right. “And then they went home the long way.” Oh, that's good. I'm going to start it again.`)] } },
  { order: 'signs', who: 'mo', spot: () => { const q = R.signs[1]; return beside(q.x, q.z, 3, 14); }, line: 'Mo has chalked a start line across Signpost Trail.', leaves: 'chalk', litter: [['gel', 1.4, 0.6], ['gel', -1.7, 1.1], ['soda', 0.5, -1.2]],
    ask: { id: 'lap', goal: 'Ride a sprint for Mo, start to finish', pay: 3, count: true,
      say: `Now there's a sign, there's a start line. Can't have a race from “round about here”. Ride one of the sprints for me, any of them: post to post. I'll say go. I'll say it now, so you've got it with you. Go.` } },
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
      steps: [{ where: () => ({ x: world.POST?.x ?? coop.x, z: world.POST?.z ?? coop.z }), r: 9, label: 'collect Pete’s parcel' }, back('pete', 'give Pete the parcel', `Marshmallows. Nine pounds of marshmallows. Sit down, sit down. This is going to take all of us.`)] } },
  STATION && { order: 'signal', who: 'juno', new: { name: 'Juno', look: [0x3a6ea5, 0x4a4038, 0xc98d62, 0x2a1a12, 0xe9d8a6], line: 'First off the first train. I thought there would be more of a queue.' }, spot: () => beside(STATION.x, STATION.z, 4, 16), line: 'Juno came in on the first train.', leaves: 'bags',
    ask: { id: 'luggage', goal: 'Find Juno’s suitcase', pay: 4,
      say: `Is this ${TOWN}? Good. I got on the wrong train and I'm so pleased. My suitcase got off before me, by the harbour somewhere. It's green. It knows where it's going better than I do.`,
      steps: [{ where: () => { const s = world.SIGHTS?.find(q => q.k === 'anchor') ?? coop; const q = beside(s.x, s.z, 2.5, 12); return q ? { x: q[0], z: q[1] } : { x: s.x, z: s.z }; }, label: 'pick up the green suitcase', prop: 'case' }, back('juno', 'give Juno the suitcase', `There you are. No, it's empty. I like to have the room. You never know what you'll want to bring back.`)] } },
  BASCULE && { order: 'bascule', who: 'ines', new: person('ines') ? undefined : { name: 'Ines', look: [0x2d5a6b, 0x39424a, 0xb07a52, 0x8a8a88, 0xd9c7a0], line: 'Round the island and back before lunch.' },
    spot: () => BASCULE.dry ?? beside(BASCULE.crank.x, BASCULE.crank.z, 3, 20), line: 'Ines took her boat round the island.' },
].filter(Boolean);

// ---- Their hours ----
// Once someone has moved and what they asked is done, they have a life of their own: where they are goes by the light and the weather
// (repairs.js `placeFor`; h is the sun's hour, 6 at sunrise and 18 at sunset all year). home is where the repair brought them. places are tried in
// order, `needs` an order that let somebody else come too. say: what they are full of there, one a day, said before anything else.
const day = h => h >= 9 && h < 16.5, evening = h => h >= 16.5 && h < 23, early = h => h >= 5 && h < 9;
const came = (s, id) => s.work.came?.[id], by = (q, r0, r1) => q && beside(q[0], q[1], r0, r1), shop = () => beside(coop.keeper[0], coop.keeper[1], 2.6, 9);
const quay = k => { const b = world.HARBOUR?.benches?.[k]; return b && beside(b[0], b[1], 1.2, 6); };
const HOURS = !R ? {} : {
  rosa: { home: [`Free fixes, and nobody ever comes just for the fix. I've had eleven conversations and tightened one bolt.`, `Somebody left a very good spanner here. I've put a label on it: “somebody's”.`, `Everyone calls it the starting area. I've started a great many things here. It's a good place for it.`],
    places: [
      { id: 'dry', when: (h, wet) => wet, spot: shop, say: [`I'm not sheltering. I'm looking in the window. It happens to be dry here.`] },
      { id: 'quay', when: h => evening(h), spot: () => quay(1), say: [`I shut the stand up at teatime. It doesn't shut. I just stop standing by it.`, `Priya read me a bit of her book. I didn't follow it, but I'd like to go there.`] }] },
  priya: { home: [`Same book, second time. It's got better. I think it noticed.`, `It's only the starting area, people say. So is page one, and I've never skipped a page one.`, `The lamp makes a small noise when it comes on. It sounds pleased.`, `People slow down when they pass a person reading. I do it as a service.`],
    places: [
      { id: 'dry', when: (h, wet) => wet, spot: () => beside(R.signal.at[0], R.signal.at[1], 2, 14), say: [`Stations are the best places to read. Everybody assumes you're waiting.`] },
      { id: 'quay', when: h => h >= 6.5 && h < 16.5, spot: () => quay(3), say: [`By day I read here. Every page smells of rope now.`, `Rosa oils her chain at me while I read. It's a nice sound. Don't tell her, she'll be careful.`] }] },
  mo: { home: [`It's the starting area, so I've got the start line. Nobody else has a start line.`, `I race in the big ring. I live in the little one.`, `Forty-one starts today. Two finishes. It's the starting I like.`, `Somebody beat my time and left a biscuit on the line. That's class.`],
    places: [
      { id: 'dee', needs: 'lift', when: h => evening(h), spot: s => by(came(s, 'lift'), 1.8, 7), say: [`Dee said sit still for one whole sunset. I've done four minutes. That's a personal best.`, `I raced the sun down. It won. It wasn't even trying, that's what gets me.`] },
      { id: 'dry', when: (h, wet) => wet, spot: () => beside(R.phone.x, R.phone.z, 3.6, 14), say: [`Wet line, no grip, nobody about. Perfect. I'm only stopping till I can feel my hands.`] }] },
  Walt: { home: [`They've got bigger ponds over the water. I've got this one and I know who lives in it.`, `Spin, don't mash. That's the whole town, really.`, `Nothing's biting. It's going very well.`, `I waved at my old spot this morning. Felt I should.`],
    places: [
      { id: 'dot', when: (h, wet) => wet || evening(h), spot: () => CAFE && beside(CAFE.x, CAFE.z, 1.8, 8), say: [`Dot's winning. Dot says she isn't, and that's how you know.`, `I brought her a fish. She said what am I meant to do with that. Then she asked how I wanted it done.`] }] },
  Dee: { home: [`Everyone says you leave the starting area eventually. I keep meaning to. Then the sun does that.`, `There's a minute where the water goes the same colour as the sky and you can't find the join. That's in about a minute.`, `Mo came up. Sat there vibrating. Then went quiet. It gets everyone in the end.`],
    places: [
      { id: 'dry', when: (h, wet) => wet, spot: () => beside(coop.keeper[0], coop.keeper[1], 4.8, 12), say: [`Rain on the pond from up there would be something. I'll go up in a bit. I'm building up to it.`] },
      { id: 'cup', when: h => h >= 6 && h < 16.5, spot: () => KENDAMA && beside(KENDAMA.x, KENDAMA.z, 2, 10), say: [`I've nearly got this one. I've nearly had it since March. Nearly is a good place, I know my way around it.`, `Three in a row, and nobody saw. I'm glad, actually. That one's just mine.`] }] },
  pete: { home: [`It's a hard place to lose things, the starting area. I manage.`, `I've lost the lid of the kettle. It's fine. It was a lonely sort of lid.`, `Somebody played a guitar down here last night. I think it was me.`],
    places: [
      { id: 'box', when: (h, wet) => wet || early(h), spot: () => beside(R.phone.x, R.phone.z, 1.3, 8), say: [`My sister's ringing at some point. I didn't ask which day. It's nice to have something on.`, `I ordered a tent peg and they've sent me a bell. Well, I've a bell now.`] }] },
  juno: { home: [`I asked when the next train was and Hal said “a train”. I've written it down.`, `They told me on the train it was only the starting area. I said, what's wrong with that? I'd like to start.`],
    places: [
      { id: 'dry', when: (h, wet) => wet, spot: () => beside(R.signal.at[0], R.signal.at[1], 4, 14), say: [`I like a station in the rain. Nobody can accuse you of not going anywhere.`] },
      { id: 'pete', needs: 'phone', when: h => evening(h), spot: s => by(came(s, 'phone'), 3.4, 8), say: [`I was only going to stay for one marshmallow. That was Tuesday, or it felt like one.`, `Pete's telling me about a band nobody's heard of. I'm starting to think nobody includes the band.`] },
      { id: 'quay', when: day, spot: () => quay(5), say: [`Every boat here has a name except that one. I've been trying a few on it.`, `I've put a pebble in the suitcase. Now it's luggage.`] }] },
};

// ---- Small things nobody asks for ----
// On foot only, with no reward and no list of them. { id, where(), r, label, ok?(s), prop? (repairMesh.js draws it), do(s, n) } gives what happened: n is how many times before.
const pick = (list, n) => list[n % list.length];
const spotXZ = q => q && { x: q[0], z: q[1], yaw: q[2] };
const SMALL = !R ? [] : [
  { id: 'bell', prop: 'bell', label: 'ring the harbour bell', ring: 620, where: () => { const q = world.QUAYS[0]; return spotXZ(q && beside(q[2], q[3], 2, 12)); },
    say: n => [`Somebody shouts back`, pick([`“What?”`, `“All right!”`, `“Is it soup?”`, `“Same to you!”`, `Nothing, for a while. Then, from a long way off, another bell.`], n)] },
  { id: 'board', prop: 'board', label: 'turn the departures board over', where: () => spotXZ(beside(R.signal.x, R.signal.z, 2.5, 14)),
    say: n => ['The departures board', pick([`Soon.`, `Soon.`, `Quite soon.`, `Soon.`, `There was one earlier. It was very good.`], n)] },
  LIFT && { id: 'scope', prop: 'scope', label: 'look through the telescope', ok: (s, fixed) => fixed('lift'), where: () => { const b = westBench(); return spotXZ(b && beside(b.x, b.z, 2.4, 10)); },
    say: n => ['No coin needed', pick([`The next island over. There's a clock tower, and a great many bicycles, and one person on a roof, waving. Not at you. Probably.`, `A boat with nobody on it. Then somebody sits up. They were asleep.`, `Your own shed. The door's open a bit. You're nearly sure you shut it.`, `A gull, extremely close.`], n)] },
  { id: 'stone', label: 'skip a stone', r: 3, where: () => spotXZ(farBank()), do(s) { const n = 1 + Math.floor(Math.random() ** 1.6 * 11), was = s.small.skips ?? 0; s.small.skips = Math.max(n, was); return [n > 1 ? `${n} skips` : 'Plop', n > was && was ? `Your best yet. It was ${was}.` : n > 1 ? 'The rings go out and meet each other, and then it is a pond again.' : 'It went straight down. It seemed to want to.']; }, sound: 'plop' },
  { id: 'phone', label: 'answer the phone', ok: (s, fixed) => fixed('phone'), daily: true, ring: 1500, where: () => at(R.phone),
    say: n => ['A wrong number', pick([`“Is that the bakery?” It isn't. You talk about bread for a while anyway.`, `“Sorry, I wanted my mother.” You say you hope she's well. She is. She's taken up the trombone.`, `“Hello? Is it still sunny there?” You look. You say yes. “Good,” they say. “Good.”`, `Somebody humming. You hum the next bit. They laugh and hang up.`], n)] },
  { id: 'clue', label: 'look at Dot’s crossword', daily: true, r: 2.6, where: () => CAFE && { x: CAFE.x, z: CAFE.z },
    say: n => ['One clue left', pick([`“It goes all the way round and gets nowhere, happily (5).” You write in WHEEL. Dot lets you think she hadn't got it.`, `“Left behind on a bench (5).” GLOVE fits. Dot looks at it for some time, and says she wonders whose.`, `“What there's plenty of (4).” TIME. Dot says she'd put TEAS, and it's in pen.`, `“Where everyone begins (8, 4).” STARTING AREA, says Dot. She started here and she'll finish here, and the bit in between has been very nice, thank you.`, `“Opposite of late (4).” There isn't one, says Dot, not here.`], n)] },
  // The depots: a crate under a hand-painted sign.
  { id: 'tools', prop: 'depot', sign: DEPOT.tools, label: `look in the ${DEPOT.tools}`, where: () => spotXZ(shop()),
    say: n => [DEPOT.tools, pick([`One of every screw there is, and nothing they fit. Take one, leave one.`, `A jar marked “the eighth bolt”. It's empty.`, `Somebody has left a screw with a little note: “Sorry, this was yours.”`], n)] },
  walt && { id: 'bait', prop: 'depot', sign: DEPOT.bait, label: `look in the ${DEPOT.bait}`, where: () => spotXZ(beside(waltWas.x, waltWas.z, 2.5, 12)),
    say: n => [DEPOT.bait, pick([`Worms, honesty box, and a biscuit marked “not bait”.`, `The worms are asleep. The sign says back in ten minutes. It's always said that.`, `Three flies, tied very well, and one tied by somebody's grandson. That one's the best seller.`], n)] },
  world.STORE && { id: 'snack', prop: 'depot', sign: DEPOT.snack, label: `look in the ${DEPOT.snack}`, where: () => spotXZ(beside(...world.STORE.door, 2.5, 12)),
    say: n => [DEPOT.snack, pick([`Yesterday's buns, for whoever was up too early for today's. There's one bite out of one. It's a neat bite.`, `Crisps, one flavour. The label just says “crisps”.`, `Empty, but it smells wonderful.`], n)] },
  { id: 'lost', prop: 'depot', sign: DEPOT.lost, label: `look in the ${DEPOT.lost}`, where: () => { const p = PETE; return p && spotXZ(beside(p.x, p.z, 2.5, 14)); },
    say: n => [DEPOT.lost, pick([`One flip-flop, a kettle lid, and a map of somewhere else.`, `A set of keys with a tag: “not Pete's”. They're Pete's.`, `There's a card in here for a lost cat. Under it, asleep, a cat.`], n)] },
].filter(Boolean);

// Overheard, where their hours have brought two of them together.
const together = { dominoes: s => s.work.now?.Walt?.id === 'dot' && s.work.now.Walt.at, bench: s => s.work.now?.mo?.id === 'dee' && !s.work.now.Dee && s.work.now.mo.at };
export const FIRST_DAY = {
  hours: HOURS, small: SMALL, finds: FINDS, lines: LINES, counters: { 0: 'Hal', [world.WORKSHOPS.findIndex(w => w.kind === 'shop')]: 'Dana' },
  pairs: PAIRS.map(p => ({ ...p, at: s => { const q = together[p.id](s); return q && { x: q[0], z: q[1] }; } })),
  map: 'tutorial', name: 'First Day', who: 'Hal', orders: ORDERS, moves: MOVES, lift: LIFT?.name ?? null,
  letter: { who: 'A letter', chapter: '', goal: `Island Transit Authority, ${TOWN} office`, text: `“Dear trainee. You have the job. It comes with a shed. Bring a bike. Things have stopped, one at a time, and nobody minds, but it would be nice. Ask for Hal.” It isn't signed.` },
  murph: `You fixed it. Do you know what you've done? No. Neither do I. Yet. Here.`,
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
        prize(s, 'badge', ev);     // and an old derailleur of Hal's
      } },
    ...(STATION ? [{ id: 'station', who: 'Hal', goal: `Ride to ${STATION.name}`, where: () => STATION, near: () => STATION, reach: 6,
      say: `That's the first day done. There's an island over the water that's all bicycles, with a good deal more wrong with it. Ask for Wrenchberg. The train goes when you do. Or have a swim first. She always did.` }] : [])],
  last: { who: 'Hal', goal: 'The first day is done', say: `The train to Wrenchberg is at the platform whenever you want it. Anything you've not done here will keep. The starting area, they call us over there. Well. Everything starts somewhere, and this is a good somewhere. Little ring, they say, like it's an insult. It's the gear that gets you up everything.` },
  // Which order a side quest waits for, where the older story's step isn't one of these.
  after4side: { back1: 'stand', sprint: 'lap', coffee: 'lamps', cat: 'phone', summits: LIFT ? 'lift' : 'signs', hut: 'tin' },
  // The older story's steps that are side quests here, and what each waits for.
  // Not the sprint: Mo asks for one once the signs are up, and Hal's older “Better. Now go and ride something” came on top of the repair stand (Finn, 2026-12-26: “relics of old versions”).
  sides: { coffee: 'lamps', stashes: 'signs', parcels: 'phone', hidden: 'signs', hang: 'phone' },
  // What is said for them here, where the older words answered a step that is not in this story.
  sideSays: {
    tricks: (pad, touch) => `That'll do for quick. Now show me some style: five tricks, wherever you like. Coast and lean back (${B(pad, touch, 'the stick back', 'Lean', 'Z')}) for a manual, ${B(pad, touch, 'Circle', 'Hop', 'Space')} to hop, the back brake hard for a skid, steer in the air for a whip.`,
    coffee: (pad, touch) => `Night comes round, it always does, and it's lovely out there with a light. Coffee first, though. The corner store's just past the café: stop at its door and ${B(pad, touch, 'tap Triangle', 'press Act', 'press Enter')}. Then hop off, and it's in your bag (${B(pad, touch, 'Square', 'Bag', 'Tab')}). Hold the sip to drink. It puts a bit of go in your legs.`,
    stashes: `Old riders put parts by in boxes, at the ends of things: a lookout, a camp. I've a fair idea where one is, so follow the star, stop by it and open it. Two things will do.`,
  },
};
