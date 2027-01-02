// The Seven Keys on Pinch Flats (map id fattire): four repairs, any order, and a door in the ice (keys.js has what the outer islands share; repairs.js runs it). A tide
// post that says HIGH, a chairlift with one end in January, a ship that wants a steering wheel, and a glacier that has stopped dripping. Each lets somebody go somewhere:
// Pete out over the flats, Rosa up to the snow, Priya to the ship's library, Mo to Meltwater. Something round and brown is in the works each time, bar the ship, and where
// they come from is not said, and must not be. Told as the others are: dry, short, nobody nags. Murph is always wrong. Every word is Claude's.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { J, handOver, hasTrade } from './workorder.js';
import { near, pin, spot, seen, sight, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick } from './longway.js';
import { SHARE, door } from './keys.js';

const HERE = MAP_ID === 'fattire', PINCH = MAPS.fattire.name;
const MARISOL = 'flotsam', THORVALD = 'icecap', ZURI = 'dunes', HOLLIS = 'meltwater', DEWEY = 'keys';   // the locals' ids (localbook.js)
const kit = lender('Terry', 'terry');

const lift = () => world.LIFTS.find(l => l.name === 'Glacier Chair') ?? { from: [0, 0], to: [0, 0] };
export const POST = spot(-38, 462, 0, 6), LIP = pin(spot(60, -232, 0, 10), () => { const l = spot(60, -232, 0, 10)(); return [l.x - Math.sin(0.5) * 2.3, l.z - Math.cos(0.5) * 2.3, 0.6]; }), HUT = near('hut', () => ({ x: -284, z: -40 }), 0, 14);   // pinchflatsMesh.js stands the post, the ice and the hut by these
const BOTTOM = near('bottom', () => ({ x: lift().from[0], z: lift().from[1] }), 4, 18), TOP = pin(near('top', () => ({ x: lift().to[0], z: lift().to[1] }), 4, 18), () => [...lift().to.slice(0, 2), 2.6]);
const SHIP = sight('The Wreck of the Tubby Ann', 5, 22), BENCH = sight('Snowline Bench', 2, 12), SNOWMAN = sight('The Snowman of Windward Key', 2, 12), ARCH = sight('Moraine Arch', 0, 10), HONEY = sight('Mango Blossom Honey', 2, 12);
const TABLE = sight('Meltwater Table', 3, 14), ANCHOR = near('terry', () => seen('The Flotsam Anchor'), 5, 18, HERE ? (x, z) => Math.hypot(who(MARISOL).x - x, who(MARISOL).z - z) > 3 : null);

