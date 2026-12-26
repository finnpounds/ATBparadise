// Chapter two, The Tech (Finn, 2026-12-22: "make the story playable, at least the first and second island"): Wrenchberg's work
// orders (map id wheelhouse), their words, who each lets go somewhere, and more of Wren's logbook. repairs.js runs it, as it runs
// chapter one (firstday.js); each order is a list of steps (workorder.js). Nothing is drawn here.
//
// How it hangs together. The board starts with four and grows (`from`: how many are done). Seven done, the lighthouse is on it, and the
// lighthouse ends the chapter; whatever is left can be done after. Nothing ever waits for one particular repair: mending one thing only
// makes another easier (a step's `skip`) and changes its words. The tools come the same way: a step that needs one sends you to Wendell first.
// Told as chapter one is: dry, short, nobody nags. Wren's pages get shorter and happier the higher up the hill they were left. Murph is always wrong
// and always has one true thing in it: here, that she and the water both came from somewhere else.
// Where things are is worked out when asked, not on load: lifts and stations are still being laid when this file is read.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { PEOPLE } from './people.js';
import { STATION } from './venues.js';
import { addWeed } from './snacks.js';
import { machine, PLACES } from './machines.js';
import { DRAWS, STORY_DRAWS, posts } from './drawbridges.js';
import { steps, clear, offDeck, J, handOver, lend, hasTrade } from './workorder.js';
import { LINES, PAIRS, CARDS } from './wrenchberglines.js';
import { FORK } from './longway.js';
import { poured } from './rides.js';

const HERE = MAP_ID === 'wheelhouse';
const kept = new Map();
const once = (k, f) => () => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };
// By (x, z), r0 to r1 m off it; the place itself if there is no room.
const by = (x, z, r0 = 0, r1 = 14, ok) => clear(x, z, r0, r1, ok) ?? { x, z, stand: [x, z, 0] };
const near = (k, f, r0, r1, ok) => once(k, () => { const q = f(); return by(q.x, q.z, r0, r1, ok); });
const lift = name => world.LIFTS.find(l => l.name === name);
// A machine's own place to work on it (machines.js), or else the ground by it.
const part = (id, k, f) => { const other = once(`${id}:${k}`, f); return () => { const q = machine(id)?.spots?.[k]; return q ? { x: q.at[0], z: q.at[1], mark: [q.x, q.z], stand: [...q.at, Math.atan2(q.x - q.at[0], q.z - q.at[1])] } : other(); }; };
const idOf = name => name.toLowerCase().replace(/ /g, '-');
const foot = (name, k = 'breaker') => part(idOf(name), k, () => { const l = lift(name); return by(l.from[0], l.from[1], 0, 16); });
const top = name => part(idOf(name), 'top', () => { const l = lift(name); return by(l.to[0], l.to[1], 0, 16); });
// Beside a station's deck, where a gondola's works are opened up (`kit`).
const motor = (name, end) => near(`motor:${name}:${end}`, () => ({ x: lift(name)[end][0], z: lift(name)[end][1] }), 2, 20, offDeck);
// Under a lift's line, where a trail passes closest to it.
const under = name => part(idOf(name), 'tower', () => {
  const l = lift(name);
  let best = null;
  for (let f = 0.2; f <= 0.8; f += 0.02) {
    const x = l.from[0] + (l.to[0] - l.from[0]) * f, z = l.from[1] + (l.to[1] - l.from[1]) * f, d = world.nearestPath(x, z)[0], q = (!best || d < best.d) && clear(x, z, 2, 14);
    if (q) best = { ...q, d };
  }
  return best ?? foot(name)();
});
const spot = (x, z, r0 = 0, r1 = 14) => near(`${x},${z}`, () => ({ x, z }), r0, r1);
const ground = (x, z, r0, r1) => { const f = spot(x, z, r0, r1); return () => f().stand; };
const beside = (f, k, r0 = 3, r1 = 14) => { const g = near(k, f, r0, r1); return () => g().stand; };
const who = id => PEOPLE.find(p => p.id === id) ?? { x: 0, z: 0 };
const back = (id, label, say, more) => ({ where: () => who(id), r: 4.5, label, say, ...more });
const has = (s, id) => !!s.work?.done.includes(id);

// Wendell's shop, the works, the brewery, the farm: where you stand to deal with each.
const SHOP = once('shop', () => { const q = PLACES.hardware; return q ? by(q.at[0], q.at[1], 1.2, 8) : by(-339, 45, 0, 8); });
const WORKS = part('ironworks', 'hammer', () => by(-330, -188, 0, 14)), WORKS_BACK = part('ironworks', 'bellows', () => by(-343, -205, 0, 12)), BREWERY = spot(-425, -93, 0, 12), FARM = spot(-486, 250, 0, 12);
const SPRING = spot(-405, -142, 0, 18), MILL = part('river-mill', 'gear', () => by(-315, -131, 4, 12)), PUMP = part('weed-farm', 'pump', () => by(-514, 262, 0, 12)), BAR = spot(-334, 74, 0, 10);
const LAMP = part('lighthouse', 'lamp', () => by(768, 120, 4, 14)), ROCKS = spot(722, 99, 4, 16), KIOSK = spot(-153.5, -242.9, 2, 10), LANTERN_HUT = spot(47, 463, 2, 10);
const STORE = 'Loose Screw Depot', FIRST = MAPS.tutorial.name, TOWN = MAPS.wheelhouse.name, LOCH = MAPS.highland.name, CHAIN = MAPS.bridges.name;   // Wendell's hardware store (a working name), and what the starting island is called
const WENDELL = { name: 'Wendell', where: () => SHOP(), bag: ['spanners', 'pipe', 'cable', 'press'] };
const order = steps(WENDELL);
const wen = 'Wendell';

// The metro: Central's switchboard first, then the three far stations in any order, each line running as soon as its station is seen to. So the
// long way out is only ever ridden once, and there is a train home from it.
const CENTRAL = part('central', 'breaker', () => by(-366, 107, 0, 16));
// The two bridges that move (drawbridges.js): the barrier at either end, looking at the span.
const draw = id => STORY_DRAWS.find(d => d.id === id);
const barriers = id => () => posts(DRAWS.find(D => D.id === id));
const bank = id => { const [x, z] = DRAWS.find(D => D.id === id)?.br.a ?? [0, 0]; return { x, z }; };      // where the bridge meets the land: Murph's end of it
const FAR = [
  { id: 'fog-shore-station', name: 'Fog Shore', label: 'pump the fog out', job: J(8, 'Pumping out the fog', 'hand'), say: () => `It comes up the stairs, all of it, and goes off along the beach in no hurry. At the bottom there's a hat stand, with one hat.` },
  { id: 'lantern-shore-station', name: 'Lantern Shore', label: 'change the bulbs', job: J(8, 'Changing bulbs', 'hand'), say: s => has(s, 'lantern') ? `Thirty-one sockets, and Ambrose has been: there's a paper lantern in every other one. You do the ones between.` : `Thirty-one bulbs. Somebody took the last one out and hung a paper lantern there instead. You leave that one.` },
  { id: 'lighthouse-station', name: 'Lighthouse', label: 'unstick the doors', job: J(8, 'Working the doors open'), say: s => has(s, 'light') ? `It was the sea air. Bram's been oiling them from the outside, every night, out of friendliness.` : `It was the sea air. On the top step there's a jar of buttons with a label on: TICKETS.` },
].map(q => ({ ...q, at: part(q.id, 'breaker', () => { const m = machine(q.id); return by(m?.x ?? 0, m?.z ?? 0, 3, 24); }) }));
const farLeft = p => FAR.filter(q => !p.runs?.includes(q.id));
const byWay = (q, at) => { const w = q.at(); return at ? Math.hypot(w.x - at.x, w.z - at.z) : 0; };
const METRO = {
  id: 'metro', name: 'The metro', from: 2, pay: 8, on: 'The metro: four lines, and a train home from anywhere',
  count: p => [p.runs?.length ?? 0, 4],
  say: `There's a railway under the town. Four lines! One's under the lake, you look up and it's fish. It went quiet all at once. Start at Central, there's a switchboard. It's got little lamps on it.`,
  goal: (s, p, at) => !p.runs ? hasTrade(s, 'cable') ? `Splice the switchboard at ${TOWN} Central` : 'Ask Wendell for a cable splicing kit' : `Open the metro's far stations (${3 - farLeft(p).length}/3)`,
  where: (s, p, at) => !p.runs ? hasTrade(s, 'cable') ? CENTRAL() : SHOP() : (farLeft(p).sort((a, b) => byWay(a, at) - byWay(b, at))[0] ?? FAR[0]).at(),
  spots(s, p) {
    if (!p.runs && !hasTrade(s, 'cable')) return [{ id: 'metro:cable', ...SHOP(), r: 4.5, label: 'ask Wendell for a cable splicing kit', do: (s, p, ev) => lend(s, WENDELL, 'cable', ev) }];
    if (!p.runs) { const at = CENTRAL(); return [{ id: 'metro:board', r: 5, ...at, label: 'splice the switchboard', job: J(9, 'Splicing the switchboard'), stand: at.stand, do(s, p, ev) {
      p.runs = ['pier-station'];
      ev.push({ kind: 'clunk' }, { kind: 'say', who: '', chapter: '', goal: 'One lamp comes on', text: `The Harbour Line. A long way off, something sits up and starts to roll. The other three lamps think about it. They want seeing to at the far ends, which is the trouble with far ends.` });
    } }]; }
    return farLeft(p).map(q => { const at = q.at(); return { id: `metro:${q.id}`, r: 5, ...at, label: q.label, job: q.job, stand: at.stand, do(s, p, ev) {
      p.runs = [...p.runs, q.id];
      ev.push({ kind: 'clunk' }, { kind: 'say', who: '', chapter: '', goal: `${q.name} is open`, text: `${q.say(s)} There's a train in. It would like to take you home.` });
    } }; });
  },
  done: (s, p) => !!p.runs && !farLeft(p).length,
  page: `Rode all four lines to see which was best. It was the bit in between.`,
  theory: `Trains UNDER the ground. Under! What are they hiding from? The CLOUDS, that's what. I've done all four lines with a notebook. And one night I was stood on the bottom platform, last train gone, and I heard another one. Below me. There isn't a below.`,
};

