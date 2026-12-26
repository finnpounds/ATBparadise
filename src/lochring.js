// Chapter four on Loch Ring (map id highland): four repairs, any order, and a cask (longway.js has what the four islands share; repairs.js
// runs it). The distillery's water wheel, the bothy's stove, a stone that leans, and a bus with nowhere to stop. Each lets somebody go
// somewhere: warm walls for the baker, a night up the hill for the distillers, the ring for Ines, the Games Field for Gus.
// Told as the others are: dry, short, nobody nags. Murph is always wrong and always has one true thing in it; so is Morag. The postcard and
// the believers' lines are the story script's.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { J, handOver, hasTrade } from './workorder.js';
import { near, pin, spot, seen, sight, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick, postcard, giveWing, FORK } from './longway.js';

const HERE = MAP_ID === 'highland', LOCH = MAPS.highland.name;
const RORY = 'sgurr', ISHBEL = 'ardmore', FERGUS = 'achadh', MORVEN = 'kilbrae';   // the locals' ids (localbook.js)
const kit = lender('Morag', 'morag');

const WHEEL = pin(spot(-434.2, 40, 0, 6), () => [-437.1, 40, 2.3]), SLUICE = pin(spot(-398, 97, 0, 16), () => [-395.6, 99.4, 0.3]), CASK = sight('Angels’ Share', 2, 14), RING = sight('Clach an Tursa', 0, 5), SHELTER = sight('Bus Shelter', 2, 14), TABLE = sight('Machair Picnic Table', 2, 14), GAMES = sight('Games Field', 2, 16);
const CORRIE = () => { const b = world.BOTHIES.find(q => q.n === 'Corrie Bothy'); return { x: b.door[0], z: b.door[1] }; }, BOTHY = near('bothy', CORRIE, 1.5, 14);
const BOX = near('box', () => seen('Kilbrae Phone Box'), 1.2, 10);
// A place in the ring of stones at the angle of the one that leans (and `on` round from it), `r` metres out from the middle (longwayMesh.js stands the stone at 6.5 and
// the sheep's post at 9), and where you stand to work on each: by it, not on the slab in the middle.
export const LEANS = 4, inRing = (r, on = 0) => { const q = seen('Clach an Tursa'), t = LEANS / 11 * 6.283 - (q.a ?? 0) + on; return { x: q.x + Math.cos(t) * r, z: q.z + Math.sin(t) * r }; };
const LONE = pin(near('lone', () => inRing(6.5), 1.1, 3), () => { const q = inRing(6.5); return [q.x, q.z, 0.4]; }), POST = pin(near('sheeppost', () => inRing(9), 1.1, 3), () => { const q = inRing(9); return [q.x, q.z]; });
const apart = (id, r) => (x, z) => Math.hypot(who(id).x - x, who(id).z - z) > r;