const ORDERS = !HERE ? [] : [
  kit({ id: 'gauge', name: 'High Water', pay: 9, on: 'The tide post at Flotsam Bridge, which has changed its mind for the first time since June',
    say: `Tide post, Flotsam Bridge: HIGH. Since June. The beach has been asked to wait.`,
    list: [
      { goal: 'Look at the tide post, by Flotsam Bridge', where: POST, r: 5, label: 'read the tide post', head: 'HIGH', say: `It's a tall white post with a brass pointer and three words: LOW, HALF, HIGH. It says HIGH. You're standing on a hundred yards of beach. Along the rail of the bridge there's a row of people with rolled-up towels, all looking at the post. “Any minute,” says one of them.` },
      back(DEWEY, 'ask Captain Dewey how it works', `Now, that I can tell you. Which way it's going, no. But there's a pipe down the middle of that post, and a float in the pipe, and a string. Up goes the float, up goes the word. If it's stuck on HIGH, there's something in there under the float. Something that floats better than a float does.`, { goal: 'Ask Captain Dewey, on Middle Key, how the post works', who: 'Captain Dewey', head: 'Better than a float' }),
      { goal: 'See what’s under the float', where: POST, r: 5, label: 'reach down the pipe', job: J(7, 'Reaching down a pipe', 'hand'), then: (s, p, ev) => { find('A coconut', 'It was in the tide post. It’s ice cold.')(s, p, ev); ev.push({ kind: 'clunk' }); }, head: 'LOW', say: `It's a coconut, with its nose against the float, looking pleased with itself. Out it comes. The string runs, and the pointer drops all the way down to LOW, and along the bridge you hear eleven towels unroll. The coconut's ice cold. You put a foot in the sea. The sea's like a bath.` }],
    theory: `THE TIDE. It goes OUT. Twice a DAY. Out WHERE? Nobody's asked. I followed it. I got as far as a crab, and he wouldn't meet my EYE. Now. Who do you know that goes out twice a day and won't say where? Also, the cats.` }),

  kit({ id: 'thaw', name: 'The Glacier Chair', pay: 9, on: 'The Glacier Chair, from July to January and back in eight minutes',
    say: `Glacier Chair: stopped. Cause: ice. It's a glacier. It was probably always going to come up.`,
    list: [
      { goal: 'Look at the bottom of the Glacier Chair', where: BOTTOM, r: 8, label: 'look at the lift', head: 'This end’s fine', say: `Nothing's wrong at this end. It's eighty-five degrees and there's a hibiscus in the motor. The cable goes up through the palms, and up, and into the snow, and somewhere in there it isn't going round. There's a gull in the first chair. In the second there's a parasol, folded, with a tag on it: TOP PLEASE.` },
      back(THORVALD, 'ask Thorvald about the other end', `The top wheel, yes. Frozen. I told them. You build one end in July and one end in January, there will be words. I went up with a kettle. The kettle froze. You want a bar, and to be polite, and to start on the sunny side. There is one sunny side. It is behind the wheel and it is this big.`, { goal: 'Ask Thorvald, at the Glacier Hut, about the other end', who: 'Thorvald', head: 'There will be words' }),
      { goal: 'Ease the ice off the top wheel', where: TOP, r: 8, need: 'bar', label: 'ease the ice off', job: J(9, 'Starting on the sunny side'), then: (s, p, ev) => { find('Another coconut', 'It was in the top wheel of the Glacier Chair. It’s the same sort of cold.')(s, p, ev); ev.push({ kind: 'clunk' }); }, head: 'January', say: `It comes away in plates, like tiles off a bathroom. The last thing out is round, and it rolls off down the snow, and you have to run. It's a coconut. Behind you the wheel thinks about it, and goes. Far down in the palms a gull takes off very suddenly. Then the chairs start coming up out of the green, one at a time, with sand on them.` }],
    theory: `A chairlift. From the BEACH, to the SNOW. Who needs both? Who wants a warm place to LIE, and somewhere soft to DIG? I rode it. There was one hair on my seat. It was a gull's, they said. Gulls don't have HAIR. Also, the cats.` }),

  kit({ id: 'tubby', name: 'The Tubby Ann', pay: 9, on: 'The steering of the Tubby Ann, which is all she was ever short of',
    say: `Tubby Ann, rum runner: aground, 1927. Purser reports no change. Purser would like a wheel.`,
    list: [
      { goal: 'Ask the purser of the Tubby Ann about a wheel', where: () => who('quill'), r: 5, label: 'ask about the wheel', who: 'Mr. Quill', head: 'Nothing in writing', say: `Quill, purser. As was my father, and as was his. They'll tell you rum. One was told molasses. We're a quarter of a mile inland and we've had nothing in writing to say we've arrived, so one stays on. She can't be brought alongside without a wheel, you see. It was on its pin in the autumn. There was a young woman with a tape measure.` },
      back(ZURI, 'ask Zuri about a wheel', `That? That's a thirty-six-er! Wood rim, eight fat spokes, and the grips go all the way round, look, so you never run out. I had it up on the tire wall. I've been trying to find the rubber for it since November. It's a what? Oh. Oh, no. I've told everybody four pounds front and rear. Mind, it pulls. I only leant it there. Oh, there it goes. It knows the way, look. It's a wheel.`, { goal: 'Ask Zuri, at the Big Dune Shack, about a wheel', who: 'Zuri', head: 'Thirty-six', then: find('A ship’s wheel', 'Eight spokes and a grip on every one. Somebody has written 4 PSI on it.') }),
      { goal: 'Catch the ship’s wheel', where: SHIP, ride: { kind: 'chase', thing: 'helm', pace: 5.2, goal: 'Catch the ship’s wheel: ride right up to it' }, head: 'Hard to port', say: `It lets you take it by one spoke, like somebody being helped off a bus. It's pointing at her. You could turn it any way you liked and it'd still be pointing at her.` },
      { goal: 'Hang the wheel on the Tubby Ann', where: SHIP, r: 9, label: 'put the wheel on its pin', job: J(8, 'Putting a wheel on its pin'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), who: 'Mr. Quill', head: 'All she was short of', say: `It goes on with a noise like a good door. You give it a push, and it spins, and it's in no hurry to stop. Mr. Quill puts his hat on. He looks at the wheel, and along the deck, and out over about four miles of sand. “Well,” he says. “There's no reason we shouldn't get on.”` }],
    theory: `A SHIP. In the DUNES. They say the sea went away and left it. And what was aboard? Nine hundred FLAMINGOS. PINK. What else is pink? SALMON. That's a whole ship of pretend salmon. Who was that meant to FOOL? Also, the cats.` }),

  kit({ id: 'drip', name: 'The Drip in F', pay: 9, on: 'One drip, south side of the glacier, in F',
    say: `Glacier, Meltwater side: drips. In F. A complaint has come in. It's stopped.`,
    list: [
      { goal: 'Ask Hollis Ann, at Meltwater, about the drip', where: () => who(HOLLIS), r: 5, label: 'ask about the drip', who: 'Hollis Ann', head: 'Nor do I', say: `Shh. Do you hear that? No. Nor do I. It's stopped. I'd got to the end of the second bar and I had my pencil up, like this, and it just didn't come. That was Tuesday. I've had my arm up since Tuesday. It comes off the lip, at the top of the Meltwater Trail. Would you see if it's all right?` },
      { goal: 'Look at the lip of the ice, at the top of the Meltwater Trail', where: LIP, r: 6, label: 'look at the ice', head: 'Three little eyes', say: `There's the pool it drips in, gone perfectly still. And over it, in the edge of the ice, just where the water would like to come out, there's something round and brown. It has three little eyes. It looks as if it's been told to wait there.` },
      { goal: 'Get whatever it is out of the ice', where: LIP, r: 6, need: 'comealong', label: 'hook the come-along to it', job: J(8, 'Taking up the slack'), then: (s, p, ev) => { find('A coconut, again', 'It was in the glacier. This one is slightly more in F.')(s, p, ev); ev.push({ kind: 'ring', pitch: 174.6 }); }, head: 'Everything since Tuesday', say: `The strap goes tight. The ice creaks, and thinks, and lets go, and you're sat in the grass with a coconut in your lap as cold as a doorknob. Then comes everything since Tuesday, all at once, down the back of your neck. And then one drip. And then another one.` },
      back(HOLLIS, 'tell Hollis Ann', `I know! I heard! You can put it in, look, my arm's come down. And do you know, I've been counting the gap? Four hundred and nine bars, exactly. It wasn't broken at all. It was a rest. That's the hardest thing there is to play, and it's a glacier.`, { goal: 'Tell Hollis Ann', who: 'Hollis Ann', head: 'It was a rest' })],
    theory: `It DRIPS. In F. What starts with F? FISH. She's writing it DOWN. She's got as far as the second BAR. I know what goes on in the second bar. I've been in the FIRST one and I was asked to leave. Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { terry: [0x2f8f8a, 0xc9b48a, 0xc98f6a, 0x6a5a48, 0xe8553c], quill: [0x24304a, 0xe9e4d4, 0xe8c0a0, 0xd8d6d0, 0xc9a24a] };
const CAST = !HERE ? [] : [
  { id: 'terry', name: 'Terry', look: LOOK.terry, home: ANCHOR, about: 'I run the board. It came ashore. So did the nail.',
    line: s => told(s) ? 'Lemonade! It had a straw in it. I’d like to meet whoever thinks that far ahead.' : pick(['Coconuts come out of the ice. Everybody knows that. What, did you think trees?', 'I had a stool with a wobble. They fixed it. I fell off.', 'You can always tell somebody who’s been up the ice. They’re only sunburnt down one side.', 'Low, lower, and there. That’s tires. It’s most things.'], s.work?.done.length ?? 0) },
  { id: 'quill', name: 'Mr. Quill', look: LOOK.quill, home: near('quill', () => seen('The Wreck of the Tubby Ann'), 8, 24), about: 'One doesn’t like to call it a wreck. She’s resting.',
    line: s => has(s, 'tubby') ? pick(['We made very good time this morning. You can see it in the sand.', 'I’ve let a passenger off. She’d only come aboard to read.'], s.work?.done.length ?? 0) : 'I have the passengers’ keys in the safe, and their hats. It’s chiefly hats.' },
];
const MOVES = !HERE ? [] : [
  { order: 'gauge', who: 'pete', spot: beside(() => seen('Middle Key Picnic'), 'petekey', 4, 20), line: 'Pete walked out to Middle Key at low water, in no shoes, and is having a think.', leaves: 'picnic', litter: [['can', 1.5, 1.2], ['bar', -1.3, 1.5]],
    ask: { id: 'shoes', goal: 'Find Pete’s shoes', pay: 7,
      say: `I took my shoes off to walk out, and I put them somewhere I'd remember. That's the last thing I do remember. It was a very good place, but it was low water then, and now there isn't a place there. They're elevens. One of them's got the good lace. The captain says things turn up on Windward Key.`,
      steps: [{ where: SNOWMAN, r: 6, label: 'ask the snowman', job: J(4, 'Borrowing a lace', 'hand'), head: 'Found on beach', say: `He's got them on. He hasn't any feet, so somebody's thought about it, and he's sort of stood behind them. There's a card round his neck: FOUND ON BEACH. FITTED. You look at him for a while. He used to be mayor. You take one lace, as a loan.` },
        back('pete', 'give Pete the lace', `He's WEARING them? Do they look good? They look good, don't they. No, leave him. I've been barefoot since Tuesday, and I can tell you what kind of sand it is with my eyes shut. This is the good lace! I'll wear this.`, { who: 'Pete', head: 'The good lace' })] } },
  { order: 'thaw', who: 'rosa', spot: beside(BENCH, 'rosabench', 2.5, 16), line: 'Rosa went up the Glacier Chair, looked at the bench with one end in the snow, and started making ices on it.', leaves: 'crates', litter: [['gel', 1.5, 1.1], ['can', -1.4, 1.3]],
    ask: { id: 'mango', goal: 'Get Rosa a second flavor', pay: 7,
      say: `The bench does it! You put the mix down on that end, and it's ice, and you sell it from this end, where people want one. I've got coconut, and I've got coconut. It'd be nice if there was a choice. There's honey in the mango grove, off the bees with the jackets. You'd have to ask them. Give them a minute, there's a lot of buttons.`,
      steps: [{ where: HONEY, r: 6, label: 'ask the bees', job: J(4, 'Waiting for a bee to do its buttons up', 'hand'), head: 'By the jar', say: `There's a slot in the lid. You put a cap in. A bee comes out, does its jacket up, walks round the cap, looks at you, and goes back in. Nothing. Then the jar next to it, which was empty, isn't.` },
        back('rosa', 'give Rosa the honey', `Mango! Here, you try. No, start that side, you have to eat it towards the sun. So now there's two, and nobody can make their mind up! Look at them. That's a happy queue. Half of it's shivering.`, { who: 'Rosa', head: 'Towards the sun' })] } },
  { order: 'tubby', who: 'priya', spot: beside(SHIP, 'priyaship', 4, 20), line: 'Priya went to look at the Tubby Ann, found out she has a library, and has been aboard ever since.', leaves: 'reading', litter: [['gel', 1.3, 1.4], ['soda', -1.5, 1.1]],
    ask: { id: 'overdue', goal: 'Take a library book back', pay: 7,
      say: `There's a library on board! One shelf, with a rail, so they don't fall out when it's rough. This one says it's due back at Flotsam on the ninth of March, 1927. It's good. It's about a lighthouse. I've finished it, and I don't want to be the one who made it late. Marisol does the library, doesn't she? She does everything.`,
      steps: [back(MARISOL, 'hand the book in', `Nineteen twenty-seven! Hold on, I've got the rules, they washed up. “Fines to be paid in kind.” Well, was it kind? The book. Was it a kind book? Then that's paid. Tell her she can have another. There's been a gap on the lighthouse shelf my whole life, I thought it was a style.`, { who: 'Marisol', head: 'Paid in kind' }),
        back('priya', 'tell Priya', `Paid in kind. I'm going to pay for everything like that. I've started the next one! It's the same lighthouse, from the other side.`, { who: 'Priya', head: 'From the other side' })] } },
  { order: 'drip', who: 'mo', spot: beside(TABLE, 'motable', 4, 20), line: 'Mo heard there was a glacier with a tune, and went to hold the paper.', leaves: 'chairs', litter: [['can', 1.4, 1.3], ['bottle', -1.4, 1.2]],
    ask: { id: 'cadence', goal: 'Ask the Moraine Arch how it ends', pay: 7,
      say: `I'm holding the paper. It's a real job, it's windy. So we've got two bars, and a rest, and two bars. And now it doesn't finish. It goes right up to the door and just stands there. Hollis Ann says if you hum at the Moraine Arch it hums back, a bit flat. I thought, if you hummed it the question, it might know.`,
      steps: [{ where: ARCH, r: 7, label: 'hum it at the arch', job: J(4, 'Humming', 'hand'), then: (s, ev) => ev.push({ kind: 'ring', pitch: 87.3 }), head: 'A bit flat', say: `You hum it, and you stop where it stops. The arch thinks. Then from under about nine hundred tons of rock it hums you one note, very low, for quite a long time. It's flat. It's exactly the right amount of flat.` },
        back('mo', 'hum it for Mo', `Do that again. Lower. She's put her pencil down! She never puts it down. She says that's it, that's what it was all walking towards. It's called “Tuesday.” I said, because it's sad? She said, no, because that's when I had my arm up.`, { who: 'Mo', head: 'She’s put her pencil down' })] } },
];

