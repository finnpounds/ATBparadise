// The Seven Keys on Braze Peak (map id volcano): four repairs, any order, and a very small door (keys.js has what the outer islands share; repairs.js runs it; lochring.js is the
// pattern). A jukebox that stopped in 1980 in the middle of a word, a chairlift short of a part that looks like a stem, a pump that gives orange, and a cove so full of steam that people
// find each other by bell. Each lets somebody go somewhere: Pete to the Lounge, Arlo up to the crater, Theo to bake in the ground, Mo to look for a bike in the white.
// The people who live there are localbook.js's: nobody at the Lava Lounge has finished a sentence since 1980, Ignacio collects stems, Pilar came for a week, and everything by Red Cone is orange.
import { MAP_ID, MAPS } from './maps.js';
import { J } from './workorder.js';
import { near, sight, seen, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick } from './longway.js';
import { SHARE, door } from './keys.js';

const HERE = MAP_ID === 'volcano', PEAK = MAPS.volcano.name;
const LEILANI = 'portember', IGNACIO = 'cauldron', MOANA = 'treeferns', KEONI = 'redcone', PILAR = 'emberpoint';   // the locals' ids (localbook.js)
const kit = lender('Duke', 'duke');

const LOUNGE = sight('The Lava Lounge', 4, 18), HUT = near('chairhut', () => who(IGNACIO), 2, 14), apart = (f, r) => (x, z) => Math.hypot(x - f().x, z - f().z) > r;
export const PUMP = near('orangepump', () => who(KEONI), 5, 20), TANK = near('cindertank', () => seen('Red Cone Cross'), 4, 18);
export const POST = near('bellpost', () => seen('Steam Cove Spring'), 7, 24, apart(() => who(PILAR), 7));
const ARCH = sight('Sea Arch', 6, 24), SUMMIT = sight('Ember Summit', 1.5, 10);

