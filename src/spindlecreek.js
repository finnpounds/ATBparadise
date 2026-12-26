// The Seven Keys on Spindle Creek (map id driftless): four repairs, any order, and a door under a cow (keys.js has what the outer islands share; repairs.js runs it; lochring.js is the
// pattern). A fibreglass cow who told the time and doesn't, a windmill tied down with kite string, a vat that is stirred by bicycle, and a scarecrow the crows have stopped believing in.
// Each lets somebody go somewhere: Gus to the cow, Ines to the windmill, Rosa to the cheese, Priya to the oats.
// The people who live there are localbook.js's: Solveig has the third Bessie and a nisse (a farm gnome) who moved out after the second, Verlyn says "Yep", Birdie collects cantilevers,
// Merritt fishes, Delmar's curds squeak. The two mounds are real people's and old, and nothing here is about them.
import { MAP_ID, MAPS } from './maps.js';
import { J } from './workorder.js';
import { near, pin, sight, seen, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, find, pick } from './longway.js';
import { SHARE, door } from './keys.js';
import { poured } from './rides.js';

const HERE = MAP_ID === 'driftless', CREEK = MAPS.driftless.name;
const SOLVEIG = 'norskedal', VERLYN = 'ridgeville', BIRDIE = 'esofea', MERRITT = 'badaxe', DELMAR = 'coonprairie';   // the locals' ids (localbook.js)
const kit = lender('Signe', 'signe');

const apart = (f, r) => (x, z) => Math.hypot(x - f().x, z - f().z) > r;
const COW = near('undercow', () => seen('Bessie'), 4, 16, apart(() => who(SOLVEIG), 3)), WINDMILL = sight('Hegg Windmill', 3, 14), BISHOP = sight('The Corn Bishop', 2, 12), CAIRN = sight('Bluff Top Cairn', 2, 14), TUNNEL = sight('Tunnel No. 3', 0, 20);
export const VAT = pin(near('vat', () => who(DELMAR), 4, 20), () => { const v = near('vat', () => who(DELMAR), 4, 20)(), d = who(DELMAR), l = Math.hypot(d.x - v.x, d.z - v.z) || 1; return [v.x - (d.x - v.x) / l * 1.7, v.z - (d.z - v.z) / l * 1.7, 0.2]; });   // the pin over the vat itself (spindlecreekMesh.js)
export const CELLAR = near('rootcellar', () => who(SOLVEIG).leads.at(-1).spot, 1, 14);      // the fire by the Root Cellar, where the nisse lives now

