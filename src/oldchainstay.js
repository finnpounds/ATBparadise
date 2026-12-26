// Chapter four on Old Chainstay (map id bridges): four repairs, any order, and a slice of pie (longway.js has what the four islands share;
// repairs.js runs it; lochring.js is its sister). A covered bridge that turns round anybody in a hurry, one with no roof on, a film with its
// last reel missing, and a game of dominoes played by telephone. Each lets somebody go somewhere: Mo to the pie counter, Arlo under the new
// old roof, Rosa to the pictures, Priya to Marge's porch.
// The bridge is a rule as well as a word: `slow` below, asked by main.js every frame (repairs.js sentBack), from the moment you get off the train.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { J, handOver, hasTrade } from './workorder.js';
import { near, pin, sight, seen, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick, postcard, giveBoat, FORK } from './longway.js';

const HERE = MAP_ID === 'bridges', CHAIN = MAPS.bridges.name;
const RUFUS = 'palisades', DOLLY = 'westbranch';          // the locals' ids (localbook.js)
const kit = lender('Opal', 'opal');

const bridge = n => world.BRIDGES.find(b => b.name === n), HART = 'Hartwell Bridge', WEST = 'West Branch Bridge';
// Either door of a covered bridge; the pin is over the board above it.
const doors = n => { const at = [0, 1].map(k => pin(near(`${n}${k}`, () => { const b = bridge(n), [x, z] = k ? b.b : b.a, f = k ? 3 : -3; return { x: x + Math.sin(b.heading) * f, z: z + Math.cos(b.heading) * f }; }, 0, 12), () => [...bridge(n)[k ? 'b' : 'a'], 1.3])); return () => at.map(f => f()); };
const middle = n => () => { const b = bridge(n); return { x: (b.a[0] + b.b[0]) / 2, z: (b.a[1] + b.b[1]) / 2 }; };
const HARTWELL = doors(HART), WESTBRANCH = doors(WEST);
// Her counter is beside the road just over Hartwell Bridge, and he is by his tractor.
const OPAL = near('opal', () => ({ x: bridge(HART).b[0], z: bridge(HART).b[1] }), 12, 34, (x, z) => x > bridge(HART).b[0] + 7 && z > bridge(HART).b[1] + 5), EVERETT = near('everett', () => seen('Everett’s Tractor'), 3.5, 16);
const TRACTOR = sight('Everett’s Tractor', 5, 16), FRONT = () => { const q = seen('Moonlight Drive-In'); return { x: q.x + Math.sin(q.a) * 11, z: q.z + Math.cos(q.a) * 11 }; }, SCREEN = near('booth', FRONT, 0, 12), LIBRARY = sight('South Road Library', 1.5, 12), HAROLD = sight('Harold the Moose', 2.5, 14);
const porch = n => near(`porch:${n}`, () => world.DOMINO_SPOTS.find(d => d.rival === n) ?? { x: 0, z: 0 }, 2, 14), PORCH = porch('Marge'), PHONE = near('margephone', PORCH, 1.5, 12), MARGE = pin(PORCH, () => [PHONE().x, PHONE().z]), JUNE = porch('June');
const COUNTER = near('counter', OPAL, 2.5, 9);