const HOURS = {
  pete: { home: ['This is coarse. That’s coarse with shell. That’s a crab.', 'The tide came in and I just stayed where I was. It went round me.'],
    places: [{ id: 'light', when: evening, spot: close(() => who(DEWEY), 3), say: ['I asked him which way it was going. He looked so happy. He said, “Don’t ask me that.”'] }] },
  rosa: { home: ['Somebody asked for half and half. I nearly cried.', 'If you sit exactly in the middle, you’re just right. It’s about three inches.'],
    places: [{ id: 'tub', when: early, spot: close(() => seen('Glacier Hut Hot Tub'), 3, 16), say: ['There was a coconut in the tub. I said good morning. You never know.'] }] },
  priya: { home: ['He stamps your hand when you come aboard. It says 1927. It doesn’t come off.', 'Chapter nine. They’ve seen a ship.'],
    places: [{ id: 'ices', needs: 'thaw', when: day, spot: visit('thaw', 4), say: ['I had the mango. I’d have had the coconut, but I keep meeting them.'] }] },
  mo: { home: ['It’s quicker when the sun’s out. She says that’s an accelerando. I said, that’s melting.', 'I put a cup under it. It went up half a note. We’re not talking about the cup.'],
    places: [{ id: 'flats', needs: 'gauge', when: wet, spot: close(() => who(HOLLIS), 5, 18), say: ['When it rains you get all the other notes. She sits very still and looks shocked.'] }] },
};
const HINTS = {
  pete: ['drip', 'You know the glacier drips? It’s stopped. I noticed, because I noticed I hadn’t.', 'It’s going again! I heard it from right over here. Or that was my hat.'],
  rosa: ['tubby', 'There’s a man over on the dunes stood by a ship with his hands like this. As if there was a wheel.', 'He came up for an ice, in his hat. He said they’d stopped to take on supplies.'],
  priya: ['gauge', 'There are people on the bridge with towels, and they’re waiting for a post. I didn’t like to say.', 'I saw them all out there on the sand. It’s like somebody’d tipped out a drawer.'],
  mo: ['thaw', 'I walked up. There’s a lift, but it’s got a bird in it, and it isn’t going.', 'I came on the lift! I was hot, and then I was fine for a second, and then I was cold.'],
};
const KNOCK = ['You knock. It sounds full.', 'You knock. After a moment, from the one next to it, there’s a knock.', 'You shake it. Something moves about in there, and settles down again.', 'You turn it round so it’s facing the sea. When you look back, it’s facing the hill.'];
export const HEAP = near('heap', () => who('terry'), 1.6, 6);   // where the ones you find are put (pinchflatsMesh.js)
const SMALL = !HERE ? [] : [
  { id: 'coconuts', label: 'knock on a coconut', r: 2.2, daily: true, ok: s => ['gauge', 'thaw', 'drip'].some(id => has(s, id)), where: stand(HEAP), say: n => ['Terry’s collection', pick(KNOCK, n)] },
  { id: 'tidepost', label: 'read the tide post', r: 3, daily: true, ok: s => has(s, 'gauge'), where: stand(POST),
    say: n => ['The tide post', pick(['It says HALF. You wait. It says a very little bit less than HALF.', 'Somebody has hung a towel on it.', 'There’s a second pointer now, a paper one, on a pin. It says LUNCH.', 'A crab goes by, looks up, and changes direction.'], n)] },
];

