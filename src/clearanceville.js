// The Seven Keys on Clearanceville (map id ridgegap): four repairs, any order, and a door behind a chairlift's engine (keys.js has what the outer islands share; repairs.js runs
// it). A loom with half a blanket on it, a sugar shack with no sap, a robot some children nearly finished in 1969, and a beaver dam that is a bit too good. Each lets somebody
// go somewhere: Rosa to the loom, Theo to the sugar shack, Peggy up to the rocket, Pete to the ponds. Who tied the bow in the pipe, and who wrote on the wall in the beavers'
// lean-to, are not said, and must not be. Told as the others are: dry, short, nobody nags. Murph is always wrong. Every word is Claude's.
import { MAP_ID, MAPS } from './maps.js';
import { J, handOver, hasTrade } from './workorder.js';
import * as world from './world.js';
import { near, pin, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, told, find, pick } from './longway.js';
import { SHARE, door } from './keys.js';

const HERE = MAP_ID === 'ridgegap', CLEAR = MAPS.ridgegap.name;
const BRIDGET = 'hogback', OPAL = 'beaver', CLEM = 'longmountain';   // the locals' ids (localbook.js)
const kit = lender('Alma', 'alma');
const place = (k, x, z, r0 = 0, r1 = 10) => near(k, () => ({ x, z }), r0, r1), shop = n => world.WORKSHOPS.find(w => w.name === n) ?? { x: 0, z: 0 };
const off = (f, r) => (x, z) => { const q = f(); return Math.hypot(q.x - x, q.z - z) > r; };

// Where things stand (clearancevilleMesh.js draws them there): the loom against the mill's front, the bow in the sap line above the shack, the robot and the rocket the island has always had, the
// dam on the corner of the ponds the path goes by, the little room behind the bottom of the Hogback Double.
export const LOOM = { x: 26, z: -75.2 }, ROBOT = { x: 336.2, z: 331.9, turn: 0.78 }, ROCKET = { x: 16.4, z: 207.2 }, DAM = { x: -382, z: 431.4, yaw: 0.6 }, ENGINE = { x: -249, z: -236 };
export const MILL = place('mill', 26, -78.4, 0, 5), BOW = place('bow', -54, 152, 0, 8), SHACK = near('sugar', () => shop('Sugar Shack'), 4.5, 16), PAN = pin(place('pan', -44, 121, 0, 9), () => { const q = place('pan', -44, 121, 0, 9)(); return [q.x + 0.4, q.z - 1.9, 0.2]; });
const BOT = near('bot', () => ROBOT, 1.6, 8), NOSE = near('nose', () => ROCKET, 1.8, 10), BANK = place('bank', -380, 437, 0, 8), LEAN = near('leanto', () => shop('Beaver Lodge Lean-to'), 4.5, 16), DOOR = place('enginedoor', -249, -232.6, 0, 5);