const ORDERS = !HERE ? [] : [
  order({ id: 'gondola', name: 'The Lake Gondola', pay: 6, on: 'The Lake Gondola: over the water to the High Meadow',
    say: `The Lake Gondola stopped half way through a Tuesday. The top end is over at the High Meadow, on the far side of the lake. It's a nice ride round. It's an even nicer ride over, once somebody's been round.`,
    list: [
      { goal: 'Look at the gondola’s motor, by the lake', where: foot('Lake Gondola'), r: 6, label: 'look at the motor', head: 'It wants to go', say: `It hums. It's humming at something. The brake's still on, and the brake is at the other end, because of course it is.` },
      { goal: 'Let the brake off, at the High Meadow end', where: motor('Lake Gondola', 'to'), r: 6, need: 'spanners', label: 'let the brake off', kit: 'case', job: J(10, 'Backing the brake off'), then: (s, p, ev) => { p.runs = ['Lake Gondola']; ev.push({ kind: 'clunk' }); }, head: 'Forty cabins move at once', say: `Under the brake lever somebody has left a deckchair, folded, and a very old boiled sweet. You could take the lift back. Somebody ought to.` },
      { goal: 'Ride the Lake Gondola over the water', where: foot('Lake Gondola'), near: 22 }],
    page: `Brake on at the top. Rode round to let it off. Forgot why I was in a hurry about half way.`,
    theory: `You know what a gondola is FOR? Flattening mountains. You hang enough weight on them, every day, for years. That hill used to be bigger. I have a photo. She told me herself: “nobody should have to climb it twice.” Because it won't BE there!` }),
  order({ id: 'spring', name: 'The brewery’s water', pay: 5, on: 'Drop Bar Brewing, and what comes out of it',
    say: `Maud at the brewery has the hops, the barley and the yeast. What Maud hasn't got is water. It comes off the hill, out of a pump room nobody has the key to. I don't think there's a lock.`,
    list: [
      { goal: 'Ask Maud about the water', where: () => who('maud'), r: 5, label: 'ask Maud about the water', who: 'Maud', head: 'The pump room', say: `It used to come through that wall like a train. Now it's a drip, and I've got attached to the drip. The pipe goes up the hill behind. There's a door in the hillside, somewhere up there. Knock first. I always do.` },
      { goal: 'Find the pump room, up behind the brewery', where: SPRING, need: 'pipe', ride: { kind: 'sound', thing: 'drip', r: 130, goal: 'Follow the sound of the drip, up behind the brewery' }, label: 'change the gasket', job: J(9, 'Changing the gasket'), head: 'The pump room', say: `The kettle's on. It's hot. There's nobody here. There's one cup, clean, upside down on a cloth, and a chair that somebody has just got up from some time ago.` },
      { goal: 'Start the pump: it has no power', where: SPRING, skip: s => has(s, 'mill'), label: 'wind the pump by hand', job: J(8, 'Winding the pump', 'hand'), head: 'It catches', say: `It takes eighty turns to remember what it's for. It'd be easier with a mill to run it. The kettle clicks off.` },
      { goal: 'Tell Maud', where: () => who('maud'), r: 5, label: 'tell Maud it’s running', who: 'Maud', head: 'Listen to that', say: s => has(s, 'mill') ? `Straight through the wall! Greta put the pump on the mill's line, did you know? It runs when it's windy. So on a windy day there's more beer. I'm going to put that on the label.` : `Straight through the wall! It tastes different. No, not worse. It tastes like it's come a long way. Give it a minute and I'll have something for you to carry.` }],
    then: s => { s.beers = (s.beers ?? 0) + 2; },
    page: `Gasket. Tea. I think the water comes from somewhere I haven't been yet.`,
    theory: `She's IN THE PIPES. No, listen! You turn a tap in town, you hear humming. That's her. And the water isn't from here. I've tasted all the water here. It came from another island, same as she did.` }),
  order({ id: 'mill', name: 'The River Mill', pay: 5, on: 'The River Mill, power to spare, and bread',
    say: `The mill on the river is stuck facing last week's wind. Greta can't grind, so the bakery can't bake, so I've been having soup on its own. I'm not complaining. I'm describing.`,
    list: [
      { goal: 'See Greta at the River Mill', where: () => who('greta'), r: 5, label: 'ask Greta what’s stuck', who: 'Greta', head: 'It won’t turn round', say: `The top should swing to face the wind. It's facing the sunset. Been facing it since Wren had a look at it. I'll be honest, it's a very good sunset. But I've got flour to do.` },
      { goal: 'Free the mill’s turning gear', where: MILL, need: 'spanners', label: 'free the turning gear', job: J(10, 'Freeing the turning gear'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'It comes round', say: `There was a spoon in it. Not dropped: put there, tied with string, so it would stay. The mill sniffs about and finds the wind.` },
      { goal: 'Tell Greta it’s grinding', where: () => who('greta'), r: 5, label: 'tell Greta', who: 'Greta', head: 'Power to spare', say: `Listen to her! I only need the half of it. I'll run a line from the other half to anyone who wants one. Lift, brewery, whoever. Tell them it's free, it's only wind.` }],
    page: `Mill stuck. Could have fixed it before supper. Sat and watched where it was pointing.`,
    theory: `Windmills don't use wind. They MAKE it. Five of them! They're stirring the clouds. And she went up there, above the clouds, more than once, I know she did. To check on the stirring!` }),
  order({ id: 'meadow', name: 'The Meadow Chair', pay: 6, on: 'The Meadow Chair: up to the south junction',
    say: `The Meadow Chair goes up to the south junction, where two more lifts start. I say start. There's a tower on it that's come loose, and before that there's no power, and before that it was fine.`,
    list: [
      { goal: 'Splice the Meadow Chair’s cable', where: foot('Meadow Chair'), r: 6, need: 'cable', skip: s => has(s, 'mill'), label: 'splice the cable', job: J(9, 'Splicing the cable'), head: 'Power', say: `A lamp comes on in the hut, over a calendar with one day ringed. The day has gone. It says “peaches”.` },
      { goal: s => has(s, 'mill') ? 'Tighten the loose tower (Greta’s line has the power on already)' : 'Tighten the loose tower', where: under('Meadow Chair'), r: 6, need: 'spanners', label: 'tighten the tower', kit: 'bolts', job: J(10, 'Tightening the tower'), then: (s, p) => { p.runs = ['Meadow Chair']; }, head: 'It’s stopped humming', say: `Six bolts, and a seventh in your pocket that you're fairly sure was there this morning. The chairs begin to come by, one at a time, to see who it is.` },
      { goal: 'Ride the Meadow Chair up', where: top('Meadow Chair'), near: 20 }],
    page: `Tower four. Good view from tower four. There is a peach tree up here nobody planted.`,
    theory: `One tower, humming a tune. I wrote the tune down. Play it backwards and it's STILL a tune. Coincidence? She used to hum it. She hummed it first!` }),

  order({ id: 'canal', name: 'The Long Bridge', by: bank('canal'), from: 1, pay: 5, on: 'The Long Bridge: the short way over, and boats when they want one',
    say: `The Long Bridge goes up for boats. It went up for one some time ago and it's not come down, in case there was another. Our postman was on the far side. He's been very good about it.`,
    list: [
      { goal: 'Look at the Long Bridge', ends: barriers('canal'), r: 7, label: 'look in the keeper’s box', head: 'It’s waiting', say: `There's a lever, UP and DOWN, and it's at DOWN. The cable from the lever goes into a pipe, and comes out of the pipe a good deal shorter.` },
      { goal: 'Splice the Long Bridge’s cable, and bring it down', ends: barriers('canal'), r: 7, need: 'cable', label: 'splice the cable', job: J(10, 'Splicing the cable'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Down it comes', say: `The bell first, then the lamps, then the whole road, coming down out of the sky like it's remembered something.` }],
    page: `Up for a boat. Lovely boat. Left it up a while, in case.`,
    theory: `A road. That goes UP. Where's it going? Nobody asks! I sat here a whole night. She'd raise it for every boat, and she'd raise it when there WASN'T one. “There might be,” she says. To the SKY.` }),
  order({ id: 'swing', name: 'The South Bridge', by: bank('swing'), from: 3, pay: 5, on: 'The South Bridge: turns for the boats, and turns back',
    say: `The South Bridge is meant to swing round for boats. It's the opposite trouble to the other one: it won't. There's a tug called Pudding been waiting to come in. They've started waving at people.`,
    list: [
      { goal: 'Look at what the South Bridge turns on', ends: barriers('swing'), r: 7, label: 'look at the pivot', head: 'Rust, mostly', say: `It turns on one big pin, and the pin has turned into the bridge. The tug gives you a small toot, for encouragement.` },
      { goal: 'Grind the pin clean and walk the bridge round', ends: barriers('swing'), r: 7, need: 'grinder', label: 'grind the pin clean', job: J(10, 'Grinding the pin clean'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: s => has(s, 'canal') ? 'That’s both of them' : 'Round it goes', say: `A pebble drops out of the works, very smooth, like one somebody had kept in a pocket. Then the bridge goes round by itself, as if it had only been waiting to be asked by the right person, and the right person was anybody.` }],
    page: `Bridge stuck. Waved to the tug. Tug waved back. Stayed till it got dark, waving.`,
    theory: `PUDDING. Who calls a boat that? Somebody with something to HIDE. And I'll tell you what else, the last morning, she was on that bridge. The skipper saw her. On her bike, going east, no bag. Who goes east with no BAG?` }),
  order({ id: 'works', name: 'The ironworks', from: 1, pay: 8, on: 'Wrenchberg Ironworks: tubes, gears, and a frame of your own',
    say: `The ironworks has been cold for years. Ferris goes and sits outside it. If that fire was lit there'd be gears for the lifts, and tubes, and somebody could build a bicycle here from nothing. You, for instance.`,
    list: [
      { goal: 'See Ferris outside the ironworks', where: () => who('ferris'), r: 5, label: 'ask Ferris about the works', who: 'Ferris', head: 'It’s only cold', say: `It isn't broken. It's cold. Things go stiff when they're cold, you'll find that. The big fan wants its bearing pressing back in, and the chimney has a stork on it. Had a stork on it. Has the stork's house on it.` },
      { goal: 'Press the fan’s bearing back in', where: WORKS_BACK, need: 'press', label: 'press the bearing in', job: J(10, 'Pressing the bearing in'), head: 'The fan', say: `It turns with one finger. It turns for some time after you take the finger away.` },
      { goal: 'Move the stork’s nest', where: WORKS, label: 'move the nest to the post', job: J(7, 'Moving the nest, very politely', 'hand'), head: 'The nest', say: `It weighs as much as a wheel, and it is mostly a wheel. A 26, thirty-six hole, laced three-cross. Somebody taught that stork.` },
      { goal: 'Light the furnace with Ferris', where: WORKS, label: 'light the furnace', job: J(5, 'Feeding the fire', 'hand'), who: 'Ferris', head: 'It’s warm', say: `There. Come and stand here. No, here. That's the spot. She always stood there. Now then. You'll be wanting tools.` }],
    then(s, ev) { handOver(s, 'grinder', ev); },
    page: `Lit the furnace to dry my socks. Ferris made a gear. The socks are fine.`,
    theory: `Smoke. Right over town. And what's in smoke? Shapes! I saw a horse. I saw a boat. On Thursday I saw a man, and he WAVED. You're telling me that's weather?` }),
  order({ id: 'farm', name: 'High Gear Farm', from: 1, pay: 5, on: 'High Gear Farm, and whatever it is that they grow',
    say: `Sunny, out at High Gear Farm, has a pump that pumps the wrong way. It's filling the river. Go gently, Sunny's very relaxed about it and I'd hate to see that spoiled.`,
    list: [
      { goal: 'See Sunny at High Gear Farm', where: () => who('sunny'), r: 5, label: 'ask Sunny about the pump', who: 'Sunny', head: 'It’s going the other way', say: `Oh, hey. Yeah. It takes the water out of the field and puts it in the river. The river's really happy. The plants are being pretty good about it.` },
      { goal: 'Turn the pump round', where: PUMP, need: 'pipe', label: 'turn the pump round', job: J(6, 'Turning the pump round'), head: 'It was put in backwards', say: `Neatly, too, by somebody who knew what they were doing. There's a tag on it: “Left it running for the ducks. Back by four.” It wants priming now, and it hasn't got a handle. It's got a sort of a path worn round it.` },
      { goal: 'Ride round the pump, to prime it', where: PUMP, ride: { kind: 'round', thing: 'ducks', at: PUMP, r: [1.5, 11], turns: 5, rope: true, goal: 'Ride round the pump, to prime it' }, head: 'Eleven', say: `It gives a cough, and then it gives water, the right way, out into the field. You stop. Something stops behind you. You look round. There are eleven ducks, in a line, in order of size. They look as if they'd like to know what's next.` },
      { goal: 'Tell Sunny', where: () => who('sunny'), r: 5, label: 'tell Sunny it’s the right way round', who: 'Sunny', head: 'The right way', say: `Far out. Hear that? That's roots. Here, that's last year's, it's very chill. Come by after dark some time. The field does a thing.`, then: s => { addWeed(s, 2, 7); } }],
    page: `Turned the pump round for the ducks. Eleven ducks.`,
    theory: `It's a HORSE MEAT farm. Don't look at me like that! Where do the horses go at night? I'll tell you, I followed them. The scarecrow walks them up to the good grass. I couldn't fault the grass.` }),
  METRO,
  order({ id: 'north', name: 'The North Gondola', from: 2, pay: 6, on: 'The North Gondola: up to the junction, where three more lifts start',
    say: `The North Gondola goes to the junction, and there's three lifts start from there. A lift to more lifts. She used to say that was the whole idea. It's missing a gear about so big.`,
    list: [
      { goal: s => has(s, 'works') ? 'Pick up the new gear at the ironworks' : 'Find the gear: ask at the Slab Kiosk', where: s => has(s, 'works') ? WORKS() : KIOSK(), r: 6, label: s => has(s, 'works') ? 'pick up the gear' : 'ask about a gear', who: s => has(s, 'works') ? 'Ferris' : 'The Slab Kiosk', head: 'One gear', say: s => has(s, 'works') ? `Still warm. Forty-one teeth. I did forty first, but it looked unhappy.` : `“That? That's our cake stand. Oh. Oh, no, you're right. Well, you'd better have it. Mind, it's sticky.”` },
      { goal: 'Fit the gear at the North Gondola', where: motor('North Gondola', 'from'), r: 6, need: 'spanners', label: 'fit the gear', kit: 'case', job: J(9, 'Fitting the gear'), then: (s, p, ev) => { p.runs = ['North Gondola']; ev.push({ kind: 'clunk' }); }, head: 'It takes up the slack', say: `The whole line lifts itself about a hand's breadth, like somebody sitting up.` },
      { goal: 'Ride the North Gondola up', where: top('North Gondola'), near: 20 }],
    page: `Up on the lift, down on the bike. Up on the lift, down on the bike. Checked it nine times.`,
    theory: `Lifts that go to LIFTS. That go to MORE lifts. Where does it stop? I'll tell you where: nobody's ever checked. She did. She got to the last one, and there was another one.` }),
  order({ id: 'lantern', name: 'The Lantern Chair', from: 3, pay: 6, on: 'The Lantern Chair: up to the First Lantern',
    say: `The Lantern Chair runs, but only at night, and only when nobody's looking. I've not seen it. That's rather the point.`,
    list: [
      { goal: 'Ask at the Lantern Hut', where: LANTERN_HUT, r: 6, label: 'ask about the Lantern Chair', who: 'The Lantern Hut', head: 'It’s shy', say: `“It's on a light switch. Like the lamps are. It goes when it's dark. I'd have it go when it's light as well, but the switch is up under the line, and it's a lovely evening walk, so I've always gone and then forgotten.”` },
      { goal: 'Find the light switch, under the Lantern Chair', where: under('Lantern Chair'), r: 6, label: 'clean the light switch', kit: 'eye', job: J(6, 'Cleaning the glass', 'hand'), then: (s, p) => { p.runs = ['Lantern Chair']; }, head: 'Good morning', say: `There was a paper lantern over it, faded to nothing. Underneath, in pencil: “sorry. it looked cold.”` },
      { goal: 'Ride the Lantern Chair up', where: top('Lantern Chair'), near: 20 }],
    page: `Runs at night. Went up at night. Left it like that.`,
    theory: `It runs with nobody ON it. In the DARK. Who's it for? I sat under it till two. An owl got on.` }),
  order({ id: 'maple', name: 'The Maple Chair', from: 3, pay: 6, on: 'The Maple Chair: the top of the maples',
    say: `The Maple Chair is full of leaves. You'd think that would sort itself out in spring. It's had several.`,
    list: [
      { goal: 'Clear the leaves out of the Maple Chair’s motor', where: foot('Maple Chair'), r: 6, label: 'clear out the leaves', job: J(8, 'Clearing the leaves', 'hand'), head: 'All the way down', say: `Red, then brown, then a red you've not seen before, then a sandwich box. The name on the lid is “Wren”. It's clean.` },
      { goal: 'Straighten the guide wheel, up the line', where: under('Maple Chair'), r: 6, need: 'press', label: 'press the wheel straight', kit: 'wheel', job: J(8, 'Straightening the wheel'), then: (s, p, ev) => { p.runs = ['Maple Chair']; ev.push({ kind: 'clunk' }); } },
      { goal: 'Ride the Maple Chair up', where: top('Maple Chair'), near: 20 }],
    page: `Leaves. Leaves. Lay down in the leaves.`,
    theory: `Those trees go red. ALL of them. At the SAME TIME. Every year. And nobody's told them to? She said, “Aren't they good.” Good at WHAT?` }),
  order({ id: 'sides', name: 'The West and East Chairs', from: 4, pay: 7, on: 'The West and East Chairs: a side of the hill each',
    say: s => `Two chairs, one motor, so only ever one of them at a time. It's caused arguments. ${has(s, 'spring') ? `Kip's trail crew are up there already. It's remarkable what a trail crew will do for a keg.` : `You'll need to split it. Take your time, they've got used to arguing.`}`,
    list: [
      { goal: 'Dig out the West Chair’s motor', where: foot('West Chair'), r: 6, skip: s => has(s, 'spring'), label: 'dig the motor out', job: J(12, 'Digging it out', 'mcleod'), head: 'There it is', say: `Under the slide there's a motor, and under the motor there's a very surprised toad.` },
      { goal: s => has(s, 'spring') ? 'Split the drive at the West Chair (the trail crew dug it out)' : 'Split the drive at the West Chair', where: foot('West Chair'), r: 6, need: 'spanners', label: 'split the drive', job: J(9, 'Splitting the drive'), then: (s, p, ev) => { p.runs = ['West Chair']; ev.push({ kind: 'clunk' }); }, head: 'West', say: `West goes. East looks at you.` },
      { goal: 'Hook up the East Chair', where: foot('East Chair'), r: 6, label: 'hook up the East Chair', job: J(7, 'Hooking it up'), then: (s, p, ev) => { p.runs = ['West Chair', 'East Chair']; ev.push({ kind: 'clunk' }); }, head: 'And east', say: `They set off together. It's very quiet up here without the arguing.` }],
    page: `West in the morning, east in the afternoon. Sun on my face both ways.`,
    theory: `East. And WEST. At once! You know what happens when you pull a hill both ways? I've been measuring that crack. It's a path, they say. That's what they WANT it to be.` }),
  order({ id: 'summit', name: 'The Summit Chair', from: 4, pay: 8, on: 'The Summit Chair: the top of the island',
    say: `The top one. It trips out in a storm, and then it's Anselm who goes up to put it right, and Anselm's been sat in the café since the last storm, because the chair's off. You see the shape of it.`,
    list: [
      { goal: 'Ask Anselm about the storm breaker', where: () => who('anselm'), r: 5, label: 'ask Anselm about the breaker', who: 'Anselm', head: 'It’s at the top', say: `The breaker's at the top. If I was at the top I could switch it on, and then I could get to the top. I've been thinking about it since April. Would you? You've got the legs. Nobody'll have to climb it after you.` },
      { goal: 'Climb to the top, once, and throw the storm breaker', where: top('Summit Chair'), r: 7, label: 'throw the storm breaker', then: (s, p, ev) => { p.runs = ['Summit Chair']; ev.push({ kind: 'clunk' }); }, head: 'You can see all of it', say: `The breaker has a rain valve on it, a brass one, left open. There's a note tied to the wheel. “I know. I like the sound.”` }],
    page: `Top. Rained. Stayed.`,
    theory: `The WEATHER. She controlled it. There's a valve up there, for RAIN, I've seen it, brass. And she left it OPEN. Who does that? Who'd want it to rain on them? …It does sound nice on that roof. I'll give her that.` }),
  order({ id: 'light', name: 'The Far Light', from: 7, last: true, pay: 10, on: 'The Far Light, and the way on',
    say: `There's a lighthouse, right out at the east end. It's called the Far Light because of where it is. It's not been lit since she went. Boats have been managing. I think they'd like to be asked.`,
    list: [
      { goal: 'Ride out to the Far Light', where: ROCKS, near: 24, head: 'The Far Light', say: `The door's open. There are two cups on the step, one inside the other. The stairs go round eleven times, or ten, if you count coming down.` },
      { goal: 'Free the lamp', where: LAMP, r: 7, need: 'press', label: 'free the lamp', job: J(10, 'Freeing the lamp'), head: 'It turns', say: `It wasn't stuck. A cat was asleep in it. The cat has moved over.` },
      { goal: 'Turn the lamp round, once, by hand', where: LAMP, r: 7, label: 'turn the lamp by hand', job: J(6, 'Turning the lamp', 'hand'), head: 'There', say: `It goes out over the water, and round, and over the town, and you can see every single thing you've mended, one after another, for about a second each.` }],
    then: (s, ev) => { handOver(s, 'bender', ev); ev.push({ kind: 'train' }); },
    page: `Lit it. Somebody waved. Waved back.\n\nTucked in after it is a timetable. There is one train on it. It says 4:10, and where it should say where to, it says “on”.`,
    theory: `It's a SIGNAL. To the CATS. Watch them! It goes round, and they all look. Every one. She lit that lamp, and next thing you know there's a cat asleep in a town clock and it's ten past four for years. I'm not saying it's connected. THEY'RE saying it's connected.` }),
];

// ---- The people it brings, and who goes where ----
const CAST = !HERE ? [] : [
  { id: 'wendell', name: 'Wendell', look: [0x6b7f4f, 0x4a4038, 0xe0ac86, 0xd8d4cc, 0x8a5a34], home: () => SHOP(), line: s => has(s, 'light') ? 'All of it, going round. I sold a washer yesterday. Ask me which size. Go on. Ten.' : 'If it holds something to something else, I’ve got it. If I haven’t, you’ve lost it.', about: `${FIRST}? The starting area has it right. One gear and somewhere to sit. We've overcomplicated things here, I say, selling a third derailleur.` },
  { id: 'maud', name: 'Maud', look: [0xb5653a, 0x33363c, 0xf0c8a0, 0x9c4a24, 0xe9d8a6], home: () => BREWERY(), line: s => has(s, 'spring') ? 'It’s ready when it’s ready. It’s ready.' : 'I’ve named the drip. I shouldn’t have.', about: `I send a keg over to ${FIRST} twice a year. They send the empty back washed, with a tomato in it. Every time. One tomato.` },
  { id: 'greta', name: 'Greta', look: [0xf0e6cc, 0x7f8fa0, 0xe8b890, 0xc9a24a, 0xffffff], home: () => spot(-315, -131, 7, 18)(), line: s => has(s, 'mill') ? 'Can you smell that? That’s tomorrow.' : 'You can’t rush flour. You can’t do anything with flour at the moment.' },
  { id: 'ferris', name: 'Ferris', look: [0x3a3f46, 0x2c3034, 0x9a6a48, 0x1c1410, 0xb8442f], home: () => spot(-320, -186, 0, 12)(), line: s => has(s, 'works') ? 'Mind the end of that. It’s only red because it’s hot.' : 'It’s a good wall to sit against. It used to be better.' },
  { id: 'sunny', name: 'Sunny', look: [0x8fb35a, 0xc9a86a, 0xc98d62, 0x5a3a1c, 0xe0c040], home: () => FARM(), line: s => has(s, 'farm') ? 'Everything’s growing. I’m just here.' : 'The river’s so full right now. It’s beautiful, honestly.', about: `The starting area. Nothing wrong with starting. I've been starting for years.` },
  { id: 'tomo', name: 'Tomo', look: [0x2f5d8a, 0x3a3a3a, 0xe8bf98, 0x15120f, 0x2c3034], home: () => spot(-318, -228, 3, 14)(), line: s => has(s, 'north') ? 'This one’s half a degree slacker. No. It’s the tyres. No.' : 'I have built a bike for going downhill. It is currently at the bottom.', about: `Everyone I build for learned in the little ring over there. You can tell. They don't panic on a hill.` },
  { id: 'anselm', name: 'Anselm', look: [0x4a6a5a, 0x5b4a3a, 0xf0d0b0, 0xe8e4d8, 0xb8442f], home: () => spot(-343, 21, 0, 12)(), line: s => has(s, 'summit') ? 'There’s tea. There’s always been tea, it’s just been up here.' : 'I left the kettle on. In April.' },
  { id: 'edie', name: 'Edie', look: [0x9a4a6a, 0x6a6f7a, 0xf0c8a8, 0xe8e4e0, 0xf0e6cc], home: () => spot(-226, 50, 0, 12)(), line: s => has(s, 'gondola') ? 'He proposed up here. I said I’d think about it. I’m still thinking about it.' : 'We’re going up on the gondola, when it goes. We’ve brought a flask.' },
  { id: 'frank', name: 'Frank', look: [0x4f6a8a, 0x8a7a5a, 0xe8b890, 0xf0f0ec, 0x5b4a3a], home: () => spot(-224, 53, 0, 12)(), line: 'What Edie said.' },
  { id: 'kip', name: 'Kip', look: [0xd97a1e, 0x4a4a3a, 0x8a5a3c, 0x120d0a, 0x2f5d46], home: () => spot(-335, 85, 0, 14)(), line: s => has(s, 'sides') ? 'Try it. Don’t look at it, just try it.' : 'Trail crew. We’ve got shovels, we’ve got a hill. We’ve not got a way up the hill.' },
];

const Y = f => () => f().stand;
// The sand by Fog Shore station: near the water if there is a place.
const BEACH = once('beach', () => { const m = machine('fog-shore-station') ?? { x: -20, z: -800 }, wet = (u, v) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => world.surfaceAt(u + Math.sin(k * 0.785) * 9, v + Math.cos(k * 0.785) * 9) === 'water'); return clear(m.x, m.z, 12, 90, wet) ?? clear(m.x, m.z, 10, 40); });
const MOVES = !HERE ? [] : [
  { order: 'gondola', who: 'edie', with: 'frank', spot: beside(() => top('Lake Gondola')(), 'picnic', 12, 34), line: 'Edie and Frank went up on the gondola with a flask.', leaves: 'picnic', litter: [['bar', 1.5, 1.1]],
    ask: { id: 'picnic', goal: 'Fetch Edie and Frank’s picnic from the café', pay: 4,
      say: `Look at it. Forty-one years we've been meaning to. We got so excited we left the basket at the Coaster Cafe. Frank's being brave about it. There's no hurry, dear, the sun's not even thinking about it yet.`,
      steps: [{ where: spot(-339, 21, 0, 10), label: 'pick up the picnic basket', prop: 'basket' }, back('edie', 'give Edie the basket', `Oh, you are good. Sit down, there's far too much. There's always been far too much. That's how you know it's a picnic.`)] } },
  { order: 'spring', who: 'maud', spot: Y(BAR), line: 'Maud rolled three barrels down to the bar’s yard.', leaves: 'kegs', litter: [['can', 1.9, 0.9], ['can', -1.6, 1.4], ['bottle', 0.4, 2.1]],
    ask: { id: 'kegrun', goal: 'Take a keg up to the Junction Hut', pay: 5,
      say: `First barrel's for whoever fixed it, and that's gone, sorry, there were a lot of us. The second's for the hut up at the north junction. They've been up there with nothing but squash. Could you? It rides very well, a keg. It leans when you lean.`,
      steps: [{ where: BREWERY, r: 6, label: 'strap the keg on', job: J(4, 'Strapping it on', 'hand') }, { where: spot(76, -408, 2, 10), r: 6, label: 'hand over the keg', who: 'Junction Hut', head: 'Delivered', say: `“Is that — it is. Everybody! No, leave the squash.”`, then: s => { s.beers = (s.beers ?? 0) + 2; } }] } },
  { order: 'mill', who: 'greta', spot: ground(-310, 36, 1, 10), line: 'Greta opened the bakery with the first new flour.', leaves: 'loaves', litter: [['bar', -1.5, 0.8]],
    ask: { id: 'bread', goal: 'Take Greta’s bread round to three doors', pay: 5,
      say: `Forty loaves and I've only got two arms. There's three people never come down for theirs: the bookshop, because of the book; the Lantern Works, because of the glue; and Ferris. Would you drop them by? Eat the end off one. Everybody does. I bake them with a spare end.`,
      steps: [{ where: spot(-368, 34, 0, 8), r: 5, label: 'leave bread at the bookshop', who: 'Spoke & Word', head: 'One', say: `“Just put it on the — no, that's a book. That's a book. That's a book. I'll hold it.”` }, { where: spot(-469, 35, 0, 8), r: 5, label: 'leave bread at the Lantern Works', who: 'The Lantern Works', head: 'Two', say: `“Oh, lovely. Is it — it's stuck to me. Never mind. I'll work round it.”` }, { where: () => who('ferris'), r: 5, label: 'give Ferris the last loaf', who: 'Ferris', head: 'Three', say: `Ferris holds it in both hands for a bit. “It's warm,” says Ferris. “That's all anything wants.”` }] } },
  { order: 'meadow', who: 'posy', new: { name: 'Posy', look: [0xe8a06a, 0x5a6a4a, 0xf0c8a0, 0x7a3a1c, 0xc9a86a], line: 'You have to ask the tree. It says yes, but you have to ask.' }, spot: beside(() => top('Meadow Chair')(), 'peaches', 9, 26), line: 'Posy took a ladder up on the chairlift, for the peaches.', leaves: 'crates', litter: [['bar', 1.2, -1.1]],
    ask: { id: 'peachale', goal: 'Take a crate of peaches to Maud', pay: 5,
      say: `Nobody's picked it in years, you couldn't get a ladder up here. You can get anything up on a chair, it turns out. Have one. Now, that crate's gone soft, and there's only one thing for soft peaches. Do you know Maud?`,
      steps: [{ where: () => who('posy'), r: 5, label: 'pick up the crate', job: J(3, 'Strapping the crate on', 'hand') }, back('maud', 'give Maud the peaches', s => has(s, 'spring') ? `Peaches. In beer. That's either awful or it's the best idea anybody's had on this island. Come back in a week. Come back in a day. I can't wait a week.` : `Peaches! I've no water, but I've got a barrel, and patience. Well. I've got a barrel.`, { who: 'Maud', then: s => { s.beers = (s.beers ?? 0) + 3; } })] } },
  { order: 'canal', who: 'hugo', new: { name: 'Hugo', look: [0x25406b, 0x33363c, 0xe8b890, 0x7a3a1c, 0xb8442f], line: 'I don’t read the postcards. I look at the pictures, and then I’ve sort of read them.' }, spot: () => clear(world.POST?.x ?? -300, world.POST?.z ?? 60, 5, 24)?.stand, line: 'Hugo came over the Long Bridge with all the post there’s been.', leaves: 'bags', litter: [['bar', 1.4, 0.9]],
    ask: { id: 'oldpost', goal: 'Take three old letters round for Hugo', pay: 5,
      say: `It isn't late. It's all here, in order. It's just that the order started a while ago. I'll do the streets, if you'd do three for me: Greta, Ferris and Anselm. There's a fourth, but it only says “Wren, further on”. I'll hang on to that one.`,
      steps: [back('greta', 'give Greta the letter', `Greta reads it standing up. “It's the recipe I asked my sister for. I'd given up and made one up.” She looks at the loaves. “Mine's better. Don't tell the post.”`, { who: 'One' }), back('ferris', 'give Ferris the letter', `“It's a bill,” says Ferris, “for coal.” Folds it very small. “They've put a kiss on it.”`, { who: 'Two' }), back('anselm', 'give Anselm the letter', `“It's from me,” says Anselm. “I posted it at the top, in April. ‘Dear Anselm, you have left the kettle on.’ Well, he wasn't wrong.”`, { who: 'Three' })] } },
  { order: 'swing', who: 'cass', new: { name: 'Cass', look: [0xe0c040, 0x24405a, 0x8a5a3c, 0x120d0a, 0xc8553d], line: 'She’s not fast. She’s never once been late, mind, because nobody’s ever asked her when.' }, spot: () => { const { ends: [a, b] } = draw('swing'), e = Math.hypot(a[0] + 330, a[1] - 40) < Math.hypot(b[0] + 330, b[1] - 40) ? a : b; return clear(e[0], e[1], 20, 60)?.stand; }, line: 'Cass brought the Pudding in, and has been unloading it since.', leaves: 'pedals', litter: [['can', 1.5, -0.7], ['bar', -1.5, 0.6]],
    ask: { id: 'pedals', goal: 'Ask Wrenchberg Cycles about the other pedals', pay: 5,
      say: `Forty crates of pedals. All left ones. The right ones were on the other boat, and I've not seen the other boat since we both set off. Would you take one up to Wrenchberg Cycles, and see if they've heard anything? Break it to them gently.`,
      steps: [{ where: spot(-324.5, 45, 0, 8), r: 6, label: 'show them a left pedal', who: 'Wrenchberg Cycles', head: 'A long silence', say: `They look at the pedal. They look at each other. Somebody goes and opens the back room, and it is forty crates high. “We thought it was us,” they say. “We thought we'd ordered wrong. We've not liked to mention it.”` }, back('cass', 'tell Cass where the right ones are', `All this time! And I've been going round and round the island feeling lopsided. Well, that's that. Now I've nothing to deliver. Listen to that. It's lovely, isn't it, nothing.`)] } },
  { order: 'works', who: 'tomo', spot: beside(spot(-320, -186, 0, 12), 'tomo', 3.5, 13), line: 'Tomo has been in and out of the ironworks with a tape measure.', leaves: 'tubes', litter: [['can', 1.6, -0.7]],
    ask: { id: 'tubes', goal: 'Carry the first tubes to the frame shop', pay: 5,
      say: `Eight tubes. Made here. I've been buying them from a catalogue, with pictures! Ferris has them by the door. Carry them to the shop for me? I'd do it, but I'd stop to look at them.`,
      steps: [{ where: WORKS, r: 6, label: 'pick up the tubes', job: J(3, 'Tying the tubes on', 'hand') }, { where: spot(-318, -217, 0, 10), r: 6, label: 'put the tubes down, gently', who: 'Tomo', head: 'For a frame of your own', say: `Tap one. Go on. That's a bicycle, that note. You should have this, it's Ferris's second best. When you want to build one, the drawing board's on the wall in there. Draw what you like. People draw what they need, mostly.`, then: (s, ev) => handOver(s, 'welder', ev) }] } },
  { order: 'farm', who: 'sunny', spot: ground(-560, 225, 0, 26), line: 'Sunny spent the evening in the field with a jar, not catching fireflies.', leaves: 'jar', litter: [['bar', 1.4, 0.9], ['can', -1.3, 1.2]],
    ask: { id: 'harvest', goal: 'Take Sunny’s jars round: the record shop, the bar, the tea room', pay: 5,
      say: `Hey! It's so good out here now it's not a river. I've done some jars for people. Just three. They didn't ask, but, you know. They'd be glad they'd been asked. The record shop, the Slipped Chain, the tea room. Any order. I'd do it myself, but then I wouldn't be here.`,
      steps: [{ where: spot(-382, 34, 0, 10), r: 6, label: 'drop a jar at Slow Roll Records', who: 'Slow Roll Records', head: 'One', say: `They turn the record over without looking. “Is that from Sunny?” A long pause. It's the pause that was on the record. “Nice.”` }, { where: BAR, r: 7, label: 'drop a jar at the Slipped Chain', who: 'Mabel', head: 'Two', say: `“I never saw that,” says Mabel, and puts it on the shelf marked THAT.` }, { where: spot(-397, 34, 0, 10), r: 6, label: 'drop a jar at the Tandem Tea Room', who: 'The Tandem Tea Room', head: 'Three', say: `“Is it for the tea, or for the people having the tea?” It's a good question. They keep the jar.`, then: s => { addWeed(s, 3, 21); } }] } },
  { order: 'metro', who: 'odile', new: { name: 'Odile', look: [0xc8553d, 0x2c3034, 0x8a5a3c, 0x1c1410, 0xf0e6cc], line: 'You go right to the end, and then you get out. That’s the whole trick to trains.' }, spot: () => BEACH()?.stand, line: 'Odile took the first train to the end of the line, with a towel.', leaves: 'towel', litter: [['bar', 1.5, -0.6], ['soda', -1.4, 0.8]],
    ask: { id: 'noodles', goal: 'Bring Odile noodles, on the train, while they’re hot', pay: 5,
      say: `Twenty minutes I was in. It's freezing! It's marvellous. I can't feel anything from here down, and I've never felt better. You know what I'd like? Noodles. From Main Street. They'd never have got here hot before, would they? They will now.`,
      steps: [{ where: spot(-455, 34, 0, 10), r: 6, label: 'pick up the noodles', who: 'Noodle Depot', head: 'Mind, it’s full', say: `“For the beach? We don't do the beach.” They look at the pot, and at the station, and at each other. “We do the beach.”` }, back('odile', 'give Odile the noodles', (s, p) => `${poured(p, 'Still steaming! Look at that. Under a hill, and out the other side, and it’s still soup.', 'Still steaming! It’s mostly noodle now. The soup got off early, did it? It does that.', 'Still steaming! It’s all noodle. I can tell which way you came by looking at your knees.')} Here, there's two pairs of chopsticks. There's always two pairs. Somebody at that shop is an optimist.`, { ride: { kind: 'full', thing: 'noodles', goal: 'Bring Odile the noodles, and keep them level' }, then: s => { s.beers = (s.beers ?? 0) + 1; } })] } },
  { order: 'north', who: 'oona', spot: beside(() => top('North Gondola')(), 'junction', 10, 30), new: { name: 'Oona', look: [0x3f77a8, 0x33363c, 0xf0d0b0, 0xb5653a, 0xd0452f], line: 'Bottom to top to bottom. Top’s just the bit where you turn round.' }, line: 'Oona rode the North Gondola nine times, to make up for it.', leaves: 'testbike', litter: [['gel', 1.3, 0.8], ['soda', -1.4, 0.6]],
    ask: { id: 'secondopinion', goal: 'Ride a sprint, and see what Oona’s stopwatch says', pay: 4, count: 'sprint',
      say: `I've been timing the way down. It's a different time every time! Either it's me or it's the hill. I need a second opinion. Ride a sprint, any one, green gate to red gate. Don't try. Or do. Then we'll know something.` } },
  { order: 'lantern', who: 'ambrose', new: { name: 'Ambrose', look: [0x7a4f8f, 0x3a3f46, 0xb07850, 0x2a1a12, 0xe9d8a6], line: 'You fold it, you light it, you let go of it. The last one’s the hard one.' }, spot: beside(() => top('Lantern Chair')(), 'lanterns', 9, 30), line: 'Ambrose hung paper lanterns at the top of the Lantern Chair.', leaves: 'lanterns', litter: [['bar', 1.4, 1.0], ['bar', -1.2, 0.5]],
    ask: { id: 'lanternride', goal: 'Hang three lanterns down the hill for Ambrose', pay: 5,
      say: `We used to ride down from here every autumn, the whole town, with a light each. Then the chair stopped going up when anybody was watching. Three lanterns: one by the line, one at the hut, one in the square. If they're lit, people'll come. You don't have to tell anybody. They're lanterns.`,
      steps: [{ where: under('Lantern Chair'), r: 6, label: 'hang the first lantern', job: J(3, 'Hanging it', 'hand') }, { where: LANTERN_HUT, r: 6, label: 'hang the second lantern', job: J(3, 'Hanging it', 'hand') }, { where: spot(-238, 42, 0, 14), r: 6, label: 'hang the last lantern', job: J(3, 'Hanging it', 'hand'), who: '', head: 'Lit', say: `Somebody comes out of a door and looks at it. They go back in. They come out again with a bike.` }] } },
  { order: 'maple', who: 'fitz', new: { name: 'Fitz', look: [0xb8442f, 0x4a4a4a, 0x7a4a30, 0x1c1410, 0xf2c531], line: 'It’s not the wind. It’s never the wind. Say it’s the wind.' }, spot: beside(() => top('Maple Chair')(), 'league', 9, 30), line: 'Fitz chalked up a scoreboard at the top of the maples.', leaves: 'scoreboard', litter: [['can', 1.5, -0.6], ['soda', -1.5, 0.9]],
    ask: { id: 'hillleague', goal: 'Play a hole of disc golf for the Hill League', pay: 4, count: 'discgolf',
      say: `Welcome to the Hill League. There's one team. We've never lost! Play a hole, any hole on the island, and I'll chalk you up. Low score wins. High score gets a different colour of chalk, so it's worth thinking about.` } },
  { order: 'sides', who: 'kip', spot: beside(() => top('East Chair')(), 'digday', 9, 30), line: 'Kip’s crew went up the East Chair with every shovel they own.', leaves: 'shovels', litter: [['can', 1.6, 0.8], ['can', 1.9, 0.5], ['bar', -1.4, 1.0]],
    ask: { id: 'digday', goal: 'Finish a trail job for Kip’s crew', pay: 5, count: 'trailwork',
      say: `Shovels ride up free. Did you know that? They get a chair to themselves. Do us a job, any job: saw something out, armour a puddle, dig a berm. Anything with a flag on it. Then ride it. The riding's the job. The digging's just how you get it to be there.` } },
  { order: 'summit', who: 'anselm', spot: beside(() => top('Summit Chair')(), 'kettle', 7, 26), line: 'Anselm went home, up to the Summit Hut, and there is smoke from it.', leaves: 'kettle', litter: [['bar', 1.3, 0.8]],
    ask: { id: 'kettle', goal: 'Sit and have tea with Anselm', pay: 4,
      say: `It had boiled dry. In April, I should think. It's a good kettle, it's forgiven me. The water's best from by the Tarn, if you were going that way, and it's downhill, and then it's a chairlift. Everything's downhill and then it's a chairlift, now. That's you, that is.`,
      steps: [{ where: spot(18.5, -400, 0, 16), r: 6, label: 'fill the kettle', job: J(3, 'Filling the kettle', 'hand') }, back('anselm', 'give Anselm the water', `Now we wait. That's the best part, people always miss it out. Look, that's ${FIRST}. And that's the next one along, with the mountains. They've a clock there that's stopped. No, don't get up. It's been stopped for years, it'll do till the tea's gone.`, { r: 5 })] } },
  { order: 'light', who: 'bram', new: { name: 'Bram', look: [0x24405a, 0x2c3034, 0xe8b890, 0x9c9c98, 0x24405a], line: 'You look at the boats, and they look at you. That’s the job.' }, spot: beside(() => LAMP(), 'keeper', 5, 22), line: 'Bram has the Far Light, and two cups.', leaves: 'reading',
    ask: { id: 'nightcrossing', goal: 'Bring Bram the lamp’s cat’s breakfast', pay: 5,
      say: `Evening. Or morning. I came over on a boat that saw the light, and asked if it wanted a keeper. The cat says it has one, but the cat doesn't do stairs. It'll want feeding. The Lighthouse Shack has sardines. It's only over there. Nothing's far, when you live at the far end.`,
      steps: [{ where: ROCKS, r: 7, label: 'pick up the sardines', prop: 'tin' }, back('bram', 'give Bram the sardines', `That's two for the cat, one for me, one for you, and one to throw to the gull, so it stays honest. Wave at that boat. Go on. There. It's waving back.`)] } },
];

// ---- Their hours ----
// As firstday.js says: where each is once settled, by the sun's hour and the rain. Mostly they go and see each other, on what you mended.
const day = h => h >= 9 && h < 16.5, evening = h => h >= 16.5 && h < 23, wet = (h, rain) => rain;
// Somewhere clear r0 m or more from a place, or from where whoever a repair let go (`order`) now is.
let spots = 0;
const close = (f, r0, r1 = r0 + 9) => { const k = `hours${spots++}`; return s => { const q = f(s); return q ? near(k, () => Array.isArray(q) ? { x: q[0], z: q[1] } : q, r0, r1)().stand : null; }; };
const visit = (order, r0) => close(s => s.work.came?.[order], r0);
const HOURS = {
  maud: { home: [`First barrel's gone. Second barrel's going. Third barrel thinks it's safe.`, `Windy tomorrow, they say. I've put out more glasses.`],
    places: [{ id: 'posy', needs: 'meadow', when: day, spot: visit('meadow', 2.4), say: [`I came up to see about one peach. That was this morning.`, `You can see the brewery from here. I've waved at it. It's steaming, it can't wave.`] }] },
  greta: { home: [`They're gone by one. Then I sweep up, and I eat the sweepings.`, `The bookshop came down for its own loaf today. It's a start.`],
    places: [
      { id: 'mill', when: h => h >= 13 && h < 16.5, spot: close(() => MILL(), 5), say: [`I come up after lunch and watch it go round. I know how it works. That isn't why.`, `Somebody's tied the spoon back on. Loosely. I've left it, it looks right.`] },
      { id: 'anselm', needs: 'summit', when: evening, spot: visit('summit', 2.4), say: [`I bring the bread, he's got the tea. Neither of us has said it's a habit.`] }] },
  tomo: { home: [`Forty-one teeth, Ferris made. I counted. I counted again, for pleasure.`, `I measured the door. The door is not straight. I like the door more now.`],
    places: [{ id: 'oona', needs: 'north', when: evening, spot: visit('north', 2.6), say: [`She rode the prototype. She said, “Again.” That's the whole review.`, `It's still at the bottom. But it's at the bottom faster.`] }] },
  sunny: { home: [`Eleven ducks. I thought it was ten, but one of them's shy.`, `I was going to do something today, and then it was this.`],
    places: [{ id: 'tea', when: wet, spot: close(() => spot(-397, 34, 0, 10)(), 2.4), say: [`Rain's here, so I've got the day off. It does it better than me.`] }] },
  edie: { home: [`He's brought the good cups. He carried them on his lap the whole way over.`, `I've thought about it. I'm going to say yes. Don't tell him, I want to finish the sandwich.`],
    places: [
      { id: 'cafe', when: wet, spot: close(() => spot(-343, 21, 0, 12)(), 2.4), say: [`We've got the picnic out in here. They don't mind. We gave them a scotch egg.`] },
      { id: 'lanterns', needs: 'lantern', when: evening, spot: visit('lantern', 3.4), say: [`We came up to see one lantern. Frank's counted the rest, just in case.`] }] },
  posy: { home: [`I asked it for six and it dropped seven. You can't argue with it.`],
    places: [{ id: 'bar', needs: 'spring', when: evening, spot: visit('spring', 2.4), say: [`That's my tree in that glass. I've told everybody. I've told some of them twice.`, `It was nearly awful, she says. It was that close. That's how you know it's good.`] }] },
  hugo: { home: [`Only four today, and one of them's a leaf. I delivered it. It was addressed, sort of.`, `Every letterbox has its own sound. Yours is a sort of “oh”.`],
    places: [{ id: 'cass', needs: 'swing', when: evening, spot: visit('swing', 2.6), say: [`Cass is teaching me knots. I've learned one, and I can't get out of it.`] },
      { id: 'dry', when: wet, spot: close(() => spot(-440, 34, 0, 10)(), 2.4), say: [`Post keeps. That's the thing about paper, it's only in a hurry if you are.`] }] },
  cass: { home: [`She's got a new noise. It's not a bad noise. I've been trying to work out what it goes with.`, `They asked would I take the crates away again. I said, away where? They're having them as seats.`],
    places: [{ id: 'bar', needs: 'spring', when: h => h >= 19 && h < 23, spot: visit('spring', 8.4), say: [`I've been ashore two hours and the ground's still not going anywhere. It takes some getting used to.`] }] },
  odile: { home: [`I've been in. I'm going in again. I'm just letting it think I've finished.`, `The last train waits for me now. I didn't ask. It just doesn't go until I've found my other shoe.`],
    places: [{ id: 'noodles', when: (h, rain) => rain || evening(h), spot: close(() => spot(-455, 34, 0, 10)(), 2.4), say: [`I came to the noodles, for once. It seemed only fair.`, `Rained off. You can't swim in the rain, you'd get wet all over.`] }] },
  oona: { home: [`Same time twice. To the tenth. I'm quite upset.`, `I went down slowly today to see what I'd been missing. There's a bench.`],
    places: [{ id: 'hut', when: wet, spot: close(() => spot(76, -408, 2, 10)(), 4), say: [`Wet times don't count. I'm writing them down separately so they can not count together.`] }] },
  ambrose: { home: [`Nine tonight. There were eight when I started, and I only brought seven.`, `Somebody rode down with one on their handlebars. It stayed lit. I didn't know they'd do that.`],
    places: [{ id: 'works', when: day, spot: close(() => spot(-469, 35, 0, 8)(), 2.4), say: [`You wait an hour for the glue. That's not a problem with the glue.`, `This one's got a bicycle on. It's only got one wheel, the paper ran out. It'll be fine, it's going downhill.`] }] },
  fitz: { home: [`The league's up to two teams. The other one's also me, but with my left hand.`, `The owl's got a hole in one. It wasn't even its throw. We've allowed it.`],
    places: [{ id: 'bar', needs: 'spring', when: evening, spot: visit('spring', 4.6), say: [`League meeting. We're waiting for one member. It's me, I went back for my chalk.`] }] },
  kip: { home: [`We built a berm so good somebody went round it twice. There's no way round it twice. They found one.`, `Rain tonight, I hope. Best thing for dirt. Best thing for a crew, too, they go home.`],
    places: [{ id: 'bar', needs: 'spring', when: (h, rain) => rain || evening(h), spot: visit('spring', 6.4), say: [`Tools down. We've agreed not to talk about dirt. It's been very quiet.`, `Maud says we're to take our boots off. It's a yard. We've taken them off.`] }] },
  anselm: { home: [`Storm coming Thursday. I'm looking forward to it. I'll be in the right place, for once.`, `Three people up for tea today and nobody was out of breath. Lovely. I'd got tired of waiting for them to be able to talk.`],
    places: [{ id: 'bram', needs: 'light', when: h => h >= 23 || h < 5, spot: visit('light', 2.4), say: [`I looked at that light from my window, and it looked at me, and I thought, well, one of us should go round. The kettle's off. I checked. I checked twice.`] }] },
  bram: { home: [`Four boats. One of them went round again.`, `The cat's had both my cups. It doesn't drink tea. It just likes there to be two.`],
    places: [{ id: 'rocks', when: day, spot: close(() => ROCKS(), 2), say: [`There's nothing to do in the day. You turn it off, and then you've got all this.`, `People ask is it lonely. There's a cat, a gull and eight lifts. I've had to start shutting the door.`] }] },
};

// ---- Small things nobody asks for ---- (on foot, no reward, no list: firstday.js says how they are written)
const pick = (list, n) => list[n % list.length], stand = f => () => { const q = f(); return q && { x: q.x, z: q.z, yaw: q.stand?.[2] ?? 0 }; };
const SMALL = !HERE ? [] : [
  { id: 'echo', label: 'shout across the lake', r: 3, where: stand(near('echo', () => foot('Lake Gondola')(), 9, 26)),
    say: n => ['It comes back', pick([`“Hello?” “Hello.”`, `“Hello?” It's the same voice, but it sounds more pleased about it.`, `You wait. Nothing. You're nearly back on the bike. “Hello?”`, `“Is it soup?” You didn't say that.`, `“Good morning!” “Afternoon,” it says.`], n)] },
  { id: 'cup', label: 'have the cup of tea', r: 3, daily: true, ok: (s, fixed) => fixed('spring'), where: stand(near('cup', () => SPRING(), 4.5, 16)),
    say: n => ['The pump room', pick([`It's hot. You drink it, and wash the cup, and put it back upside down on the cloth.`, `The cup's been turned to face the other way. The tea's just as you like it. You never said.`, `There are two cups today. You use the one that's yours.`, `There's a biscuit. It has a bite out of it, very neat. You leave the rest.`], n)] },
  { id: 'stork', label: 'look up at the stork', r: 3, ok: (s, fixed) => fixed('works'), where: stand(near('stork', () => WORKS(), 5, 16)),
    say: n => ['The stork', pick([`It looks at your wheels. It looks at its own. It seems satisfied.`, `It has added a bottle cage.`, `It's truing the nest. A quarter turn, then it stands back.`, `It isn't in. There's a spoke key on the rim, where it can find it.`], n)] },
  { id: 'button', prop: 'button', label: 'press the button', r: 2.2, where: stand(spot(-318, 44, 0, 12)),
    say: n => ['WAIT', pick([`So you do. It's quite nice.`, `So you do. Somebody comes and waits with you. After a bit they say, “Well,” and go.`, `A light comes on over the road, green, with a little bicycle in it. There's nobody about. You nod to it.`, `So you do. What were you going to do next? It'll come back to you.`], n)] },
  { id: 'record', label: 'listen to what’s on', r: 2.6, daily: true, where: stand(spot(-382, 34, 1.5, 10)),
    say: n => ['Slow Roll Records', pick([`It's a recording of a freewheel. Side two is the same freewheel, going home.`, `It's rain on a tin roof, with a bass player. “Which is which?” you ask. They look at you with real respect.`, `Nothing's on. Everyone's listening to it. You stay for the end.`, `It's a slow one about a train. It says when it goes, and not where.`], n)] },
  { id: 'wave', label: 'wave at the boat', r: 3.5, ok: (s, fixed) => fixed('light'), where: stand(near('wave', () => ROCKS(), 5, 18)),
    say: n => ['Out on the water', pick([`Somebody waves back. Then they go and fetch somebody else to wave too.`, `A long blast on a horn, and a short one after it, like an afterthought.`, `They hold up a kettle.`, `It wasn't waving. It was washing. You wave at the washing.`], n)] },
];

// Pointing at somebody else's trouble: once a person has said all they have today, one line about another order while that is on the wall and
// not done, or the other line if you saw to it already. Each is said once. Nothing hangs on them. [the order, not yet, already]
const HINTS = {
  edie: ['lantern', `Frank and I used to go up the Lantern Chair. It only runs in the dark now. At our age you like to see what you're sitting on.`, `We went up the Lantern Chair in daylight. Frank waved at an owl. It was a hat.`],
  maud: ['mill', `That pump gets wound by hand. Eighty turns a barrel. Greta says there's a line in the mill for me, if the mill ever stops looking at the sunset.`, `Pump's on the mill's line. Windy day, more beer. I've started reading the sky like a sailor.`],
  greta: ['canal', `My flour goes round the long way while that Long Bridge is up. It gets there tired. Tired flour makes a sulky loaf.`, `Flour went straight over the Long Bridge this morning. You can taste it. No, you can't. I can.`],
  posy: ['spring', `Soft peaches want a brewer, and the brewer wants water. Maud's got a drip. She's named it.`, `Maud's got her water. She looked at my peaches the way I look at the tree.`],
  hugo: ['swing', `There's a tug called Pudding with a sack of post for me, the wrong side of the South Bridge. They wave it at me. I can read some of the addresses from here.`, `Pudding's in. The post was dry. The top letter was for the tug.`],
  cass: ['light', `We come in past the east end by guess. The light's been dark so long that Pudding knows the rocks by name.`, `The light's back. Pudding keeps looking at it. I've told her it's not for her. It's a bit for her.`],
  tomo: ['north', `It's a downhill bike and the downhill's up there. The North Gondola's short one gear. I've measured the gap. Forty-one teeth, I'd say.`, `Took it up on the North Gondola. Rode it down. It's half a degree out. Or I am.`],
  sunny: ['summit', `You can see the Summit Hut from the hammock. No smoke. A hut should have smoke. Anselm's down in the café, looking up at it.`, `Smoke from the hut. The hill looks finished now.`],
  odile: ['light', `I've been to the end of every line, and the east one's dark. I got out anyway. Couldn't see what I'd got out at.`, `I went out east again. You get out, and there's a light. That's a proper end, that is.`],
  oona: ['sides', `Two chairs on one motor. I've timed the argument. Eleven minutes, most days. I could have been up and down twice.`, `West up, east down. East up, west down. Four new times and no favourite.`],
  ambrose: ['maple', `I press maple leaves into the paper. The red ones. As far as I can tell they're all in the Maple Chair's motor.`, `I've had a hatful of leaves off the Maple Chair. A red I'd not seen. I've made one lantern of it and I'm not lighting it.`],
  fitz: ['meadow', `There's a peach tree at the top of the Meadow Chair. Nobody's been up since the chair stopped. I think about that tree.`, `Posy sends us the stones from the peaches. We mark our throws with them. Something's started growing on the second one.`],
  kip: ['spring', `A trail crew digs for beer. That's not a joke, that's the contract. No water, no beer, no berms.`, `Maud's kegs are back. We'd dig out a whole hill for one. Don't tell her we'd have done it for half.`],
  anselm: ['gondola', `You can see the Lake Gondola from this window. Forty cabins, hanging still, like washing nobody's fetched in.`, `Forty cabins going over the water. I count them. Thirty-nine. One's always behind the hill.`],
  bram: ['swing', `Nothing's come out of the south river in years. The bridge there won't turn. I keep a list of boats I've not seen. It's alphabetical.`, `Pudding came past. I wrote her down. First new name in the book in years.`],
};

// Each order's card on the wall, its sentence in the day book and Murph's title (wrenchberglines.js); and where its page of the logbook is, once the thing works.
const LEAF = { gondola: top('Lake Gondola'), spring: SPRING, mill: MILL, meadow: under('Meadow Chair'), canal: () => barriers('canal')()[0], swing: () => barriers('swing')()[0], works: WORKS_BACK, farm: PUMP, metro: CENTRAL,
  north: foot('North Gondola', 'gear'), lantern: under('Lantern Chair'), maple: foot('Maple Chair'), sides: foot('East Chair'), summit: top('Summit Chair'), light: LAMP };
for (const o of ORDERS) { const { look, ...card } = CARDS[o.id]; Object.assign(o, card, { leaf: { where: LEAF[o.id], label: look } }); }

// Two people talking, when a repair or their hours have put them together: where, or null (PAIRS has what they say).
const at = (s, id) => s.work.now?.[id], home = (s, order) => { const q = s.work.came?.[order]; return q && { x: q[0], z: q[1] }; };
const here = (s, id, place) => { const n = at(s, id); return n?.id === place ? { x: n.at[0], z: n.at[1] } : null; };
const TOGETHER = {
  picnic: s => !at(s, 'edie') && home(s, 'gondola'), yard: s => !at(s, 'ferris') && !at(s, 'tomo') && home(s, 'works'),
  peach: s => !at(s, 'posy') && here(s, 'maud', 'posy'), again: s => !at(s, 'oona') && here(s, 'tomo', 'oona'), loaf: s => !at(s, 'anselm') && here(s, 'greta', 'anselm'),
  watch: s => !at(s, 'bram') && here(s, 'anselm', 'bram'), nine: s => !at(s, 'ambrose') && here(s, 'edie', 'lanterns'), knot: s => !at(s, 'cass') && here(s, 'hugo', 'cass'), league: s => at(s, 'kip')?.id === 'bar' && here(s, 'fitz', 'bar'),
};

export const THE_TECH = {
  lines: LINES, counters: { 0: 'Norma', [world.WORKSHOPS.findIndex(w => w.kind === 'shop')]: 'Clive' }, pairs: PAIRS.map(p => ({ ...p, at: s => TOGETHER[p.id](s) })),
  murph: `You came by train. I came by train. Same train? Different train. Think about it. Here.`,
  hours: HOURS, hints: HINTS, small: SMALL,
  map: 'wheelhouse', n: 2, pages: 9, name: 'The Tech', who: wen, orders: ORDERS, moves: MOVES, cast: CAST,
  lifts: { 'Lake Gondola': 'gondola', 'North Gondola': 'north', 'Meadow Chair': 'meadow', 'Maple Chair': 'maple', 'Lantern Chair': 'lantern', 'West Chair': 'sides', 'East Chair': 'sides', 'Summit Chair': 'summit' },
  letter: { who: 'A letter', chapter: '', goal: `Island Transit Authority, ${TOWN} office`, text: `“Dear Tech.” You were a trainee when you got on the train. “Everything here goes up, or round, or both. At the moment it does neither. Ask at ${STORE}. Take your time, it's a nice town.” It isn't signed.` },
  meet: { who: '', chapter: 'The Tech', goal: `Find Wendell, at ${STORE} on Main Street`, where: () => SHOP(), pay: 10,
    say: `${TOWN}. Every shop on Main Street is a bicycle shop, or is thinking about it. The Authority's board is in the hardware store, with Wendell.`,
    then(s, ev) { handOver(s, 'spanners', ev); ev.push({ kind: 'say', who: wen, chapter: '', goal: 'You have the spanners', text: `“You'll be the Tech. We had one before. Went for a ride.” Here's the Authority's spanners. Eight lifts, one brewery, a mill, and a lighthouse, and they've all stopped. There's four on the board to be going on with. Start with whichever's in the direction you were going anyway.` }); } },
  after: !HERE ? [] : [
    { id: 'wendell', who: wen, chapter: 'The way on', goal: 'Back to Wendell on Main Street', where: () => SHOP(), near: () => SHOP(), pay: 10,
      say: `I saw it from the shop. Went right across the ceiling. I've not looked at that ceiling in years. Come by when you're passing. There's a letter, and a paint job, if you want one.`,
      then: (s, ev) => { s.chapter = FORK; ev.push({ kind: 'say', who: wen, chapter: '', goal: 'Two postcards', text: `They're for you, both of them. One's from ${LOCH} and it's wet. One's from ${CHAIN} and it's got jam on it. They both say “no hurry”. I'd do whichever you're nearest, but you're the same from both, I measured. That's you, then. They all go, the good ones. No, it's all right. The lifts are running. I'm going to go up one.` }); } },
    ...(STATION ? [{ id: 'onward', who: wen, goal: `To ${LOCH} or ${CHAIN}, from ${STATION.name}`, where: () => STATION, near: () => STATION, reach: 7,
      say: `${LOCH}'s heather, and stones, and wind. It's got a lot of wind. ${CHAIN}'s barns and bridges and pie, with water in between. You'll want to see both, and it doesn't mind which you see first. If you've left anything on the board here, it'll keep. It's kept this long.` }] : [])],
  last: { who: wen, chapter: 'The board is empty', goal: `Everything in ${TOWN} goes round`, say: `That's the board. I've turned it over. It's got a picture on the back, a boat. I never knew that. Well. Go for a ride.` },
  // The machines (machines.js) each order has stopped, besides its lifts.
  machines: { 'pier-station': 'metro', 'fog-shore-station': 'metro', 'lantern-shore-station': 'metro', 'lighthouse-station': 'metro', 'river-mill': 'mill', brewery: 'spring', ironworks: 'works', 'weed-farm': 'farm', lighthouse: 'light' },
  train: { who: 'Bram', goal: 'About that train', text: '“It slowed down. Did you see? It looked at the light, and it slowed down. It’s never done that for me.”' },
  // The door in the hillside (repairMesh.js draws it): a step ahead of where you stand at it, looking back at you.
  room: !HERE ? null : () => { const [x, z, a] = SPRING().stand; return { x: x + Math.sin(a) * 1.7, z: z + Math.cos(a) * 1.7, yaw: a + Math.PI, y: world.height(x, z), sign: 'PUMP ROOM' }; },
  // What a mended thing leaves out for whoever comes by: once a restock, free (fills.js stops).
  stops: !HERE ? [] : [
    { order: 'mill', n: 'Bread Depot', gives: 'bun', where: spot(-310, 35, 0, 8) },
    { order: 'meadow', n: 'Peach Depot', gives: 'peach', where: near('tree', () => top('Meadow Chair')(), 6, 24) },
    { order: 'summit', n: 'Anselm’s kettle', gives: 'espresso', where: near('tea', () => top('Summit Chair')(), 6, 24) },
  ],
};