export const PINCH_FLATS = {
  ...SHARE, map: 'fattire',
  hours: HOURS, hints: HINTS, small: SMALL, who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST, lifts: { 'Glacier Chair': 'thaw' },
  murph: `“A glacier, with PALM TREES. Nobody's asked who left the door open.”`,
  // Murph has met Terry, who has a theory too. It isn't about cats.
  pairs: !HERE ? [] : [
    { id: 'ice', now: false, at: s => has(s, 'thaw') && s.work.murph?.id === 'thaw' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Terry, who has come up with a sack', says: '“They come out of the ice,” says Terry. “Everybody knows that.” “Trees,” says Murph. “They come from TREES.” Terry laughs so hard the sack has to be put down. “Trees,” says Terry, wiping an eye. “With what? Ladders?” Murph opens his mouth, and shuts it, and gets out his notebook, and crosses something out.' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which has a fan now', text: `“Dear Chief. ${PINCH} has written in. It's a coconut. It's got a stamp on it and the address is quite clear. I've turned it over twice and there's no letter. It's very cold. Dana says to ask for Terry, by the big anchor, at Flotsam. I've put it by the window. Hal.”` },
  meet: { who: '', chapter: SHARE.name, goal: 'Find Terry, by the anchor in Flotsam', where: () => who('terry'), pay: 10,
    say: `${PINCH}. There's a beach, and there are palm trees, and behind the palm trees there's a glacier, and everybody's being very normal about it. There's an anchor stood up in the grass, and somebody next to it with a board.`,
    then(s, ev) { if (!hasTrade(s, 'bar')) handOver(s, 'bar', ev); ev.push({ kind: 'say', who: 'Terry', chapter: '', goal: 'What pressure are you running?', text: `“Transit! What pressure are you running? Lower. So, the tide's stuck, the lift's frozen, there's a ship wants steering, and the glacier's gone quiet. Any order. Take your time, it's a beach. That's a pinch bar, it washed up. If you find any coconuts, I'm after them. You find them in the ice. Well, where else would they come from?”` }); } },
  after: !HERE ? [] : [
    { id: 'hut', who: 'Terry', chapter: 'The bathing hut', goal: 'See what has come out of the ice, by the Blue Room', where: HUT, near: HUT, reach: 5, pay: 12,
      say: `Tide's going, lift's going, ship's going, sort of. It's a nice noise. Now, Thorvald's been down. There's something come out of the ice by the Blue Room, on the west side. It goes a bit every year, the ice, and it's been bringing this down with it. He says it's got stripes. He says there's a door, and it's locked, and it's very polite about it.`,
      then: door('The bathing hut', `It's a bathing hut, blue and white, leaning a bit, with the ice only just let go of it. The little key turns as if it was oiled this morning. Inside there's a hook, and a towel, folded. There's a coconut with a straw in it, and the straw's still got its paper on. And there's a deckchair, a striped one, only somebody's taken the feet off it and put it on runners. Two lines go off from the door, up the ice, side by side, all the way to the top. You don't see any coming down. The deckchair will go to Little Ringham. There's a table there it might like.`) }],
  last: { who: 'A letter from Hal', chapter: PINCH, goal: 'About a deckchair', say: `“Dear Chief. A deckchair came. I sat in it, in the yard, to check it, and I was at the gate. I sat in it again and I was at the gate again. Dana's put a brick under it. The coconut on my windowsill has gone soft in one place and I think it's a door. I've not knocked. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'thaw', n: 'Rosa’s warm end', gives: 'popsicle', where: near('icestop', BENCH, 3, 12) },
    { order: 'tubby', n: 'The Tubby Ann’s galley', gives: 'assam', where: near('galley', SHIP, 3, 14) },
  ],
};