const ORDERS = !HERE ? [] : [
  kit({ id: 'loom', name: 'The Last Loom', pay: 9, on: 'The last loom in Gap Mills, and the other half of a blanket',
    say: `Gap Mills: one loom. One blanket, half. It's been half since January.`,
    list: [
      { goal: 'Look at the loom, outside the mill', where: MILL, r: 5, label: 'look at the loom', who: 'Alma', head: 'Half', say: `That's the last loom in the valley and that's the last blanket. It stops there. It's a very good half. Now, there's a wheel there, going. There's a shaft up there under the roof, not. And there used to be forty feet of leather belt in between, and there isn't. All I found was that, on the floor. It's a lift ticket.` },
      back(BRIDGET, 'ask Bridget about a belt', `Is THAT what it is? I've had it on the children's rope tow since January! Best tow I ever had. It never slips, and it hums. They come up on it and they're asleep by the top, I have to lift them off. No, you take it. I'll put the rope back. Nobody'll sleep a wink.`, { goal: 'Ask Bridget, at the Base Lodge, about a long leather belt', who: 'Bridget', head: 'It hums', then: find('A leather belt', 'Forty feet, and it smells of wool. There’s one small mitten stuck to it.') }),
      { goal: 'Put the belt back on the mill', where: MILL, r: 5, label: 'lace the belt up', job: J(8, 'Lacing up a belt', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'It hums', say: `Round the wheel, and up, and over the shaft, and down, and you lace the ends together with a bootlace. It slaps once. And then the entire building, which you'd taken for a building, starts to hum. Dust comes down. A swallow flies out, has a look at it from outside, and goes back in.` }],
    theory: `HALF a blanket. Who's it FOR? Somebody who only needs half. Somebody SHORT. Who sleeps in a CIRCLE. They told me it was “not finished.” I said, isn't it? I said, or is it just YOUR size? Also, the cats.` }),

  kit({ id: 'sap', name: 'The Sugar Lines', pay: 9, on: 'The sap line at the Sugar Shack, less one tap',
    say: `Sugar Shack. Sap going in at the top: forty trees. Sap coming out at the bottom: none.`,
    list: [
      { goal: 'Ask Amos, at the Sugar Shack, about the sap', where: () => who('amos'), r: 5, label: 'ask about the sap', who: 'Amos', head: 'Forty trees', say: `Oh, it's running. You put your ear on any of them. It goes in the pipe up there by the Sugarbush Trail, forty trees, and it's downhill the whole way, and nothing comes out. I've walked it twice. I'm eighty-one, mind. I walked it twice looking at my feet.` },
      { goal: 'Follow the pipe up to the Sugarbush Trail', where: BOW, r: 6, label: 'look at the pipe', head: 'A bow', say: `Here it is. Somebody has picked up the pipe in the middle and tied it in a bow. It's a good one. The loops are even. Next to it there's a place in the leaves where something's been lying down. It's about the size of a pickup truck, and it's warm.` },
      { goal: 'Undo the bow', where: BOW, r: 6, label: 'undo the bow', job: J(7, 'Undoing a bow', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'Ha!', say: `It takes two hands and a knee. Then it goes, and you can hear the entire hill swallow. It runs away from you down through the trees, a long way, round the back of the birches. There's a pause. Then from the bottom, quite small, somebody says, “Ha!”` },
      { goal: 'Light the pan at the Sugar Shack', where: PAN, r: 6, label: 'light the pan', job: J(5, 'Lighting a very big pan', 'hand'), who: 'Amos', head: 'The end tap', say: `There she goes. That's forty gallons of nothing and one of breakfast. A bow, was it? With even loops? That's him. No, I'm not cross. I've left the end tap off the pipe, and I've put a bucket under it. He only ever wanted to be asked.` }],
    theory: `SAP. In a PIPE. Down a HILL. Into a SHED, with STEAM coming out. Every spring! And nobody asks what the steam's FOR. It's so you can't see in. What likes a warm shed and doesn't want to be SEEN? Also, the cats.` }),

  kit({ id: 'robot', name: 'The Robot', pay: 9, on: 'The robot by the river camp, which would like it known that it’s ready',
    say: `Robot, Bottom Road. Oiled: weekly. Working: no. It's never once complained.`,
    list: [
      { goal: 'Look at the robot, by the river camp off Bottom Road', where: BOT, r: 5, label: 'look at the robot', head: 'Keep oiled', say: `It's a boiler, with a bread bin on top, and a very honest face. There's a brass plate: QUARRY ROAD SPACE PROGRAM, 1969. KEEP OILED. Somebody has. And in the middle of its back there's a hole with a thread in it, as big round as a jar lid, and nothing in the hole. You look in. It's quite dark, and very tidy.` },
      back('peggy', 'ask Peggy about the hole', `That'll be this. It's a valve, it's off the boiler. It's been my egg timer since the program ended. I was Mission Control. I was nine. There were four of us, and him, and the rocket up on Long Mountain, and we were all ready. And then it was suppertime. Take it, go on. I've got a clock.`, { goal: 'Ask Peggy, at the Quarry Shed, about the space program', who: 'Peggy', head: 'Mission Control', then: find('A brass valve', 'It ticks. It’s exactly right for an egg.') }),
      { goal: 'Fit the valve to the robot', where: BOT, r: 5, need: 'pipe', label: 'fit the valve', job: J(8, 'Turning a valve home'), then: (s, p, ev) => ev.push({ kind: 'ring', pitch: 392 }), head: 'READY', say: `It goes a quarter of a turn past where you'd have stopped. Something ticks. The needle on its chest comes up off zero, slowly, like somebody getting out of a deep chair. And then it says, “READY.” It's a little girl's voice. She's been told to speak up, and to stand nice and straight, and she is.` }],
    theory: `They sent up a MONKEY. They sent up a DOG. You ask them if they ever sent a CAT. Go on. They look at each other. They say “it wasn't INTERESTED.” Who told them that? WHO TRANSLATED? Also, the cats.` }),

  kit({ id: 'lodgers', name: 'Eleven, or Four', pay: 8, on: 'A pipe through a beaver dam, which everybody is being very nice about',
    say: `Beaver Meadow Path: damp. Beaver dam: magnificent. We think there may be a connection.`,
    list: [
      { goal: 'Ask Opal about the beaver dam', where: () => who(OPAL), r: 5, label: 'ask about the dam', who: 'Opal', head: 'Magnificent', say: `Oh, have you seen it? It's the best one they've ever done. It's just that it's all going over the path. I can't take it out. I took one stick out and in the morning it was back, and it was a nicer stick. My grandmother used to put a pipe through, low down, very quietly. Then it's a bit lower and nobody's feelings are hurt.` },
      { goal: 'Put a pipe through the dam, quietly', where: BANK, r: 7, need: 'pipe', ride: { kind: 'quiet', r: 60, goal: 'Put a pipe through the dam: go up to it slowly', looks: ['Slap. That was a tail. There’s a log looking at you. Go gently.', 'Slap, slap. The log’s been joined by another log.', 'Nobody slaps. They’ve all come out to see what it is.'] }, label: 'put a pipe through', job: J(9, 'Putting a pipe through, quietly', 'hand'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), head: 'In your socks', say: (s, p) => `${!p.ride?.looks ? 'Nobody looked up. You could have been the weather.' : p.ride.looks < 3 ? 'You wait till the logs have gone back to being logs.' : 'There are eleven of them, sat in a row on the bank. One’s brought something to eat.'} You do it in your socks. You take out eleven sticks, and put them down in order, and slide the pipe in, and put eleven sticks back. It gurgles, once. You stay perfectly still. Over by the far bank there's a log, looking at you. After a while the log shuts its eyes.` },
      back(OPAL, 'tell Opal', `Four inches! And the path's come up, look, there's a duck standing on it who thinks he did that. Now we just wait and see if they've noticed. Oh. They've noticed. No, it's all right. They're pretending they haven't. They're so well brought up.`, { goal: 'Tell Opal', who: 'Opal', head: 'So well brought up' })],
    theory: `She says there's ELEVEN. Or there's FOUR. How do you get those mixed up? Because they won't hold STILL. And what are they building? It goes all the way ACROSS. That's not a DAM. That's a WALL. What do they know that WE don't? Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { alma: [0x8a3a3a, 0x4a4a52, 0xe8c0a0, 0xd8d6d0, 0xf0e6cc], amos: [0xb8442f, 0x4a4238, 0xe0b090, 0xe6e4de, 0x5a4632], peggy: [0x4a6a8a, 0x8a7a5a, 0xf0c8a8, 0x9c9c98, 0xe07a2c] };
const CAST = !HERE ? [] : [
  { id: 'alma', name: 'Alma', look: LOOK.alma, home: place('alma', 20.5, -80, 0, 7), about: 'It’s the gap. It used to be wider. We used to get the piano through.',
    line: s => told(s) ? 'Eleven foot four. It’s been eleven foot four all week. I don’t like it.' : pick(['I’ve measured it. Eleven foot six, my mother had. Eleven foot four.', 'There’s a hill that side and a hill this side. One of them’s up to something.', 'I put a pencil line on the bridge. In the morning the line was fine and the bridge had moved.', 'You came through it. Did it feel tight to you?'], s.work?.done.length ?? 0) },
  { id: 'amos', name: 'Amos', look: LOOK.amos, home: near('amos', () => shop('Sugar Shack'), 5, 18), about: 'You boil it till it changes its mind. That’s the whole job.',
    line: s => has(s, 'sap') ? pick(['Listen to that. That’s the best noise there is, and it’s only wet.', 'The bucket’s empty again. It’s been washed.'], s.work?.done.length ?? 0) : 'It’s going in at the top. I know it is. I’ve been up and apologised to every one of them.' },
  { id: 'peggy', name: 'Peggy', look: LOOK.peggy, home: near('peggy', () => shop('Quarry Shed'), 5, 18), about: 'I was Mission Control. I had a hat.',
    line: s => has(s, 'robot') ? pick(['I sit up here and it’s very quiet. It’s just what I thought it’d be like.', 'We’d a flask, and a map of the moon out of a cereal packet. It’s still a good map.'], s.work?.done.length ?? 0) : 'I still do Thursdays. A drop on each elbow and one for luck. You can’t just leave somebody because it’s suppertime.' },
];
const MOVES = !HERE ? [] : [
  { order: 'loom', who: 'rosa', spot: beside(MILL, 'rosaloom', 4.5, 18), line: 'Rosa went to look at the loom, and Alma gave her the other end to hold.', leaves: 'chairs', litter: [['gel', 1.5, 1.2], ['can', -1.4, 1.3]],
    ask: { id: 'blanket', goal: 'Take the blanket to whoever’s coldest', pay: 7,
      say: `It's finished! I held that end. So there's one blanket, and Alma says the last one goes to whoever's coldest. And I said, well, who's coldest? And we both said Clem. At the same time! It's up there all day with a tin of biscuits and the door open. Would you?`,
      steps: [back(CLEM, 'give Clem the blanket', `Me? I'm not cold. It's only weather. Oh. Oh, now. That's proper wool, that is. That's got a weight to it. And you'd see that red from the valley, wouldn't you? You tell them to look up. I'll give it a shake.`, { who: 'Clem', head: 'Only weather' }),
        back('rosa', 'tell Rosa', `We can see it! There, look, right on the top, red. It's waving. Is that Clem, or is that the wind? Alma says it's both. We've been waving back since you left. My arm's gone.`, { who: 'Rosa', head: 'Right on the top' })] } },
  { order: 'sap', who: 'theo', spot: beside(SHACK, 'theoshack', 5, 20), line: 'Theo is at the Sugar Shack with a frying pan, looking up.', leaves: 'loaves', litter: [['bar', 1.5, 1.1], ['soda', -1.3, 1.4]],
    ask: { id: 'oneup', goal: 'Find out where Theo’s pancake went', pay: 7,
      say: `That pancake still hasn't come down. I'm not blaming anybody. It was a good one, too, it was round. I've been stood here an hour with the pan out. I'd go and look, but you know what'd happen. It went that way. Amos says there's a thing up on Long Mountain with a point on it.`,
      steps: [{ where: NOSE, r: 6, label: 'look at the rocket', job: J(4, 'Climbing up a fin', 'hand'), head: 'Dead center', say: `It's on the rocket. It's come down dead center on the nose, like a beret. It's still warm. You look at it, and at the rocket, and you can't help feeling it was what was missing. You take half.` },
        back('theo', 'give Theo half', `On the NOSE? That's the one, that's the edge on it, look. Half's good. Half's how you know it's true. Amos! It was on the NOSE! He says it's the warm air off the pan. He says his uncle lost a hat that way.`, { who: 'Theo', head: 'Dead center' })] } },
  { order: 'robot', who: 'peggy', spot: beside(NOSE, 'peggyrocket', 3.5, 18), line: 'Peggy is up on Long Mountain by the rocket, for the first time since suppertime.', leaves: 'picnic', litter: [['can', 1.4, 1.3], ['gel', -1.5, 1.2]],
    ask: { id: 'countdown', goal: 'Do the end of the countdown', pay: 7,
      say: `We'd got as far as four. Ten, nine, eight, seven, six, five, four, and then my mother rang the bell. It was shepherd's pie. I'd like to hear how it ends. Would you do the numbers? I can't, I've got to stand over there with my arms folded and look at it.`,
      steps: [{ where: NOSE, r: 6, label: 'count down from three', job: J(3, 'Counting down', 'hand'), then: (s, ev) => ev.push({ kind: 'clunk' }), head: 'Three, two, one', say: `Three. Two. One. There's a tick. There's a smell like pennies. And then nothing whatever happens, beautifully. A bird that's been asleep in the top of it gets up, and goes, straight up, for quite a long way.` },
        back('peggy', 'report to Mission Control', `Good. It's not today. But it was ready, you could feel it was ready. Did you see how it stood? Four, three, two, one. So that's how it goes. Well. I think I'll have my supper up here.`, { who: 'Peggy', head: 'It’s not today' })] } },
  { order: 'lodgers', who: 'pete', spot: beside(BANK, 'petepond', 4, 20), line: 'Pete is lying on his front by the beaver ponds, counting.', leaves: 'reading', litter: [['bar', 1.4, 1.2], ['bottle', -1.5, 1.3]],
    ask: { id: 'census', goal: 'Find out how many beavers there are', pay: 7,
      say: `I said I'd help count. I've been here since it got light. I've had eleven three times and four twice. They've all got the same face! Then I thought, somebody must have done this before. Opal says there's a wall in that lean-to, up the west end, where they used to write it down.`,
      steps: [{ where: LEAN, r: 7, label: 'read the wall', head: 'In pencil', say: `It's all down the wall, in pencil, in fives, back to 1931. Eleven. Four. Eleven. Eleven. Four. Then right at the bottom, low down, in different writing, it says: FOUR. ALL WELL. PLEASE STOP. The pencil's still there, on its string. It's been chewed.` },
        back('pete', 'tell Pete', `Four! I KNEW it was four. Oh. They'd like us to stop. No, that's fair. I wouldn't like it. I'll just lie here and not count. That's lovely, actually. One. Sorry.`, { who: 'Pete', head: 'Please stop' })] } },
];

const HOURS = {
  rosa: { home: ['Alma lets me do the edge. You just go to the end and come back. It’s like a paper round.', 'If you lean on the wall you can feel it in your teeth. It’s nice.'],
    places: [{ id: 'taps', needs: 'sap', when: early, spot: visit('sap', 4), say: ['I came for the steam. You stand in it and you’re a pudding.'] }] },
  theo: { home: ['I’m keeping them low now. That one was a good two hundred feet.', 'Amos says when it goes quiet, it’s ready. I said, that’s bread as well.'],
    places: [{ id: 'mill', when: evening, spot: close(MILL, 6, 18), say: ['It’s a good hum to prove by. I’ve left a bowl on the sill.'] }] },
  peggy: { home: ['I brought him up to see it. He’s very heavy. I took him back down.', 'You can see the whole valley. Alma’s right about the gap, but don’t say I said so.'],
    places: [{ id: 'oil', when: early, spot: close(() => ROBOT, 3, 12), say: ['Morning. I’m only doing his elbows. He said “READY.” I said, I know, love.'] }] },
  pete: { home: ['The duck’s still on the path. He’s charging, I think. I gave him half a bun.', 'I’m not counting. I noticed there was one, that’s all. Then I noticed another one.'],
    places: [{ id: 'opal', when: wet, spot: close(() => who(OPAL), 3, 14), say: ['She’s got an umbrella with a beaver on it. That’s five.'] }] },
};
const HINTS = {
  rosa: ['robot', 'There’s a robot down by the river. He’s got no middle, and he’s being so good about it.', 'He said “READY” to me! I said, for what? He said “READY.” I’ve been ready ever since.'],
  theo: ['loom', 'I went by the mill. It’s got a wheel going round and nothing joined on to it. I know that feeling.', 'You can hear the mill from up here now. The birds have picked it up.'],
  peggy: ['lodgers', 'You’ll have wet feet if you go by the ponds. They’ve built something. They didn’t file a plan.', 'I hear there’s a pipe in the dam. That’s good engineering. I’d have done that.'],
  pete: ['sap', 'You know there’s a man up at the sugar shack with a pan as big as a bed, and nothing in it?', 'Theo brought me a pancake. It was only half. He said that’s how you know.'],
};
const SMALL = !HERE ? [] : [
  { id: 'chest', label: 'knock on the robot', r: 2.4, daily: true, ok: s => has(s, 'robot'), where: stand(BOT), say: n => ['The robot', pick(['“READY,” says the robot. You tell it you know.', 'You knock. After a moment, politely, it knocks.', '“IS IT SUPPERTIME,” says the robot. It’s a quarter past ten.', '“MISSION CONTROL HAS GONE IN,” says the robot. “I WILL WAIT.”'], n)] },
  { id: 'bucket', label: 'look in the bucket', r: 2.6, daily: true, ok: s => has(s, 'sap'), where: stand(BOW), say: n => ['The end tap', pick(['Empty. It’s been licked very clean, right into the corners.', 'There’s a bow on the handle.', 'It’s half full. You put it back exactly as it was. Something breathes out.', 'There’s a pinecone in it. You think it’s change.'], n)] },
];

export const CLEARANCEVILLE = {
  ...SHARE, map: 'ridgegap',
  hours: HOURS, hints: HINTS, small: SMALL, who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  murph: `“Clearance. WHAT clearance? Who's been cleared? I haven't.”`,
  // Murph has met Alma, who has a theory too, and a tape measure.
  pairs: !HERE ? [] : [
    { id: 'gap', now: false, at: s => has(s, 'loom') && s.work.murph?.id === 'loom' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Alma, who has the tape out', says: '“It’s the gap,” says Alma. “It’s closing.” “Because of the CATS,” says Murph. “A cat can get through any gap,” says Alma, “as long as it’s wider than its whiskers.” Murph has gone very quiet. “How wide’s the gap?” he says. Alma reads the tape. “And how wide,” says Murph, “are the WHISKERS?”' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which has a blanket now', text: `“Dear Chief. ${CLEAR} has sent us a blanket. It's got three edges. On the fourth side it just goes on being wool. There's a note pinned to it: MORE TO FOLLOW IF THE BELT TURNS UP. Ask for Alma, at the mill. She wanted to know how wide our door is. I've measured it. I'm a bit worried now. Hal.”` },
  meet: { who: '', chapter: SHARE.name, goal: 'Find Alma, outside the mill in Gap Mills', where: () => who('alma'), pay: 10,
    say: `${CLEAR}. There's a hill on that side, and a hill on this side, and in between there's a road, a river, a white church and a red mill, all breathing in. Somebody's outside the mill with a tape measure. They're measuring the valley.`,
    then(s, ev) { if (!hasTrade(s, 'pipe')) handOver(s, 'pipe', ev); ev.push({ kind: 'say', who: 'Alma', chapter: '', goal: 'Mind your elbows', text: `“Transit? Mind your elbows. So. My loom's stopped, half way. Amos has got no sap, and it's going in. There's a robot by the river that nobody finished. And the beavers have done something marvelous, and it's all over the path. Any order. That's a pipe wrench, it was in the wall. I don't mean on it.”` }); } },
  after: !HERE ? [] : [
    { id: 'engine', who: 'Alma', chapter: 'The door behind the engine', goal: 'See Bridget’s door, behind the bottom of the Hogback Double', where: DOOR, near: DOOR, reach: 4.5, pay: 12,
      say: `Well, that's the mill humming, and the pan, and the robot says good morning to people. And I measured it, and it's the same as yesterday, so I don't know what to think. Now, Bridget's found a door. It's round the back of the Hogback Double, at the bottom, behind the engine. She's shoveled past that wall for thirty winters. She says it was a wall.`,
      then: door('The door behind the engine', `The key goes in, and it's warm. It's a very small room, about as wide as you are. There's a window, and in the window there's the whole lift, chair after chair, all the way up the hill and over the top. And in front of the window there's one chair that isn't on it. Somebody's stood it on four wooden legs and sanded them. The bar still comes down. There's a hook with a blanket on, red and cream, a whole one. On the wall somebody's kept count in pencil: UP, UP, UP, UP, all the way along. You look for where it says DOWN. The chair will go to Little Ringham. There's a table there it could look out from.`) }],
  last: { who: 'A letter from Hal', chapter: CLEAR, goal: 'About a chair', say: `“Dear Chief. One chair, off a lift. I sat in it, and I put the bar down, because you do. It was a very nice afternoon. I saw a heron. Dana came by at about four and lifted it up again. She says you just push. I said I knew that. Hal.”` },
  stops: !HERE ? [] : [
    { order: 'sap', n: 'Amos’s pan', gives: 'bun', where: near('panstop', PAN, 2.5, 12) },
    { order: 'loom', n: 'The mill’s tea urn', gives: 'assam', where: near('urn', MILL, 3, 12, HERE ? off(MILL, 2.8) : null) },
  ],
};