const ORDERS = !HERE ? [] : [
  kit({ id: 'wheel', name: 'The Distillery Wheel', pay: 8, on: 'The distillery’s wheel, and everything that waits on it',
    say: `Wheel: stopped. Reason: gone out.`,
    list: [
      { goal: 'Look at the water wheel, on the end of the stillhouse', where: WHEEL, r: 5, label: 'look at the wheel', head: 'Dry', say: `Nothing's broken. You go round it twice, looking for the broken thing. There's a trough that brings the water, and there's no water in it. There's a mallard, asleep.` },
      { goal: 'Free the sluice on the River Brae', where: SLUICE, r: 6, need: 'bar', label: 'lever the wedge out', job: J(8, 'Levering the wedge out'), then: (s, p, ev) => { p.wet = true; ev.push({ kind: 'clunk' }); }, head: 'Back in a minute', say: `Somebody shut the gate and knocked a wedge in to hold it. There's chalk on the wedge: BACK IN A MINUTE. It has moss on it. The water goes off down the trough looking for its wheel.` },
      { goal: 'Give the wheel a push', where: WHEEL, r: 5, label: 'give it a push', job: J(6, 'Pushing the wheel', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Round', say: `It thinks about it. A bucket fills, and then the next one, and that's all a water wheel is. The mallard goes by at head height, facing backwards, and gets off where it got on.` }],
    theory: `THE WHEEL. It takes water from the top and puts it at the bottom. Where does it get more? The top. Who's carrying it back UP? Somebody is. At night. In buckets. Also, the cats.` }),

  kit({ id: 'stove', name: 'The Bothy Stove', pay: 8, on: 'The stove at Corrie Bothy, and the one good night’s sleep on the hill',
    say: `Stove, Corrie Bothy: smokes. It isn't meant to join in.`,
    list: [
      { goal: 'Look at the stove in Corrie Bothy', where: BOTHY, r: 5, label: 'look up the flue', head: 'Something in the flue', say: `It lights, and then the whole room is smoke, and you're outside again. You reach up the flue as far as your shoulder. It's round, and heavy, and it has a handle. It's a curling stone.` },
      back(RORY, 'ask Rory about a curling stone', `That's mine! I put it on the chimney to stop the rain. Then it wasn't on the chimney. I've been one short since; we've been using a cheese. Here, I cast you a door for that stove while I was waiting for somebody to need one.`, { goal: 'Ask Rory, by the Balnain Smiddy, about the stone', who: 'Rory', head: 'One short', then: find('A stove door', 'Cast iron, and a thistle on it. It is a bit bigger than it needs to be, like most thistles.') }),
      { goal: 'Hang the new door on the bothy stove', where: BOTHY, r: 5, label: 'hang the stove door', job: J(9, 'Hanging the door'), then: giveWing, head: 'It draws', say: `One match. It takes a breath, all the way up, and then it's a stove. You put the kettle on it because that's what comes next. Outside there's smoke from the chimney, straight up, and half the glen can see that somebody's in. Then you see the bag, on a nail behind the door. It says NOT A TENT, in pencil. There's a note in the pocket: “Down's that way. Say hello to the kites.”` }],
    theory: `NO SMOKE WITHOUT FIRE. They always say it. For years there was smoke, in there, and nobody could get it to light. So what was SMOKING? Think about it. I have. Also, the cats.` }),

  kit({ id: 'stone', name: 'The Eleventh Stone', pay: 9, on: 'Clach an Tursa, all eleven of it',
    say: `Stones: eleven. Upright: ten. Nobody's reported it. It feels rude.`,
    list: [
      { goal: 'Stand in the middle of Clach an Tursa', where: RING, r: 5, label: 'stand in the middle', head: 'Ten of them agree', say: `You can feel it, in the middle. Ten of them are all looking at the same thing. The eleventh's looking at something else. It's only out by a hand. There's wool on it.` },
      back(ISHBEL, 'ask Ishbel about the wool', `Och, that's my girls. It's the only one at the right height. There's a queue, mornings. Four thousand years it stood up to the weather, and then it met Blackface sheep.`, { goal: 'Ask Ishbel, in Ardmore, whose wool it is', who: 'Ishbel', head: 'The right height' }),
      { goal: 'Follow the last sheep in the queue', where: LONE, ride: { kind: 'after', thing: 'sheep', pace: 3.6, gap: 8, top: 7, goal: 'Follow the last sheep in the queue', who: '', lines: ['She looks to see if you’re coming. She has the look of somebody going to the dentist by choice.', 'She stops for a dandelion. It’s a long queue, there’s time.', 'She’s humming, or it’s the hill.'] }, head: 'After you', say: `She goes straight to the eleventh stone, and turns round, and leans. Her eyes close. The stone gives, a hair. You wait your turn. When she's done she walks off without a word, and there's a warm place on the stone the shape of a sheep.` },
      { goal: 'Ease the stone back', where: LONE, r: 5, need: 'bar', label: 'ease it back', job: J(10, 'Easing it, a hair at a time'), then: (s, p, ev) => { p.true = true; ev.push({ kind: 'clunk' }); }, head: 'A hair at a time', say: `A hair, and a hair, and a hair. Then it's in. There's no sound here, but somewhere there's a sound, like a door closing in another house. You look at the shadows. They all point the same way now. They point at the pub.` },
      { goal: 'Put up a post for the sheep', where: POST, r: 5, label: 'knock a post in', job: J(6, 'Knocking a post in'), head: 'The right height', say: `If you only put the stone back you'd be here again in four thousand years. You knock in a good rough post, just outside, at sheep height. There's already somebody behind you, waiting. She has a very patient face.` }],
    theory: `ELEVEN STONES. Who builds with eleven? It's a clock. It's a clock with one missing. What happened to TWELVE? They've hidden lunch. They've hidden lunch for four thousand years. Also, the cats.` }),

  kit({ id: 'bus', name: 'The Bus Stop', pay: 7, on: 'The Thursday bus, which has stopped, at last, in the good way',
    say: `Bus: running. Bus stop: not. It's worse than the other way round.`,
    list: [
      { goal: 'Look at the bus shelter', where: SHELTER, r: 5, label: 'read the timetable', head: 'Thursday', say: `The timetable says THURSDAY. It doesn't say which. There's a bench, a shelter, and a pole with nothing on top, and with nothing on top it isn't a stop, so the bus isn't allowed to. It comes by. It slows down. Everybody waves.` },
      { goal: 'Find the sign that was on the pole', where: TABLE, r: 5, label: 'look under the picnic table', job: J(5, 'Swapping it for a plank'), then: find('A bus stop sign', 'It says BUS on both sides, in case you are on the other one.'), head: 'BUS, under the jam', say: `Somebody mended the picnic table, once, with what they had. You turn the top over and it says BUS, under the jam. You mend the table again with a plank, which is what they hadn't had.` },
      { goal: 'Put the sign back on its pole', where: SHELTER, r: 5, label: 'put the sign up', job: J(6, 'Putting the sign up'), then: (s, p, ev) => ev.push({ kind: 'ring' }), head: 'It stops', say: `You're still on the bench, reaching up, when it comes round the corner. It sees the sign. It stops so gently that nobody aboard notices for a while. “How long have you been going round?” you ask. The driver looks at his watch, and then at a calendar.` }],
    theory: `THE BUS TO NOWHERE. Three people got off it. I asked them where they'd been. They said “on the bus.” I asked where it GOES. They said “round.” That's what they said about the EARTH. Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = {
  morag: [0x7a2f3a, 0x3a3f36, 0xf0c8a8, 0x9c9c98, 0xe8dcc0], hamish: [0x3d5a40, 0x4a4238, 0xe8b890, 0xb5532a, 0x2f5d46], iain: [0x2c4a6b, 0x33363c, 0xf1c9a5, 0x5a4632, 0xc9b48a],
};
const CAST = !HERE ? [] : [
  { id: 'morag', name: 'Morag', look: LOOK.morag, home: near('morag', () => seen('Angels’ Share'), 5, 18), line: s => told(s) ? 'She’s in the cask. Not hiding. Maturing. Twelve years, it says on it.' : pick(['I wash the casks. Somebody has to talk to them.', 'The angels take two in the hundred. I’ve asked them for a receipt.'], s.work?.done.length ?? 0), about: `There are four Morags in Kilbrae. You want the one with the hose.` },
  { id: 'hamish', name: 'Hamish', look: LOOK.hamish, home: near('hamish', () => seen('Kilbrae Phone Box'), 5, 16, HERE ? apart(MORVEN, 2.5) : null), line: s => has(s, 'wheel') ? 'I said a minute. It was a long call. She’s well.' : 'I only stepped out for a minute. It rang. You can’t not answer it, it’s the phone.', about: 'It was a wrong number, as it goes. We got on.' },
  { id: 'iain', name: 'Iain', look: LOOK.iain, home: near('iain', () => ({ x: -432, z: 48 }), 0, 8), line: s => has(s, 'wheel') ? 'Listen to that. That’s the sound of nothing needing done.' : 'Hamish has gone to open the sluice. He’ll not be long.', about: 'I’ve never been up the hill. I’ve looked at it every day for thirty years. It’s a good hill. I didn’t like to push in.' },
];
const smiddy = near('moor', () => who(FERGUS), 7, 26);
const MOVES = !HERE ? [] : [
  { order: 'wheel', who: 'theo', spot: beside(() => ({ x: -430, z: 28 }), 'theowall', 4, 22), line: 'Theo found out that the back wall of a stillhouse is exactly as warm as bread likes.', leaves: 'loaves', litter: [['gel', 1.5, 1.1], ['can', -1.3, 1.4]],
    ask: { id: 'draff', goal: 'Take the draff up to the North Moor', pay: 6,
      say: `Feel this wall! It's the still, on the other side. I put the dough here at six and at seven it was looking at me. They've a heap of old barley here, draff, they call it, and Fergus's beasts are daft for it. Would you take a bag up to him?`,
      steps: [{ where: smiddy, r: 6, label: 'tip out the draff', job: J(4, 'Tipping it out', 'hand'), who: 'Fergus', head: 'Elevenses', say: `Watch now. They've not moved since Tuesday. There. That's a Highland cow running. You'll not see that twice. Give the lad this butter, and tell him it's from her with the fringe.` }, back('theo', 'give Theo the butter', `From the one with the fringe? They've all got a fringe. Oh, that's going on the first loaf. That's going on the first loaf NOW. Sit down.`, { who: 'Theo', head: 'Warm' })] } },
  { order: 'stove', who: 'hamish', with: 'iain', spot: beside(CORRIE, 'distillers', 4, 24), line: 'Hamish and Iain went up to Corrie Bothy for the night, thirty years after looking at it.', leaves: 'kegs', litter: [['bottle', 1.6, 1.3], ['can', -1.5, 1.2], ['gel', 0.8, 2]],
    ask: { id: 'bothynight', goal: 'Stay a night in a bothy, or a tent', pay: 7, count: 'camp',
      say: `Shh. Hear that? No, that's it, that's what it is. Iain's not said a word since we got here. He's just been looking down at where we live. You should stop a night up here. It's not a job. I just think you should.` } },
  { order: 'stone', who: 'ines', spot: beside(() => seen('Clach an Tursa'), 'inesring', 8, 24), line: 'Ines went to draw the stones, now that they would all look the same way.', leaves: 'chalk', litter: [['gel', 1.4, 1], ['bar', -1.2, 1.3]],
    ask: { id: 'twelve', goal: 'Count the stones', pay: 5,
      say: `I've drawn them four times. The first time I got eleven. Then I got twelve. I'm not tired, I had a sandwich. Would you go in and count them for me? Out loud. Slowly.`,
      steps: [{ where: RING, r: 5, label: 'count the stones', head: 'Eleven', say: `Nine, ten, eleven. Eleven. You go round again, to be fair to it.` }, { where: RING, r: 5, label: 'count them again', head: 'Twelve', say: `Nine, ten, eleven, twelve. You stop. You look at twelve. Twelve looks at you. Twelve is chewing.` }, back('ines', 'tell Ines', `A sheep! She's in all four drawings. She's holding very still in all of them. I think she thinks she's helping. I'm going to leave her in.`, { who: 'Ines', head: 'She’s in all of them' })] } },
  { order: 'bus', who: 'gus', spot: beside(() => seen('Games Field'), 'gusgames', 5, 24), line: 'Gus took the Thursday bus to the Games Field, on a Thursday, probably.', leaves: 'scoreboard', litter: [['can', 1.5, 1], ['bottle', -1.4, 1.5]],
    ask: { id: 'caber', goal: 'Toss the small one', pay: 6,
      say: `I got the bus! I just got on it, and it went! There's nobody here till August, so I've been practising. That's the big caber, nobody's lifted that. That's the small one. It isn't small. Have a go, I'll hold your helmet.`,
      steps: [{ where: GAMES, r: 6, label: 'toss the small one', job: J(8, 'Getting under it', 'hand'), head: 'Up', say: `The trick is to get it up, and then to go wherever it's going. It's going to the left. You both go to the left for quite a long way.` }, { where: GAMES, r: 6, label: 'toss it again', job: J(8, 'Getting under it', 'hand'), who: 'Gus', head: 'Over', say: `OVER! Right over! It stood up on its end and it thought about it and it went! I'm writing that down. I'm writing it in the big numbers.` }] } },
];
const HOURS = {
  theo: { home: ['Six loaves. The wall did most of it.', 'They’ve asked me to call one after the still. She’s called Number Two.'],
    places: [{ id: 'cows', when: early, spot: close(() => who(FERGUS), 12, 30), say: ['I brought the draff up myself. I wanted to see them run.'] }, { id: 'casks', when: evening, spot: close(() => who('morag'), 3), say: ['Morag’s been explaining the angels. I left them a roll.'] }] },
  hamish: { home: ['Slept like a stone. Better than that stone, from what I hear.', 'Iain said something this morning. He said “aye”.'],
    places: [{ id: 'door', when: early, spot: close(CORRIE, 12, 30), say: ['I come out first thing to see if it’s still all there.'] }] },
  ines: { home: ['The light goes round them. If you wait, you get all eleven.', 'The tall one’s hard. It knows it’s being drawn.'],
    places: [{ id: 'bus', needs: 'bus', when: wet, spot: close(() => SHELTER(), 3, 18), say: ['It’s the best rain on the island, from in here.'] }] },
  gus: { home: ['Personal best. It’s also the island best. It’s also the only one.', 'I’ve been here three Thursdays. I think two of them were the same one.'],
    places: [{ id: 'stones', needs: 'stone', when: day, spot: visit('stone', 5), say: ['She’s drawing. I’m being a stone. Is it working?'] }] },
};
const HINTS = {
  theo: ['stove', 'There’s a lovely wee bothy up the corrie, and nobody can stay in it. It’s the stove.', 'You can see the bothy smoke from here now. I wave at it.'],
  hamish: ['bus', 'We’d have come up by the bus. It waved.', 'We might go home by the bus. We might not go home.'],
  ines: ['wheel', 'It’s quiet, over at the distillery. It isn’t the good quiet.', 'Can you hear the wheel? You can’t, from here. But you can sort of tell.'],
  gus: ['stone', 'Have you seen that one stone? I tried standing like it. My back went.', 'They all point at the pub! I followed it. It’s true!'],
};
const SMALL = !HERE ? [] : [
  { id: 'chalk', label: 'read the cask', r: 2, ok: told, where: stand(near('chalk', () => seen('Angels’ Share'), 1.2, 12)),
    say: n => ['Cask 1108', pick(['WREN, in chalk, and a small drawing of a spanner. You put your ear to it. Nothing. It’s only been a while.', 'It’s been turned, a quarter. Morag does it Mondays.', 'Somebody has chalked a date under the name. It’s a Thursday. It doesn’t say which.', 'You tell it how things are going. It’s a good listener. It’s mostly oak.'], n)] },
  { id: 'ring', label: 'answer the phone', r: 2, daily: true, ok: s => !!s.work, where: stand(BOX),
    say: n => ['The phone box', pick(['“Is Hamish there?” You say he’s just stepped out. “Aye,” they say. “He does that.”', 'It’s the bus. It just wanted to say.', 'Wrong number. You talk for eleven minutes. She’s well.', 'It’s somebody asking if this is the phone box. You say it is. They sound so pleased.'], n)] },
];

export const LOCH_RING = {
  hours: HOURS, hints: HINTS, small: SMALL,
  first: 'stove',        // it has the wing in it, so there is an island left to fly over
  map: 'highland', n: 4, at: FORK, name: 'The Long Way Round', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  murph: `“They let you bring a recumbent on a helicopter. Nobody's asking why.”`,
  // Murph has met Morag. They will talk about it by the wheel, and neither will hear a word.
  pairs: !HERE ? [] : [
    { id: 'cask', now: false, at: s => has(s, 'wheel') && s.work.murph?.id === 'wheel' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Morag from across the yard', says: '“She’s with the cats.” “She’s in the cask. Not hiding. Maturing.” “They’d have a boat.” “Twelve years, it says on it.” “A SMALL boat.” “He’s a cat man,” says Morag, to you. “There are no cats in a distillery. Think on.”' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which is a drawer', text: `“Dear Chief. There are islands that have stopped writing in. They're not cross. They've just got used to it. I'd start with whichever you're standing on. If that's ${LOCH}, Morag has the board, by the casks behind the distillery. She'll be the one talking to them. No hurry. Hal.”` },
  meet: { who: '', chapter: 'The Long Way Round', goal: 'Find Morag, by the casks behind the distillery', where: () => who('morag'), pay: 10,
    say: `${LOCH}. Heather, rain, a bit of sun, rain. There's a distillery with no smoke, a hill with no smoke, and a bus that slows down as it passes, and waves.`,
    then(s, ev) { if (!hasTrade(s, 'bar')) handOver(s, 'bar', ev); ev.push({ kind: 'say', who: 'Morag', chapter: '', goal: 'Four things, and no rush', text: `“You're the Transit! We've a board. It's on the back of a cask. There's the wheel, the stove, the stone and the bus, and you can do them in any order, we've been doing them in none. Here's the pinch bar. It moves anything at all, a hair. You'd be surprised what's only a hair out.”` }); } },
  after: !HERE ? [] : [{ id: 'cask', who: 'Morag', chapter: 'Cask 1108', goal: 'Look at the cask with a name on it', where: CASK, near: CASK, reach: 4.5, pay: 12,
    say: `Hear that wheel? Now. I wash all of these, and there's one back there with a name chalked on it. It's not one of ours. It's one of yours, the one before. I've never washed it off. Go and see.`,
    then: postcard('highland', 'Wheel’s turning. They chalked my name on a cask. Ready in twelve years. Said I’d come back for it. I meant it, which is new.') }],
  last: { who: 'A letter from Hal', chapter: LOCH, goal: 'About a bus', say: `“Dear Chief. There's a bus on the harbour. It says KILBRAE on the front and it's very polite. The driver says he saw a sign. He's having a bun. He says he'll be back with you Thursday. I put your postcard up on the wall. It's her writing. It's got a stamp on it and everything. Dana's looked at it eleven times. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'wheel', n: 'The stillhouse hatch', gives: 'shortbread', where: near('hatch', () => ({ x: -434, z: 32 }), 0, 12) },
    { order: 'stove', n: 'The bothy kettle', gives: 'assam', where: near('bothykettle', CORRIE, 2, 16) },
  ],
};
