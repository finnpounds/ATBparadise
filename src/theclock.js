// Chapter three, The Clock (Finn, 2026-12-22: "keep developing the rest of the game", "deep, not crowded"): The Big Ring's work orders (map id
// fourwinds), their words, who each lets go somewhere, and the last of Wren's logbook. repairs.js runs it, as it does the first two chapters
// (firstday.js, thetech.js); each order is a list of steps (workorder.js). Nothing is drawn here.
//
// How it hangs together (the story docs' design). The town clock has four faces, one to each wind, all at ten past four. Three repairs a side;
// the first on each finds a piece of the clock, and sent to the tower it frees the face that looks that way, which then runs a little
// wrong, so the tower shows how far you have got. In town, the departures board and the Gnome Job. Any order; only the clock waits, for its
// four pieces and the gnome (`needs`), and it can be done with others still open. One repair may make another shorter (`skip`) or change its
// words, never more. Each side lends its own tools, so nobody is sent back to town for a spanner. Then the 4:10 comes in, and for once it stops.
// Most of the words here are the story script's; the names are easy to change. Riders who go about by themselves (Kai, Jules) are only talked of.
// Told as the others are: dry, short, nobody nags. Murph is always wrong and always has one true thing in it.
// Where things are is worked out when asked, not on load: half of this island is still being laid when this file is read.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { PEOPLE } from './people.js';
import { STATION } from './venues.js';
import { locals } from './locals.js';
import { trailState, finishJob } from './trailwork.js';
import { DRAWS, posts } from './drawbridges.js';
import { steps, clear, offDeck, J, handOver, hasTrade } from './workorder.js';
import { LINES, PAIRS, CARDS } from './bigringlines.js';
import { poured } from './rides.js';

const HERE = MAP_ID === 'fourwinds';
const kept = new Map();
const once = (k, f) => () => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };
const by = (x, z, r0 = 0, r1 = 14, ok) => clear(x, z, r0, r1, ok) ?? { x, z, stand: [x, z, 0] };
const near = (k, f, r0, r1, ok) => once(k, () => { const q = f(); return by(q.x, q.z, r0, r1, ok); });
const spot = (x, z, r0 = 0, r1 = 14) => near(`${x},${z}`, () => ({ x, z }), r0, r1);
const sight = (n, r0 = 2, r1 = 16) => near(`sight:${n}`, () => world.SIGHTS.find(q => q.n.replace(/^The |'/g, '') === n.replace(/^The |[’']/g, '')) ?? { x: 0, z: 0 }, r0, r1);
const lift = name => world.LIFTS.find(l => l.name === name);
const foot = name => near(`foot:${name}`, () => ({ x: lift(name).from[0], z: lift(name).from[1] }), 0, 18, offDeck);
const top = name => near(`top:${name}`, () => ({ x: lift(name).to[0], z: lift(name).to[1] }), 0, 18);
const halt = name => near(`halt:${name}`, () => world.LOOP.find(h => h.name === name), 0, 14);
const beside = (f, k, r0 = 3, r1 = 14) => { const g = near(k, f, r0, r1); return () => g().stand; };
const Y = f => () => f().stand;
// Someone, wherever a repair may have taken them: one of the chapter's own, somebody by a trail, or a local.
const who = id => PEOPLE.find(p => p.id === id) ?? locals().find(a => a.id === id) ?? { x: 0, z: 0 };
const back = (id, label, say, more) => ({ where: () => who(id), r: 5, label, say, ...more });
const has = (s, id) => !!s.work?.done.includes(id);
const find = (name, note) => (s, p, ev) => ev.push({ kind: 'find', name, note });

const LIM = 'hollis', RESI = 'alm', AIKO = 'momiji', CRUZ = 'slickrock', MARNIE = 'headlands';   // the locals' ids (localbook.js)
const lender = (name, id, ...bag) => steps({ name, where: () => who(id), bag });
const town = lender('Professor Lim', LIM), north = lender('Resi', RESI, 'press', 'cable'), east = lender('Aiko', AIKO, 'cable', 'torch', 'spanners'), south = lender('Cruz', CRUZ, 'spanners', 'pipe'), west = lender('Marnie', MARNIE, 'torch', 'spanners');
const runs = name => (s, p, ev) => { p.runs = [name]; ev.push({ kind: 'clunk' }); };

// The places, a side at a time.
// The clock tower's door, in the side with room before it: you work right up to it.
const HALL = [62, -38, 2.5], TOWER = once('door', () => { const q = spot(HALL[0], HALL[1], 3, 16)(), dx = q.x - HALL[0], dz = q.z - HALL[1], n = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], k = HALL[2] + 0.8;
  return { ...q, stand: [HALL[0] + n[0] * k, HALL[1] + n[1] * k, Math.atan2(-n[0], -n[1])] }; });
const FOUNDER = spot(15, 13, 2, 12), YARD = spot(188, 920, 9, 34), WHARF = spot(-1030, 552, 3, 18), OASIS = spot(-560, 1082, 6, 60);
const RIM = spot(400, 737, 4, 22), PIER = spot(132, 469, 2, 12), CHERRY = spot(1047, -305, 0, 26), TAP = spot(-49, 38, 4, 14);
const STATION_AT = near('station', () => STATION, 2, 14), MIDDLE = near('middle', () => ({ x: lift('Hollis Gondola').mid[0], z: lift('Hollis Gondola').mid[1] }), 0, 20, offDeck);
const DEPOT = { cheese: 'Cheese Depot', noodle: 'Noodle Depot', rock: 'Rock Depot', fog: 'Fog Depot', gnome: 'Gnome Depot' };
const BIG = MAPS.fourwinds.name, FIRST = MAPS.tutorial.name;
// The Bay Drawbridge is trail work in every game here (trailwork.js 'draw'); freed that way, its order has less to do.
const freed = s => !!trailState(s).drawn?.includes(0);
const barriers = () => posts(DRAWS[0]);

// A piece of the clock: the face that looks its way starts once it is up there, and runs a little wrong (repairMesh.js draws the four). It goes
// to town in Bev's van, from the very place you got it (`from`): each was once a ride of five to nine minutes back to the tower. Passing the tower you
// can still take it up yourself.
const fit = (part, label, from, head, say) => ({ goal: `Send ${part} to the clock tower with Bev`, label, head, say, then: (s, p, ev) => ev.push({ kind: 'clunk' }),
  ends: () => [{ x: from().x, z: from().z, stand: from().stand, r: 6, label: `load ${part} into Bev’s van` }, { ...TOWER(), r: 6, job: J(4, 'Climbing two hundred and twelve steps', 'hand') }], job: J(3, 'Tying it down', 'hand') });

