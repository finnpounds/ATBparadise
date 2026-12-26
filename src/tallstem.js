// Chapter four on Tallstem (map id redwood): four repairs, any order, and a note to listen for (longway.js has what the four islands share;
// repairs.js runs it; lochring.js, oldchainstay.js and montecassetta.js are its sisters). A lookout nobody can get a word in to, frame number one
// for somebody not born yet, a fog signal the elk are fond of, and an election a tree has been holding on to. Each repair lets somebody go
// somewhere: Odile down from the lookout, Arlo to the framebuilder's, Rosa to the light, Priya to the tree.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { J, handOver, hasTrade } from './workorder.js';
import { near, sight, seen, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick, postcard } from './longway.js';

const HERE = MAP_ID === 'redwood', TALL = MAPS.redwood.name;
const JUNIPER = 'tanbark', CEDAR = 'bigtree', LORETTA = 'baldhills', HALVARD = 'kingridge';   // the locals' ids (localbook.js)
const kit = lender('Merle', 'merle');

const MERLE = near('merle', () => world.BAR ?? { x: 312, z: -33 }, 5, 18);
const LOOKOUT = sight('King Ridge Lookout', 4, 16), ODILE = near('odile', () => seen('King Ridge Lookout'), 5, 18);
export const TREE = near('hole', () => { const q = seen('The Chandelier Tree'); return { x: q.x + Math.sin(q.a) * 4, z: q.z + Math.cos(q.a) * 4 }; }, 0, 8);
const SLUG = near('count', () => seen('Sluggo'), 4, 16);
const LIGHT = sight('Punta Niebla Light', 5, 18), HARE = sight('The Fannie Hare', 7, 24), STUMP = sight('The Stump House', 4, 14);
const LUPE = near('lupe', () => world.DOMINO_SPOTS.find(d => d.rival === 'Lupe') ?? { x: 0, z: 0 }, 2, 14);
const FRAMES = near('hook', () => { const w = world.WORKSHOPS.find(q => q.name === 'Redwood Frame Works') ?? { x: 0, z: 0 }; return { x: w.x, z: w.z }; }, 3, 14);