const ORDERS = !HERE ? [] : [
  kit({ id: 'jukebox', name: 'The Rest of the Song', pay: 9, on: 'The jukebox at the Lava Lounge, and what everybody was going to say',
    say: `Jukebox, Lava Lounge: stopped, 1980. Patrons: also.`,
    list: [
      { goal: 'Look at the jukebox in the Lava Lounge', where: LOUNGE, r: 8, label: 'look at the jukebox', who: 'Duke', head: 'In the middle of a word', say: `It was a slow one. Everybody was sort of leaning. And it got as far as “I'll always,” and it stopped. We thought it was only having a think. You don't like to talk over a song, do you? So we've been waiting to hear what he'll always. That's the needle, there. There isn't one.` },
      back(MOANA, 'ask Moana for a thorn', `For a needle? Everybody comes to me for a needle. They want it for fish hooks. No, you want a lemon thorn. It's hard, it's sharp, and it's got a nice voice. I play all mine on lemon. It makes them a little bit sour, and that suits the sad ones.`, { goal: 'Ask Moana, by the Tree Fern Shack, for something sharp', who: 'Moana', head: 'Lemon', then: find('A lemon thorn', 'As sharp as it was on the tree. Moana has wrapped it in a leaf, so that you’ll have been warned.') }),
      { goal: 'Put a new needle in the jukebox', where: LOUNGE, r: 8, label: 'fit the thorn', job: J(7, 'Fitting a thorn', 'hand'), then: (s, p, ev) => ev.push({ kind: 'ring', pitch: 220 }), head: 'I’ll always', say: `It comes down on the same word. “I'll always,” sings the jukebox, forty-odd years late and not at all sorry, “leave a light on for you.” It's quite a small thing to have waited for. Nobody in the Lava Lounge moves. Then the whole bar breathes in, at once, to say something.` }],
    theory: `They all stop. The SAME second. Nineteen eighty. You know what else came out in 1980? A certain kind of tin. Easy open. And every head in the WORLD turned round at the noise. Not people's heads. Also, the cats.` }),

  kit({ id: 'grip', name: 'The Ninth Stem', pay: 9, on: 'The Ember Chair, and a gap on Ignacio’s wall',
    say: `Ember Chair: complete. Less one part. See wall.`,
    list: [
      { goal: 'Look at the Ember Chair, at the bottom', where: HUT, r: 7, label: 'look at the bullwheel', head: 'Something shaped like that', say: `It's all there. The motor hums, the cable's sound, and in the middle of the big wheel there's a hole. It's a funny shape. It's about as long as your hand, with a clamp at one end and another clamp at the other. You've seen that shape. You've got one on your bike.` },
      back(IGNACIO, 'ask Ignacio about his wall', `Yes, nine! It says eight on the card. The ninth is very rare. No name on it, no size, it fits nothing, and I found it right here on the ground, by the... By the lift. On the day it... Oh, no. Oh, he isn't a stem at all, is he? He's got a JOB.`, { goal: 'Ask Ignacio about a stem', who: 'Ignacio', head: 'He’s got a job', then: find('The ninth stem', 'It has a clamp at both ends, and it has been polished every Sunday. It has never been so clean.') }),
      { goal: 'Put it back in the wheel', where: HUT, r: 7, need: 'spanners', label: 'bolt it in', job: J(9, 'Bolting him in'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), who: 'Ignacio', head: 'Look at him go', say: `Look at him go! Round and round. I had him on a nail. All those years I told people, that one, he does nothing, isn't he beautiful? And he could do THIS. I'm going to leave the nail up. In case he wants to visit.` }],
    theory: `He had it on the WALL. In a row, by size. You know who else puts things in a row? You've seen a doorstep in the morning. A mouse, a bigger mouse, a bird. That's a COLLECTION. Who's he collecting FOR? Also, the cats.` }),

  kit({ id: 'cinder', name: 'Orange', pay: 9, on: 'The pump at Red Cone, which gives water, and it is no color at all',
    say: `Pump, Red Cone: gives orange. Not the fruit.`,
    list: [
      { goal: 'Try the pump at Red Cone', where: PUMP, r: 5, label: 'work the pump', job: J(4, 'Pumping', 'hand'), head: 'It’s warm, as well', say: `It coughs, and it thinks, and then it gives you a bucket of orange. It isn't dirty, exactly. You could paint a shed with it. Somebody has: the shed is orange. So's the hen. The pipe goes away up the hill, toward the cross.` },
      { goal: 'Follow the pipe up to the tank by the Red Cone Cross', where: TANK, r: 6, label: 'dig out the tank', job: J(9, 'Shoveling cinders'), head: 'There’s a hat in it', say: `The tank's under the cone, and the cone comes down, a bit at a time, the way a cone does. You dig for a while. There's a grid in there, and a lot of cinders, and a hat. It's a good hat. You put it on the tank to dry. Then you can hear it: water, going down the pipe by itself, in no hurry. You could be there first, if you left now.` },
      { goal: 'Race the water down the pipe', where: PUMP, ride: { kind: 'after', thing: 'gulp', race: true, pace: 7.4, goal: 'Race the water down to the pump' }, head: (s, p) => p.ride?.first ? 'You, by a wheel' : 'The water, by a wheel', say: (s, p) => p.ride?.first ? `You stop by the pump and put your foot down as if you'd been there all day. The pipe goes “glup.” It sounds a little put out. The hen looks at the pipe, and at you, and gives it to you.` : `You can hear it gurgling round and round in the bottom of the pump when you roll up. It's been here a while. It's being nice about it. The hen isn't.` },
      { goal: 'Try the pump again', where: PUMP, r: 5, label: 'work the pump', job: J(5, 'Pumping', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), who: 'Keoni', head: 'You can see the bucket', say: `Orange. Orange. Pink. Then nothing. No, hang on, it IS coming out. It's coming out, look, I just can't see it! I can see the bottom of the bucket. It's got a star on it! I've had that bucket since I was six.` }],
    theory: `ORANGE. The hill's orange, the shed's orange, the HEN'S orange. Why would you want everything on an island ORANGE? So that you don't show up. Think of the biggest one you know. What colour was HE? Also, the cats.` }),

  kit({ id: 'bells', name: 'Three Bells', pay: 9, on: 'The bell at Steam Cove, and everybody who was in there',
    say: `Steam Cove: bell gone quiet. Persons in steam: unknown.`,
    list: [
      { goal: 'Ask Pilar, at Steam Cove, about the bell', where: () => who(PILAR), r: 5, label: 'ask about the bell', who: 'Pilar', head: 'Come in, it’s lovely', say: `Hello? Who's that? Stay there, I'll find you. No, I won't. We'd the big bell on a post, you see. One for the water, two for the beach, three for home. It's been quiet since Tuesday. I went to look for it, and that was Tuesday. It isn't bad in here. There's a man with sandwiches.` },
      { goal: 'Find the bell post in the steam', where: POST, r: 5, label: 'feel your way up it', head: 'Soft', say: `You find it with your forehead. It's a good post. The bell's there, green and wet and very big, and you give it a push, and it says “fff”. You put your hand up inside. It's full. It's moss, a whole pillow of it, and in the middle of the moss there's a tree frog, asleep.` },
      { goal: 'Clear the moss out, and leave the frog', where: POST, r: 5, label: 'clear the moss', job: J(8, 'Going round the frog', 'hand'), then: (s, p, ev) => ev.push({ kind: 'ring', pitch: 392 }), who: 'Pilar', head: 'Three for home', say: `Oh, that's it! Three! That's home, everybody! You can come out now! Well, would you look at that. I'd no idea there were so many of us. That's the man with the sandwiches. He's TALL.` }],
    theory: `Steam. Warm, all year round. They ring a BELL, and out they come, from nowhere, on little quiet feet. My aunt did that. She'd a bell and a saucer. That wasn't a cove, though. That was a kitchen. Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const CAST = !HERE ? [] : [
  { id: 'duke', name: 'Duke', look: [0xc2321a, 0xe8dcc0, 0xb07a50, 0xd8d8d4, 0xe9c46a], home: near('duke', () => seen('The Lava Lounge'), 3.4, 16), about: 'It isn’t my bar. I came in for a lemonade and he’d stepped out. I’m only watching it for him.',
    line: s => has(s, 'jukebox') ? pick(['I was going to say, you know what I always liked? Quiet. And then we had all that quiet.', 'Everybody’s finished what they were saying. Now they’ve started on what they were going to say next.', 'It turns out he only ever wanted to know if anybody else was cold.'], s.work?.done.length ?? 0) : 'You know what I always. He looks at the sea. That’s all of it, till somebody sees to that jukebox.' },
];
export const WARM = near('warmground', () => ({ x: (seen('Red Cone Cross').x + who(KEONI).x) / 2, z: (seen('Red Cone Cross').z + who(KEONI).z) / 2 }), 0, 24);
export const BIKES = [near('white1', () => seen('Steam Cove Spring'), 9, 30, (x, z) => apart(() => who(PILAR), 9)(x, z) && apart(POST, 6)(x, z)), near('white2', () => seen('Steam Cove Spring'), 9, 34, (x, z) => apart(BIKES[0], 9)(x, z) && apart(() => who(PILAR), 9)(x, z) && apart(POST, 6)(x, z))];
const THEO = near('theocone', () => who(KEONI), 6, 26, (x, z) => apart(PUMP, 5)(x, z)), MO = near('mocove', () => who(PILAR), 5, 26, (x, z) => apart(BIKES[0], 7)(x, z) && apart(BIKES[1], 7)(x, z) && apart(POST, 5)(x, z));
const MOVES = !HERE ? [] : [
  { order: 'jukebox', who: 'pete', spot: beside(() => seen('The Lava Lounge'), 'petebar', 6, 24), line: 'Pete heard the jukebox at the Lava Lounge from the other end of the beach, and went to hear the end.', leaves: 'chairs', litter: [['can', 1.5, 1.2], ['bottle', -1.4, 1.4]],
    ask: { id: 'bside', goal: 'Hear what’s on the other side', pay: 7,
      say: `That song. That's my mother's song! She only ever sang the first half. I thought she'd forgotten the rest, and she'd been waiting to find out as well! It says on the label who's playing. It's him, and a fellow on the bass, and the bass has got an address. It's the Sea Arch. That can't be right, can it?`,
      steps: [{ where: ARCH, r: 9, label: 'listen to the Sea Arch', then: (s, ev) => ev.push({ kind: 'ring', pitch: 98 }), head: 'The bass', say: `The swell goes in under the arch, and the arch says “boom”. You wait. “Boom.” It's slow, and it's exactly in time, and it's been keeping it up a good deal longer than the song. Somebody has scratched a small treble clef in the rock, and then a tick.` },
        back('pete', 'tell Pete', `It's the SEA? She's got the sea on that record? No, that's right. That'll be why she always sang it in the bath. I'm going to put the other side on now. It's nearly all bass.`, { who: 'Pete', head: 'Nearly all bass' })] } },
  { order: 'grip', who: 'arlo', spot: beside(() => seen('Cauldron Overlook'), 'arlorim', 4, 22), line: 'Arlo took the Ember Chair up to the Cauldron, to give something back.', leaves: 'reading', litter: [['bar', 1.4, 1.3], ['gel', -1.5, 1]],
    ask: { id: 'pocketstone', goal: 'Take a small stone back up to Ember Summit', pay: 7,
      say: `I took a stone. When I was seven, off the very top, in my pocket. You're not meant to. And nothing bad happened! That's what worries me. She's been so nice about it. I've come to put it back, and I've got this far, and I can't look at her. Would you? You needn't say who.`,
      steps: [{ where: SUMMIT, r: 6, label: 'put the stone back', job: J(4, 'Finding where it goes', 'hand'), head: 'It clicks', say: `You try it here, and there, and then it clicks. There was a gap. It's been a gap the shape of a boy's pocket for sixty years, and nothing's grown in it, and nothing's blown in. You stand there a while. It's a bit warmer than it was. It's only the sun.` },
        back('arlo', 'tell Arlo', `It clicked? She'd kept the place! Oh, that's worse. No, it isn't. I think that's what I wanted. Did she say anything? No. She wouldn't. She gave me this, look, it was on my hat when I turned round. It's a very small bit of ash.`, { who: 'Arlo', head: 'She’d kept the place' })] } },
  { order: 'cinder', who: 'theo', spot: () => THEO().stand, line: 'Theo has found that you can bury bread at Red Cone, and it doesn’t mind.', leaves: 'loaves', litter: [['bottle', 1.6, 1.1], ['can', -1.4, 1.5]],
    ask: { id: 'underground', goal: 'Dig up a loaf', pay: 6,
      say: `There's no oven! You dig a hole, you put the tin in, and the ground does it. It takes all day and it never burns. I put one in this morning, up the slope a bit, where it's warm to sit on. But if I go and look I'll dig it up too early. I know myself. Would you? You'll know when it's done. You will.`,
      steps: [{ where: WARM, r: 6, label: 'dig up the loaf', job: J(6, 'Digging, gently'), head: 'It’s done', say: `There's a stick with a bit of blue wool on it. You dig, and the ground gets warmer, and then it smells of toast. You've never been so sure of anything. Under the tin there's another tin. It's very old, and it isn't Theo's. You put that one back.` },
        back('theo', 'take Theo the loaf', `Look at the bottom! It's got the island on it! No, it has, that's the bay, and that's the hill. Another tin? Whose? Then you did right. It mustn't be ready.`, { who: 'Theo', head: 'It mustn’t be ready' })] } },
  { order: 'bells', who: 'mo', spot: () => MO().stand, line: 'Mo went into the steam at Steam Cove to set a record, and is standing about outside it on foot.', leaves: 'towel', litter: [['gel', 1.4, 1.2], ['gel', -1.3, 1]],
    ask: { id: 'inthewhite', goal: 'Find Mo’s bike in the steam', pay: 6,
      say: `Fastest through the steam, ever. Nobody saw it. That's the trouble. Then I got off to look for somebody who had, and I put my bike down. It's in there. It's white. Don't say anything. It was very reasonable, and I thought, who'd ever lose a white bike?`,
      steps: [{ where: BIKES[0], r: 5, label: 'feel for a bike', head: 'It’s warm', say: `You put your hand out, and there it is, it's warm, it's wet, it's the right height. You go along it. It's got a nose. “Moo,” it says. You both leave it there.` },
        { where: BIKES[1], r: 5, label: 'ring your bell, and listen', then: (s, ev) => ev.push({ kind: 'ring', pitch: 520 }), head: 'Ting', say: `You ring yours. You wait. “Ting,” says something, about four feet away. It's a white bike with nobody on it. It's leaning on nothing much. You decide the frog's quicker than it looks.` },
        back('mo', 'give Mo the bike', `There she is! Did you time it? How long from the cow to the bike? That's a record as well! Put us both down. No, put you down first. You were the one who could see.`, { who: 'Mo', head: 'A record as well' })] } },
];
const HOURS = {
  pete: { home: ['They’ve let me choose one. I chose the same one.', 'She’d have liked this. She’d have sat there, by the fan, and told it to hush.'],
    places: [{ id: 'arch', when: evening, spot: close(() => seen('Sea Arch'), 8, 24), say: ['I’ve come to hear him on his own. He’s better live.'] }] },
  arlo: { home: ['I looked at her. She’s not what I remembered. She’s nicer.', 'I’ve checked all my other pockets. It’s only string.'],
    places: [{ id: 'hut', when: day, spot: close(() => who(IGNACIO), 4, 16), say: ['He’s showing me the stems. I had the hammer one! I had that when it was only a stem.'] }] },
  theo: { home: ['I put four in this morning. I’ve written down where. I’ve buried the list.', 'You can’t hurry a hill. I’ve tried. It just looks at you.'],
    places: [{ id: 'bath', needs: 'bells', when: early, spot: visit('bells', 5), say: ['I brought rolls. I can hear them being eaten, in there. I don’t know who by.'] }] },
  mo: { home: ['I’ve tied a ribbon on it. The ribbon’s white. I know.', 'Fastest OUT of the steam, as well. There were three of us. I heard them clap.'],
    places: [{ id: 'chair', needs: 'grip', when: day, spot: visit('grip', 5), say: ['The chair’s slow. I like it. You can’t lose.'] }] },
};
const HINTS = {
  pete: ['cinder', 'Did you see the hen at Red Cone? She’s orange. She doesn’t know there’s another way to be.', 'The hen’s white! She keeps looking behind her.'],
  arlo: ['jukebox', 'I stopped at that bar on the beach. A man told me he’d never forgive his brother for. And that was it. I’ve been worrying about the brother.', 'It was for leaving the gate open! That’s all it was. He rang him up.'],
  theo: ['grip', 'I’d take the loaves up to the top if that chair went. It’s looking for something, that chair. You can hear it.', 'It’s going! You can warm a loaf on your knees all the way up.'],
  mo: ['jukebox', 'There’s a race that starts at that bar. It’s been about to start since 1980. They’re all still leaning.', 'He said GO. After all that. Two of them had to sit down.'],
};
const SMALL = !HERE ? [] : [
  { id: 'nail', label: 'look at the nail', r: 2.4, ok: s => has(s, 'grip'), where: stand(near('nail', () => who(IGNACIO), 3, 14)),
    say: n => ['The ninth nail', pick(['There’s a card under it. VISITING HOURS: ANY.', 'Ignacio polishes the nail now. On Sundays.', 'A very small coat has been hung on it. You don’t ask.'], n)] },
  { id: 'needle', label: 'press a button on the jukebox', r: 3, daily: true, ok: s => has(s, 'jukebox'), where: stand(near('needle', () => seen('The Lava Lounge'), 2.4, 16)),
    say: n => ['The jukebox', pick(['B7. It’s rain. Just rain, for three minutes, and then somebody says, “There.”', 'C4. It’s the one about the light. The whole bar does the last line, quite quietly, not looking at each other.', 'A1. It’s a man reading out a bus timetable, and there’s a cello.', 'D9. There isn’t a D9. It plays anyway.'], n)] },
  { id: 'hen', label: 'say hello to the hen', r: 2.4, ok: s => !!s.work, where: stand(near('hen', () => PUMP(), 3, 14)),
    say: (n, s) => ['The hen at Red Cone', has(s, 'cinder') ? pick(['She’s white. She’s had a bath, and she’s walking as if somebody might be watching.', 'She looks at herself in the bucket. She looks at you. Well?'], n) : pick(['She’s orange. She has a look about her of not having been consulted.', 'She shakes herself. Now you’re orange.'], n)] },
];

