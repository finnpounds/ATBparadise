// The Seven Keys on Paradise Valley (keys.js has what these chapters share; repairs.js runs it): four repairs, any order, and a small door. A freezer that kept an egg warm, a sign
// that says less than it meant to, a telescope that has only ever seen one window, and a marsh that did as it was told. Each lets somebody go somewhere: an ice cream for Priya,
// a table at the café for Colette, the top of a hill for Pete, who is lost, and the frogs for Gus. Every word of it is Claude's. Told as the others are: dry, short, nobody
// nags. Murph is always wrong. Who is at the telescope on the mesa, and what the tall gray thing is for, nobody says.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { J } from './workorder.js';
import { near, pin, spot, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick } from './longway.js';
import { SHARE, door } from './keys.js';
import { poured } from './rides.js';

const HERE = MAP_ID === 'paradise', VALLEY = MAPS.paradise.name;
const GRETCHEN = 'baldy', WINNIE = 'lake', SILAS = 'marsh';                          // the locals' ids (localbook.js)
const kit = lender('Hattie', 'hattie');

// Where the things stand (paradisekeyMesh.js draws them): the sign over Main Street, the lamp in the reeds, the telescope, the board on the marsh, the man's window and the small gray door.
export const SIGN = { x: 22, z: 159, half: 7 }, LAMP = { x: 590, z: 264 }, SCOPE = { x: -412, z: -456 }, SINK = { x: -68.4, z: 151, y: 1.25 }, GRAY = { x: -13, z: 143, half: 2 }, FARM = { x: 274.5, z: 533 };
const KIOSK = pin(spot(614, 240, 0, 8), () => [617.2, 243.4, 0.1]), NEST = near('nest', () => LAMP, 1.2, 9), UNDER = spot(16, 159, 0, 8), LEMON = near('lemon', () => FARM, 2, 12), EYE = near('eyepiece', () => SCOPE, 1.1, 8);
export const HUSH = near('hush', () => ({ x: -600, z: -40 }), 1.2, 14);               // Silas's board, and where you stand to it
const PANE = near('pane', () => ({ x: SINK.x, z: SINK.z + 2 }), 0, 6), SMALLDOOR = near('smalldoor', () => ({ x: GRAY.x, z: GRAY.z + 4 }), 0, 6);
const shore = near('shore', () => ({ x: 598.7, z: 249.3 }), 0, 9);