const ORDERS = !HERE ? [] : [
  kit({ id: 'moo', name: 'The Third Bessie', pay: 9, on: 'A cow in Norskedal who used to say what time it was',
    say: `Bessie (third): not mooing. Town: late.`,
    list: [
      back(SOLVEIG, 'ask about Bessie', `She did every hour, on the hour. She'd a horn in her, and a bellows, and people set their pies by it. Then Tuesday at two she only breathed out. Nobody's known what time it is since. I've had the same pie in for, well. I don't know, do I?`, { goal: 'Ask Solveig about Bessie', who: 'Solveig', head: 'On the hour' }),
      { goal: 'Look inside Bessie', where: COW, r: 6, label: 'look in the cow', job: J(6, 'Reaching up', 'hand'), head: 'It goes a long way in', say: `There's a flap. You put your arm in up to the shoulder, and find a brass horn, a clockwork the size of a loaf, and a leather bellows with a split in it. There's a label: MADE FOR THE SECOND. Somebody has crossed out SECOND. It's quite warm in there.` },
      { goal: 'Patch the bellows', where: COW, r: 6, label: 'patch it', job: J(8, 'Patching a cow'), then: (s, p, ev) => ev.push({ kind: 'ring', pitch: 98 }), who: 'Solveig', head: 'Two o’clock', say: `Oh, there she goes! Two! She's still on two. She'd been holding that since Tuesday. Well, that's my pie done, then. That's everybody's pie.` }],
    theory: `A cow. Third one. FIBREGLASS. You ask what happened to the second and they look at their shoes. I'll tell you who likes a cow. Who sits by the milk? Who's ALWAYS sat by the milk? Also, the cats.` }),

  kit({ id: 'gust', name: 'Tied Down', pay: 9, on: 'The Hegg Windmill, which has wind and no water',
    say: `Hegg Windmill: going round. Not going up and down.`,
    list: [
      { goal: 'Look at the Hegg Windmill', where: WINDMILL, r: 8, label: 'look up it', head: 'There’s a kite in it', say: `The wheel's going round, and the rod that ought to go up and down is tied to the tower with string. It's kite string, and there's a great deal of it. It goes round and round and up, and there's the kite, at the top. It's red. It's been up there a while. A bird's had a family in it.` },
      back(BIRDIE, 'ask Birdie whose it is', `Red? With a tail? That's mine! I let go of it when I was nine. I didn't mean to. I only wanted to see what it'd do. Has it been there ALL this time? I looked for it up. I never thought of looking for it stopped. Here, take the nice scissors. Be kind to the knots.`, { goal: 'Ask Birdie, at Esofea Feed Mill, about a red kite', who: 'Birdie', head: 'I looked for it up', then: find('The nice scissors', 'They’re shaped like a heron. She keeps them for ribbon.') }),
      { goal: 'Cut the windmill loose', where: WINDMILL, r: 8, label: 'climb up and cut it', job: J(9, 'Being kind to the knots'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Clank', say: `The last one goes, and the rod drops, and the whole tower says “clank”. Then there's a long gurgle from a long way down. Then a mouthful of water comes out of the pipe, and then a bucketful. A cow you hadn't noticed gets up and comes over. The kite weighs nothing at all.` }],
    theory: `It was TIED. With string. Miles of it, round and round, in and out, all in a tangle. That's not weather. That's not a CHILD. I've seen what that's like. I had a ball of wool. Once. Also, the cats.` }),

  kit({ id: 'curds', name: 'Yesterday’s', pay: 9, on: 'The vat at the Coon Prairie Cheese Factory, and curds that don’t say anything',
    say: `Curds, Coon Prairie: silent. Please send bicycle person.`,
    list: [
      { goal: 'Try a curd at the Coon Prairie Cheese Factory', where: VAT, r: 6, label: 'eat a curd', who: 'Delmar', head: 'Nothing', say: `Bite it. Go on. You hear that? No! Nobody does! It's fresh this morning, and it's as quiet as a Sunday. It's not the milk. It's the stirring. That's the stirrer, there. My brother rode it. Sixteen miles every morning, and never left the yard. The chain's gone, and so's he. He's gone to see where he'd got to.` },
      back(MERRITT, 'ask Merritt for a chain link', `Shh. A master link? Third row, next to the mayfly. I tied it for a trout who'd seen everything. He came up and looked at it for a good long time, and I think he'd have liked it, if he'd had a bike. Take it. Quietly.`, { goal: 'Ask Merritt, at the Timber Coulee Fly Shop, for a chain link', who: 'Merritt', head: 'Third row', then: find('A master link, tied as a fly', 'It has two small feathers and a turn of gold wire. It would fit a seven-speed.') }),
      { goal: 'Put the chain back on the vat', where: VAT, r: 6, label: 'join the chain, and ride', job: J(9, 'Stirring'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), who: 'Delmar', head: 'Hear that?', say: `Round she goes! Keep it steady, up the hill a bit, there's always a hill at mile four. Now try one. There! THERE! You hear that? That's TODAY'S! And you hear THAT? That's the shelf. It doesn't like the stirring. That's a twelve-month cheddar, that is, and it's found the door.` },
      { goal: 'Catch the cheese', where: VAT, ride: { kind: 'chase', thing: 'cheese', to: () => HATS(), m: 520, pace: 5.4, goal: 'Catch the cheese: ride right up to it' }, who: 'Delmar', head: 'Twelve months', say: (s, p) => `${p.ride?.first ? 'You got it! On the run!' : 'It got tired, did it? They do. They’re not built for the flat.'} My brother went after one of those, the once. Best four miles he ever rode. That's what started it all, I think. I'll put it at the back. No. I'll put it at the front. It's seen things.` }],
    theory: `It SQUEAKED. The cheese. And it stopped. When does a thing that squeaks stop squeaking? I'll tell you when. When there's somebody at the DOOR. When it's heard a little BELL on a collar. That's not cheese, that's sense. Also, the cats.` }),

  kit({ id: 'bishop', name: 'The Corn Bishop', pay: 9, on: 'A scarecrow, west of Ridgeville, and seven crows who’ve moved out',
    say: `Corn Bishop: no congregation.`,
    list: [
      { goal: 'Look at the Corn Bishop', where: BISHOP, r: 6, label: 'look at the bishop', head: 'He’s lost some straw', say: `He's stood out there with his arms wide, and nobody's on them. The seven crows are along the fence with their backs to him. He's gone thin. You can see the broom handle. It's hard to believe in somebody when you can see the broom handle.` },
      back(VERLYN, 'ask Verlyn for some straw', `Yep. (He goes into the shed. He's gone for some time. He comes out with a sack, and a clean collar, ironed.) Kept it by. (He looks at the sky.) He did my wedding.`, { goal: 'Ask Verlyn, at Ridgeville Implement, for some straw', who: 'Verlyn', head: 'Yep', then: find('A sack of straw, and a clean collar', 'The collar has been ironed, and folded round a card so that it’ll keep its shape. The card’s from a wedding.') }),
      { goal: 'Stuff the Corn Bishop', where: BISHOP, r: 6, label: 'fill him out', job: J(9, 'Stuffing a bishop', 'hand'), head: 'One of them turns round', say: `You start at the feet. By the elbows he's got a look of somebody. You put the collar on last. Behind you, on the fence, there's a sort of cough. One of them has turned round. It isn't saying anything. It's only looking.` }],
    theory: `Seven birds. On a FENCE. All looking the other way. What do you do when you don't want somebody to know you've seen them? You look the OTHER WAY. So who was coming up behind the bishop? On four feet? In no hurry? Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const CAST = !HERE ? [] : [
  { id: 'signe', name: 'Signe', look: [0x5a7a9a, 0x3a3f50, 0xf0c8a4, 0xe6e4de, 0xc8372d], home: near('alma', () => seen('Bessie'), 6, 24, apart(() => who(SOLVEIG), 6)), about: 'I do the board, and I do the coffee. You’ll have some. No? You’ll have a little.',
    line: s => has(s, 'moo') ? pick(['That’s three. Or it’s two, and she’s pleased about something.', 'You could stay for a bite. It’s only a little lunch. It’s eleven dishes.', 'Well, it could be worse. That’s what we say here when it’s lovely.'], s.work?.done.length ?? 0) : pick(['It’s about ten to. I couldn’t say what.', 'I’d ask you to lunch, but I don’t know if you’ve missed it.'], s.work?.done.length ?? 0) },
];
export const PIES = near('pietable', () => seen('Bessie'), 5, 20, apart(() => CAST[0].home(), 4));
export const HATS = near('hats', () => seen('Bluff Top Cairn'), 2, 14);
const BENCH = near('gusmoo', () => seen('Bessie'), 6, 28, (x, z) => apart(() => who(SOLVEIG), 5)(x, z) && apart(() => CAST[0].home(), 4)(x, z)), RINDS = near('rosacurds', () => who(DELMAR), 5, 26, (x, z) => apart(VAT, 5)(x, z));
const MOVES = !HERE ? [] : [
  { order: 'moo', who: 'gus', spot: () => BENCH().stand, line: 'Gus heard Bessie from the boat, and has come to be there for the next one.', leaves: 'picnic', litter: [['can', 1.5, 1.2], ['bar', -1.4, 1.4]],
    ask: { id: 'porridge', goal: 'Take a bowl of porridge to the Root Cellar', pay: 7,
      say: `She's got a gnome! Solveig has. He used to live in the barn, and he did the cows at night. Then there was a mistake with his porridge. He has it with butter, and the butter goes on TOP. They'd put it at the bottom, for a surprise. He didn't look at the bottom. And that was the end of the second Bessie! I've made him one. You can see the butter from here!`,
      steps: [{ where: CELLAR, r: 6, ride: { kind: 'full', thing: 'porridge', goal: 'Take the porridge to the Root Cellar, butter side up' }, label: 'put the bowl down', job: J(4, 'Turning it so the butter shows', 'hand'), head: 'You look at a tree for a bit', say: (s, p) => `You put it on a stump. ${poured(p, 'It’s all there, and the butter’s on top.', 'There’s about half of it, but the butter’s on top, and that’s the half that matters.', 'There’s a spoonful, with the butter sitting on it like a hat.')} It'd be rude to watch, so you look at a tree. It's a nice tree. When you look back the bowl's empty, and it's been washed, and dried, and the spoon's across it. There's a little pat of butter on the stump, on its own. That's for you.` },
        back('gus', 'give Gus the bowl', `He's WASHED it! And he left you some? That's him saying it's all right! Do you think he'll come back? No, don't say. Solveig's put a light on in the barn. She says it's for the cow.`, { who: 'Gus', head: 'It’s for the cow' })] } },
  { order: 'gust', who: 'ines', spot: beside(() => seen('Hegg Windmill'), 'ineswind', 6, 26), line: 'Ines is at the Hegg Windmill, trying to draw the wind and getting the windmill.', leaves: 'page', litter: [['bottle', 1.5, 1.2], ['gel', -1.4, 1.1]],
    ask: { id: 'hats', goal: 'Find out where the wind goes', pay: 7,
      say: `I can draw where it is. That's easy, it's where everything's leaning. I can't draw where it's going. It all goes that way, look, over the hill to the west, every day, and it never comes back. There must be a good deal of it somewhere. Would you go and look? It goes over the cairn, on the bluff.`,
      steps: [{ where: HATS, ride: { kind: 'after', thing: 'hat', pace: 6.5, gap: 10, goal: 'Follow the hat: it knows where the wind goes', who: '', lines: ['A straw hat goes by, about head high. Nobody’s under it. It isn’t hurrying.', 'It goes over a fence. You go round. It waits, turning.', 'Two people at a gate lift their own hats to it.', 'It’s slowing down, the way you do near home.'] }, head: 'Hats', say: `It stops here. You can feel it stop. And in the grass, all along the lip of the bluff, there are hats. Straw ones, a bowler, a bathing cap, a great many caps. They're in rows. Somebody has been putting them in order of size. There's one of yours. You haven't lost it yet. You leave it where it is.` },
        back('ines', 'tell Ines', `Hats. Of course it's hats. Was there a green one with a feather? 1998, on a pier. No, don't tell me, I'll draw it as if there was. So that's what it's for. All that way, every day, for a hat.`, { who: 'Ines', head: 'All that way' })] } },
  { order: 'curds', who: 'rosa', spot: () => RINDS().stand, line: 'Rosa is at the Coon Prairie Cheese Factory, listening to the cheese.', leaves: 'crates', litter: [['can', 1.4, 1.2], ['can', -1.5, 1]],
    ask: { id: 'hummer', goal: 'Take a bag of curds to Tunnel No. 3', pay: 7,
      say: `These are in F. I've been through the whole bag. There's a fellow in that tunnel who hums, and he's in F as well, I heard him from the train. He's been on the one note since 1873. He must've thought there was nobody to go with. Leave him these. You needn't go right in.`,
      steps: [{ where: TUNNEL, r: 9, label: 'leave the bag on the ledge', then: (s, ev) => ev.push({ kind: 'ring', pitch: 87 }), head: 'F', say: `“Hmmmm,” says the tunnel. You put the bag on a ledge. The humming stops. A paper bag rustles, for some time. There's a squeak. There's quite a long quiet. And then, in the dark, very low, he goes up one. It's the first time in a hundred and fifty years. It's a G.` },
        back('rosa', 'tell Rosa', `He went UP? On his own? Oh, he's off, then. That's how it starts. He'll be wanting a B flat by Christmas. I'll put some aside.`, { who: 'Rosa', head: 'By Christmas' })] } },
  { order: 'bishop', who: 'priya', spot: beside(() => seen('The Corn Bishop'), 'priyabishop', 5, 24), line: 'Priya is out in the oats west of Ridgeville, with a bishop and seven crows.', leaves: 'reading', litter: [['bar', 1.4, 1.3], ['bottle', -1.5, 1.1]],
    ask: { id: 'sermon', goal: 'Get the Corn Bishop something to say', pay: 6,
      say: `They've all come back, and they're sat there, look, on his arms, and they're waiting. He's got nothing for them. You can see he feels it. Would you ask Verlyn? He's the only one round here who can write a short one.`,
      steps: [back(VERLYN, 'ask Verlyn for a sermon', `(He looks at the hills. He looks at his boots. He takes a pencil from behind his ear, and a feed bag, and writes for a while, and crosses some of it out. He crosses out some more.) Yep.`, { who: 'Verlyn', head: 'A short one' }),
        back('priya', 'take Priya the sermon', `It says “Oats.” That's all that's left. It's the best thing I ever read. I read it out, and nobody moved. Then the big one on the end bowed. I'm going to read it again on Sunday. I might do it slower.`, { who: 'Priya', head: 'Oats' })] } },
];
const HOURS = {
  gus: { home: ['She did ELEVEN! I counted! Then I had to have a sit down.', 'I moo back. You don’t have to. I think she likes to know it’s got through.'],
    places: [{ id: 'cellar', when: early, spot: close(CELLAR, 9, 30), say: ['I’m not looking. I’m just stood near. Is there a light on?'] }] },
  ines: { home: ['I drew it leaning on me. It’s mostly my scarf.', 'If you leave the page out, it turns over by itself. It’s got opinions.'],
    places: [{ id: 'cairn', when: evening, spot: close(() => seen('Bluff Top Cairn'), 7, 26), say: ['I haven’t gone to look. I’ve gone to be near it.'] }] },
  rosa: { home: ['This batch is sharp. I don’t mean the taste.', 'He plays me the end pieces. They’re the low ones.'],
    places: [{ id: 'cow', needs: 'moo', when: day, spot: visit('moo', 7), say: ['She’s an E flat. Between you and me, so’s Gus.'] }] },
  priya: { home: ['They’ve a favorite arm. It’s the left. He holds it a bit higher for them.', 'I asked the big one what he thought. He thought about it.'],
    places: [{ id: 'mill', needs: 'gust', when: wet, spot: visit('gust', 7), say: ['Everybody’s hat’s come off but mine. I’ve got it in my pocket.'] }] },
};
const HINTS = {
  gus: ['gust', 'There’s a windmill over there with a kite in it! I waved. I thought it was somebody.', 'It’s going up and down! It sounds like a train that lives in one place.'],
  ines: ['bishop', 'I drew the scarecrow. I drew seven crows with their backs to him. I couldn’t do their faces, so I don’t know what he did.', 'They’re back on his arms. I’ve had to turn the paper sideways.'],
  rosa: ['moo', 'Is it lunch? Nobody’ll say. They look at that cow, and then they look at the oven.', 'That’s the hour! You can feel it in the spoons.'],
  priya: ['curds', 'I had a curd and it didn’t say a word. I felt I’d done something.', 'It squeaked! I apologized to it, and I ate it.'],
};
const SMALL = !HERE ? [] : [
  { id: 'cowtime', label: 'ask Bessie the time', r: 3, ok: s => has(s, 'moo'), where: stand(near('cowtime', () => seen('Bessie'), 3.4, 14)),
    say: n => ['Bessie', pick(['She doesn’t say. It isn’t the hour. She’s very strict.', 'You put your ear to her side. It ticks. Then it stops, and you think it’s listening.', 'Her udder’s still gold. Somebody has polished it since yesterday, a bit higher up than you could reach.'], n)] },
  { id: 'vatride', label: 'ride the vat', r: 2.6, daily: true, ok: s => has(s, 'curds'), where: stand(near('vatride', () => VAT(), 1.6, 10)),
    say: n => ['The vat at Coon Prairie', pick(['You ride a mile and a half. The view doesn’t change. The cheese does.', 'There’s a postcard on the handlebars, from Delmar’s brother. “Got as far as I’d got to. It’s nice. It’s a bit like the yard.”', 'There’s a hill at mile four. There really is. You couldn’t say where.'], n)] },
  { id: 'collar', label: 'straighten the bishop’s collar', r: 2.4, ok: s => has(s, 'bishop'), where: stand(near('collar', () => seen('The Corn Bishop'), 1.6, 10)),
    say: n => ['The Corn Bishop', pick(['It was straight. Now it’s straight and you’ve been polite.', 'One of the crows moves up, to make room.', 'There’s confetti in his pocket. It’s quite old. It’s mostly oats.'], n)] },
];

export const SPINDLE_CREEK = {
  hours: HOURS, hints: HINTS, small: SMALL,
  ...SHARE, map: 'driftless', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  murph: `“A whole island where everybody's POLITE. What are they covering up?”`,
  pairs: !HERE ? [] : [
    { id: 'yepmurph', now: false, at: s => has(s, 'bishop') && s.work.murph?.id === 'bishop' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph and Verlyn', says: 'Murph tells Verlyn all of it, from the tins onward. It takes an hour and ten minutes. Verlyn looks at the oats. “Yep,” says Verlyn. Murph sits down on the fence. Nobody’s ever said that before.' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, about a key', text: `“Dear Chief. ${CREEK} is on one of the tags. On the back it says UNDER THE COW. I've looked at that from a number of sides. A lady called Signe has a board up by the cheese co-op there, and she says there is a cow, and to bring a dish. I'd bring a dish. Hal.”` },
  meet: { who: '', chapter: 'The Seven Keys', goal: 'Find Signe, by Bessie in Norskedal', where: () => who('signe'), pay: 10,
    say: `${CREEK}. The hills are the size of hills, and there's a creek in every one of them, and somebody's waved at you from a tractor. By the co-op there's a cow as big as a truck. She isn't saying anything.`,
    then(s, ev) { ev.push({ kind: 'say', who: 'Signe', chapter: '', goal: 'You’ll have some coffee', text: `“You're the one from the Transit! You'll have some coffee. It's four things. It isn't much. There's Bessie here, and she's stopped. There's the Hegg windmill, there's Delmar's cheese, that's gone quiet, and the bishop's lost his crows. Any order. Well, I'd have the coffee first.”` }); } },
  after: !HERE ? [] : [{ id: 'cowdoor', who: 'Solveig', chapter: 'Under the cow', goal: 'Try the key at Bessie, in Norskedal', where: COW, near: COW, reach: 5, pay: 12,
    say: `Under the cow? There's only the block she stands on, under the cow. There's a little iron door in that. We thought it was the meter.`,
    then: door('Under the cow', `UNDER THE COW, it says, and there is one, and it's a door the size of a bread bin, in the block she stands on. You have to lie down. It's dry in there, and it smells of hay. There's a very small lantern on a nail. There's a very small pair of boots, side by side. And there's a milking stool, with three legs, worn to a shine, and that one's your size. Solveig has a look over your shoulder. She doesn't say anything about the boots. “That was the first Bessie's,” she says. “The real one's.” She gives it a wipe with her apron. It goes on the next boat, to your yard.`) }],
  last: { who: 'A letter from Hal', chapter: CREEK, goal: 'About a stool', say: `“Dear Chief. The stool's come. It has three legs, and it doesn't wobble, and the table has four, and it does. I've been thinking about that all week. There was a pat of butter on the seat, in a leaf. I've had it on my toast. I hope that was right. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'moo', n: 'The pie table at Norskedal', gives: 'pie', where: PIES },
    { order: 'curds', n: 'The curd bucket at Coon Prairie', gives: 'cheese', where: near('curdbucket', () => VAT(), 2.4, 14) },
  ],
};