export const BRAZE_PEAK = {
  hours: HOURS, hints: HINTS, small: SMALL,
  ...SHARE, map: 'volcano', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST, lifts: { 'Ember Chair': 'grip' },
  murph: `“There's a mountain on this island with a HOLE in it, and nobody's said who dug it.”`,
  pairs: !HERE ? [] : [
    { id: 'jukemurph', now: false, at: s => has(s, 'jukebox') && s.work.murph?.id === 'jukebox' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and everybody at the bar', says: '“They stopped the MUSIC,” says Murph. “And another thing,” says a man at the bar, who’s been saving it since 1980. “And in the QUIET,” says Murph. “It wasn’t even my ladder,” says the man. They shake hands. It’s the best talk either of them has had for years.' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, about a key', text: `“Dear Chief. ${PEAK}. That's one of the tags. It says it on the front, and on the back it says BEHIND THE BAR, in pencil. There's a bar there, along the shore from the harbour, and they've a board up behind it. I rang them. They were very nice. They said they'd tell you the rest when you. I waited a good while. Hal.”` },
  meet: { who: '', chapter: 'The Seven Keys', goal: 'Find Duke, at the Lava Lounge', where: () => who('duke'), pay: 10,
    say: `${PEAK}. There's a mountain with its hat off, and black sand, and everybody's very calm. A chairlift's humming, and it isn't going anywhere.`,
    then(s, ev) { ev.push({ kind: 'say', who: 'Duke', chapter: '', goal: 'He never gets to the end of it', text: `“You're from the Transit! We've a board, it's four things. There's that jukebox, and the chair up the hill, there's Keoni's pump, and the bell in the steam, and the one you'd want to start with is.” He looks at the sea. So does everybody. They're not being rude. They've been like it since the music stopped.` }); } },
  after: !HERE ? [] : [{ id: 'bardoor', who: 'Duke', chapter: 'Behind the bar', goal: 'Try the key at the Lava Lounge', where: LOUNGE, near: LOUNGE, reach: 5, pay: 12,
    say: `I'll tell you what I was going to say! It's been on the tip of my tongue. There's a little door behind this bar. I thought it was the icebox. It's got a keyhole. The icebox is the other one.`,
    then: door('Behind the bar', `BEHIND THE BAR, it says, and it fits. It's a door about as high as your knee, and it goes back and back, and it's cool in there, and it smells of limes. There's one bar stool. It's red, with a brass edge, and somebody has put a cloth over it. There's a card on the cloth: BACK IN A MINUTE. Duke looks at it for a long time. “That's his writing,” he says. “That's his good stool. He said if he wasn't back, give it to whoever asks.” Nobody's asked. You don't, quite. It goes on the next boat, to your yard.`) }],
  last: { who: 'A letter from Hal', chapter: PEAK, goal: 'About a stool', say: `“Dear Chief. There's a bar stool in your yard. There wasn't a bar. I found you a table for it, that was in the drawer room, holding up the drawers. I sat on it, to see. My feet don't touch. It's marvelous. There's another chair out there as well now. I thought you'd sent that. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'jukebox', n: 'The bar at the Lava Lounge', gives: 'popsicle', where: near('loungebar', () => seen('The Lava Lounge'), 3, 18) },
    { order: 'cinder', n: 'The pump at Red Cone', gives: 'peach', where: near('conepump', () => PUMP(), 1.6, 12) },
  ],
};