const ORDERS = !HERE ? [] : [
  kit({ id: 'freezer', name: 'The Ice Cream Freezer', pay: 8, on: 'The freezer at the Lakeside Kiosk, and the summer that was meant to be in it',
    say: `Freezer, Lakeside Kiosk: died in June. No flowers.`,
    list: [
      { goal: 'Look in the freezer at the Lakeside Kiosk', where: KIOSK, r: 5, label: 'look in the freezer', head: 'Warm', say: `There's a cardigan in it, folded, and a jigsaw. It isn't dead. It isn't plugged in. There's a plug in the wall, but it's somebody else's plug, with a long orange cord on it, and the cord goes out of the window.` },
      { goal: 'See where the orange cord goes', where: NEST, r: 5, label: 'wind the cord in', job: J(6, 'Winding in the cord', 'hand'), then: (s, p, ev) => { p.wound = true; ev.push({ kind: 'clunk' }); }, head: 'For the egg', say: `Down the bank, through the reeds, and up a stick to a red lamp. Under the lamp there's a nest, and half an eggshell. There's a card on the stick, in Winnie's writing: ONLY TILL IT'S OUT. It's been out since July. You can hear it. It's on the lake, shouting at a boat.` },
      { goal: 'Plug the freezer in', where: KIOSK, r: 5, label: 'plug it in', job: J(5, 'Thumping it, low, on the left', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Low, on the left', say: `You plug it in. Nothing. You give it a thump, low, on the left, where there's a dent from all the other times. It shudders, and it hums. It's very nearly a tune. A small light comes on inside, and there's the cardigan.` }],
    theory: `THE FREEZER. It makes cold. Out of what? It's got a plug. I've looked in a plug. There's no cold in there. So it's getting it from SOMEWHERE, and somewhere's sat there wondering why it's warm. Also, the cats.` }),

  kit({ id: 'neon', name: 'The Sign on Main Street', pay: 9, on: 'The sign over Main Street, the whole word of it',
    say: `Sign, Main Street: lit. Reads PARIS. It's been two years. We've had eleven people.`,
    list: [
      { goal: 'Read the sign over Main Street', where: UNDER, r: 5, label: 'read the sign', head: 'PARIS', say: `It's blue, and it hums. P, A, R, and a gap, and I, S, and a gap. The A, the D and the E went in the big wind. There's a woman stood under it with a small suitcase, looking up, the way you look at something you've come a long way to see.` },
      { goal: 'Ask at the Farm Stand about three pink letters', where: LEMON, r: 5, label: 'take the letters down', job: J(6, 'Undoing three letters', 'spanners'), then: (s, p, ev) => { p.took = true; ev.push({ kind: 'find', name: 'Three letters', note: 'An A, a D and an E, in pink neon. They buzz a little when you carry them past a lamp.' }); }, who: 'The Farm Stand', head: 'LEMON', say: `“It was going to say LEMONS. I'd done as far as the N. Then there was that wind, and in the morning there was ADE in the squash. I'd never thought of ADE! We've sold nothing else since. You have them back. I think people know now.”` },
      { goal: 'Put the letters back', where: UNDER, r: 5, need: 'spanners', ride: { kind: 'full', thing: 'letters', goal: 'Carry the A, the D and the E home: they’re glass' }, label: 'put the letters back', job: J(9, 'Putting back A, D and E'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'It buzzes', say: (s, p) => `${poured(p, 'Not a chip on them.', 'The E has turned round on the way. You turn it back.', 'They’ve come as an E, a D and an A, and one of them has a hiccup.')} They're pink, and the rest is blue. It takes them a while, like people getting up. Then it's all there, the whole width of the street. The woman with the suitcase reads it. She reads it again. “Ah,” she says. “It's longer than I thought.”` }],
    theory: `PARIS. Two years it said PARIS and everybody laughed. “Where's the tower, then?” they said. Middle of town. Forty feet. Gray. No windows. I'm only saying what I can see. Also, the cats.` }),

  kit({ id: 'scope', name: 'The Telescope on Old Baldy', pay: 8, on: 'The telescope on Old Baldy, and everything it had not looked at',
    say: `Telescope, Old Baldy: one view. It's a kitchen.`,
    list: [
      { goal: 'Look through the telescope on Old Baldy', where: EYE, r: 5, label: 'look through it', head: 'A kitchen', say: `It's pointed at one window, down in town, and it won't turn. There's a man at a sink. He's washing a plate. He looks up, right at you, half a mile off, and he waves. He doesn't look surprised. You wave. Then you feel you ought to have something to say.` },
      { goal: 'Empty its coin box', where: EYE, r: 5, label: 'empty the coin box', job: J(6, 'Emptying the coin box', 'hand'), then: (s, p, ev) => { p.empty = true; ev.push({ kind: 'find', name: 'Nine years of nickels', note: 'Eleven hundred and four of them, a button, and a slip of paper: IOU ONE NICKEL. It’s signed Gretchen.' }); }, head: 'Full', say: `It's full. It's been full for nine years, and after that they went down into the works. Everybody who ever came up here paid a nickel to look at that man.` },
      { goal: 'Work the mount loose', where: EYE, r: 5, need: 'spanners', label: 'loosen the mount', job: J(8, 'Loosening the mount'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'It turns', say: `The big nut lets go, and the telescope swings round, all by itself, over the town and the lake and the woods, and stops at the mesa. It stops as if that's what it's been wanting to look at the whole time.` }],
    theory: `THE TELESCOPE. Look in the small end, everything's BIG. Look in the big end, everything's SMALL. So which size ARE we? It depends who's looking. So who's LOOKING? Also, the cats.` }),

  kit({ id: 'frogs', name: 'The Quiet Marsh', pay: 8, on: 'Four hundred frogs, on Cattail Marsh, after dark',
    say: `Frogs, Cattail Marsh: stopped. Nobody's touched them.`,
    list: [
      { goal: 'Stand on the Marsh Boardwalk and listen', where: HUSH, r: 5, label: 'stand and listen', head: 'Nothing', say: `You wouldn't think you could hear four hundred frogs not saying anything. You can. It's like a waiting room. There's one on the boards, right by your foot. It looks at you. Then it looks at a sign.` },
      back(SILAS, 'ask Silas about the sign', `QUIET PLEASE? That's mine. That was for Sully, he hums when he fishes. I put it up in April and I went home, and when I came back it was done. All of it. The whole marsh. I thought, that's a very good sign. … I didn't know they could read.`, { goal: 'Ask Silas about the sign', who: 'Silas', head: 'Since April' }),
      { goal: 'Turn the sign round', where: HUSH, r: 5, label: 'write on the back of it', job: J(6, 'Lettering the back of it', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'As you were', say: `You turn it round, and on the back you write AS YOU WERE, in big plain letters. You stand out of the way, so everybody can see. It's a while. Then a long way off, in the reeds, somebody clears their throat.` }],
    theory: `THE FROGS. Four hundred of them, and they all stopped AT ONCE. You can't get four people to stop at once. I've been in a band. Somebody COUNTED them out. Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { hattie: [0x2f4a5a, 0x2c3034, 0xc99070, 0x6b5a50, 0x2f4a5a], colette: [0x26364f, 0xd9cdb4, 0xf0cdb0, 0x3a2a22, 0x9c2f3a] };
const CAST = !HERE ? [] : [
  { id: 'hattie', name: 'Hattie', look: LOOK.hattie, home: near('hattie', () => ({ x: 5, z: 182 }), 5, 18), about: 'I’m the depot. There’s a building as well.',
    line: s => told(s) ? pick(['It went out of here on the twelve o’clock, in the guard’s van, rocking. He gave it a ticket.', 'I went and stood in it. There’s nothing in there now. It’s a very good nothing.'], s.work?.done.length ?? 0) : pick(['Trains are on time. It’s the time that wants looking at.', 'You can’t miss it, it’s left at the tall gray thing. Everything is.', 'I keep the lost property. Mostly it keeps itself.'], s.work?.done.length ?? 0) },
  { id: 'colette', name: 'Colette', look: LOOK.colette, home: near('colette', () => ({ x: 14, z: 163.5 }), 0, 9), about: 'I came for a weekend. In the spring. I am still arriving.',
    line: s => has(s, 'neon') ? 'It has three more letters than I paid for. I’m not complaining.' : 'It is smaller than they say. But the light is good, no?' },
];
const MOVES = !HERE ? [] : [
  { order: 'freezer', who: 'priya', spot: beside(() => ({ x: 610, z: 246 }), 'priyacone', 0, 16), line: 'Priya went down to the lake for one ice cream, and is still there.', leaves: 'chairs', litter: [['gel', 1.5, 1.2], ['can', -1.4, 1.5]],
    ask: { id: 'cone', goal: 'Get an ice cream to Dee', pay: 6,
      say: `I bought this one for Dee. Dee's just round there, by the outlet, and it's pistachio, and I got as far as that post and I'd eaten it. So I came back. This is the third. I can't be trusted. You've got wheels. Would you? It's already a drink on one side.`,
      steps: [{ where: near('deecone', () => who('Dee'), 1, 14), r: 6, ride: { kind: 'full', thing: 'cone', melts: 330, goal: 'Get the ice cream to Dee while it is one' }, label: 'give Dee the ice cream', who: 'Dee', head: 'Pistachio', say: (s, p) => `${poured(p, 'Is that an ice cream? It IS. It’s standing up! Quick, before it notices. There, it’s noticed. It’s a cold green drink with a biscuit in it.', 'Is that an ice cream? It’s thinking about it. It’s mostly a cold green drink with a biscuit in it.', 'Is that an ice cream? It was. It’s a cold green drink with a biscuit in it.')} That's how my mother made them. We hadn't got a freezer. This is 1978, this is, exactly. Hold on, I've a bite.` }, back('priya', 'tell Priya it got there', `As a DRINK? But it got there! That's further than any of mine. Here, I got you one, for the ride back. I've only had the one side.`, { who: 'Priya', head: 'It got there' })] } },
  { order: 'neon', who: 'colette', spot: beside(() => ({ x: -35, z: 156.5 }), 'colettecafe', 0, 12), line: 'Colette took a table at the café, and has not given it back.', leaves: 'reading', litter: [['can', 1.5, 1.1], ['gel', -1.3, 1.4]],
    ask: { id: 'cardhome', goal: 'Post Colette’s card home', pay: 5,
      say: `Since the spring I am telling my sister that I'm in Paris. I don't like to lie to her, so I say only what is so. It's small. The bread's not good. The people are kind, it's strange. Now I've written: “It's longer than I thought.” Would you post it? The box here is looking at me.`,
      steps: [{ where: near('cardbox', () => ({ x: -60.3, z: 321.7 }), 0.8, 12), r: 5, label: 'post the card', head: 'Posted', say: `It's a picture of the tower, because that's the only card she had. She's put PARIS along the bottom, in ink. Then, in another ink, the other three letters.` }, back('colette', 'tell Colette', `It's gone? Good. Then it's true. Sit down. The coffee here is terrible. I've had four.`, { who: 'Colette', head: 'Then it’s true' })] } },
  { order: 'scope', who: 'pete', spot: beside(() => ({ x: -405, z: -461 }), 'petehill', 0, 16), line: 'Pete went up Old Baldy to see where he was. He can see it from there.', leaves: 'kettle', litter: [['bar', 1.4, 1.3], ['bottle', -1.5, 1.1]],
    ask: { id: 'dishes', goal: 'Tell the man in the window about the blue plate', pay: 7,
      say: `There's a man down there who waves. I've been waving back for an hour, it seemed rude to stop. He's doing the dishes. He's missed a bit, on the blue one, by the edge. I've tried pointing. Would you go down and tell him? It's going to bother me.`,
      steps: [{ where: PANE, r: 5, label: 'tell him about the plate', who: 'A man, washing up', head: 'The blue one', say: `Where? Oh, so I have. There. How's that? He holds it up at the window, to the hill, for quite a long time. “Nine years they've been waving,” he says. “They change their hats. I always thought it was the one person.”` }, back('pete', 'tell Pete', `He held it up! I saw it! It's spotless. And I've found where I am. Look, if you turn it right round and look in the big end, I'm just there.`, { who: 'Pete', head: 'Spotless' })] } },
  { order: 'frogs', who: 'gus', spot: beside(() => ({ x: -627, z: -50 }), 'gusmarsh', 0, 18), line: 'Gus went out on the marsh to hear the frogs, and has hardly talked over them at all.', leaves: 'lanterns', litter: [['can', 1.4, 1], ['gel', -1.2, 1.5]],
    ask: { id: 'hush', goal: 'Sit by the marsh with Gus, and say nothing', pay: 6,
      say: `There's one that goes last! They all stop, and then there's one more, on its own. Silas told me. I've never heard it! Every night it gets quiet and I say “IS THIS IT?” and that's that. Would you sit with me? If there's two of us being quiet I might be one of them.`,
      steps: [{ where: near('gushush', () => ({ x: -627, z: -50 }), 1.5, 18), r: 9, sit: true, head: 'The last one', say: `You sit. Four hundred frogs, and then a hundred, and then nine. Gus has both hands over his mouth. Then two. Then none, for a long time. Then one, very small, a long way out, that wasn't sure if it was its turn.` }, back('gus', 'say nothing', `…`, { who: 'Gus', head: 'That was it' })] } },
];
const HOURS = {
  priya: { home: ['They’ve got one called Lake. I asked what’s in it. Winnie looked at the lake.', 'I had one for you. I’m sorry. It was looking at me.'],
    places: [{ id: 'egg', when: early, spot: close(shore, 3, 16), say: ['That’s the goose the lamp was for. Heron, sorry. It’s waiting for them to open.'] }] },
  colette: { home: ['He asked if I’m visiting. I said I live here. I heard it when I said it.', 'My sister has written. She says it sounds lovely, which part.'],
    places: [{ id: 'sign', when: evening, spot: close(() => ({ x: 14, z: 163 }), 2, 14), say: ['I come to see it lit. In Paris nobody looks at the tower. I don’t want to become like that.'] }] },
  pete: { home: ['I can see my house from here. I wondered where that was.', 'He’s on to the pans.'],
    places: [{ id: 'gray', needs: 'scope', when: day, spot: close(() => ({ x: GRAY.x, z: GRAY.z + 6 }), 2, 14), say: ['I was told to turn left at the tall gray thing. I’ve turned left four times.'] }] },
  gus: { home: ['Eight nights! I’ve not said a word in eight nights. Not DURING.', 'That low one’s called Bernard. I called him that. Quietly.'],
    places: [{ id: 'rain', needs: 'freezer', when: wet, spot: visit('freezer', 5), say: ['They’re loudest in the rain, so I come over here to give them some room. I had a Lake. It’s good!'] }] },
};
const HINTS = {
  priya: ['frogs', 'It’s so still at night! I thought the marsh was that way. You can usually hear which way it is.', 'You can hear the marsh right across the water. Dee sings the low part.'],
  colette: ['freezer', 'They tell me there’s ice cream at the lake, and then they look at their shoes.', 'I’ve had a glace at the lake. It was called Lake. It was correct.'],
  pete: ['neon', 'I can see the sign from up here. I’d no idea I’d come so far.', 'You can read all of it from here. It’s cleared a few things up.'],
  gus: ['scope', 'You know there’s a telescope? It only does one man. He’s nice, though!', 'I had a go on the telescope! It does EVERYTHING now! I looked at the sun. Don’t do that.'],
};
const SMALL = !HERE ? [] : [
  { id: 'gray', label: 'put your ear to it', r: 2, ok: s => !!s.work, where: stand(near('grayear', () => ({ x: GRAY.x + 3.2, z: GRAY.z + 1 }), 0, 5)),
    say: (n, s) => ['The tall gray thing', told(s) ? pick(['Nothing. It used to be a different nothing.', 'You knock. It takes the knock all the way up to the top, and gives it back to you.', 'You sing it one note, low. It keeps it for a bit.'], n) : pick(['A creak. Then the other creak.', 'You ask a man going by what it’s for. “Left,” he says.', 'Creak. You hold your breath. It holds its.', 'You knock. The creak stops. You wait. The creak starts again, a bit slower.'], n)] },
  { id: 'lostshelf', label: 'look on the lost shelf', r: 2, daily: true, ok: s => !!s.work, where: stand(near('lostshelf', () => ({ x: 1.5, z: 175 }), 0, 9)),
    say: n => ['Lost property', pick(['One glove. One other glove. They aren’t speaking.', 'A small suitcase. The tag says PARIS. There’s another tag, under it, that says PARIS.', 'A tuba, handed in twice.', 'A jar of nickels: FOR WHOEVER. You add yours, and feel you’ve understood something.', 'A card: LOST, ONE LOST PROPERTY SHELF. It’s dated last year. Somebody has written FOUND.'], n)] },
];

export const PARADISE_KEY = {
  ...SHARE, map: 'paradise', who: 'The depot board', orders: ORDERS, moves: MOVES, cast: CAST, hours: HOURS, hints: HINTS, small: SMALL,
  murph: `“A depot's just a shed that knows when it is. Ask yourself who TOLD it.”`,
  // Murph has met Hattie, by the sign. Neither will hear a word.
  pairs: !HERE ? [] : [
    { id: 'depot', now: false, at: s => has(s, 'neon') && s.work.murph?.id === 'neon' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Hattie from the depot door', says: '“That’s a tower,” says Murph. “It’s left,” says Hattie. “Left of what?” “Of it.” “It can’t be left of ITSELF.” “Everything else is.” Murph writes that down, and looks at it for some time.' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which is a drawer', text: `“Dear Chief. One of the small keys says ${VALLEY.toUpperCase()} on its tag. I went there once. I asked the way back to the station and they said left at the tall gray thing, and it was. Hattie has the depot, and there's a board. No hurry. Hal.”` },
  meet: { who: '', chapter: SHARE.name, goal: 'Find Hattie, at the depot', where: () => who('hattie'), pay: 10,
    say: `${VALLEY}. Sun, one long street, and a sign over the end of it that says PARIS. In the middle of town there's something tall and gray with no windows. Nobody's looking at it.`,
    then(s, ev) { ev.push({ kind: 'say', who: 'Hattie', chapter: '', goal: 'Four things, and a tall gray one', text: `“You'll be the Transit. I'm the depot. There's four on the board: a freezer, a sign, a telescope and some frogs. Any order, they've none of them got a train to catch. What's that one? That's the tall gray thing. No, nobody knows. We give directions by it.”` }); } },
  after: !HERE ? [] : [{ id: 'graydoor', who: 'Hattie', chapter: 'The tall gray thing', goal: 'Try the small key on the tall gray thing', where: SMALLDOOR, near: SMALLDOOR, reach: 4.5, pay: 12,
    say: `That's the board clear. I've dusted it. You've a small key there, on a tag. There's one door in this town I've never seen open, and it's on the tall gray thing. I always thought if we knew what it was for, we'd have to stop giving directions by it. Go on, though.`,
    then: door('The tall gray thing', `It's a small door, painted gray. The key goes in as if it was last there yesterday. Inside is a room no bigger than a kitchen, and over it forty feet of nothing, with some light at the top. There's a rocking chair in the middle. It's rocking. You wait for it to stop. You wait quite a while. In the end you carry it out like that.`) }],
  last: { who: 'A letter from Hal', chapter: VALLEY, goal: 'About a chair', say: `“Dear Chief. A chair came, on the twelve o'clock. It was going when it got here and it's going now. I've put it at the end of the table, where it won't get the cups. I tried it. You get off when you're ready, not when it is. Dana says it's slowing down. She's been saying so since Tuesday. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'freezer', n: 'The freezer, working', gives: 'grapenut', where: near('kioskcone', () => ({ x: 616, z: 236 }), 0, 10) },
    { order: 'neon', n: 'The Farm Stand’s last melon', gives: 'melon', where: near('farmmelon', () => ({ x: 262, z: 533 }), 0, 12) },
  ],
};