const ORDERS = !HERE ? [] : [
  kit({ id: 'walk', name: HART, pay: 9, on: 'Hartwell Bridge, in both directions',
    say: `Hartwell Bridge: open. Crossings today: eleven in, eleven back out the same end.`,
    list: [
      { goal: 'Look at the board over the door of Hartwell Bridge', where: () => HARTWELL()[0], ends: HARTWELL, r: 6, label: 'look at the board', head: 'Red all over', say: `There's a board over the door, painted red, like the rest of it. Under the red there are letters. Somebody was given a bucket and told to do the bridge, and they did all of it.` },
      { goal: 'Scrape the paint off the board', where: () => HARTWELL()[0], ends: HARTWELL, r: 6, label: 'scrape the paint off', job: J(9, 'Scraping, one letter at a time', 'hand'), then: (s, p, ev) => { p.read = true; ev.push({ kind: 'clunk' }); }, head: 'WALK YOUR HORSES', say: `WALK YOUR HORSES OR PAY TWO DOLLARS. It's been trying to tell people since they painted it over. It had to use what it had.` },
      { goal: 'Stop in the middle of the bridge for a minute', where: middle(HART), r: 5, label: 'stop for a minute', head: 'It’s nice in here', say: `Light comes in between the boards, in stripes, and goes along the floor at the speed of the afternoon. The river's underneath. You can hear all of it. Then something in the timbers lets go, one long creak, end to end, like somebody sitting down.` }],
    theory: `THE BRIDGE. You go in, you come out where you started. They say it's the BRIDGE. Has anybody checked it isn't the TOWN? Somebody's picking up the whole town and putting it down at the other end. Who'd do that? Who's got the time? The cats.` }),

  kit({ id: 'roof', name: 'The Borrowed Roof', pay: 9, on: 'West Branch Bridge, which is a covered bridge again, covered',
    say: `West Branch Bridge: covered, on two sides.`,
    list: [
      { goal: 'Go and see West Branch Bridge', where: () => WESTBRANCH()[0], ends: WESTBRANCH, r: 6, label: 'look up', head: 'Sky', say: `There are the walls, and there's the floor, and then there's the sky. It isn't broken. There's no splinters. Somebody has taken out every nail, and left the nails in a jar, with a lid on.` },
      back(DOLLY, 'ask Dolly about the roof', `Oh, Everett borrowed it. He was only going to be a minute. He was mowing, and it came on to rain, and he said could he have the loan of a roof till it stopped. That was the fall of 1971. It's a good roof. I expect he's looked after it.`, { goal: 'Ask Dolly, at West Branch Barn, where the roof is', who: 'Dolly', head: 'Only a minute' }),
      { goal: 'Get the roof back from Everett’s tractor', where: TRACTOR, r: 7, need: 'comealong', label: 'winch the roof off', job: J(10, 'Winching, a click at a time'), then: (s, p, ev) => { p.off = true; ev.push({ kind: 'clunk' }); giveBoat(s, p, ev); }, who: 'Everett', head: 'Till it stopped', say: `I said I'd bring it back when it stopped raining. And it does stop. But then you look up, don't you, and you think, is that it? Is that it stopped? Go on. Take it. And there's a flat box up there on the beam. It came with the roof. It says BOAT on it, and then THIS WAY UP, and then ISH. It isn't mine. I don't mow water. The tractor's not moved since 1971, I'll bring it round on the mower. You come along behind. You'll want to be under it.` },
      { goal: 'Ride home under the roof', where: () => WESTBRANCH()[0], ride: { kind: 'after', thing: 'mower', pace: 3.9, gap: 3, top: 4.3, goal: 'Ride home with Everett, under the roof', who: 'Everett', lines: ['Is it raining? I can’t tell from here. I’m under a roof.', 'I had the radio on the tractor. It only got the one song. I know it very well now.', 'You’re very quiet back there. It’s like having a passenger who’s a bridge.', 'She’ll be pleased to see it. I should have written.'] }, who: 'Everett', head: 'It has stopped', say: `Well, there she is. Look at her, with her head out. I said I'd bring it back, Dolly! … She's not here, is she? You'll tell her I said it. You'll want that nailed on before it starts again.` },
      { goal: 'Nail the roof back on West Branch Bridge', where: () => WESTBRANCH()[0], ends: WESTBRANCH, r: 6, label: 'nail the roof on', job: J(12, 'Nailing the roof on'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'One over', say: `It goes back on like a hat. You use every nail in the jar and there's one over. There's always one over. You put the lid back on the jar. Inside the bridge it's gone brown and quiet, and a swallow comes in one end, thinks “oh, good,” and stays.` }],
    theory: `WHO PUTS A ROOF ON A BRIDGE? You don't put a roof on a road. You put a roof on a HOUSE. So who lives there? Long, thin people. Doors at both ends, so they never have to turn round. Also, the cats.` }),

  kit({ id: 'reel', name: 'One Showing Owed', pay: 8, on: 'The Moonlight Drive-In, and the end of the picture',
    say: `Moonlight Drive-In: closed. One showing still owed. Patrons waiting: some.`,
    list: [
      { goal: 'Look in at the Moonlight Drive-In', where: SCREEN, r: 6, label: 'look in the booth', head: 'Who Moved Mrs. Abernathy?', say: `“WHO MOVED MRS. ABERNATHY?”, in six reels. There are five. It stopped on the last night of 1986, with everybody in the drawing room and the inspector just opening his mouth. The whole town's had a theory ever since. Two families don't speak.` },
      { goal: 'Look for a reel at the South Road Library', where: LIBRARY, r: 5, label: 'look under Mysteries', then: find('Reel six of six', 'In a flat round tin. It has a library card in it, and the card is full.'), head: 'Overdue', say: `It's under Mysteries. It's round, and all the rest are square, but it's been stamped like the others: DUE BACK 4 JAN 1987. Somebody's been returning it and taking it out again, every two weeks, for years. The fine is nothing. They were always on time.` },
      { goal: 'Thread the last reel', where: SCREEN, r: 6, label: 'thread the reel', job: J(8, 'Threading the reel', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'At dusk', say: `Over, under, round, and through the gate. The lamp takes a while to believe you. Then there's a square of light on the screen with a hair in it, and the hair's the size of a tree. It's on every night at dusk now, all six. They've got a lot of catching up to do.` }],
    theory: `THE DRIVE-IN. Closed in '86. One showing owed. And the speakers crackle when it's going to rain. How would a SPEAKER know? Because rain's a film. It's always the same rain. Look at it next time. Same drop. Also, the cats.` }),

  kit({ id: 'line', name: 'The Porch Line', pay: 8, on: 'The telephone between two porches, and a game of dominoes',
    say: `Telephone, Bridgewater Corners to Lakeview: quiet. It's Earl's go.`,
    list: [
      { goal: 'Try the telephone on Marge’s porch', where: MARGE, r: 5, label: 'pick up the phone', who: 'Marge', head: 'It’s his go', say: `We play down the telephone, Earl and me. He's over at Lakeview, he's got his half of the table and I've got mine. I put down the five-three in March and there's been nothing since. I didn't like to say. I thought he was thinking.` },
      { goal: 'Follow the wire to Harold the Moose', where: HAROLD, r: 6, need: 'cable', label: 'splice the wire', job: J(8, 'Splicing the wire'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'A present', say: `Harold's got four hundred feet of telephone wire round his neck, in a bow. There's a card. “H. Saw this and thought of you. Your cousin.” You take what you need out of the back, where it doesn't show, and you do the bow up again.` },
      { goal: 'Hang the wire back up, post to post', where: MARGE, ride: { kind: 'line', thing: 'wire', goal: 'Hang the wire back up: ride by each post' }, head: 'It sings', say: `That's the last one. There's a bit left over, and you hang that up as well. The wind gets into it, all the way back to Harold, and it's one note, very long, and somebody at the far end breathes in as if they were going to say something.` },
      { goal: 'Ring Earl from Marge’s porch', where: MARGE, r: 5, label: 'ring Earl', then: (s, p, ev) => ev.push({ kind: 'ring' }), who: 'Marge', head: 'Double five', say: `“It's your go,” I said. “I know it's my go,” he said, “I've known since March. Double five.” I've been holding that double five since NOVEMBER, he can't have it. Well. One of us has got a very funny set. Oh, this is nice. This is just like it was.` }],
    theory: `DOMINOES. DOWN A PHONE. She says “five-three.” He says “double four.” Then a pause. Then “your go.” Those are COORDINATES. I've plotted them. It's a barn. It's an ordinary barn. That's how good they are. Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { opal: [0xe8b4c0, 0x3f4a5a, 0xe8b890, 0xd8d4cc, 0xf4f1e6], everett: [0x3f5f8a, 0x33506f, 0xf0c8a8, 0xb9b4a8, 0xa8372c] };
const CAST = !HERE ? [] : [
  { id: 'opal', name: 'Opal', look: LOOK.opal, home: OPAL, line: s => told(s) ? 'One slice, Thursdays, for whoever’s passing. You’d be surprised who passes.' : pick(['The covered bridges are all one bridge. Go in one, you come out of whichever she likes.', 'I moved the counter to this side so people would have a reason.', 'It’s huckleberry. It’s always huckleberry. I asked it once if it wanted to be apple.'], s.work?.done.length ?? 0), about: 'I’ve had this counter thirty-one years. The bridge has had me longer.' },
  { id: 'everett', name: 'Everett', look: LOOK.everett, home: EVERETT, line: s => has(s, 'roof') ? 'It’s wet now. So that’s decided.' : 'She stopped halfway through a', about: 'I was mowing. I’m still mowing, if anybody asks. I’m between rows.' },
];
const MOVES = !HERE ? [] : [
  { order: 'walk', who: 'mo', spot: beside(OPAL, 'mopie', 4, 20), line: 'Mo came over Hartwell Bridge slowly, once, and has been at the pie counter since.', leaves: 'scoreboard', litter: [['gel', 1.4, 1.2], ['can', -1.3, 1.5]],
    ask: { id: 'slowrace', goal: 'Race Mo over Hartwell Bridge, slowly', pay: 7,
      say: `I hold the record for this bridge. Four seconds! Same end, both times, but four seconds. Then today I walked it, and there's a whole river in there. So: rematch. Slow race. Last one over wins. First to the middle's losing.`,
      steps: [{ where: middle(HART), r: 6, label: 'race slowly', job: J(8, 'Hardly moving at all', 'hand'), who: 'Mo', head: 'Neck and neck', say: `Don't look at me. Don't make me laugh. You moved. That's a foot, that's a foot down. Is that a swallow? How long has there been a swallow?` },
        back('mo', 'call it with Mo', `I'm still in there, as far as I'm concerned. I'm just having pie. Two hours eleven! Opal timed it with a clock, she didn't need the watch. I'm calling it a draw, and I have never, ever called anything a draw.`, { who: 'Mo', head: 'A draw' })] } },
  { order: 'roof', who: 'arlo', spot: beside(() => { const b = bridge(WEST); return { x: b.a[0], z: b.a[1] }; }, 'arloroof', 6, 26), line: 'Arlo heard West Branch Bridge had its echo back, and went to have a word with it.', leaves: 'reading', litter: [['bar', 1.5, 1], ['bottle', -1.6, 1.2]],
    ask: { id: 'echo', goal: 'Say hello to West Branch Bridge', pay: 6,
      say: `You can't have an echo with no lid on, it just goes up. So now there's a lid. But listen: I've said hello in there six times and nothing's come back. Not one. You've got a clearer voice. Would you?`,
      steps: [{ where: middle(WEST), r: 6, label: 'say hello', head: 'Nothing', say: `“Hello!” You wait. The swallow waits. It went in all right, you heard it go. It just hasn't come out of anywhere.` },
        { where: middle(HART), r: 6, label: 'listen, in Hartwell Bridge', head: 'Hello', say: `You stand in the stripes and listen to the river. And then, from up in the rafters, a bit hoarse from the journey: “Hello!” It's you. Then six more, all Arlo, one after the other, very polite.` },
        back('arlo', 'tell Arlo', `In the OTHER bridge? All six? So she's right! It is all one bridge! Oh, I wish I'd said something better than hello.`, { who: 'Arlo', head: 'All six' })] } },
  { order: 'reel', who: 'rosa', spot: beside(() => { const q = seen('Moonlight Drive-In'); return { x: q.x + Math.sin(q.a) * 2, z: q.z + Math.cos(q.a) * 2 }; }, 'rosafilm', 5, 16), line: 'Rosa has a chair, a blanket and a very good place at the Moonlight Drive-In.', leaves: 'chairs', litter: [['gel', 1.5, 1.2], ['gel', -1.4, 1.4], ['can', 0.7, 2]],
    ask: { id: 'whodunit', goal: 'Find out who everybody thought moved Mrs. Abernathy', pay: 7,
      say: `I've seen the end now, and I am not telling. But the guess box is still nailed up, from 1986: two hundred and eleven guesses. I want to know who was right. Ask Dolly what she put. And Rufus. He'll have been wrong very confidently.`,
      steps: [back(DOLLY, 'ask Dolly what she guessed', `The decorator. It's always the decorator. They'd have had to move her to do the skirting. I had to move my mother twice.`, { who: 'Dolly', head: 'The decorator' }),
        back(RUFUS, 'ask Rufus what he guessed', `The butler! There's no butler in it, I know there's no butler in it. That's how good he is.`, { who: 'Rufus', head: 'The butler' }),
        back('rosa', 'tell Rosa', `Wrong, and wrong! She moved herself. She wanted to be nearer the window. Two hundred and eleven guesses and one of them's right, and it's signed, look: “Harold.” I only know one Harold. He's never said a word about it.`, { who: 'Rosa', head: 'Nearer the window' })] } },
  { order: 'line', who: 'priya', spot: beside(() => MARGE(), 'priyaporch', 4, 22), line: 'Priya went to Bridgewater Corners to watch one move, and is waiting for the next.', leaves: 'kettle', litter: [['gel', 1.3, 1.3], ['bottle', -1.5, 1.1]],
    ask: { id: 'doubleblank', goal: 'Find the twenty-eighth domino', pay: 6,
      say: `I counted them while she was on the telephone. There are twenty-seven. There should be twenty-eight. She's been playing with twenty-seven since 1974 and I don't know how to tell her. Could you ask June, at Loon Pond? They got their sets on the same day.`,
      steps: [{ where: JUNE, r: 5, label: 'ask June to count hers', who: 'June', head: 'Twenty-nine', say: `Twenty-six, twenty-seven, twenty-eight, twenty-nine. Well, I'll be. Two double blanks. I thought I just had a lot of them. Take it over, would you, and say sorry from me. No, don't say sorry. Say it's a present.` },
        back('priya', 'give Priya the double blank', `I put it in the box while she was looking at the moose. She's just picked it up. She's looking at it. She says, “Oh, there you are.” That's all. She's gone straight back to the telephone. I think Earl's in trouble.`, { who: 'Priya', head: 'There you are' })] } },
];
const HOURS = {
  mo: { home: ['I had a rest day. On purpose. I didn’t even time it.', 'Second slice. I’m carbo-loading for sitting here.'],
    places: [{ id: 'river', when: early, spot: close(() => HARTWELL()[1], 5, 20), say: ['You can hear it from outside, if you know it’s there. I went past this river for years.'] }, { id: 'roof', needs: 'roof', when: wet, spot: close(() => WESTBRANCH()[1], 3, 20), say: ['Best bridge for rain. It’s got its roof on. That’s my whole review.'] }] },
  arlo: { home: ['I said something better this time. I’m not telling you what. Listen out.', 'The swallow’s got opinions about the third rafter.'],
    places: [{ id: 'tractor', when: day, spot: close(EVERETT, 3), say: ['Everett got to the end of the sentence. It was about the weather.'] }] },
  rosa: { home: ['Reel four’s the best one. Nothing happens and there’s a dog.', 'You can see it from the road for nothing. That’s how they get you.'],
    places: [{ id: 'books', when: early, spot: close(() => LIBRARY(), 3, 18), say: ['I brought the tin back. It’s only right. I’ll take it out again on the fourteenth.'] }] },
  priya: { home: ['She’s winning. Or he is. It’s hard to tell from one end.', 'Earl’s thinking. You can hear him do it.'],
    places: [{ id: 'pie', needs: 'walk', when: evening, spot: visit('walk', 5), say: ['Marge sent me for pie. Three slices. One’s for the telephone.'] }] },
};
const HINTS = {
  mo: ['roof', 'There’s a bridge out west with no lid. You go through it and get rained on, indoors.', 'I went and stood under that roof. It’s a very good roof.'],
  arlo: ['walk', 'I tried to go over Hartwell Bridge and I ended up where I was. Twice. I’d left something behind, as it turned out.', 'Hartwell Bridge let me over! I said thank you. It seemed right.'],
  rosa: ['line', 'I rang Marge to say the picture’s on. It just rang. You know when it’s ringing in an empty wire?', 'Marge rang ME. She wanted to know if I had any sixes.'],
  priya: ['reel', 'Marge says it was the vicar who moved Mrs. Abernathy. She said it quite quietly.', 'We can see the glow of the pictures from the hill now. Marge has gone off the vicar.'],
};
const SMALL = !HERE ? [] : [
  { id: 'slip', label: 'read the order slip', r: 2, ok: told, where: stand(near('slip', OPAL, 1.8, 9)),
    say: n => ['A standing order', pick(['ONE SLICE. EVERY WEEK. FOR WHOEVER’S PASSING. WREN. It’s paid up for a while. Opal won’t say how long. She says “a while”.', 'There’s a tick for every week. Somebody’s passed every single one.', 'Next to one of the ticks it says “a dog”. It still counts.', 'This week’s has your name on it. It’s spelled nearly right.'], n)] },
  { id: 'mirror', label: 'say hello to the bridge', r: 3, daily: true, ok: s => !!s.work, where: stand(near('mirror', () => { const b = bridge('Mirror Brook Bridge'); return { x: b.a[0], z: b.a[1] }; }, 2, 14)),
    say: n => ['Mirror Brook Bridge', pick(['“Hello.” “Hello,” it says, in your voice, but as if it had been asked first.', 'You say hello. It says “...and three eggs.” That’s somebody else’s. It’ll have got mixed up.', '“Hello,” it says, before you’ve said it. You say it anyway, so it’s not left with one over.', 'It’s quiet. Then, a long way off, a bicycle bell. You haven’t got one like that.'], n)] },
  { id: 'phone', label: 'answer the phone', r: 2, daily: true, ok: s => has(s, 'line'), where: stand(PHONE),
    say: n => ['Marge’s telephone', pick(['“Double six,” says Earl. You say you’re not Marge. “Don’t tell her I said that,” says Earl.', 'It’s nobody. It’s just the wire, humming. It sounds pleased.', '“Is it my go?” says Earl. You look at the table. You say you think it might be.', 'It’s Marge. She’s in the kitchen. She wanted to see if it worked in that direction.'], n)] },
];

export const OLD_CHAINSTAY = {
  hours: HOURS, hints: HINTS, small: SMALL,
  first: 'roof',         // it has the kayak in it, so there is an island left to paddle round
  map: 'bridges', n: 4, at: FORK, name: 'The Long Way Round', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  // Until its board can be read, Hartwell Bridge puts anybody faster than `pace` (m/s, a brisk walk) out of the end they came in at.
  slow: { order: 'walk', bridge: HART, pace: 3, say: ['You go in one end of Hartwell Bridge. You come out of the same end.', 'It’s dark, and then it’s light, and you’re back where you were.', 'Hartwell Bridge, again. The same end, again. You could always walk.', 'In. Round. Out. It isn’t cross. It’s just not letting you hurry.'] },
  murph: `“Every bridge here's got a roof on it. What don't they want us to see? The BRIDGE.”`,
  // Murph has met Opal. They will talk about it by the bridge, and neither will hear a word.
  pairs: !HERE ? [] : [
    { id: 'onebridge', now: false, at: s => has(s, 'walk') && s.work.murph?.id === 'walk' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Opal from the counter', says: '“It’s the town that moves.” “It’s all one bridge.” “They lift it. At night. The WHOLE town.” “Go in one, you come out of whichever she likes.” “Small paws. Thousands of them.” Opal cuts a slice and doesn’t look up. “Murph’s never even walked his bike across,” she says, to you. “He wouldn’t know.”' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which is still a drawer', text: `“Dear Chief. ${CHAIN} wrote in! It was a pie. There was a slip in the box and the slip said NO HURRY, and I've had it on the wall since. Ask for Opal. She has the pie counter, just over Hartwell Bridge. You can't miss it. Well. People do seem to miss it. Go gently. Hal.”` },
  meet: { who: '', chapter: 'The Long Way Round', goal: 'Find Opal, at the pie counter over Hartwell Bridge', where: () => who('opal'), pay: 10,
    say: `${CHAIN}. Red barns, white church, and a covered bridge over anything that moves. Opal's at the pie counter, on the far side of the first one. There are people on this side of it, holding forks.`,
    then(s, ev) { if (!hasTrade(s, 'comealong')) handOver(s, 'comealong', ev); ev.push({ kind: 'say', who: 'Opal', chapter: '', goal: 'Four things, and a slice of pie', text: `“You're the Transit. You got over, so you must have slowed down for something. Good. There's four on the board: the bridge, the other bridge, the pictures and the telephone, in whatever order they come to you. Here's my come-along. It's for the oven, but it'll do a barn.”` }); } },
  after: !HERE ? [] : [{ id: 'slip', who: 'Opal', chapter: 'A standing order', goal: 'See what’s pinned up at the pie counter', where: COUNTER, near: COUNTER, reach: 4.5, pay: 12,
    say: `Sit. No, sit. There's a slice here that's paid for. It's a standing order, one a week, for whoever's passing, and this week that's you. The one before you left it. The slip's pinned up there, with something behind it. I never looked. I looked a bit.`,
    then: postcard('bridges', 'The bridge wouldn’t let me over till I got off and walked. Fair. Pie on the other side. Ordered one a week, for whoever’s passing.') }],
  last: { who: 'A letter from Hal', chapter: CHAIN, goal: 'About a pie', say: `“Dear Chief. Another pie. This one has a hole cut in the lid, and when you hold it up to your ear you can hear somebody saying hello. Dana says it's Arlo. The postcard's on the wall, next to the other one if there's another one, and next to where it'll go if there isn't. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'walk', n: 'The pie counter', gives: 'pie', where: COUNTER },
    { order: 'reel', n: 'The popcorn stand', gives: 'popcorn', where: near('popcorn', FRONT, 3, 16) },
  ],
};