const ORDERS = !HERE ? [] : [
  // ---- North ----
  north({ id: 'rack', name: 'The Nordkette Rack Railway', pay: 8, on: 'The rack railway: bikes, cheese and cows, up to the Alm',
    say: `Rack, north. Pinion: smooth. It should not be smooth.`,
    list: [
      { goal: 'Look under the train at Alm Halt', where: halt('Alm Halt'), r: 6, label: 'look under the train', head: 'Worn to a coin', say: `It climbs on teeth, this one: a cog under the floor, and a rail like a ladder. The cog has none left. There's grass growing in the luggage end, and a cow who has a ticket.` },
      { goal: 'Ask Resi about a new pinion', where: () => who(RESI), r: 5, label: 'ask Resi for a pinion', who: 'Resi', head: 'Hot enough', say: `The cows go to the high pasture by train. Don't laugh. They did. Now they look up the hill, and then they look at me. A pinion? Hot is easy. Hot enough is thirty years. Sit, eat. Bring me the old one after.` },
      { goal: 'Fit the new pinion, at Alm Halt', where: halt('Alm Halt'), r: 6, need: 'press', label: 'press the new pinion on', kit: 'case', job: J(11, 'Pressing the pinion on'), then: runs('Nordkette Rack Railway'), head: 'It bites', say: `Down a yard, and up a yard, and down a yard. It's remembering which one it likes. The cow stays on.` },
      back(RESI, 'give Resi the old pinion', `Your professor wants a gear. This was one. There, it's one again, it only needed asking. And don't tell him it's a railway part. He'll want to study the railway.`, { goal: 'Take Resi the old pinion', who: 'Resi', then: find('A gear, for the clock', 'Cut from a railway. It has been up a mountain more often than most gears.') }),
      fit('the gear', 'fit the gear', () => who(RESI), 'The north face is running', `A pigeon comes over from Professor Lim, with a note. “Fast! Four minutes fast! This is the best day of my career, and the day's four minutes shorter.”`)],
    page: `Pinion’s going. So is the afternoon. Resi’s cows know the timetable better than I do.`,
    theory: `FOUR MINUTES FAST. The north runs four minutes fast. Four minutes a day, for years. Where's the time going? Up the hill. She's keeping it at the top. There's a lot of it by now. Also, the cats.` }),
  north({ id: 'middle', name: 'The gondola’s middle station', from: 2, pay: 5, on: 'The gondola’s middle station: off half way, on the Höhenweg',
    say: `Gondola, middle. Doors. People would like to get off.`,
    list: [
      { goal: 'Look at the doors of the middle station', where: MIDDLE, r: 7, label: 'try the doors', head: 'Nobody gets off', say: `The cabins come through, slow down, look at you, and go on. Somebody inside waves a sandwich. The cable that opens the doors has been chewed. The teeth marks are quite small and very determined.` },
      { goal: 'Splice the door cable', where: MIDDLE, r: 7, need: 'cable', label: 'splice the door cable', kit: 'case', job: J(9, 'Splicing the cable'), then: runs('Hollis Gondola'), head: 'Ping', say: `The next cabin stops, and the doors open, and six people look at the best trail on the island. Then all six of them look at their sandwiches. It's settled without a word.` }],
    page: `Middle station. Got off. Let three cabins go by on purpose.`,
    theory: `NOBODY GETS OFF. A stop where the doors don't open isn't a stop. It's a VIEWING. Who's being shown what? Also, the cats.` }),
  north({ id: 'lake', name: 'The Spiegelsee Chair', from: 3, pay: 5, on: 'The Spiegelsee Chair: up to the high lake',
    say: `Chair, Spiegelsee. Top of the top. Bring a towel.`,
    list: [
      { goal: 'Look at the motor, at the foot of the Spiegelsee Chair', where: foot('Spiegelsee Chair'), r: 6, label: 'look at the motor', head: 'A bearing', say: `It's worn as smooth as a sucked sweet. There's a new one in a box on the wall. The box says: “For when it goes. — W.” She saw it coming. She just didn't see it hurrying.` },
      { goal: 'Press the new bearing in', where: foot('Spiegelsee Chair'), r: 6, need: 'press', label: 'press the bearing in', kit: 'case', job: J(10, 'Pressing the bearing in'), then: runs('Spiegelsee Chair'), head: 'Up', say: s => has(s, 'rack') ? `The chairs swing off up the hill, and from the high pasture there's a bell for each one.` : `The chairs swing off up the hill, one after another, all of them empty and none of them minding.` },
      { goal: 'Ride the Spiegelsee Chair up', where: top('Spiegelsee Chair'), near: 24 }],
    page: `Lake. Cold. Yes.`,
    theory: `THE LAKE IS AN EYE. A lake above the lifts, flat as glass, pointed straight UP. That's not a lake. That's an eye. Somebody's watching the clouds. Or it's the clouds' eye. I go back and forth. Also, the cats.` }),

  // ---- East ----
  east({ id: 'rope', name: 'The Fox Shrine’s bell rope', pay: 8, on: 'The Fox Shrine’s bell: evening, and everybody knows it',
    say: `Shrine. Rope. Ask first.`,
    list: [
      { goal: 'Look at the bell at the Fox Shrine', where: sight('Fox Shrine'), label: 'look at the rope', head: 'Mostly air', say: `There's about four inches of it you'd trust. The step's been swept. So has the step below it, and there's a very neat row of pine cones, in order of size.` },
      { goal: 'Ask Aiko about the rope', where: () => who(AIKO), r: 5, label: 'ask Aiko', who: 'Aiko', head: 'You asked first', say: `Good. Nobody asks. It's too frayed to pull, so nobody knows it's evening, and the east side stays in. A bell's how a town agrees on something. There's a new rope: my uncle tied it to the gate in the sea, to stop the gate wandering. It isn't going anywhere now. It's old.` },
      { goal: 'Untie the new rope from the Floating Gate', where: sight('Floating Gate', 2, 34), r: 6, label: 'untie the rope', job: J(4, 'Untying it', 'hand'), head: 'A label', say: `PLEASE KEEP HOLD, it says. You coil it up and keep hold. The gate doesn't wander. It looks as if it's thinking about it.` },
      { goal: 'Hang the new rope at the Fox Shrine', where: sight('Fox Shrine'), need: 'cable', label: 'hang the rope', job: J(9, 'Splicing the rope'), then(s, p, ev) { ev.push({ kind: 'ring' }); find('The old bell rope', 'It has rung every hour Aiko has been alive. It can manage one clock.')(s, p, ev); }, head: 'Six, or so', say: `It goes out over the cedars and down to the sea. Doors open, all the way down the hill. You coil up the old rope. It's frayed, not finished.` },
      fit('the old rope', 'hang the bell rope', sight('Fox Shrine'), 'The east face is running', `It's right twice a day, but not the usual two. Professor Lim has fetched a second notebook.`)],
    page: `Rope’s frayed. Rang it anyway. A fox looked at me as if I owed it something. Left a rice ball. We’re square.`,
    theory: `THE FOURTH CANDLE. Candles at the shrine. A circle of stones at the Alm. A fire in the desert. Something at the lighthouse I couldn't get near. Four winds, four rituals. And at every one, cats. Sitting. ATTENDING. I'm not saying satanic. I'm saying there were candles, there was a circle, there were nine cats, and nobody was selling anything.` }),
  east({ id: 'tunnel', name: 'The Shiosai Line’s tunnel lamps', from: 1, pay: 6, on: 'The Shiosai Line: through to the sea, by lamplight',
    say: `Tunnel, east. Lamps: all.`,
    list: [
      { goal: 'Look into it at Shiosai Halt', where: halt('Shiosai Halt'), r: 6, label: 'talk to the driver', kit: 'driver', who: 'The driver', head: 'Seven hundred and thirty-five feet', say: `“I went in on a Monday. It was dark, and it was dark, and then there was the sea. But for a while there I thought, what if this is just what it is now?” He pours you some tea from his flask. “So I stopped.”` },
      { goal: 'Light the lamps, from Shiosai Halt', where: halt('Shiosai Halt'), r: 6, need: 'torch', label: 'go in and light the lamps', kit: 'lamps', job: J(12, 'Lighting the lamps', 'hand'), then: runs('Shiosai Line'), head: 'There’s always one more', say: `You put them so there's always one you can't quite see yet. Then you walk back out by their light, which takes longer than walking in. The driver has his hat on. “I might go slowly, though,” he says.` }],
    page: `Lamps out. Rode through in the dark. Came out at the sea. It’s better that way round, once.`,
    theory: `DARK ON PURPOSE. Why keep a tunnel dark? So nobody counts the DOORS. Also, the cats.` }),
  east({ id: 'tea', name: 'The Kasumi Chair', from: 3, pay: 5, on: `The Kasumi Chair: up to the tea. The spare chairs go to ${MAPS.dropout.name}`,
    say: `Chair, Kasumi. Tea is waiting.`,
    list: [
      { goal: 'Look at the Kasumi Chair, from the bottom', where: foot('Kasumi Chair'), r: 6, label: 'look at the wheel', head: 'Tea', say: `It isn't broken. It's full. Somebody dried tea in the big wheel, because it was warm and went round, and it's been steeping since the last rain. It smells wonderful. It isn't going anywhere.` },
      { goal: 'Take the wheel apart and clean it', where: foot('Kasumi Chair'), r: 6, need: 'spanners', label: 'clean out the wheel', kit: 'case', job: J(10, 'Cleaning out the wheel'), then: runs('Kasumi Chair'), head: 'Four sacks', say: `Four sacks, and a kettle nobody can explain. The chair goes up as quietly as a chair can. It'll smell like that for years.` },
      { goal: 'Ride the Kasumi Chair up', where: top('Kasumi Chair'), near: 24 }],
    page: `Tea at the top. Second cup. The chair can wait. It’s a chair.`,
    theory: `BALLAST. The pickers pick. The tea goes down the hill. Who drinks that much tea? Nobody. It's BALLAST. For what? Something that has to stay down. Also, the cats.` }),

  // ---- South ----
  south({ id: 'mesa', name: 'The Mesa Chair', pay: 8, on: 'The Mesa Chair: up to the rim, with or without a sofa',
    say: `Chair, mesa. Counterweight: absent.`,
    list: [
      { goal: 'Look for the counterweight, at the foot of the Mesa Chair', where: foot('Mesa Chair'), r: 6, label: 'look in the cradle', head: 'Absent', say: `There's a cradle, and a dent in the ground under it as big as a bath, and after that a groove going off down the hill in a very cheerful sort of line. It had a good run. You follow it with your eyes and stop at the sea.` },
      { goal: `Ask Cruz for a stone, at the ${DEPOT.rock}`, where: () => who(CRUZ), r: 5, label: 'ask Cruz for a stone', who: 'Cruz', head: 'Twins', say: `The chair's got no counterweight, so it just sort of sags. We've been carrying the sofa up in pieces. Okay: one for the chair, one for your clock. Same stone, same cut. They're twins. Don't tell them they're being separated.`, then: find('Two stones', 'One for a chair and one for a clock. They are exactly as heavy as they look.') },
      { goal: 'Hang the counterweight, at the foot of the Mesa Chair', where: foot('Mesa Chair'), r: 6, need: 'spanners', label: 'hang the counterweight', kit: 'cradle', job: J(10, 'Hanging the counterweight'), then: runs('Mesa Chair'), head: 'Up go the chairs', say: `The cable lifts its chin. Chair eleven comes round with a sofa cushion on it.` },
      fit('the other stone', 'hang the clock’s weight', foot('Mesa Chair'), 'The south face is running', `It loses. Not much, it just isn't in a hurry. “It's had lunch,” says the Professor's note.`)],
    page: `Counterweight. Cruz asked if he could ride it down. I said no. I asked if I could ride it down. I also said no.`,
    theory: `WHERE DID THE WEIGHT GO. Two tonnes of stone doesn't wander off. Unless it was never stone. Unless it HATCHED. Also, the cats.` }),
  south({ id: 'trestle', name: 'The Hoodoo Line’s trestle', from: 1, pay: 6, on: `The Hoodoo Line: all the way over, and on to ${MAPS.harvard.name}`,
    say: `Trestle, south. One span. Mind the edge.`,
    list: [
      { goal: 'Look up at the trestle, where it crosses the Arroyo', where: PIER, r: 6, label: 'look up', head: 'One span short', say: `The rails go all the way over. The part you'd stand on doesn't. You can see a nice bit of sky through it, just the size of a train.` },
      { goal: 'Look for planks at the Late Freight', where: sight('Late Freight'), label: 'load up the planks', job: J(5, 'Loading planks', 'hand'), head: 'It got here in the end', say: `It's been waiting on its bit of rail to be unloaded since the clock stopped. PLANKS, says the label. HOODOO. URGENT. You sign for them.` },
      { goal: 'Deck the span', where: PIER, r: 6, need: 'spanners', label: 'carry the planks out and bolt them down', job: J(12, 'Decking the span'), then: runs('Hoodoo Line'), head: 'All the way over', say: `You walk to the middle and back, to be sure. Then you walk to the middle and stand there for a bit, and that isn't to be sure.` }],
    page: `One span short. Sat on the end with my legs over. Counted arches. Eleven. One of them may have been a cloud.`,
    theory: `ONE SPAN SHORT. Eleven arches out there. I counted twelve yesterday. One of them MOVED. Also, the cats.` }),
  south({ id: 'pump', name: 'The Hidden Oasis windpump', from: 3, pay: 5, on: 'The oasis pump: green round the pool by morning',
    say: `Pump, oasis. If you can find it.`,
    list: [
      { goal: 'Look for the pump by the Hidden Oasis', where: OASIS, r: 7, label: 'work the handle', head: 'It breathes in', say: `You pump, and it takes a long breath, and holds it. Nothing. A frog comes out of the spout to see who's asking. It wants a washer: leather, about so big.` },
      { goal: 'Look for leather on the Borax Wagon', where: sight('Borax Wagon'), label: 'cut a washer from the old harness', job: J(4, 'Cutting a washer', 'hand'), head: 'About so big', say: `Twenty mules pulled this once. There's one strap left, with washers cut out of it already in a neat row. You cut the next one along. There's room for about nine more. That's a hundred years.` },
      { goal: 'Fit the washer', where: OASIS, r: 7, need: 'pipe', label: 'fit the washer', kit: 'pump', job: J(8, 'Fitting the washer'), head: 'It breathes out', say: `Cough. Cough. Then water: brown, then clear, then cold enough to make you say something. The frog goes back up the spout and comes out again, much faster, on purpose.` }],
    page: `Pump. Then the tub. No further entries today.`,
    theory: `GREEN IN A DESERT. What makes a desert green? Rain. Who decides the rain? I'm asking. I'm asking YOU, you've got the work orders. Also, the cats.` }),

  // ---- West ----
  west({ id: 'light', name: 'Point Hollis Light', pay: 8, on: 'Point Hollis Light, and the Headlands Rack Railway',
    say: `Light, west. Lamp, lens. Spare in crate: do not use.`,
    list: [
      { goal: 'Climb Point Hollis Light', where: sight('Point Hollis Light', 3, 22), r: 6, label: 'climb up to the lamp', head: 'Out', say: `The lens is the colour of old tea, and the lamp's out. Down at Driftwood you can see a train sat with its own lamps on, being careful. It won't come round the headland without the light.` },
      { goal: 'Ask Marnie about the light', where: () => who(MARNIE), r: 5, label: 'ask Marnie about the light', who: 'Marnie', head: 'Everyone wants the light', say: s => has(s, 'bay') ? `I want it more. Small boats don't go out without it. The big ones have come in, lovely, and taken my spot on the wall. My father used to do that lens with vinegar and a shirt. Here's the vinegar. It'll have to be your shirt.` : `I want it more. Small boats don't go out without it, and big ones can't get in past the bridge, so it's me and the wall and a lot of weather. My father used to do that lens with vinegar and a shirt. Here's the vinegar. It'll have to be your shirt.` },
      { goal: 'Clean the lens and light the lamp', where: sight('Point Hollis Light', 3, 22), r: 6, need: 'torch', label: 'clean the lens and light the lamp', job: J(11, 'Polishing', 'hand'), then(s, p, ev) { p.runs = ['Headlands Rack Railway']; ev.push({ kind: 'lamp' }); find('The spare lens', 'It was in the crate marked DO NOT USE. Underneath, smaller: UNTIL YOU NEED TO SEE SOMETHING.')(s, p, ev); }, head: 'Once round', say: `It goes out over the bay and comes back. There's a whistle from Driftwood, then again, further off. That's the train, going round the corner. Behind you there's a crate.` },
      fit('the spare lens', 'put the lens in', sight('Point Hollis Light', 3, 22), 'The west face is running', `It's the lens for the lamp behind the faces. The west one lights up, thinks, and starts, going backwards. “Don't touch it!” says the note. The pigeon looks as if it ran.`)],
    page: `Ordered a spare lens. It came. The light works fine. Keeping the spare in its crate. You never know who’ll need to see something.`,
    theory: `THE SPARE. She ordered a second lens for a light that HAD a lens. You get a spare eye when you mean to look at two things. Also, the cats.` }),
  west({ id: 'bay', name: 'The Headlands Bridge', from: 1, pay: 6, on: 'The Headlands Bridge: masts in the harbour',
    say: `Bridge, headlands. Down. Ships waiting. Patiently.`,
    list: [
      { goal: 'See Noor by the Headlands Bridge', where: () => who('noor'), r: 5, label: 'talk to Noor', who: 'Noor', head: s => freed(s) ? 'It moved' : 'It’s only been a while', say: s => freed(s) ? `Was that you? I had my tea in my hand, and the road stood up. I've been looking at it so long that I haven't packed. It wants a weight on its tail, though, or it'll bounce.` : `I'm off the Annie Lark. That's her, with the window boxes. You're meant to hoot, and it goes up. So we hooted, and then we thought, we'll give it a minute. I've had two birthdays. The radishes are up.` },
      { goal: 'Look for the bridge’s weight at the Oyster Shack', where: sight('Oyster Shack'), r: 6, label: 'borrow the doorstop', job: J(4, 'Lifting with your knees', 'hand'), skip: s => has(s, 'mesa'), head: 'BRIDGE', say: `It's holding the door open, and it has BRIDGE painted on it. “We did wonder,” they say. The door shuts for the first time in years. There's a nice picture on the back of it.` },
      { goal: 'Free the Headlands Bridge', ends: barriers, r: 6, need: 'spanners', skip: freed, label: 'free the bridge', job: J(12, 'Freeing the bridge'), then(s, p, ev) { finishJob(s, { kind: 'draw', i: 0 }); ev.push({ kind: 'clunk' }); }, head: 'The road stands up', say: `Bells, a barrier, and then half the road goes up into the sky with a white line down it. Out on the water somebody drops a watering can.` },
      { goal: 'Hang the weight, at the bridge', ends: barriers, r: 6, label: 'hang the weight', job: J(6, 'Hanging the weight'), head: 'Up, and down again', say: s => has(s, 'mesa') ? `Cruz sent it round, with a note: “This is their cousin.” The bridge comes down as if somebody was putting a baby to bed.` : `It comes down as if somebody was putting a baby to bed. The Annie Lark goes by underneath. They're all waving radishes.` }],
    page: `Bridge up for the schooners. Waved. Whole arm.`,
    theory: `SOMEBODY ELSE IS MARKING BOATS. Two schooners, waiting, years. Same two? I chalked one. Went back. The other one's chalked as well. In a DIFFERENT hand. There's somebody else out here. Also, the cats.` }),
  west({ id: 'ferry', name: 'The Driftwood Ferry’s winch', from: 2, pay: 5, on: 'The ferry’s winch: Driftwood Cay, for an afternoon or longer',
    say: `Ferry, winch. Seized.`,
    list: [
      { goal: 'Look at the winch, at the Driftwood ferry', where: WHARF, r: 7, label: 'look at the winch', kit: 'winch', head: 'It goes if you pull', say: `The ferry still goes. You pull the rope and it goes. But nobody with a hammock, a cooler and four friends is going to pull. The winch has a whole beach in it.` },
      { goal: 'Dig the beach out of it', where: WHARF, r: 7, need: 'spanners', label: 'clean out the winch', job: J(9, 'Cleaning out the winch'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Half a bucket', say: `Sand, a crab, half a lime, sand. The crab waits while you grease it, then has a look, and seems satisfied. By the time you've wiped your hands there's a queue, and it has guitars.` }],
    page: `Winch. Desmond paid in limes.`,
    theory: `CITRUS. Desmond's paid in limes. Desmond PAYS in limes. Limes in, limes out. I don't know what that is, but it's got a name and it isn't “lunch”. Also, the cats.` }),

  // ---- Town ----
  town({ id: 'board', name: 'The departures board', pay: 5, on: `The departures board: it flips. The bottom line says ${MAPS.homespoke.name}`,
    say: `Board, Central. Says SOON.`,
    list: [
      { goal: 'Look at the departures board, at the station', where: STATION_AT, r: 7, label: 'look at the board', head: 'SOON', say: `North: SOON. East: SOON. South: SOON. West: SOON. It isn't wrong. There's a handle to turn the numbers over, and there aren't any numbers.` },
      { goal: 'Ask at the Reading Bench', where: sight('Reading Bench'), label: 'look for the numbers', head: 'Bookmarks', say: `There's a box here of books anybody can borrow. Every one has a bookmark, stiff and black, with a white number on. You leave leaves. They seem to do just as well.` },
      { goal: 'Put the numbers back, at the station', where: STATION_AT, r: 7, need: 'cable', ride: { kind: 'loose', thing: 'numbers', n: 10, goal: 'Take the numbers back to the station: some have got out' }, label: 'mend the board', kit: 'board', job: J(9, 'Threading the numbers', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'It flips', say: `Flap flap flap flap. Four minutes. FOUR MINUTES! Somebody cheers. A small crowd stands and watches it, holding their bags, and lets the train go.` }],
    page: `Board’s stuck. Every line says SOON. Hard to argue with.`,
    theory: `SOON. Every line. SOON. Soon isn't a time. Soon is a PROMISE. Or a warning. Who put it up? It's in her handwriting. I've compared. Also, the cats.` }),
  town({ id: 'gnome', name: 'The Gnome Job', pay: 6, on: 'The gnome, back where he was, more or less',
    say: `Gnome, one, garden, red hat. Property of the Authority. Missing from the Founder's feet. See Professor. The Professor has theories.`,
    list: [
      { goal: 'Ask Professor Lim about the gnome', where: () => who(LIM), r: 5, label: 'ask about the gnome', who: 'Professor Lim', head: 'Three theories', say: `Not the one from the Dean's lawn, that one's a recluse. This was a working gnome. It has gone to the fountain, for the water; to the Mossy Ring, for the company; or to the Tap. I have ranked them by how much I'd like it to be true.` },
      { goal: 'The first theory: the Common Fountain', where: sight('Common Fountain'), label: 'look in the fountain', head: 'Not in the water', say: `Four coins, a duck, and a very small wet footprint that turns out to be the duck's. The duck has seen something. The duck isn't going to talk.` },
      { goal: 'The second theory: the Mossy Ring', where: spot(-340, -93, 3, 20), r: 6, label: 'ask the other gnome', head: 'The recluse', say: `He's there, among the ferns, facing the other way. He's been given a scarf. You ask him. You feel you got as much out of him as anyone would.` },
      { goal: 'The third theory: the Tap', where: TAP, r: 7, label: 'ask at the Tap', who: 'Lefty', head: 'Never had him in', say: `“Little fella, red hat? No. Somebody saw a gnome on the ten past four, sitting up, facing forward. I only pour them. Funny, though. Haven't seen the Colonel in years, either. He'll be somewhere warm that ticks.”` },
      { goal: 'Look at the door of the clock tower', where: TOWER, r: 6, label: 'look at the door', head: 'Ginger', say: `On the hinge: a tuft of ginger hair. On the bottom step: a chip of red paint. You put your ear to the door. It isn't ticking. But something up there is breathing, slowly, and enjoying it.` }],
    page: `Took the gnome for a walk. One of us came back.`,
    theory: `LOOK AT THE HAT. The gnome IS the Chief. Transformed. Same height? No. Same hat? Nearly. Same expression? You never met her. I never met her. So who's to say? Also, the cats.` }),
  town({ id: 'clock', name: 'The Clock', last: true, needs: ['rack', 'rope', 'mesa', 'light', 'gnome'], pay: 20, on: 'The clock: four faces, one time',
    say: `Clock. 4:10. See Professor. The Professor says: four faces, four times, and the pendulum's heavy. He's written “heavy” in the notebook and underlined it. He hasn't gone up to look.`,
    list: [
      { goal: 'Climb the clock tower, all the way up', where: TOWER, r: 6, label: 'climb to the top', job: J(6, 'Climbing the last ladder', 'hand'), head: 'So that’s why', say: `It's warm up here. There's a pendulum as long as a door, and on the pendulum, all of him, asleep, there's the Colonel. He's the size of a suitcase. He has one arm round a gnome.` },
      { goal: 'Ask the Colonel to move', where: TOWER, r: 6, label: 'ask him to move', head: 'He’s thinking about it', say: `He isn't thinking about it. You ask again, nicely. You ask the gnome. A long way down, four faces tell the square four different times, and nobody minds.` },
      { goal: 'Build the Colonel a shelf', where: TOWER, r: 6, need: 'welder', label: 'build a shelf, three feet to the left', job: J(12, 'Building a shelf'), head: 'Three feet to the left', say: `In the sun, with a lip, and room for a gnome. The Colonel doesn't look at it. You go down for the tuning fork. When you come up again he's on it, and he's always been on it, and the pendulum's hanging there as if it isn't sure it's allowed.` },
      { goal: 'Tune the bell', where: TOWER, r: 6, need: 'fork', label: 'tune the bell', job: J(6, 'Tuning the bell'), then: (s, p, ev) => ev.push({ kind: 'ring' }), head: 'A fog wants an A', say: `You tap the fork and you tap the bell and you file off a very little, and they agree. The clock still isn't going. It's all there, it's all perfect. You look at it for a while. The Colonel looks at it for a while. It must be something very clever.` },
      back(LIM, 'ask Professor Lim', `Not going? Did you wind it? No. No, nor did I. Eleven years. One doesn't poke the subject. There's a key, it's on the nail by the door. I always thought it was for the door. It doesn't go in the clock, by the way. It goes in the pavement. There's a little brass hole, and then one goes round. My predecessor had a pony.`, { goal: 'Ask Professor Lim why it won’t go', who: 'Professor Lim', then: find('The key', 'It was on the nail. It has always been on the nail.') }),
      { goal: 'Put the key in the little brass hole, by the tower door', where: TOWER, r: 6, label: 'turn the key', job: J(2, 'It turns by itself', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'And then one goes round', say: `Something lets go, under the square. It's like the moment before a merry-go-round starts. There's a line worn in the paving. It goes off round the block, and comes back the other side. You'd taken it for a drain.` },
      { goal: 'Wind the clock', where: TOWER, ride: { kind: 'round', thing: 'clock', at: () => ({ x: HALL[0], z: HALL[1] }), r: [8, 80], turns: 2, goal: 'Wind the clock: ride round the tower' }, then: (s, p, ev) => ev.push({ kind: 'ring' }, { kind: 'clunk' }), head: 'Eleven past four', say: `It takes one tick to think about it. Then another, for company. All over the square people have stopped and are looking up. Somebody checks their wrist. Somebody laughs. Then they all go off to be somewhere.` }],
    page: `Clock’s stopped. Went up. There’s a cat on the pendulum the size of a suitcase. Asked him to move. He didn’t. Left him my gnome for company. 4:10. Clocking out.`,
    theory: `THE 4:11. The 4:10's a decoy. Too obvious. Doors open, badge on the seat, everybody claps. The REAL train's the 4:11. I'll be on the platform.` }),
];

// ---- Who moves ----
const LOOK = {
  gordie: [0xe8762c, 0xf0ead8, 0xe8b890, 0xc9a14a, 0x2f7a4a], noriko: [0x5b7a94, 0x2c3034, 0xf0c8a0, 0x9c9c98, 0xf0e6cc], hana: [0xc8553d, 0x2c3034, 0xf0c8a0, 0x1c1410, 0xf2efe6],
  basil: [0x4a3a5a, 0x33363c, 0xe0ac80, 0x5a4632, 0x8c3b2e], cleo: [0x2c3f6a, 0x2c3034, 0x9a6a48, 0x1c1410, 0xd9a03a], isla: [0x3f8f8a, 0x4a4a42, 0xe8b890, 0x8c3b2e, 0xf2c531], noor: [0x24405a, 0xc9b48a, 0xb07850, 0x1c1410, 0xf0e6cc],
};
const asked = (s, id) => !!s.side?.done?.includes(id);
const CAST = !HERE ? [] : [
  { id: 'gordie', name: 'Gordie', look: LOOK.gordie, home: s => (asked(s, 'champ') ? near('gordietee', () => ({ x: 240, z: -320 }), 3, 22) : sight('Heustadl', 3, 14))(), line: s => asked(s, 'champ') ? 'I’ll give you a game. I’ll go easy. I can’t, actually. I don’t know how.' : 'Morning. Is it morning? I won. I want that noted. I don’t know where this is, but I won.', about: `You came from ${FIRST}? I might have played there. I might have won there. You’re great. You’re all great.` },
  { id: 'basil', name: 'Basil', look: LOOK.basil, home: near('basil', () => sight('Red Rock Drive-In', 3, 24)(), 3, 18), line: s => asked(s, 'stunt') ? 'You’re in it for a second and a half. People have started waving back.' : 'It’s starting soon. It’s always starting soon. That’s my favourite part.', about: 'Do I ever watch anything else? I watch the people watching it. That’s a different film every night.' },
  // Hoodoo Halt's announcer (Finn, 2026-12-22: "when you get off the train in hoodoo, it's so empty"): the first face there, and she points you to town.
  { id: 'cleo', name: 'Cleo', look: LOOK.cleo, home: near('cleo', () => ({ x: 431, z: 1355.5 }), 0, 8), line: s => !s.work?.met ? 'You’ll want town. North, and mostly down. Professor Lim’s by the man on the high wheel, with a list. Have a cold drink first. One each.'
    : has(s, 'clock') ? 'The train now arriving is on time. I’ve waited years to say that. I had to sit down.' : has(s, 'trestle') ? 'The train now arriving... is arriving! Did you hear that? I got to do the whole sentence.' : 'The next train is. That’s as far as it goes. I’ve got the rest ready.',
    about: 'I do the announcements. There’s not been much to announce, so I do the lizards. “The lizard now on platform one.” There’s only platform one.' },
  { id: 'noor', name: 'Noor', look: LOOK.noor, home: near('noor', () => barriers()[0], 5, 26), line: s => has(s, 'bay') ? 'I’ve been through it four times now. I didn’t need to go anywhere. I just hoot.' : 'I’m not cross with it. You can’t be cross with a bridge. It’s only holding on.' },
];
const NEW = (id, name, line) => ({ name, look: LOOK[id], line });
const MOVES = !HERE ? [] : [
  { order: 'rack', who: RESI, spot: beside(() => halt('Alm Halt')(), 'pasture', 40, 95), line: 'Resi took the cows up to the high pasture on the first train.', leaves: 'cheese', litter: [['bar', 1.6, 0.9], ['bottle', -1.4, 1.5]],
    ask: { id: 'champ', goal: 'Find out where the champion belongs', pay: 6,
      say: `Hear the bells? That's all of them. I haven't heard all of them at once in years. Now: there's a man asleep in the hay hut, with a trophy. He says he won something. He can't say where. Find out where he belongs.`,
      steps: [back('gordie', 'wake the champion', `There was a putt. Forty feet. Chains. Then a party. Then a gondola, I think. Then a cow. That's all I've got. I put the lid of the trophy somewhere high, so I'd remember. I'd start there.`, { who: 'Gordie', head: 'I won' }),
        { where: sight('Nordspitz Gipfelkreuz'), label: 'take down the lid', head: 'Somewhere high', say: 'It’s on the arm of the summit cross, with rain in it, and a small flower. Scratched inside: HOLLIS OPEN. HOLE NINE. YOU LEFT YOUR SHOE.' },
        { where: near('hollistee', () => ({ x: 240, z: -320 }), 1, 20), r: 6, label: 'look for a shoe', head: 'Hole nine', say: 'One shoe, by the basket, and beside it in the grass the shape of somebody lying down very happily. You send word up the mountain. The answer comes back by cow: ON MY WAY. SAVE MY SPOT.' }] } },
  { order: 'middle', who: 'isla', new: NEW('isla', 'Isla', 'It’s Kai’s bench. He says so every day. Then he budges up.'), spot: beside(() => MIDDLE(), 'isla', 5, 30), line: 'The lunch crowd got off at the middle station, and stayed.', leaves: 'picnic', litter: [['bar', 1.5, 1.1], ['bar', -1.2, 1.2]],
    ask: { id: 'balcony', goal: 'Ride out along the Höhenweg and sign the summit book', pay: 5,
      say: `Six of us! On Kai's bench! He thinks it's wonderful, he's furious. There's a tin at the far end of the Höhenweg with a book in it. He's signed it forty times. Would you go and sign it? No racing. I just want him to see another name.`,
      steps: [{ where: spot(-102, -720, 1, 16), r: 6, label: 'sign the book in the tin', job: J(2, 'Signing', 'hand'), head: 'Kai, Kai, Kai, Kai', say: 'Forty of them, each with a time. You put your name, and where it says TIME you put: lunch.' }, back('isla', 'tell Isla', `He'll be up there within the hour. He won't be cross. He'll sign it again, and he'll stop to read yours, and then he'll look up, and there's a lake.`)] } },
  { order: 'lake', who: 'priya', spot: beside(() => ({ x: -359, z: -1050 }), 'priya', 3, 40), line: 'Priya and the cold water club went up to the Spiegelsee with a kettle.', leaves: 'towel', litter: [['bar', 1.4, 0.9]],
    ask: { id: 'coldwater', goal: 'Catch a fish, for the cold water club’s breakfast', pay: 4, count: 'fishing',
      say: `Don't put a toe in. If you put a toe in you'll never do it. In, shout, out, tea. That's the whole club. Resi came once. She said “good”, and left. We've a kettle and a pan and nothing for the pan. If you were to catch something, anywhere, we'd make you a member.` } },
  { order: 'rope', who: AIKO, spot: beside(() => CHERRY(), 'aiko', 0, 20), line: 'Aiko rang six, and the east side came out and sat under the cherry trees.', leaves: 'lanterns', litter: [['bar', 1.6, 0.8], ['soda', -1.5, 1.1]],
    ask: { id: 'foxtrade', goal: 'Get Aiko’s bowl back from the fox, fair and square', pay: 5,
      say: `I rang six. It may have been half past five. Everybody came out anyway. That's what six is. Now, the fox took the offering bowl and left a pine cone. That's a trade. He thinks it's fair. Find out what he wants for the bowl. It'll be something odd.`,
      steps: [{ where: sight('Fox Shrine'), label: 'look at what he’s got', head: 'In order of size', say: 'One sandal. A tennis ball. Four left socks, a harmonica, the bowl. There’s a gap on the end about as big as a bun. Nobody’s here.' },
        { where: sight('Senbon Torii', 2, 18), r: 6, label: 'look for something odd', head: 'A right sock', say: 'Under the last gate, washed and folded. He’s been one short. You count the gates on the way back. Nine. Or ten.' },
        { where: sight('Fox Shrine'), label: 'make the trade', job: J(3, 'Trading', 'hand'), head: 'Fair’s fair', say: 'You put the sock down and take the bowl. When you look back from the path the sock has gone, and there’s a pine cone. That’s change.' },
        back(AIKO, 'give Aiko her bowl', `And a pine cone? Hm. He's never given change before. We still aren't speaking. But I'll sweep his step first tomorrow. He needn't know why.`)] } },
  { order: 'tunnel', who: 'hana', new: NEW('hana', 'Hana', 'One size. One broth. Sit. The sign says Noodle Depot. It’s a cart. I liked the word.'), spot: beside(() => sight('Floating Gate', 2, 34)(), 'hana', 5, 40), line: 'Hana took the noodle cart through the tunnel, and set up on the sand.', leaves: 'kettle', litter: [['bar', -1.5, 0.8], ['soda', 1.4, 1.3]],
    ask: { id: 'lowtide', goal: 'Take a bowl of noodles to the Moon-viewing Bench, and sit a while', pay: 5,
      say: `First bowl on the sand in years. A crab watched me the whole time. He's a regular now. There's a woman who used to come every evening and look at the gate. She'd sit on the Moon-viewing Bench and never come down. She's late. Would you take this up, and sit there till she comes? It's rude to leave a bowl alone.`,
      steps: [{ where: sight('Moon-viewing Bench', 1.4, 12), label: 'set the bowl down', head: 'Still hot', say: 'You put the bowl on the end of the bench, with the chopsticks across it. Now all there is to do is sit.' }, { where: sight('Moon-viewing Bench', 1.4, 12), sit: true, who: '', head: 'Taken', say: 'The sea goes in and out. After a while you notice you’ve been breathing along. When you look round the bowl is empty, and somebody small in a big coat is half way across the sand to the gate.' }] } },
  { order: 'tea', who: 'noriko', new: NEW('noriko', 'Noriko', 'Two leaves and a bud. That’s the whole job. The view’s extra.'), spot: beside(() => top('Kasumi Chair')(), 'noriko', 4, 26), line: 'Noriko and the pickers rode up to the tea, and left their baskets on the rows.', leaves: 'crates', litter: [['bottle', 1.4, 1.0]],
    ask: { id: 'firstflush', goal: 'Take the first tea down to Momiji without bruising it', pay: 5,
      say: `The first tea of the year! It wants to be down the hill before it notices it's been picked. Take it gently. If you hit a bump, apologise. They're waiting at the corner stores in Momiji with the water on.`,
      steps: [{ where: spot(871, 60, 4, 22), r: 7, ride: { kind: 'full', thing: 'tea', goal: 'Take the first tea down to Momiji, gently' }, label: 'hand over the tea', head: 'The first tea', say: (s, p) => poured(p, '“It doesn’t know,” they say, sniffing it. They’re whispering. “It thinks it’s still on the hill.” They pour the water very quietly.', 'Only a little bruised. “On one side,” they say, sniffing it. “You said sorry, though. You can taste it.”', '“Ah,” they say, sniffing it. “It’s had an adventure.” They get out a different pot, a brown one, with a chip. “This is the one for those.”') }] } },
  { order: 'mesa', who: CRUZ, spot: beside(() => ({ x: 387, z: 782 }), 'cruzrim', 5, 24), line: 'Cruz got the sofa up to the rim of the Halfpipe.', leaves: 'sofa', litter: [['can', 1.9, 1.2], ['can', -1.8, 1.3], ['bar', 0.5, 1.9]],
    ask: { id: 'stunt', goal: 'Be Cruz’s stunt double', pay: 6,
      say: `Six runs before lunch. SIX. I used to get one and a nap. Listen, the film needs one shot. Me, off the lip, into the sunset. I can't do it and film it. You're about my height. From far away. In a helmet. The camera's down there already, it's always on. Just go past looking like it's nothing.`,
      steps: [{ where: RIM, r: 7, label: 'go past the camera', job: J(3, 'Looking like it’s nothing', 'hand'), head: 'Cut', say: '“That’s the one!” shouts Cruz. “You looked at the wrong place! Everybody does, it’s perfect.” It wasn’t much of a jump. It’ll be a big one by tonight.' },
        { where: () => who('basil'), r: 5, label: 'give Basil the reel', who: 'Basil', head: 'So that’s how', say: 'The Drive-In’s only ever had the one film. There’s a bit missing in the middle, and everybody goes quiet at the place where it isn’t. Reel three, he rides up to the edge. Reel five, he’s got a different hat on. And now... oh. It’s you, for a second, waving. I’d never have guessed.' }] } },
  { order: 'trestle', who: 'theo', spot: beside(() => halt('Hoodoo Halt')(), 'theo', 5, 30), line: 'Theo brought the town kids out to Hoodoo Halt on the first train.', leaves: 'pedals', litter: [['soda', 1.5, 0.9], ['soda', -1.3, 1.2], ['bar', 0.3, 1.8]],
    ask: { id: 'arches', goal: 'Draw three arches for a school project', pay: 6,
      say: `I said I'd bring them to look at rocks. They've looked at the rocks. They're selling each other lemonade now, and I think somebody's in debt. One of them's got a project: three arches, drawn from life. She's nine and she's delegated it. Would you? She says make them look like they mean it.`,
      steps: [{ where: sight('Keyhole Arch', 2, 20), r: 6, label: 'draw the arch', job: J(3, 'Drawing', 'hand'), head: 'One', say: 'It comes out more like a doughnut. It’s a good doughnut.' }, { where: spot(389, 780, 2, 20), r: 6, label: 'draw the arch', job: J(3, 'Drawing', 'hand'), head: 'Two', say: 'You leave the sky in the middle blank, and it’s the best bit.' }, { where: sight('Coyote’s Window', 2, 24), r: 6, label: 'draw the arch', job: J(3, 'Drawing', 'hand'), head: 'Three', say: 'You draw it twice, because the first time you were only looking.' }, back('theo', 'hand in the arches', `“Again, but mean it.” No, she's joking, she likes them. She's putting her name on them. I'd let her. She's going places.`)] } },
  { order: 'pump', who: 'arlo', spot: beside(() => sight('Hot Spring Tub', 2, 24)(), 'arlo', 3, 24), line: 'Arlo has been at the hot spring since the pump came on.', leaves: 'jar', litter: [['bottle', 1.4, 0.9], ['can', -1.2, 1.3]],
    ask: { id: 'opener', goal: 'Fetch the one thing the soakers forgot', pay: 4,
      say: `We thought of everything. Towels, a cooler, a hat for the frog. There's eleven of us and twenty bottles, and nobody's brought an opener. We've been looking at them for an hour. It's been quite peaceful. There'll be one at the trading post, on a string.`,
      steps: [{ where: spot(181, 922, 5, 26), r: 7, label: 'borrow the bottle opener', head: 'On a string', say: 'It’s on a string. The string’s nailed to the counter. They think about it, and give you the counter’s nail as well.' }, back('arlo', 'hand over the opener', `Pssht! Listen to that. That's the sound of a plan coming together. Get in. Somebody move the frog.`)] } },
  { order: 'light', who: MARNIE, spot: Y(near('marnie', () => WHARF(), 7, 26)), line: 'Marnie counted eleven boats out this morning, and she’ll count them in.', leaves: 'nets', litter: [['can', -1.5, 0.8], ['bar', 1.4, 1.3]],
    ask: { id: 'fogday', goal: 'Go up to the Fog Ridge Lookout for Marnie, and sit', pay: 5,
      say: `Eleven boats out. That's what the light's for, really. Counting. Now, there's days the fog sits in the bay and the ridge stands clear of it, like an island with nobody on. My father used to go up. Go up. Don't take anything. Just go up, and sit, and come and tell me.`,
      steps: [{ where: spot(-767, -277, 3, 24), sit: true, who: '', head: 'Up here', say: 'You can see where everything is, and none of it wants you for anything.' }, back(MARNIE, 'tell Marnie about it', `The top of the light sticking up, and nothing under it? Yes. That's how he said it. Well. That's the nets done. I might leave them done, tomorrow.`)] } },
  { order: 'bay', who: 'noor', spot: beside(() => spot(-1322, -292, 6, 30)(), 'noorbar', 3, 24), line: 'The Annie Lark is tied up at Desmond’s, and Noor is paying in radishes.', leaves: 'kegs', litter: [['can', 1.5, -0.7], ['bar', -1.4, 0.9]],
    ask: { id: 'pilot', goal: 'Ring the other schooner in, on the Fog Bell', pay: 5,
      say: `Dry land. It doesn't do much, does it? There's only one of us in, mind. The Second Wind's still out there. They don't believe the bridge opens. They think it's a trick of the light. Go up to the Fog Bell and ring them in, would you? One for “slow down”. Two for “really”.`,
      steps: [{ where: sight('Fog Bell'), label: 'ring the bell, twice', job: J(2, 'Ringing', 'hand'), then: (s, ev) => ev.push({ kind: 'ring' }), head: 'Really', say: 'Nothing, for a while. Then, out in the bay, a hoot, and the bridge goes up, and there’s the sound of a lot of people being right about something.' }] } },
  { order: 'ferry', who: 'ines', spot: beside(() => ({ x: -1290, z: 600 }), 'ines', 6, 40), line: 'Ines went over to Driftwood Cay with the campers, and hasn’t come back.', leaves: 'fire', litter: [['bottle', 1.5, 0.8], ['can', -1.5, 0.9], ['bar', 0.4, 1.9]],
    ask: { id: 'limes', goal: 'Bring ice and limes over from Desmond’s Beach Bar', pay: 5,
      say: `Welcome to Desmond's Other Bar. It's a cooler and a plank. It's the better bar, don't tell the first one. I'm minding it, it's his day off, he's in that hammock. We're out of ice, and we've one lime, and people have started looking at it. There's more at the Beach Bar. Before either one gives up.`,
      steps: [{ where: spot(-1372, -299, 5, 26), r: 7, label: 'load up the ice and limes', head: 'Hurry, he says, lying down', say: 'It’s all in a sack by the door, with a note: “Take the bike path. The ice likes shade.”' }, back('ines', 'hand over the ice', `Still square! The ice, I mean. You're a professional. First one's on the winch.`)] } },
  { order: 'board', who: 'pete', spot: beside(() => STATION_AT(), 'pete', 5, 26), line: 'Pete stood and watched the board flip till lunch.', leaves: 'chairs', litter: [['bar', 1.3, 0.8]],
    ask: { id: 'rush', goal: 'Take three parcels, to three winds', pay: 7,
      say: `It flips! I came to catch a train, and I've watched eleven of them go. Jules has gone off with one parcel and left me three. I had them just here. Here they are! I'd only lose them. North, east and south: any way you like. Train, bike, both.`,
      steps: [{ where: halt('Alm Halt'), r: 7, label: 'leave the first parcel', head: 'North', say: 'For Resi. It moos a little when you put it down. It’s only a tin.' }, { where: halt('Shiosai Halt'), r: 7, label: 'leave the second parcel', head: 'East', say: 'It just says “H.”, and it smells of oysters, and under that: “What’s she like? No. Don’t.”' }, { where: halt('Hoodoo Halt'), r: 7, label: 'leave the third parcel', head: 'South', say: 'For Cruz: one phone charger. URGENT. ART.' }] } },
  { order: 'gnome', who: LIM, spot: beside(() => TOWER(), 'limchair', 4, 20), line: 'Professor Lim has moved a chair to where two faces of the clock can be seen at once.', leaves: 'reading', litter: [['bar', 1.3, 0.8]],
    ask: { id: 'righthalf', goal: 'Find the other half of Professor Lim’s book', pay: 5,
      say: `I've been at the book since breakfast, and I've made a discovery. I've written the wrong half. It begins in the middle. I did the beginning once, on the backs of beer mats, and I believe I left it at the Tap. Or I imagined it. Both would explain the handwriting.`,
      steps: [{ where: TAP, r: 7, label: 'ask at the Tap for the beer mats', who: 'Lefty', head: 'Forty-one beer mats', say: '“These? We’ve been reading them out on Tuesdays. It’s very good. We don’t know how it ends.”' }, back(LIM, 'give the Professor the beginning', `“Chapter one. It was ten past four.” Oh, that is good. Who wrote that? No, don't tell me. They want the end at the Tap? On Tuesdays? I'd better go and read it to them. I'd better go and find out.`)] } },
  { order: 'clock', who: 'rosa', spot: beside(() => FOUNDER(), 'rosa', 5, 24), line: 'There was a market in Hollis Square at noon. There’s a noon.', leaves: 'loaves', litter: [['bar', 1.6, 0.8], ['bar', -1.5, 1.1]],
    ask: { id: 'ontime', goal: 'Meet somebody, and be exactly as late as you like', pay: 4, count: 'hangout',
      say: `I said noon. I said it out loud to people, and they CAME. There's group rides going on the hour, because there's an hour. Everybody's so pleased they've started being late, to see what it's like. Go and meet somebody. Anybody. Say a time. It's lovely.` } },
];

// ---- Their hours ---- (as firstday.js says)
const day = h => h >= 9 && h < 16.5, evening = h => h >= 16.5 && h < 23, early = h => h >= 5 && h < 9, wet = (h, rain) => rain;
let spots = 0;
const close = (f, r0, r1 = r0 + 9) => { const k = `hours${spots++}`; return s => { const q = f(s); return q ? near(k, () => Array.isArray(q) ? { x: q[0], z: q[1] } : q, r0, r1)().stand : null; }; };
const visit = (order, r0) => close(s => s.work.came?.[order], r0);
const HOURS = {
  [RESI]: { home: [`Liesl first, or nobody. She knows her place. It's first.`, `Watch the Grat. When it goes pink we stop working. That's the only clock up here.`, `Kai rides up here for lunch and leaves before the washing-up. Every time. I respect the planning.`],
    places: [{ id: 'lake', needs: 'lake', when: early, spot: visit('lake', 3), say: [`I swam. Once. It was cold. I'm glad I know.`] }, { id: 'halt', when: wet, spot: close(() => halt('Alm Halt')(), 4), say: [`Good. Rain. The cheese likes me down here. Smell that. That one's yours in a year.`] }] },
  [AIKO]: { home: [`The lanterns are for the walk home. The stalls are so nobody goes home.`, `The professor comes for tea and asks what time I make it. I say now. He writes it down.`],
    places: [{ id: 'beach', needs: 'tunnel', when: early, spot: visit('tunnel', 3.4), say: [`I went to the beach. I walked out to the gate at low tide. I'd forgotten it was that size.`] }, { id: 'tea', when: wet, spot: close(() => spot(866, 66)(), 4, 22), say: [`Leave the door. The rain's a guest.`] }] },
  [CRUZ]: { home: [`Drop in. Don't think. No, think a little. Think on the way down.`, `Best seat in the south. Don't ask how it got here. We're not sure it's ours.`, `Brakes are just doubt with cables.`],
    places: [{ id: 'film', when: h => h >= 19 && h < 23, spot: close(() => who('basil'), 3), say: [`Shh. This is where my rock comes in.`] }, { id: 'yard', when: wet, spot: close(() => YARD(), 2, 24), say: [`Rain on slickrock. You know what that is? A day off. Nature's rest day.`] }] },
  [MARNIE]: { home: [`Fog's in. It'll go at ten, or it won't.`, `Six for a cap. No lemon. Lemon's for when you've something to hide.`, `There's broth on the last train with my name on it. I've never met her. Don't want to spoil it.`],
    places: [{ id: 'light', when: evening, spot: close(() => sight('Point Hollis Light', 3, 22)(), 4), say: [`Ten. Eleven. There. That's everybody in. You can go home now too, if you like.`] }] },
  [LIM]: { home: [`Two hundred and twelve steps. I count them daily. It's the only reliable number in town.`, `He says the cats stopped the clock. I've told Murph, at length, that it's mechanical. Now it's “mechanical cats”.`],
    places: [{ id: 'tap', when: evening, spot: close(() => TAP(), 3), say: [`Lefty closes when the clock says. I have never once been asked to leave.`, `They asked a question at the end of the reading. It was “Is there any more?” I've never been asked that at the college.`] }] },
  isla: { home: [`Kai says lifts are cheating. He's on this one for research.`, `Somebody's written their lunch time on the wall. Fifty-one minutes. It's the one to beat.`],
    places: [{ id: 'alm', needs: 'rack', when: evening, spot: visit('rack', 3), say: [`Resi says anyone who gets up here can eat. I washed up. She stood and watched me do it.`] }] },
  priya: { home: [`I went in as one person and I came out as soup. Cold soup.`, `There's an echo. It answers a beat late. We think it's thinking.`],
    places: [{ id: 'cherry', needs: 'rope', when: day, spot: visit('rope', 3.4), say: [`Aiko's saved me a corner of the blanket. There's always a corner.`] }] },
  hana: { home: [`Eat facing the water. It's in the price.`, `Somebody asked for ketchup once. I remember his face. I remember his bike.`, `Broth started at four. Which four, I don't know. The dark one.`],
    places: [{ id: 'tea', needs: 'tea', when: day, spot: visit('tea', 3.4), say: [`There's tea in the broth now. Don't ask how. Don't tell Aiko.`] }] },
  noriko: { home: [`You can hear the shrine bell from up here. That's when we stop. We used to stop when it got dark, or somebody fell over.`, `This row's mine. That row's my sister's. We don't talk about that row.`],
    places: [{ id: 'cherry', needs: 'rope', when: evening, spot: visit('rope', 5), say: [`I pick tea all day and then I come down here and somebody gives me a cup of tea. I say, ooh, lovely. It is, too.`] }] },
  theo: { home: [`The scoreboard says I owe four lemonades. I've had one.`, `They counted eleven arches from the train. One of them moved, they said. I said, “Did it?” You have to be careful what you say.`],
    places: [{ id: 'sofa', needs: 'mesa', when: evening, spot: visit('mesa', 3.4), say: [`The film crew's nine years old. She says I can carry things.`] }] },
  arlo: { home: [`The frog and I take turns with the shade.`, `Your champion comes by some nights. He asked if this was where champions recover. We said anyone can get in. He said, “But still.”`],
    places: [{ id: 'pool', when: early, spot: close(() => OASIS(), 3, 24), say: [`I come over first thing to check it's still there. It's the third morning running. I might start to believe it.`] }] },
  noor: { home: [`Swapped forty radishes for a ship's cat. It won't get on the ship.`, `I keep waking up thinking we're waiting for something. Then I remember, and I go back to sleep.`],
    places: [{ id: 'bridge', when: early, spot: close(() => barriers()[1], 6, 28), say: [`I come up in the mornings to say hello to it. You can't look at a thing for two years and then not visit.`] }] },
  ines: { home: [`The last ferry's whenever you stop asking about it.`, `Nothing good ever started with somebody putting their shoes ON. That's Desmond's. He says it every time I put my shoes on.`],
    places: [{ id: 'harbour', needs: 'light', when: day, spot: visit('light', 4), say: [`I said I'd help Marnie count. She counts. I say “yes”.`] }] },
  pete: { home: [`Thirty seconds, that's all I was going to watch. What day is it?`, `I've lost my ticket. It's all right. I wasn't going anywhere.`],
    places: [{ id: 'square', needs: 'clock', when: day, spot: visit('clock', 3.4), say: [`I was on time! For something! I don't know what it was, but there was cake.`] }] },
  rosa: { home: [`Twelve o'clock, and there's bread. That's all a town is, really.`, `Somebody asked me what time we shut. I said, “I'll tell you!” And I DID.`],
    places: [{ id: 'tap', when: evening, spot: close(() => TAP(), 5), say: [`Lefty's had to buy a bell, for closing. He rings it and everybody claps.`] }] },
};

// ---- Small things nobody asks for ----
const pick = (list, n) => list[n % list.length], stand = f => () => { const q = f(); return q && { x: q.x, z: q.z, yaw: q.stand?.[2] ?? 0 }; };
const SMALL = !HERE ? [] : [
  { id: 'colonel', label: 'listen at the clock tower', r: 3, daily: true, ok: (s, fixed) => fixed('clock'), where: stand(near('listen', () => TOWER(), 4, 16)),
    say: n => ['Up in the clock', pick([`Somebody very large, breathing. In time.`, `A thump, a pause, and a clink. He's moved the gnome.`, `Purring. It's making the door hum.`, `Nothing. Then the smallest creak, three feet to the left.`], n)] },
  { id: 'gnomes', prop: 'depot', sign: DEPOT.gnome, label: `look in the ${DEPOT.gnome}`, r: 2.4, daily: true, where: stand(near('gnomes', () => FOUNDER(), 4, 16)),
    say: n => [DEPOT.gnome, pick([`Empty. There's a list of who's out, and where. All of them are out.`, `One small red hat, drying.`, `A note: “Gone fishing.” Another note: “Same.”`, `There's a gnome in it! No. It's gone. You blinked.`], n)] },
  { id: 'rocks', prop: 'depot', sign: DEPOT.rock, label: `look in the ${DEPOT.rock}`, r: 2.4, where: stand(near('rocks', () => YARD(), 4, 18)),
    say: n => [DEPOT.rock, pick([`Rocks. Take one, leave one.`, `Somebody has left a better one than they took. You can tell. It's in the middle.`, `The same rocks. One of them's been turned round, so it can see.`, `A label on the smallest: MEDIUM.`], n)] },
  { id: 'fogshop', prop: 'depot', sign: DEPOT.fog, label: `try the ${DEPOT.fog}`, r: 2.4, where: stand(near('fogshop', () => sight('Fog Bell')(), 5, 22)),
    say: n => [DEPOT.fog, pick([`CLOSED, says the sign, WHILE CLEAR.`, `You can hear somebody moving about in there. “Is it thick yet?” they say. You say not really. “Then we've nothing in.”`, `The shelves are empty, and slightly damp.`, `OPEN. There's a bag on the counter with your name on. It weighs nothing. You carry it out very carefully.`], n)] },
  { id: 'swing', label: 'have a go on the swing', r: 3, where: stand(near('swing', () => PIER(), 3, 16)),
    say: n => ['The swing', pick([`Out over the arroyo, and back, and out. A train goes over your head. You both wave.`, `If you lean right back, the desert's the sky.`, `You were only going to have one go.`, `Somebody has raised it by a link. For taller people, or for more of it.`], n)] },
  { id: 'camera', label: 'wave at the camera', r: 3, ok: (s, fixed) => fixed('mesa'), where: stand(near('camera', () => RIM(), 5, 20)),
    say: n => ['Rolling', pick([`It's still running. You wave. That'll be in it now.`, `You do it again, but as if you hadn't seen it.`, `There's a lizard on it. The lizard's in most of it, from this side.`, `You bow. You're not sure why. It felt like the end of a scene.`], n)] },
  { id: 'offer', label: 'leave something for the fox', r: 3, daily: true, ok: (s, fixed) => fixed('rope'), where: stand(near('offer', () => sight('Fox Shrine')(), 3, 14)),
    say: n => ['The step', pick([`You leave a button. There's a chestnut there. You take the chestnut.`, `Your button has moved up one. It's being kept.`, `You leave the chestnut. There's your button. You both seem to like the button.`, `There's a bus ticket, folded into a very small fox.`], n)] },
];

// Each order's card on the wall, its sentence in the day book and the title of Murph's theory, which is how it starts; and where its page of the logbook is, once the thing works.
const LEAF = { rack: halt('Alm Halt'), middle: MIDDLE, lake: foot('Spiegelsee Chair'), rope: sight('Fox Shrine'), tunnel: halt('Shiosai Halt'), tea: foot('Kasumi Chair'), mesa: foot('Mesa Chair'), trestle: PIER, pump: OASIS,
  light: sight('Point Hollis Light', 3, 22), bay: () => barriers()[0], ferry: WHARF, board: STATION_AT, gnome: FOUNDER, clock: TOWER };
for (const o of ORDERS) { const { look, ...card } = CARDS[o.id]; Object.assign(o, { wall: o.say, pamphlet: o.theory.split('.')[0] }, card, { leaf: { where: LEAF[o.id], label: look } }); }

// Two people talking, when a repair or their hours have put them together: where, or null (PAIRS has what they say).
const at = (s, id) => s.work.now?.[id], here = (s, id, place) => { const n = at(s, id); return n?.id === place ? { x: n.at[0], z: n.at[1] } : null; };
const TOGETHER = {
  cold: s => !at(s, 'priya') && here(s, RESI, 'lake'), six: s => !at(s, AIKO) && here(s, 'priya', 'cherry'), gate: s => !at(s, 'hana') && here(s, AIKO, 'beach'), broth: s => !at(s, 'noriko') && here(s, 'hana', 'tea'),
  reel: s => here(s, CRUZ, 'film'), crew: s => !at(s, CRUZ) && here(s, 'theo', 'sofa'), count: s => !at(s, MARNIE) && here(s, 'ines', 'harbour'), supper: s => !at(s, RESI) && here(s, 'isla', 'alm'),
  noon: s => !at(s, 'rosa') && here(s, 'pete', 'square'), reading: s => at(s, 'rosa')?.id === 'tap' && here(s, LIM, 'tap'),
};

export const THE_CLOCK = {
  lines: LINES, counters: { 0: 'Reg', [world.WORKSHOPS.findIndex(w => w.kind === 'shop')]: 'Vera' }, pairs: PAIRS.map(p => ({ ...p, at: s => TOGETHER[p.id](s) })),
  murph: `Four faces. Four winds. Four o'clock, near enough. You see it now. No? Here.`,
  hours: HOURS, small: SMALL,
  map: 'fourwinds', n: 3, pages: 24, name: 'The Clock', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  lifts: { 'Spiegelsee Chair': 'lake', 'Kasumi Chair': 'tea', 'Mesa Chair': 'mesa' },
  // A lift that goes, but can't be got off half way.
  middle: { 'Hollis Gondola': 'middle' },
  // The Loop Line's railways (railway.js) each order has stopped, till its own step sets them off (`runs`).
  rails: { 'Nordkette Rack Railway': 'rack', 'Shiosai Line': 'tunnel', 'Hoodoo Line': 'trestle', 'Headlands Rack Railway': 'light' },
  // The order that sets each face of the clock going (north, east, south, west), and the one that sets it right.
  faces: ['rack', 'rope', 'mesa', 'light'], clock: 'clock', tower: [62, -38], door: TOWER,
  // You come in high up, off the mountain railway: the island below you, and the town at the bottom of the hill (Finn, 2026-12-22: "start in a
  // place with a bigger hill, and you ride down it and see everything"). The first order suggested is in town too.
  arrive: { from: ['wheelhouse', 'highland', 'bridges'], port: 'Alm Halt', x: 44.6, z: -910.5, heading: -0.05 }, first: 'board',
  letter: { who: 'A letter', chapter: '', goal: 'Island Transit Authority, Head Office', text: `“Dear Tech. You will have noticed the clock.” You look up. It's ten past four. “All the trains take their time from it, and they have rather taken it. Professor Lim is by the statue, and has a key to everything except the answer. No rush. Clearly.” It isn't signed.` },
  meet: { who: '', chapter: 'The Clock', goal: 'Find Professor Lim, by the Founder in Hollis Square', where: () => who(LIM), pay: 10,
    say: `${BIG}. It's the big one: mountains up there, desert down there, sea both sides, and a square in the middle with a clock in it that says ten past four.`,
    then(s, ev) { if (!hasTrade(s, 'fork')) handOver(s, 'fork', ev); ev.push({ kind: 'say', who: 'Professor Lim', chapter: '', goal: 'It’s been ten past four for years', text: `“The Tech! You're just in time, everybody is. Here, a tuning fork. It's for the bell, at the very end, but I'd only lose it. The clock's in pieces, and nobody recalls where. North, I think, and east, south and west. The railways would know. They've stopped too, of course. One was waiting for the others.”` }); } },
  after: !HERE ? [] : [
    ...(STATION ? [{ id: 'platform', who: 'Professor Lim', chapter: 'Eleven past four', goal: 'Go and meet the train', where: () => STATION, near: () => STATION, reach: 7, pay: 20,
      say: `Listen to it! It's telling everybody. There's a train due, you know. There always was. It's on the old timetable, one line, right at the bottom. I'd go down and meet it, if I were you. I don't think it's ever had anybody meet it.`,
      then: s => { s.chapter = 4; } }] : [])],
  last: { who: 'A letter from Hal', chapter: 'Chief', goal: 'Mostly about a kettle', say: `“Dear Chief. That's you. I've written to Head Office, who are me. The kettle here has started whistling a B flat, and Dana says it wants an A. How's the clock? You can see it from the harbour now, on a clear night. We all went down to look. Don't let it hurry you. It can't, if you don't let it. Hal.”` },
  // The 4:10, once you have gone to meet it: it stops (repairMesh.js), its doors open, and this is on the seat.
  train: { stops: true, due: s => (s.work?.end ?? 0) >= 1, who: 'On the seat', goal: 'A badge, and a page', text: 'Nobody gets off. On the seat by the lit window there’s a badge: CHIEF. Under it, a page. “If you’ve got this far you don’t need me. But come and find me anyway. Bring your rod.”' },
  stops: !HERE ? [] : [
    { order: 'rack', n: DEPOT.cheese, gives: 'cheese', where: near('cheesestop', () => halt('Alm Halt')(), 5, 24) },
    { order: 'tunnel', n: DEPOT.noodle, gives: 'udon', where: near('noodlestop', () => sight('Floating Gate', 2, 34)(), 9, 44) },
    { order: 'tea', n: 'The kettle at the top', gives: 'sencha', where: near('teastop', () => top('Kasumi Chair')(), 7, 30) },
    { order: 'trestle', n: 'The lemonade table', gives: 'popsicle', where: near('lemonade', () => halt('Hoodoo Halt')(), 8, 34) },
    { order: 'light', n: 'The oyster stand', gives: 'oysters', where: near('oysterstop', () => WHARF(), 5, 30) },
  ],
};
