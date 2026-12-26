// The Seven Keys on Fells Island (keys.js has what these chapters share; repairs.js runs it): four repairs, any order, and a locker. Bees nobody has told anything since 1988, a cairn that is
// going down while another goes up, a map fifteen years out of date, and a ferry that was never quite tied on. Each lets somebody go somewhere: honey for Theo, a sit down for Mo, a new
// map for Pete, who is lost on it, and the boat for Gus. Every word of it is Claude's. Told as the others are: dry, short, nobody nags. Murph is always wrong. There is no bear.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { J } from './workorder.js';
import { near, pin, spot, seen, sight, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick } from './longway.js';
import { SHARE, door } from './keys.js';

const HERE = MAP_ID === 'fellsisland', FELLS = MAPS.fellsisland.name;
const NAN = 'harbour', WALTER = 'bearhill', ISADORA = 'pinehill', TOBIAS = 'eastledges';   // the locals' ids (localbook.js)
const kit = lender('Dorothea', 'dorothea');

// Where the things stand (fellskeyMesh.js draws them): the bollard and the ferry off it, the locker by the fire tower, the library.
export const BOLLARD = { x: -573, z: 104 }, FERRY = { x: -601, z: 78, r: 5 }, BERTH = { x: -585, z: 96 }, LIBRARY = { x: -409, z: 117 };
export const LOCKER = near('locker', () => seen('Bear Hill Fire Tower'), 4.6, 12);
export const POST = sight('Fells Post 28', 1.2, 9);
const HIVES = sight('Bellevue Farm Hives', 1.6, 10), MELROSE = sight('Melrose Ledge Cairn', 1.8, 10), BOOJUM = sight('Boojum Rock', 2.4, 12), TOWER = pin(sight('Bear Hill Fire Tower', 4.5, 13), () => { const q = seen('Bear Hill Fire Tower'); return [q.x, q.z, 1]; }), TABLE = sight('Sheepfold Picnic Tables', 2, 12), FINGER = sight('Fellsway Fingerpost', 1.4, 10);
const EDGE = pin(near('edge', () => BOLLARD, 1.2, 8), () => [BOLLARD.x, BOLLARD.z, -0.6]), DESK = spot(LIBRARY.x, LIBRARY.z, 0, 8), COIL = near('coil', () => ({ x: -229, z: -134 }), 0, 12);