const ORDERS = !HERE ? [] : [
  kit({ id: 'radio', name: 'Say Again', pay: 9, on: 'The radio at King Ridge Lookout, which can listen now as well',
    say: `King Ridge Lookout: radio. Reports in: every day. Reports back: none since October.`,
    list: [
      { goal: 'Climb to King Ridge Lookout and ask about the radio', where: LOOKOUT, r: 8, label: 'ask Odile about the radio', who: 'Odile', head: 'Fog', say: `Say again? Sorry. Habit. I call in at eight, at noon and at four. “Fog,” I say. Nobody's ever come back to me. And I can't go down till somebody says I'm relieved, that's the rule. It's all right. I've got a kettle. I've started saying good night to it.` },
      back(HALVARD, 'ask Halvard if he can hear her', `Hear her? Since October we've heard nothing else. There's the kettle, at four. There's one about a bus, that's Tuesdays. The whole coast stops for the kettle. We tell her she's relieved every single morning, but you can't get in. She's always on.`, { goal: 'Ask Halvard, at the King Ridge Fire Station, if he can hear her', who: 'Halvard', head: 'The kettle at four' }),
      { goal: 'See to the button on the lookout’s radio', where: LOOKOUT, r: 8, label: 'free the button', job: J(7, 'Freeing a button', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Honey', say: `It's toast. October's toast, with huckleberry honey. The button's been stuck down ever since, and you can't hear anybody with the button down. Up it comes. There's a bit of hiss. Then the entire coast says “You're relieved,” all at once, and one small voice says, “What happened to the bus?”` }],
    theory: `THE KETTLE. Same time every day. FOUR o'clock. And everybody STOPS. You know what that is? That's FEEDING TIME. So who's been trained? And who trained them? Also, the cats.` }),

  kit({ id: 'first', name: 'Serial Number One', pay: 9, on: 'One small green frame, delivered, a little early',
    say: `Redwood Frame Works: one frame, finished, not collected. Serial: 1. Owner: see papers.`,
    list: [
      { goal: 'Look at number one, at Redwood Frame Works', where: FRAMES, r: 6, label: 'look at the papers', who: 'The framebuilder', head: 'See papers', say: `That's her. Lugged, fourteen inch, serial number one. I've done nothing better. Papers? Yes, have a look. Built: here. For: Fern Haskell. Born: and there's the date. No, you're reading it right. It's this spring. The one that's coming. I did ask him twice.` },
      back(LORETTA, 'ask Loretta about a Fern Haskell', `That's my brother's girl's! She isn't due till April. Well, you know what a waiting list's like. He put the order in before he went up in the rocket. He worked out when she'd reach the pedals, and he counted back. He's very good at counting back. It's the only bit of the rocket that worked.`, { goal: 'Ask Loretta, at Elkhorn Feed & Tack, about a Fern Haskell', who: 'Loretta', head: 'April' }),
      { goal: 'Fetch number one from Redwood Frame Works', where: FRAMES, r: 6, label: 'take it off the hook', job: J(4, 'Lifting it down', 'hand'), then: find('Serial number one', 'Green, very small, and lighter than you’d think. Mind the paint.'), who: 'The framebuilder', head: 'The hook', say: `Off it comes. Would you look at that. I'd forgotten the hook was brass. I've only the one, see. I couldn't start number two till number one had gone home. No, not long. There's only two of them on the list.` },
      { goal: 'Hang it up at Elkhorn Feed & Tack', where: () => who(LORETTA), r: 5, label: 'hang it over the door', job: J(6, 'Hanging it higher than an elk', 'hand'), who: 'Loretta', head: 'Higher than an elk', say: `Up. Up a bit. Elk could have that. Up. There. Now it's the first thing she'll see. Well, it'll be me, and then that. I'll tell her somebody came all the way from the Transit with it. She'll say, what's the Transit? I'll say, you wait.` }],
    theory: `NUMBER ONE. Papers for somebody who ISN'T HERE YET. So they KNOW who's coming. There's a LIST. You're on it before you're BORN. I asked to see if I was on it. There was a paw print. Also, the cats.` }),

  kit({ id: 'horn', name: 'See Elk', pay: 9, on: 'The fog signal at Punta Niebla, B flat, and eleven elk, gone home',
    say: `Punta Niebla Light: fog signal. Sounds: yes. Note: see elk.`,
    list: [
      { goal: 'Ask Lupe, on the porch at Punta Niebla, about the elk', where: LUPE, r: 5, label: 'ask about the elk', who: 'Lupe', head: 'Eleven', say: `Eleven. It was nine yesterday. They come when it sounds, and they stand there and look at it. It was always a B flat, you see. Then we had that storm, and now it's an A. And I'll tell you who else does an A. That big one at the front's brought it a branch.` },
      { goal: 'Tune the fog signal at Punta Niebla', where: LIGHT, r: 8, need: 'bflat', label: 'find the B flat', job: J(11, 'Finding B flat'), then: (s, p, ev) => ev.push({ kind: 'ring', pitch: 116.5 }), head: 'B flat', say: `You turn it a hair. No. Half a hair back. The fork's humming and the horn's humming, and there's a wobble in between them like a wet dog. Then there isn't. It goes out over the water, very low and very sure, and keeps going. Eleven elk look at each other. It's nobody they know.` },
      { goal: 'Tell Lupe', where: LUPE, r: 5, label: 'tell Lupe', who: 'Lupe', head: 'The one I sleep to', say: `I know. I was asleep. That's the one I sleep to. They've gone home over the hill, all in a line. The big one went last. He's left the branch. I've put it in water.` }],
    theory: `THE HORN. It goes off and they COME. Big ones, with AERIALS. On their HEADS. You want to know what they were picking up? It's an A. I've got a cousin with a piano. You know what else is an A? Miaow. Also, the cats.` }),

  kit({ id: 'vote', name: 'Too Close to Call', pay: 9, on: 'The office of Mayor of Tanbark, by one vote',
    say: `Mayor of Tanbark: term ended 2019. Votes: cast. Count: pending.`,
    list: [
      { goal: 'Ask Juniper, by Sluggo in Tanbark, about the election', where: () => who(JUNIPER), r: 5, label: 'ask about the election', who: 'Juniper', head: 'Somewhere safe', say: `Oh! Yes. The mayor's been meaning to bring that up. We did have an election, everybody voted, it was lovely. Then I put the box somewhere safe. In the big tree, the one you ride through, there was a very good hole. He isn't clinging on to office. He's a slug. That's just how he sits.` },
      { goal: 'Look for the ballot box in the Chandelier Tree', where: TREE, r: 6, label: 'look for the box', head: 'One corner of it', say: `It's here. One corner of it, anyway, and the slot. The rest is tree. It's closed round it, slowly, the way you'd close your hand round something you'd been asked to look after. You pull. The tree doesn't.` },
      back(CEDAR, 'ask Cedar how to get it back', `You pulled it? No, no. Did you ask? It's only minding it for somebody. You put your hand on it, you say what it's for, and then you wait till it breathes out. It's about a minute. It used to be longer, but there's been a lot of traffic, it's got used to people.`, { goal: 'Ask Cedar, at the Big Tree Woodworks, how to get it back', who: 'Cedar', head: 'Did you ask?' }),
      { goal: 'Ask the Chandelier Tree for the box', where: TREE, r: 6, label: 'ask for it back', job: J(9, 'Waiting for a tree to breathe out', 'hand'), then: find('A ballot box', 'Six years of moss in the slot. It rattles, politely.'), head: 'Out', say: `You tell it about the election. It feels a bit silly, and then it doesn't. You wait. And somewhere a long way up, the whole of it shifts, like somebody letting their belt out after lunch, and there's a ballot box in your arms. It has no lid. You'd never thought about whether it had a lid. The wind has.` },
      { goal: 'Count the votes, in front of Sluggo', where: SLUG, r: 6, ride: { kind: 'loose', thing: 'votes', n: 16, goal: 'Catch what votes you can, on the way to Sluggo' }, label: 'count the votes', job: J(7, 'Counting', 'hand'), who: 'Juniper', head: 'By one', say: (s, p) => `${(p.ride?.got?.length ?? 0) > 11 ? 'You got them all, or near enough! There’s one with a leaf on it. That’s a leaf.' : (p.ride?.got?.length ?? 0) > 4 ? 'The rest blew in by themselves. They came in at the door in a line. One of them wiped its feet.' : 'Don’t worry about the wind, they’re all here. They know the way. They’ve been waiting six years to be counted.'} Sluggo: three hundred and eleven. The Chandelier Tree: three hundred and twelve! It wasn't even standing! Well. It was standing. No, he's taking it beautifully. Look, he hasn't moved. I'll take the sash over. I'll need a longer sash.` }],
    theory: `THE MAYOR. A SLUG. Years over his time, and nobody said a WORD. They come out at night, slugs. They leave a LINE. I followed one. All round the town. It went to a saucer. WHOSE SAUCER? Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { merle: [0x6b3f2e, 0x3c4148, 0xc98f6a, 0x8f8a82, 0x4a4a3a], odile: [0x5a6b4a, 0x4a4238, 0xe0b48c, 0x3a2a20, 0xc9a24a] };
const CAST = !HERE ? [] : [
  { id: 'merle', name: 'Merle', look: LOOK.merle, home: MERLE, about: 'The Tap’s mine. The piano came ashore. The trees were here.',
    line: s => has(s, 'vote') ? pick(['Mayor. By one vote. Nobody’s asked who counted the rings.', 'I said it had plans. That was the plan. I thought it’d be bigger.', 'It’s been in office since the count and it hasn’t put a foot wrong.'], s.work?.done.length ?? 0) : pick(['It’s the trees. Anything that old has plans.', 'That one’s moved. Not far. You’d have to have been here.', 'I don’t lock up. Who’d come in? They can’t bend.', 'They stop talking when you look up. Try it.'], s.work?.done.length ?? 0) },
  { id: 'odile', name: 'Odile', look: LOOK.odile, home: ODILE, about: 'I’m the lookout. I look out. It’s mostly fog, so I’m mostly right.',
    line: s => has(s, 'radio') ? pick(['People say good morning down here. One at a time! You can hear each of them.', 'He’s a very good listener. He’s fibreglass, but I’d been talking to a kettle.'], s.work?.done.length ?? 0) : 'Fog. Over. Sorry. You don’t have to say “over”. I miss it when people don’t.' },
];
const MOVES = !HERE ? [] : [
  { order: 'radio', who: 'odile', spot: beside(() => { const q = seen('Sluggo'); return { x: q.x + 4.5, z: q.z + 3 }; }, 'odileslug', 0, 12), line: 'Odile is down from the lookout for the first time since October, and is telling Sluggo about it.', leaves: 'kettle', litter: [['can', 1.4, 1.2], ['bar', -1.3, 1.5]],
    ask: { id: 'fourclock', goal: 'Put the kettle on at the lookout, for four o’clock', pay: 7,
      say: `A man in the shop asked me what's happened to the kettle. Then a woman did. They all LISTENED to it! Since October! And nobody said, because nobody could. What did I sing? Oh, no. Not the bus. Well, they'd like it back. I can't be up there and down here. Would you? It's on the stove. Just leave the button down.`,
      steps: [{ where: LOOKOUT, r: 8, label: 'put the kettle on', job: J(5, 'Waiting for a kettle', 'hand'), head: 'Four o’clock', say: `You fill it. You light it. You hold the button down, and you don't say anything, and neither does anybody else, for forty miles. It ticks. It mutters. It starts to sing. When you let the button up, somebody says, very quietly, “Thank you.”` },
        back('odile', 'tell Odile', `I heard it! From here! They had it on in the café and everybody put their cup down. It's good, isn't it? I'd only ever heard it from close to. It comes in a little early on the whistle. I think that's what they like.`, { who: 'Odile', head: 'From here' })] } },
  { order: 'first', who: 'arlo', spot: beside(FRAMES, 'arlotwo', 4, 20), line: 'Arlo is at Redwood Frame Works, being number two.', leaves: 'reading', litter: [['gel', 1.5, 1], ['bottle', -1.6, 1.2]],
    ask: { id: 'badge', goal: 'Find something for the front of number two', pay: 7,
      say: `Number two's for me! I've been on the list for years, I thought it was a slow list. There were two of us. So now I'm to say what goes on the head tube, and I don't know. I don't want it to look as if it's in front of number one. She can't even see it yet. Would you ask Cedar? Cedar's good on what goes in front of what.`,
      steps: [back(CEDAR, 'ask Cedar what goes on the front', `In front? Nothing goes in front. It goes round. Here. This came down in the big storm, just the end of a branch. A slice of that. Two hundred and six rings, and it's the size of a biscuit. It wasn't in a hurry either.`, { who: 'Cedar', head: 'Two hundred and six' }),
        back('arlo', 'give Arlo the slice', `It's older than bicycles! The whole thing's older than bicycles, and it fits on the front of mine. Look, if you count in from the edge, that's when I was born. It's THERE. It's hardly anything. And there's a bit of bark after it. That'll be hers.`, { who: 'Arlo', head: 'A bit of bark' })] } },
  { order: 'horn', who: 'rosa', spot: beside(LUPE, 'rosalight', 4, 20), line: 'Rosa is out at Punta Niebla, listening to the fog signal, and to something after it.', leaves: 'chairs', litter: [['gel', 1.5, 1.2], ['can', -1.4, 1.4]],
    ask: { id: 'reply', goal: 'Find out what is answering the fog signal', pay: 7,
      say: `Shh. Wait for it. There. Did you hear? The horn, and then a little one, after. Lupe says it's an echo. It isn't, an echo's the same as you. This one's higher, and it's wet. It's from down the beach, by that wreck. I'd go, but then I wouldn't be here to hear it.`,
      steps: [{ where: HARE, r: 9, label: 'listen at the Fannie Hare', then: (s, ev) => ev.push({ kind: 'ring', pitch: 233 }), head: 'One key', say: `You put your ear against the hull. Drip. Drip. The horn goes, a long way up the coast. And in there, in the dark, under more than a hundred years of sand, one piano plays one note. B flat. It's a bit wet, and it's exactly right.` },
        back('rosa', 'tell Rosa', `A piano. So it's been sat there all that time with nobody to play with. And then somebody finally gives it the note! I'm going to stay for a few more. I think it's getting braver.`, { who: 'Rosa', head: 'Getting braver' })] } },
  { order: 'vote', who: 'priya', spot: beside(TREE, 'priyatree', 4, 20), line: 'Priya is at the Chandelier Tree, watching the new mayor settle in.', leaves: 'scoreboard', litter: [['gel', 1.3, 1.3], ['soda', -1.5, 1.1]],
    ask: { id: 'law', goal: 'Get the new mayor’s signature', pay: 6,
      say: `It's been mayor all day. It hasn't done one thing, and everybody's delighted. But there's a law waiting. Juniper's had it in a drawer. It needs signing, and I don't know how you'd ask. It hasn't got a pen. It's sort of all pen.`,
      steps: [back(JUNIPER, 'ask Juniper for the law', `The first law! Here. It says: “Everybody may go through.” It's only the one line. The old mayor drafted it, it took him a year and a half. You'll see where he's been, there's a sort of shine.`, { who: 'Juniper', head: 'Everybody may go through' }),
        { where: TREE, r: 6, label: 'hold it against the bark', job: J(5, 'Rubbing with a pencil', 'hand'), head: 'Signed', say: `You hold the paper on the bark and go over it with the side of a pencil. Up it comes: long lines, all going one way, with a lean to them near the end. It's a very good signature. You'd lend it money.` },
        back('priya', 'show Priya', `It's right across the page. It's gone over the edge! It didn't stop for the paper at all. That's a mayor. “Everybody may go through.” Well, it's been saying that since 1937.`, { who: 'Priya', head: 'Over the edge' })] } },
];

const HOURS = {
  odile: { home: ['I looked up and there was a hill. I’d no idea it looked like that. I’ve been standing on it.', 'It rained on me. Down here it comes from above.'],
    places: [{ id: 'merle', when: evening, spot: close(MERLE, 3, 16), say: ['He let me have a go on the piano. I only know the one about the bus.'] }] },
  arlo: { home: ['He’s cut the first tube! He measured it, and he looked at me, and he measured it again.', 'I said hello to the hook. It’s a very nice hook.'],
    places: [{ id: 'stump', when: early, spot: close(STUMP, 4, 18), say: ['Good echo in a stump. It’s short. It goes “lo”.'] }] },
  rosa: { home: ['It played two notes last night. I’m not telling Lupe. She’d want to know which.', 'If you sit very still you can feel it in the bench before you hear it.'],
    places: [{ id: 'elk', needs: 'first', when: day, spot: visit('first', 8), say: ['I came to see about a tuning for the elk. He’d have one string. He’d want it on a stand.'] }] },
  priya: { home: ['Somebody rode through and rang their bell. I’m nearly sure it nodded.', 'I waited for it to do something. Then I noticed I felt better.'],
    places: [{ id: 'slug', needs: 'radio', when: wet, spot: close(() => { const q = seen('Sluggo'); return { x: q.x + 1, z: q.z - 5 }; }, 0, 9), say: ['I thought the old mayor would want company in the rain. He loves it. I forgot what he was.'] }] },
};
const HINTS = {
  odile: ['horn', 'I used to hear that horn from the top. It’s gone down a bit. I thought it was me.', 'That’s the note! I had that note all last winter. I used to say good night to that, too.'],
  arlo: ['vote', 'I voted! I voted for the slug. Then I felt bad about the tree. Do you know who won?', 'By ONE? I voted for the slug and I’m still so pleased.'],
  rosa: ['radio', 'Have you had the radio on? There’s a kettle at four. It’s the best thing I’ve heard all year.', 'She’s down! I told her I liked the one about the bus. She went very red.'],
  priya: ['first', 'There’s a frame in the window in town that’s smaller than my rucksack. It’s been waiting for somebody. It’s very good at it.', 'I saw the little green frame over the door. The elk were looking at it too.'],
};
const SMALL = !HERE ? [] : [
  { id: 'dial', label: 'listen to the radio', r: 3, daily: true, ok: s => !!s.work, where: stand(near('dial', () => who(HALVARD), 3, 14)),
    say: (n, s) => ['The radio at the fire station', has(s, 'radio') ? pick(['“Fog,” says the lookout. “Lovely,” says somebody. “Thank you,” says the lookout.', '“Is that the kettle?” “That’s my kettle.” “It’s not as good.” “No.”', '“Somebody’s dog’s on the line.” “He’s always on. He doesn’t say much.” “Good boy.”'], n) : pick(['A page turns. A spoon goes round in a cup. A chair creaks. You find you’ve sat down.', 'Humming. It’s the one about the bus. The bus has just missed its stop.', '“Good night,” says the radio. It isn’t talking to you. You say it anyway.'], n)] },
  { id: 'morning', label: 'say good morning to the big tree', r: 3, daily: true, ok: s => !!s.work, where: stand(near('morning', () => who(CEDAR), 3, 14)),
    say: n => ['The one behind Cedar', pick(['You say good morning. Nothing. Then a single needle comes down, all that way, and lands on your sleeve.', 'You say good morning. Two thousand years of mornings, and it’s still nice to be asked.', 'You say good morning. It’s afternoon up there already.'], n)] },
  { id: 'stump', label: 'knock on the Stump House', r: 3, daily: true, ok: s => !!s.work, where: stand(near('knock', STUMP, 0, 8)),
    say: n => ['The Stump House', pick(['It knocks like a drum. After a bit, from down in the roots, there’s a knock back. It’s a beetle. It’s very good, though.', 'You knock. “Nobody’s in,” you think, in a voice that isn’t quite yours.', 'There’s a row of pencil marks inside the door, for how tall the children were. The top one’s the tree.'], n)] },
];

export const TALLSTEM = {
  hours: HOURS, hints: HINTS, small: SMALL,
  map: 'redwood', n: 4, name: 'The Long Way Round', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  murph: `“You can't see the TOPS. Three hundred feet. Fog. Every day. What's UP there that they don't want us looking at?”`,
  // Murph has met Merle, who thinks he isn't thinking big enough.
  pairs: !HERE ? [] : [
    { id: 'bigger', now: false, at: s => has(s, 'vote') && s.work.murph?.id === 'vote' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Merle, who has walked over', says: '“It’s the cats.” “Cats. Cats live fifteen years. Think bigger, Murph.” “How MUCH bigger?” Merle looks up. Murph looks up. It goes on for some time. “They’ve got cats IN them,” says Murph. Merle thinks about it. “Not for long,” says Merle.' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which has a chair now', text: `“Dear Chief. Somebody rang from ${TALL}. They didn't say anything. There was a kettle, and then a song about a bus. It was quite good. We put it on the speaker. Then a man came on and said, “Bring a coat, and don't look up.” I think that's Merle. He's at the Sawdust Tap, in Tanbark. Hal.”` },
  meet: { who: '', chapter: 'The Long Way Round', goal: 'Find Merle, outside the Sawdust Tap in Tanbark', where: () => who('merle'), pay: 10,
    say: `${TALL}. The trees go up into the fog and don't come down again. It's quiet, the way a room's quiet when somebody big is asleep in it. There's a man outside the Sawdust Tap, next to a piano, watching the edge of the woods.`,
    then(s, ev) { if (!hasTrade(s, 'bflat')) handOver(s, 'bflat', ev); ev.push({ kind: 'say', who: 'Merle', chapter: '', goal: 'Keep your voice down', text: `“Transit? Good. Keep your voice down, they're growing. So. There's a lookout who can talk and can't hear. There's a frame with nobody to ride it. The fog signal's popular with the elk. And we've no mayor, or two. Any order. Here, that's a fork. It's a B flat, off the piano, they came ashore together. If you've one already, it'll be an A. Don't use that. You'd only encourage them.”` }); } },
  after: !HERE ? [] : [
    { id: 'note', who: '', chapter: 'B flat', goal: 'Go out to Punta Niebla and sound the horn', where: LIGHT, near: LIGHT, reach: 8, pay: 12,
      say: `They've all brought coats. Somebody's brought the kettle. You sound it, and it goes out over the water and doesn't hurry. And inside the horn, just where you stopped turning, there's a pencil mark. It's been there longer than the storm. Next to it, very small: “B♭. W.”`,
      then: (s, ev) => { ev.push({ kind: 'ring', pitch: 116.5 }, { kind: 'say', who: '', chapter: 'B flat', goal: 'And then, a long way off', text: `Nobody says anything. You can hear the lamp go round. And then, behind you, inland, a long way off, from somewhere there isn't a line, a train does a B flat back. “Well,” says Lupe. “That's not an elk.”` }); postcard('redwood', 'Tuned the fog signal by ear. It’s a B flat. It was a B flat before. Now it means it.')(s, ev); } }],
  last: { who: 'A letter from Hal', chapter: TALL, goal: 'About a note', say: `“Dear Chief. The card from ${TALL} came. Dana held it up to her ear and said, that's a B flat. I said, that's a postcard. She said I wasn't listening. So I listened. I'll be honest, I only got the kettle. But the 4:10 went by just after, and it did sound pleased about something. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'radio', n: 'Odile’s kettle at the lookout', gives: 'assam', where: near('kettlestop', LOOKOUT, 3, 12) },
    { order: 'horn', n: 'Lupe’s porch', gives: 'salmon', where: near('lupestop', LUPE, 2.5, 10) },
  ],
};