const ORDERS = !HERE ? [] : [
  kit({ id: 'bees', name: 'The Bellevue Bees', pay: 9, on: 'The Bellevue bees, who are up to date',
    say: `Bees, Bellevue Farm: humming, but not at anybody.`,
    list: [
      { goal: 'Listen to the hives at Bellevue Farm', where: HIVES, r: 5, label: 'listen to the bees', head: 'One note', say: `It's a low note, and it's all of them, like people at a bus stop. There's a kitchen chair by the hives. There's a card on a nail that says TELL THE BEES, and under it is a list of dates, in pencil. The last one's in 1988.` },
      back(TOBIAS, 'ask Tobias what you tell bees', `Everything. Who's born, who's died, who's moved in. It's only manners. Mother did it Sundays. I thought it went to somebody else after that, a committee. … So they think it's still 1988. They'll be worried sick about the whales.`, { goal: 'Ask Tobias, at the farm stand, about the card', who: 'Tobias', head: 'It’s only manners' }),
      { goal: 'Get the news from the library, in town', where: DESK, r: 5, label: 'ask for the news', job: J(5, 'Tying it on', 'hand'), then: (s, p, ev) => { p.news = true; ev.push({ kind: 'find', name: 'Thirty-eight years of news', note: 'The Fells Harbour Bee, every week since 1988, tied up with string. That’s what the paper is called. It hadn’t struck anybody.' }); }, who: 'Dorothea', head: 'The Fells Harbour Bee', say: `“All of it? Since when? It's by the back door, love, it's holding the back door. It's for who?” She thinks about that. “Then start with the weddings,” says Dorothea. “I would.”` },
      { goal: 'Follow the bee back to the hives', where: HIVES, ride: { kind: 'after', thing: 'bees', pace: 7, gap: 10, top: 10, goal: 'Follow the bees: they’ve come to see what’s keeping you', who: '', lines: ['It was one bee, at the library door. By the corner it’s about forty.', 'They stop to look at a front garden. They go on. It’ll do.', 'You read them a headline, to be going on with. The note goes up at the end, like a question.', 'They’ve gone quiet. You think they’re nervous.'] }, head: 'They let you in first', say: `They go in one at a time, and the last one waits by the little door till you've got off your bike. Then she goes in too. You can hear it, inside. It's the sound of a great many people finding their seats.` },
      { goal: 'Tell the bees', where: HIVES, r: 5, label: 'read them the news', job: J(8, 'Reading out the headlines', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Up to date', say: `The whales are all right. You tell them that first. You do the headlines, and the weather, and the weddings. They like the weddings. Around 1997 the note goes up. By 2012 there's one on the page, walking along under the words.` }],
    theory: `BEES. They've got a queen. Who voted for her? And they dance, and the dance is DIRECTIONS. I followed some. It was a flower. That's what they'd WANT you to find. Also, the cats.` }),

  kit({ id: 'cairn', name: 'The Melrose Ledge Cairn', pay: 9, on: 'The Melrose Ledge Cairn, all four hundred and eleven stones',
    say: `Cairn, Melrose Ledge: getting shorter. Cairns don't.`,
    list: [
      { goal: 'Look at the cairn on Melrose Ledge', where: MELROSE, r: 5, label: 'look at the cairn', head: 'Up to your chin', say: `Every stone in it was carried up here by somebody. You used to have to reach, to put one on. Now it's up to your chin. They haven't rolled, you'd see them. They've been taken, one at a time, quite neatly, by somebody in good shoes.` },
      { goal: 'Look at the other cairn, on Boojum Rock', where: BOOJUM, r: 6, label: 'look at the other one', head: 'Four hundred and eleven', say: `This one's nine feet high, and it leans. The stone on top is still warm from somebody's hand. There's a number on it, in pencil: 411. Mo does the Rock Circuit every morning. That's how Mo counts laps. One off that one, one on this.` },
      { goal: 'Give Mo something else to count with', where: BOOJUM, r: 6, label: 'hang up an old chain', job: J(6, 'Hanging up an old chain'), then: (s, p, ev) => { p.chain = true; ev.push({ kind: 'clunk' }); }, head: 'A link a lap', say: `You hang an old bike chain on a nail, with a quick link in it. A link a lap. A hundred and fourteen of them, and then you've earned a new chain anyway. Then you fill your bag with stones. All your bags. It's surprising what you've got pockets for.` },
      { goal: 'Carry the stones home to Melrose Ledge', where: MELROSE, r: 5, label: 'put the stones back', job: J(10, 'Putting them back', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'You have to reach', say: `Big ones, then middling ones, then the ones that people brought when they'd forgotten and only had what was in their shoe. It's past your chin, and your hat, and for the last one you have to reach. A gull lands on it straight away, as if there'd been a wait.` }],
    theory: `CAIRNS. Everybody who goes up takes a stone UP. Nobody takes one down. A hundred years of that. It's top-heavy, the whole island. It'll go over like a canoe. I've moved my things to the middle. Also, the cats.` }),

  kit({ id: 'maps', name: 'The Map at Post 28', pay: 9, on: 'The map at Fells Post 28, which is of here, and of now',
    say: `Map, Fells Post 28: fifteen years out of date. So's everybody it sent anywhere.`,
    list: [
      { goal: 'Read the map at Fells Post 28', where: POST, r: 5, label: 'read the map', head: 'A tea shop', say: `YOU ARE HERE, it says. You aren't. You're over there, by the tree, and the tree's not on it. There's a trail through the middle of a pond. There's a tea shop. At the bottom, very small: ANY MISTAKES, TELL W. P., BEAR HILL.` },
      back(WALTER, 'tell Walter P. there are mistakes', `Fifteen years I've waited for somebody to say so! I draw a new one every spring. They're all in the hut, in a tube. Nobody ever came. … There's no bear on it. I put BEAR on the first one, for a joke, in pencil, and they printed it. Take this one up the tower and see if it's true.`, { goal: 'Tell Walter P., on Bear Hill, about the mistakes', who: 'Walter P.', head: 'One every spring', then: find('This year’s map', 'Fells Island, drawn by hand, by W. P. Every tree that’s in the way is on it. It smells of pencils.') }),
      { goal: 'Check it against the island, from the fire tower', where: TOWER, r: 8, label: 'check the map', job: J(7, 'Going over it in pencil', 'hand'), then: (s, p, ev) => { p.checked = true; ev.push({ kind: 'clunk' }); }, head: 'It’s all there', say: `You hold up the map and you look at the island. You look at the map. There's the pond, with the trail going round. There's the tree. You rub out the tea shop. You look at where it was for a bit. You put it back.` },
      { goal: 'Pin it up at Fells Post 28', where: POST, r: 5, label: 'pin up the new map', job: J(5, 'Pinning it up'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'You are here', say: `YOU ARE HERE. You are. You feel better, and you hadn't known that you felt bad. You take the old map down, and fold it up, and keep it. It's a perfectly good map. It's only the island that moved.` }],
    theory: `THERE'S NO BEAR. That's what he said. I never ASKED. I said good morning. Who's going round telling people what there ISN'T? He didn't mention a giraffe. Also, the cats.` }),

  kit({ id: 'mooring', name: 'The Ferry That Wasn’t Tied', pay: 9, on: 'The harbor ferry, and the bollard, and what goes between them',
    say: `Ferry: in. More or less.`,
    list: [
      { goal: 'Look at the bollard, along the shore from the harbor', where: EDGE, r: 5, label: 'look at the rope', head: 'The other end', say: `There's a rope on the bollard. You pull it in, and there's nothing on the other end of it. The ferry's forty yards out, going round slowly with all its lights on. There's a man on the deck, with a hat, and a bag on his knees. He waves. He looks as if he's got the hang of it.` },
      back(NAN, 'ask Nan about the ropes', `I SAID mind the ropes. I've said it every day since I finished. People step over them ever so carefully. I wasn't saying it to people, I was saying it to the lad who took over! … Since July? Well. He'll have seen the lights come on, anyway. There's a good long line in the boathouse, up at the Middle Reservoir.`, { goal: 'Ask Nan, by the anchor, about the ropes', who: 'Nan', head: 'Mind the ropes' }),
      { goal: 'Get the long line from the Reservoir Boathouse', where: COIL, r: 6, kit: 'coil', label: 'coil up the line', job: J(7, 'Coiling it up', 'hand'), then: (s, p, ev) => { p.line = true; ev.push({ kind: 'find', name: 'A long line', note: 'A hundred and fifty feet of it, and dry. There’s a wooden ball on one end, so that it wants to go.' }); }, head: 'Clockwise', say: `Clockwise, or it never forgives you. There's a card tied to it. NAN'S. NOT FOR WASHING. It goes round and round your handlebars and there's still some left over for you.` },
      { goal: 'Tie the ferry on', where: EDGE, r: 5, label: 'tie the ferry on', job: J(8, 'Making it fast', 'hand'), then: (s, p, ev) => ev.push({ kind: 'ring' }), head: 'It stays', say: `It takes you three goes to get it out there, and then somebody has it, and it comes in, a pull at a time, as easy as a dog. You put a turn on the bollard, and another, and two half hitches, and one for Nan. The ferry leans on the island. The island doesn't mind.` }],
    theory: `THE FERRY. There's one at this end, and there's one at the other end, and they swap over. So how do you KNOW you got off the one that you got on? You don't. You've been told. Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { dorothea: [0x6a3f5a, 0x3a3f46, 0xe6b893, 0xb9b4aa, 0xd9b25a] };
const CAST = !HERE ? [] : [
  { id: 'dorothea', name: 'Dorothea', look: LOOK.dorothea, home: near('dorothea', () => ({ x: LIBRARY.x - 6, z: LIBRARY.z + 1 }), 0, 10), about: 'I’m the library. Shh. Not you, I say it to the books.',
    line: s => told(s) ? pick(['It’s gone out on loan, that stool. I’ve put it down as furniture, fiction.', 'If there’s thunder, sit on something with feet. Otherwise it’s just a chair.'], s.work?.done.length ?? 0) : pick(['The board’s inside the door. We had a noticeboard, but people noticed it.', 'You can have three out. Books or jobs.', 'We’ve a very good section on bears. It’s empty. He asked us to keep it that way.'], s.work?.done.length ?? 0) },
];
const honeyFor = near('honeyfor', () => who(ISADORA), 1.2, 14);
const MOVES = !HERE ? [] : [
  { order: 'bees', who: 'theo', spot: beside(() => seen('Bellevue Farm Hives'), 'theobees', 5, 20), line: 'Theo went over to Bellevue about some honey, and has started reading to it.', leaves: 'loaves', litter: [['gel', 1.5, 1.2], ['can', -1.4, 1.4]],
    ask: { id: 'honeyloaf', goal: 'Take a honey loaf to Isadora', pay: 7,
      say: `They gave me a jar! I read them a recipe and they gave me a jar. I've put it in a loaf. There's somebody over on Pine Hill who's painting a tower, two hundred times, and I bet they haven't had lunch in any of them. Would you take it over while it's warm?`,
      steps: [{ where: honeyFor, r: 6, label: 'hand over the loaf', who: 'Isadora', head: 'Hold still', say: `Don't put it down there. No, there. A bit left. Don't eat it! … Nobody eat it. There. Two hundred and one. It's the first one that hasn't got a tower in it. That's what was wrong with them. Now we can eat it.` }, back('theo', 'tell Theo', `She PAINTED it? My loaf? With the light on it, and everything? And then she ate it. No, that's right. That's the right order. I'm going to have to sit down.`, { who: 'Theo', head: 'The right order' })] } },
  { order: 'cairn', who: 'mo', spot: beside(() => seen('Melrose Ledge Cairn'), 'mocairn', 5, 22), line: 'Mo stopped at the Melrose cairn. Mo doesn’t stop.', leaves: 'towel', litter: [['gel', 1.3, 1.1], ['gel', -1.4, 1.3], ['bar', 0.7, 1.9]],
    ask: { id: 'sitdown', goal: 'Show Mo how to sit down', pay: 6,
      say: `Four hundred and eleven times I've been past this, and I never knew it had a view. I stopped to look at the cairn. Now I don't know what to do. People sit here, don't they? How do you do it? Is it by time, or is there a number of them?`,
      steps: [{ where: near('mosit', () => seen('Melrose Ledge Cairn'), 5, 22), r: 11, sit: true, head: 'Resting', say: `You sit. Mo watches how you do it, and sits. Mo looks at a watch, and then at the sea, and then at the watch. After a bit it's only the sea. “What’s my heart rate?” says Mo. You say it's probably fine. “Huh,” says Mo.` }, back('mo', 'ask Mo how it was', `Good. Hard at first. I went through a bad patch at about four minutes, and then it sort of opens up. I'm going to do it again Thursday. I'm not going to push it.`, { who: 'Mo', head: 'Recovery' })] } },
  { order: 'maps', who: 'pete', spot: beside(() => seen('Fells Post 28'), 'petemap', 3, 20), line: 'Pete is at Fells Post 28 with a new map, and knows exactly where that is.', leaves: 'reading', litter: [['bottle', 1.4, 1.2], ['bar', -1.3, 1.1]],
    ask: { id: 'teashop', goal: 'See about the tea shop on the map', pay: 7,
      say: `It's a wonderful map! I'm HERE. I've checked it twice. There's only one thing. It says there's a tea shop, down on the sheep meadow, and I went, and there's a table. I expect it's shut Fridays. Would you have a look? I don't like to think I'd got it wrong.`,
      steps: [{ where: TABLE, r: 6, label: 'put a kettle on', job: J(5, 'Putting the kettle on', 'hand'), head: 'Open', say: `There's a table. There's no tea shop. You look at the map, and you look at the table. You get out your stove and put the kettle on, and you write TEA on the back of a card, and stand it up. There. The map's right. There's somebody behind you already. They’d like to know if you do scones.` }, back('pete', 'tell Pete it’s open', `I KNEW it! I said to myself, Pete, it's on the map. Was it busy? Did they have scones? They never do, do they. Oh, that's made my day. I'll go tomorrow, if I can find it.`, { who: 'Pete', head: 'It’s on the map' })] } },
  { order: 'mooring', who: 'gus', spot: beside(() => ({ x: -566, z: 118 }), 'gusferry', 0, 18), line: 'Gus went on the ferry, and got off it, and is nearly sure it went somewhere.', leaves: 'crates', litter: [['can', 1.5, 1], ['bottle', -1.4, 1.3]],
    ask: { id: 'whereami', goal: 'Find out which island Gus is on', pay: 6,
      say: `I got the ferry! I got on, and it went, and I got off. But LOOK at it! It's exactly the same! There's an anchor, there's a town, there's a lady muttering. So either it came back, or there's two of them. Would you go and find a sign? I don't want to ask anybody. It'll sound daft.`,
      steps: [{ where: FINGER, r: 5, label: 'read the fingerpost', head: 'Five ways', say: `BEAR HILL, PINE HILL, THE RESERVOIRS, ROCK CIRCUIT. All the arrows point about the same way. On the back, where only somebody going home would see it, there's a fifth one. It points at the harbor. It says HERE.` }, back('gus', 'tell Gus it’s here', `It's HERE? This is here? That's BRILLIANT! I live here! I had a lovely time, I'd come again. I'd better get back, though. No. Hang on.`, { who: 'Gus', head: 'Here' })] } },
];
const HOURS = {
  theo: { home: ['I’ve done them all the breads. They’re not sure about rye.', 'One of them came and stood on my hand while it was proving. So we were both waiting.'],
    places: [{ id: 'stand', when: early, spot: close(() => who(TOBIAS), 4, 18), say: ['Tobias is doing 1988 again for the young ones. They’ve only been told about it.'] }] },
  mo: { home: ['Nine minutes. That’s a personal best. I think you want it to go up.', 'The chain’s at thirty. I did them slowly. There’s a heron on lap six.'],
    places: [{ id: 'boojum', when: early, spot: close(() => seen('Boojum Rock'), 5, 20), say: ['It goes round this one twice. I asked why. Nobody’d ever asked. I’m going to go round it once.'] }] },
  pete: { home: ['I’m still here. It says so.', 'Somebody asked ME the way. I told them. I watched them go. They didn’t come back! That’s good, isn’t it?'],
    places: [{ id: 'tea', needs: 'cairn', when: day, spot: close(() => TABLE(), 3, 16), say: ['They were open! It’s a very small place. You sort of bring your own.'] }] },
  gus: { home: ['She’s going at ten past. She’s always going at ten past. It’s wonderful.', 'Nan came over with me. She held the rail the whole way and told it things.'],
    places: [{ id: 'anchor', needs: 'maps', when: evening, spot: close(() => who(NAN), 4, 16), say: ['I’m helping Nan mutter. She does the ropes and I do the weather.'] }, { id: 'coop', when: wet, spot: visit('mooring', 6), say: ['I like it in the rain. You can’t see the other side, so it could be anywhere.'] }] },
};
const HINTS = {
  theo: ['cairn', 'Mo came by. I held out a roll, and Mo took it without slowing down. I’ve never seen Mo’s face from the front.', 'I saw Mo SITTING. I didn’t like to say anything. I left a roll on the wall.'],
  mo: ['mooring', 'You can see the ferry from up here. It’s doing laps. It doesn’t get any quicker.', 'The ferry’s stopped going round. I sort of miss it. We had a pace.'],
  pete: ['bees', 'I sat down by some hives to look at the map. It was like being next to somebody who’s not saying something.', 'The bees asked me the way! They did it by dancing. I think I danced yes.'],
  gus: ['maps', 'I had a look at the map before I came! We’re in the pond.', 'There’s a new map! It’s got us on it! It’s got NAN on it, she’s a little cross!'],
};
const SMALL = !HERE ? [] : [
  { id: 'tellbees', label: 'tell the bees something', r: 2, daily: true, ok: s => !!s.work && has(s, 'bees'), where: stand(near('tellbees', () => seen('Bellevue Farm Hives'), 1.5, 10)),
    say: n => ['The Bellevue bees', pick(['You tell them the weather. They’re polite about it.', 'You tell them where you’ve been. The note goes up at the hill, and down again after it.', 'You tell them the thing you hadn’t told anybody. It’s all right. They’ve heard it, or they’ve heard one like it.', 'You tell them there’s nothing new. They’re very pleased. That’s their favorite.', 'You tell them about the other island’s bees. There’s a silence. Then everybody hums at once.'], n)] },
  { id: 'bearbook', label: 'look up bears', r: 2, ok: s => !!s.work, where: stand(near('bearbook', () => ({ x: LIBRARY.x + 3, z: LIBRARY.z }), 0, 6)),
    say: (n, s) => ['The box outside the library', pick(['BEARS: see WALTER P.', has(s, 'maps') ? 'WALTER P.: see MAPS. There’s a new one, folded up, with a ribbon round it.' : 'WALTER P.: see BEARS.', 'A book on knots. It won’t open.', 'BEARS OF THE FELLS, volume two. It’s blank, and it’s overdue.', 'A thriller, with the last page gone. Somebody has written in what they’d have done.'], n)] },
];

export const FELLS_KEY = {
  ...SHARE, map: 'fellsisland', who: 'The library door', orders: ORDERS, moves: MOVES, cast: CAST, hours: HOURS, hints: HINTS, small: SMALL,
  murph: `“A library. They let you take the books HOME. And nobody's asked what they want back.”`,
  // Murph has met Nan, by the bollard. Neither will hear a word.
  pairs: !HERE ? [] : [
    { id: 'ropes', now: false, at: s => has(s, 'mooring') && s.work.murph?.id === 'mooring' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Nan from the anchor', says: '“That’s not the same ferry,” says Murph. “Mind the ropes,” says Nan. “They CHANGED it.” “I’ll change you.” “It had a different HAT on.” “That’s the passenger,” says Nan. Murph writes down PASSENGER, and underlines it.' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which is a drawer', text: `“Dear Chief. One of the small keys has ${FELLS.toUpperCase()} on its tag, and a smear of what I think is honey. The library has the board, behind the door. Ask for Dorothea, and ask quietly. If anybody mentions a bear, there isn't one. No hurry. Hal.”` },
  meet: { who: '', chapter: SHARE.name, goal: 'Find Dorothea, outside the library', where: () => who('dorothea'), pay: 10,
    say: `${FELLS}. Rocks, reservoirs, a town with its back to the wind. Somebody's written THERE IS NO BEAR on the harbor wall, in very good handwriting. Out on the water there's a ferry, turning slowly round, with its lights on.`,
    then(s, ev) { ev.push({ kind: 'say', who: 'Dorothea', chapter: '', goal: 'Four things, and no bear', text: `“You're the Transit. Shh. Not you. We've four on the board, under Miscellaneous: some bees, a cairn, a map and a ferry. Take them in any order, and bring them back when you've finished. What's the little key? Oh, I don't know. Try it in things. That's what I do with the crossword.”` }); } },
  after: !HERE ? [] : [{ id: 'towerlocker', who: 'Dorothea', chapter: 'Under the fire tower', goal: 'Try the small key on the locker under the fire tower', where: LOCKER, near: LOCKER, reach: 4.5, pay: 12,
    say: `That's all four back, and none of them late. I looked up your key. It was in the card index, under KEY, SMALL. It says SEE TOWER, FIRE. There's a locker at the bottom of it that Walter's been keeping his sandwiches on. On, he says. Never in.`,
    then: door('A locker, under the fire tower', `The key turns twice. Inside there's a stool. It's got four legs, and every leg's stood in a glass, like a cat in a puddle. It's for the lookout, in a thunderstorm: you sit up on it with your feet off the floor, and the lightning goes and bothers somebody else. There's a card on it. SIT. WAIT. COUNT. The seat's worn quite smooth from counting. You take it down carefully, a glass at a time.`) }],
  last: { who: 'A letter from Hal', chapter: FELLS, goal: 'About a stool', say: `“Dear Chief. The stool's here. Dana put it at the table and then we both stood and looked at the sky. Not a cloud. It's the first time I've been sorry about that. I had a go on it, to be sure. One, two, three. It's very restful, being that ready for something. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'bees', n: 'Honey, from the Bellevue bees', gives: 'pie', where: near('honeystop', () => who(TOBIAS), 3, 14) },
    { order: 'maps', n: 'Walter P.’s flask', gives: 'assam', where: near('flask', () => who(WALTER), 3, 14) },
  ],
};
