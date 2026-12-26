// Chapter four on Monte Cassetta (map id strade): four repairs, any order, and a place in a line (longway.js has what the four islands share;
// repairs.js runs it; lochring.js and oldchainstay.js are its sisters). A bell with a cork in it, a fountain that runs red, a number eight worn by
// a scarecrow, and a lunch that started in 2011. Seven old men on the Corso want all four before they can start their Sunday ride, and they have
// left a gap in the line. Each repair lets somebody go somewhere: Pete to the bell, Ines to the fountain, Gus to the scarecrow, Theo to the oven.
// The ride is real: at the end you roll into the gap and go with them (`rideAt` is where along the road; longwayMesh.js draws and moves them).
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { routeBetween } from './riders.js';
import { J, handOver, hasTrade } from './workorder.js';
import { once, near, sight, seen, beside, who, stand, close, visit, day, evening, early, wet, lender, back, has, find, pick, postcard } from './longway.js';
import { poured } from './rides.js';

const HERE = MAP_ID === 'strade', MONTE = MAPS.strade.name;
const top = s => s?.work?.end >= 2;                              // you have been up the hill with them
const DONATELLA = 'castelbianco', ORNELLA = 'montepiano', AMEDEO = 'cipressi', ETTORE = 'sangimignello';   // the locals' ids (localbook.js)
const kit = lender('Ugo', 'ugo');

const TOWER = { x: -150, z: -151 }, UGO = near('ugo', () => ({ x: TOWER.x - 6, z: TOWER.z + 4 }), 0, 12), ROPE = near('rope', () => TOWER, 3.5, 12);
const FOUNTAIN = sight('Fonte del Corso', 2.5, 12), PIONIERE = sight('Il Pioniere', 2.5, 12), CROW = sight('Lo Spaventapasseri', 1.6, 12), CHAPEL = sight('Cappella di Vitalba', 4, 16), LION = sight('Tomba del Leone', 4, 16);
const CANTINA = near('valve', () => who(ORNELLA), 3, 14), PRESS = near('press', () => who(AMEDEO), 2.5, 12);
const FRANCA = near('franca', () => world.DOMINO_SPOTS.find(d => d.rival === 'Franca') ?? { x: 0, z: 0 }, 2, 14);
const FOSCA = near('fosca', () => ({ x: -870, z: -58 }), 4, 26);

// The Sunday ride: along the Corso, down into the valley and up to the bar at San Gimignello, all on the road. They stand in line from the start of
// it, SPACE apart, `GAPS`th place empty.
export const SPACE = 4.4, GAPS = 5;
const ROAD = once('nonni', () => {
  const pts = routeBetween(-120, -180, who(ETTORE).x, who(ETTORE).z, 120) ?? [[0, 0], [1, 0]], cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum.at(-1) };
});
export const rideLength = () => ROAD().len;
export function rideAt(s, side = 1.3) {                         // s metres along it, keeping to the right: { x, z, heading }
  const { pts, cum, len } = ROAD(), u = Math.max(0, Math.min(len - 0.01, s));
  let i = 1; while (cum[i] < u) i++;
  const [a, b] = [pts[i - 1], pts[i]], k = (u - cum[i - 1]) / (cum[i] - cum[i - 1]), heading = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return { x: a[0] + (b[0] - a[0]) * k - Math.cos(heading) * side, z: a[1] + (b[1] - a[1]) * k + Math.sin(heading) * side, heading };
}
export const inLine = i => 42 - i * SPACE;                      // where the i-th of them (0 at the front) waits
const GAP = once('gap', () => rideAt(inLine(GAPS))), TOP = near('top', () => { const q = rideAt(rideLength()); return { x: q.x, z: q.z }; }, 3, 16);

const ORDERS = !HERE ? [] : [
  kit({ id: 'cork', name: 'The Cork in the Bell', pay: 9, on: 'The bell of Castelbianco, on Sundays and whenever else it likes',
    say: `Bell, Castelbianco: rung every hour. Heard: no.`,
    list: [
      { goal: 'Pull the bell rope at the tower in Castelbianco', where: ROPE, r: 6, label: 'pull the rope', head: 'A shirt', say: `You pull the rope and a shirt comes down. You pull again. Another shirt, a tablecloth, six socks, one after the other, all dry. A long way up, something doesn't go bong.` },
      back(DONATELLA, 'ask Donatella about the washing', `Oh! Is that what it's for? It is such a good line. It gets the sun from ten. Take it, take it. But you tell the bell: never on a Tuesday. On Tuesday I do the sheets.`, { goal: 'Ask Donatella, by the fountain, about the washing', who: 'Donatella', head: 'Never on a Tuesday' }),
      { goal: 'Take the cork out of the bell', where: ROPE, r: 6, need: 'corkscrew', label: 'uncork the bell', job: J(10, 'Pulling the cork'), then: (s, p, ev) => ev.push({ kind: 'ring', pitch: 330 }), head: '1961', say: `It's a cork the size of a hat, and somebody has pencilled “1961” on it. It was a very good year for bells. They were laying it down. It comes out with a pop, and then there's the bong, all of it, sixty-odd years of it, round and dark with a bit of plum. Every pigeon in the country stands up. The cork bounces twice, very slowly, and goes out of the door, and turns left.` },
      { goal: 'Catch the cork', where: ROPE, ride: { kind: 'chase', thing: 'cork', to: () => who('fosca'), m: 640, goal: 'Catch the cork: ride right up to it' }, head: 'A very good year', say: (s, p) => p.ride?.first ? `You've got it. It's warm, and it smells of a cellar with the door open. An old man on a wall has watched all of this. “Sixty-one,” he says. “It was always going to travel.”` : `It's stopped by itself, on its end, in the middle of the road, as if somebody had put it down to think. An old man on a wall nods at it. “Sixty-one,” he says. “It travels.”` }],
    theory: `THE BELL. It didn't ring for sixty years. So how did they know when to have lunch? They JUST KNEW. All of them. At once. Ask yourself who else always knows when it's lunch. Also, the cats.` }),

  kit({ id: 'red', name: 'Very Light, Very Clean', pay: 9, on: 'The Fonte del Corso, which is water, and the barrels at Montepiano, which are not',
    say: `Fonte del Corso: running. Colour: see for yourself. Complaints: none.`,
    list: [
      { goal: 'Taste the Fonte del Corso', where: FOUNTAIN, r: 5, label: 'taste it', head: 'It’s a red', say: `It's a red. It's quite good. It's been coming out of the lion's mouth since the harvest before last, and everybody on the square has been very calm. Seven old men with bicycles are filling their bottles at it. They say it doesn't seem to help on the hills.` },
      { goal: 'Look behind the barrels at the Cantina in Montepiano', where: CANTINA, r: 6, need: 'pipe', label: 'cross the pipes back', job: J(9, 'Uncrossing two pipes'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), who: 'Ornella', head: 'A silver medal', say: `Two pipes. This one says TOWN and this one says WINE, and they've been holding hands. So what have I been bottling? Water! Two harvests of water! It won a silver medal. “Very light,” they said. “Very clean.” I thought I'd finally got it right.` },
      { goal: 'Taste the Fonte del Corso again', where: FOUNTAIN, r: 5, label: 'taste it', head: 'Very light, very clean', say: `Water. Cold, and from a long way down. The seven old men look at it for a while. Then one of them tips his bottle out over a geranium and fills it up again. The geranium leans on the wall. They've asked if it could still be Tuesdays. You say you'll see.` }],
    theory: `WATER INTO WINE. That's happened before, and they made a very big fuss. Here, two years, and nobody said a WORD. Who told them not to? It was the pigeons. No. It was who the pigeons are afraid of. Also, the cats.` }),

  kit({ id: 'eight', name: 'Number Eight', pay: 9, on: 'One wool jersey, number eight, washed',
    say: `Lost property: one jersey, wool. Last seen on a man in a field. Has not moved.`,
    list: [
      { goal: 'Look at the photograph under Il Pioniere', where: PIONIERE, r: 5, label: 'look at the photograph', head: 'Seven, and somebody', say: `There's a photograph let into the stone. A line of riders on the Corso, numbered one to eight. Seven of them are looking at you. The eighth is a smudge with a very good jersey on. Whoever it was moved. The other seven are leaning in a bit, to make room.` },
      { goal: 'Ask the scarecrow about his jersey', where: CROW, r: 5, label: 'ask him nicely', head: 'He’s got his arms out', say: `It's him, or it's his jersey. Pink wool, and an eight on the back. It fits. He's stood in it for years, in all weathers, and never once unzipped it. You can't just take a man's shirt off in a field. You'd have to bring him something.` },
      { goal: 'Ask Franca, on her porch near Montepiano, for something he could wear', where: FRANCA, r: 5, label: 'ask Franca', who: 'Franca', head: 'The wedding suit', say: `For the one with his arms out? Wait. Here. It's my husband's wedding suit. He's not dead, he's had lunch. He's never getting into it again, and somebody ought to. There's a flower in the pocket. I don't know who from.` },
      { goal: 'Dress the scarecrow', where: CROW, r: 5, label: 'help him on with it', job: J(7, 'Doing up his buttons', 'hand'), then: (s, p, ev) => { if (s.closet && !s.closet.includes('jersey-eight')) s.closet.push('jersey-eight'); ev.push({ kind: 'find', name: 'Number eight', note: 'A wool jersey, chain stitched. It’s in your dresser. It’s your size. It would be.' }); }, head: 'He looks as if he owns the field', say: `One arm, then the other. He doesn't help, but he doesn't make it difficult. When you've done the last button he looks like a man who has sold the field next door, and got a good price. Two crows land. They sit on the fence with their feet together.` }],
    theory: `NUMBER EIGHT. Turn it on its side. INFINITY. They've got a man in a field, arms out, wearing INFINITY. He's not scaring the birds. He's SIGNALLING. To who? They come at dusk. They sit and look at him. Also, the cats.` }),

  kit({ id: 'lunch', name: 'Torno Subito', pay: 9, on: 'Lunch, which is over',
    say: `The oil press, Borgo Cipressi: shut for lunch. Since: 14 August 2011.`,
    list: [
      { goal: 'Go to the oil press in Borgo Cipressi', where: PRESS, r: 6, label: 'read the card on the press', who: 'Amedeo', head: 'Back in five minutes', say: `“TORNO SUBITO.” That's me. I'm here, I'm at lunch. We sat down in 2011, there's oil, there's salt, there's everybody, and Fosca was bringing the bread. You can't have oil without bread. It would only be drinking oil. So. We're waiting. It's very pleasant. My nephew's got married.` },
      { goal: 'Find Fosca, at the bread oven in Lucignano', where: FOSCA, r: 5, label: 'ask about the bread', then: find('A loaf, still warm', 'She has kept it that way. She won’t say it was difficult.'), who: 'Fosca', head: 'It’s ready', say: `The bread's READY. It's been ready the whole time. I can't bring it, I've no oil, I'd have to come to the table with dry bread. I said to my sister, he'll bring me a drop of oil first. She said, he'll be waiting for the bread. I said, he isn't stupid. Well. Take it. Run.` },
      { goal: 'Take the bread to Amedeo', where: PRESS, r: 6, need: 'corkscrew', label: 'open the oil', job: J(5, 'Opening the first bottle'), then: (s, p, ev) => ev.push({ kind: 'clunk' }), who: 'Amedeo', head: 'A little salt', say: `Ah. Aah. No, don't say anything. A little salt. Here, this corner's yours. There. That was lunch. That was a very good lunch. It needed that. Now everybody get up, go on, it's Tuesday, there's things to do. Somebody wake the baby. How old is he? Then he can drive.` }],
    theory: `LUNCH. Two till four, everything's SHUT. Every shop. Every day. Where do they GO? I looked in a window. They were asleep. The whole town. With their feet in the sun. You know who does that? Also, the cats.` }),
];

// ---- Who moves, and who the chapter brings ----
const LOOK = { ugo: [0x5b6b4a, 0x4a4238, 0xe0b48c, 0xd8d4cc, 0x3a3f44], fosca: [0xf1eee6, 0x7a3b3b, 0xd9a67c, 0x4a3a30, 0xe8e0cc] };
const CAST = !HERE ? [] : [
  { id: 'ugo', name: 'Ugo', look: LOOK.ugo, home: UGO, line: s => top(s) ? 'I counted them at the bottom. Then I counted them at the top. I’ll say no more. I’ve said it.' : pick(['She is the eighth nonno. Count them on Sunday. Then count again at the top.', 'I ring it every hour. I’ve a very good arm. I’d begun to wonder about the rest.', 'They leave the gap out of politeness. It’s been years. They’re very polite.', 'I like it quiet. I like it the other way too. That’s the trouble with bells.'], s.work?.done.length ?? 0), about: 'I keep the bell. Mostly it keeps itself. I do the stairs.' },
  { id: 'fosca', name: 'Fosca', look: LOOK.fosca, home: FOSCA, line: s => has(s, 'lunch') ? 'He said it was good. He said “good”. Fifteen years, and he said “good”. He never says that.' : 'It’s ready. Tell him it’s ready. Don’t tell him I said so.', about: 'My grandmother lit this oven. We’ve never had the nerve to let it out.' },
];
const MOVES = !HERE ? [] : [
  { order: 'cork', who: 'pete', spot: beside(() => ({ x: TOWER.x + 6, z: TOWER.z + 6 }), 'petebell', 0, 14), line: 'Pete heard a bell and followed it to Castelbianco, and is standing under it with a notebook.', leaves: 'bags', litter: [['gel', 1.4, 1.2], ['bottle', -1.3, 1.5]],
    ask: { id: 'thirteen', goal: 'Find out who is ringing the thirteenth', pay: 7,
      say: `It's a lovely bell. Can I ask you something? I've counted it four times. At noon it does thirteen. I thought it was me. It's usually me. But the thirteenth one's littler, and it's late, and it's coming from over there. South. By that chapel with the two trees.`,
      steps: [{ where: CHAPEL, r: 6, label: 'listen at the chapel', head: 'And me', say: `Far off, twelve. You wait. And then, inside the chapel, up under the roof, a bell about the size of a coffee cup goes “ting.” It's been doing it on its own since 1961, with nothing to go after. You can hear how pleased it is.` },
        back('pete', 'tell Pete it’s the chapel', `So it's twelve, and one that wanted to be asked. That's all right, then. I'll put it down as twelve. I'll put it down as twelve, and hello.`, { who: 'Pete', head: 'Twelve, and hello' })] } },
  { order: 'red', who: 'ines', spot: beside(() => seen('Fonte del Corso'), 'inesfont', 4, 18), line: 'Ines has been drawing the Fonte del Corso, now that you can see the bottom of it.', leaves: 'reading', litter: [['bar', 1.5, 1], ['can', -1.6, 1.2]],
    ask: { id: 'medal', goal: 'Get the water its medal', pay: 6,
      say: `I've drawn it four times. It's the same water every time and it won't keep still. Do you know it won a silver medal? As a wine. Ornella has the medal behind the counter with its face to the wall. I think it ought to be here. I think the water would like to know.`,
      steps: [back(ORNELLA, 'ask Ornella for the medal', `Take it. I can't look at it. Last night I looked at it. “Very light. Very clean.” It IS, you know. It's the best thing I ever made. I only turned a tap.`, { who: 'Ornella', head: 'Best in its class' }),
        { where: FOUNTAIN, r: 5, label: 'hang it on the lion', job: J(3, 'Hanging a medal', 'hand'), head: 'Silver', say: `It goes round the lion's neck as if he'd been waiting with his chin up. The water runs off the bottom of it. It's difficult to say if a stone lion looks proud. He did already.` },
        back('ines', 'show Ines', `Now it keeps still. Look. It only wanted something to hold still for.`, { who: 'Ines', head: 'Holding still' })] } },
  { order: 'eight', who: 'gus', spot: beside(() => seen('Lo Spaventapasseri'), 'guscrow', 5, 20), line: 'Gus is at the edge of the sunflowers, keeping a well dressed man company.', leaves: 'picnic', litter: [['gel', 1.5, 1.2], ['bar', -1.4, 1.4]],
    ask: { id: 'guests', goal: 'Find something for the wedding', pay: 7,
      say: `So I was having my sandwich, and the crows started coming. In twos! They've sat on this side, and they've sat on that side, and they've left a way up the middle. They think it's a wedding. It IS a suit. There ought to be a cake or something, I feel terrible. Would Fosca have a cake?`,
      steps: [back('fosca', 'ask Fosca for a cake', `For how many? For CROWS? Then it wants to be mostly crust. I've the very thing. It came out wrong in March and I hadn't the heart. Tell them congratulations. Who's he marrying?`, { who: 'Fosca', head: 'Mostly crust' }),
        back('gus', 'give Gus the cake', `Look, look, look, they're queueing. That one's brought him a bottle top. They've ALL brought him one. He's got nine. You don't get that for scaring people.`, { who: 'Gus', head: 'Nine bottle tops' })] } },
  { order: 'lunch', who: 'theo', spot: beside(FOSCA, 'theooven', 4, 20), line: 'Theo smelled bread from two valleys away, and got to Fosca’s oven before the end of the sentence.', leaves: 'loaves', litter: [['gel', 1.3, 1.3], ['bottle', -1.5, 1.1]],
    ask: { id: 'coffee', goal: 'See about the coffee', pay: 6,
      say: `She's let me hold the peel! But listen, they're still sitting there, at Amedeo's. They got up, and then they all sat down again. It's because nobody's had coffee. You can't finish without a coffee, it's only a pause. Would you ask Donatella? She knows about coffee. She's got rules.`,
      steps: [back(DONATELLA, 'ask Donatella about the coffee', `After lunch? Black. Small. Standing! If they drink it sitting they'll be there till 2040. Take them the little pot. And if anybody says “milk”, you come and tell me who.`, { who: 'Donatella', head: 'Standing' }),
        { where: PRESS, r: 6, ride: { kind: 'full', thing: 'coffee', goal: 'Take the little pot to Amedeo’s, level' }, label: 'pour the coffee', who: 'Amedeo', head: 'Standing', say: (s, p) => `${poured(p, 'A full pot! You came by the road.', 'Half a pot. You came by the hill. It’s stronger like that, the weak half gets out first.', 'There’s a cup in it. We’re eleven. Good, that’s how my mother did it, you only smell it and you’re up.')} On our feet? All of us? Well. If she says. Oh. Oh, that's very quick, isn't it. Now I'm up, I may as well see to the press. My cousin asked if there was any milk. We've moved him to the other table.` },
        back('theo', 'tell Theo', `That's lunch done, then. An actual whole one, from the start to the coffee. I'm going to put it on the calendar. I'm going to put it on the calendar afterwards, so it's true.`, { who: 'Theo', head: 'From the start to the coffee' })] } },
];
const HOURS = {
  pete: { home: ['It did twelve. I’ve got it written down as twelve.', 'I lost my watch. I haven’t needed it. It’s very loud.'],
    places: [{ id: 'chapel', when: early, spot: close(CHAPEL, 4, 18), say: ['I come and hear the little one from close to. It likes a bit of company at eight.'] }] },
  ines: { home: ['He’s got a good chin, for a lion. I’ve told him.', 'Somebody asked me if it was Tuesday. He had a glass.'],
    places: [{ id: 'photo', needs: 'eight', when: evening, spot: close(PIONIERE, 3, 14), say: ['I’m trying to draw the eighth one. I keep getting everybody else.'] }] },
  gus: { home: ['He’s up to fourteen. One of them’s a button.', 'They were very quiet today. I think it was the speeches.'],
    places: [{ id: 'bread', needs: 'lunch', when: early, spot: close(FOSCA, 8, 26), say: ['Seconds. It’s for the crows. It’s mostly for the crows.'] }] },
  theo: { home: ['The oven’s older than my flour, and my flour’s older than me.', 'She said “hm”. I’m going to write to my mum.'],
    places: [{ id: 'oil', when: day, spot: visit('lunch', 8), say: ['He gave me the oil that hurts. I cried. He was delighted.'] }, { id: 'tower', needs: 'cork', when: wet, spot: close(UGO, 3, 14), say: ['Bread doesn’t like the rain. Ugo let me sit on the stairs with it.'] }] },
};
const HINTS = {
  pete: ['eight', 'I waved at a man in a field for quite a while. He had a nice jersey on. He was already waving.', 'He’s got a suit now! I felt a bit underdressed.'],
  ines: ['cork', 'There’s a tower here with a rope and a man, and no sound. I drew it. It looks right. It isn’t.', 'I heard the bell and drew a line right across the page. I’m keeping it.'],
  gus: ['lunch', 'I tried to buy some oil in Borgo Cipressi. They gave me a chair. It was two hours before I worked out it wasn’t a queue.', 'They’re open! He sold me oil! I didn’t want any. I just wanted to see him do it.'],
  theo: ['red', 'I made a loaf with water from that fountain. It came out purple. It sang a bit.', 'That fountain makes a proper white loaf now. I miss the other one, some evenings.'],
};
const NONNI = ['Aldo', 'Bruno', 'Carlo', 'Dino', 'Elio', 'Fausto', 'Gino'];
const SMALL = !HERE ? [] : [
  { id: 'line', label: 'ask what they’re waiting for', r: 3, daily: false, ok: s => !!s.work && !s.work.rolled, where: stand(near('talkline', () => { const q = rideAt(inLine(GAPS)); return { x: q.x, z: q.z }; }, 1.5, 8)),
    say: (n, s) => { const d = id => !!s?.work?.done.includes(id); return [NONNI[n % 7], pick([d('cork') ? '“That’s the bell. So it’s Sunday. It might not be, but that’s the bell.”' : '“We go on the bell. Every Sunday we get ready, we get in line, we wait for the bell. Then it’s lunch, and we go home.”',
      d('red') ? '“Water! In a BOTTLE! It’s so much lighter.”' : '“I fill up at the fountain like my father did. I can’t think why I’m so slow.”',
      d('eight') ? '“Somebody’s found the eight, I hear. It wants to be worn. Wool goes sad in a drawer.”' : '“That’s eight’s place. No, we don’t know who. You don’t close a gap up just because there’s nobody in it.”',
      d('lunch') ? '“They’ve finished lunch in Borgo Cipressi! I was there for the start of it.”' : '“We eat at the top. If there’s bread. If there’s no bread we don’t go up, you’d only have to come down.”',
      '“We’re in alphabetical order. It’s a coincidence. We’re in order of handsomeness.”'], n)]; } },
  { id: 'photo', label: 'look at the photograph', r: 2.2, daily: true, ok: s => has(s, 'eight'), where: stand(near('photosmall', PIONIERE, 0, 6)),
    say: (n, s) => ['Numbers one to eight', top(s) ? 'Seven of them are looking at you. The eighth has nearly stopped moving. It’s wearing one yellow glove. It might be anybody. It might be you, if you had a glove.' : pick(['Seven of them are looking at you. The eighth one’s a smudge.', 'They’re all still leaning. It’s been sixty years. Their necks must be killing them.', 'There’s a dog in it you hadn’t noticed. The dog’s looking at number eight.'], n)] },
  { id: 'lion', label: 'take your hat off to the lion', r: 3, daily: true, ok: s => !!s.work, where: stand(near('hatlion', LION, 0, 8)),
    say: n => ['Tomba del Leone', pick(['You take your hat off. It’s cool down here, and it smells of stone. The lion’s smiling at something behind you.', 'You take your hat off. Somebody’s left him a coffee. It’s still warm.', 'You take your hat off. Two thousand years, and you’d swear he’s about to tell you what’s funny.', 'You haven’t got a hat today. You do the arm anyway. He seems fine with it.'], n)] },
];

export const MONTE_CASSETTA = {
  hours: HOURS, hints: HINTS, small: SMALL,
  map: 'strade', n: 4, name: 'The Long Way Round', who: 'The board', orders: ORDERS, moves: MOVES, cast: CAST,
  murph: `“White roads. WHITE. Nobody's painted them. I've asked. So who's been licking them?”`,
  // Murph has met Ugo. Ugo says a thing once, at lunch.
  pairs: !HERE ? [] : [
    { id: 'eighth', now: false, at: s => has(s, 'cork') && s.work.murph?.id === 'cork' ? { x: s.work.murph.at[0], z: s.work.murph.at[1] } : null, who: 'Murph, and Ugo from the stairs', says: '“Sixty YEARS. And they just KNEW.” “She is the eighth nonno.” “I’ve got it in a pamphlet.” “Count them at the bottom. Count them at the top.” “I’ve got it in NINE pamphlets.” Ugo looks at you. “Too many pamphlets,” he says. “A real theory, you say it once, at lunch.”' }],
  letter: { who: 'A letter', chapter: '', goal: 'From Hal, at Head Office, which has a chair now', text: `“Dear Chief. A postcard came from ${MONTE}. It says WE START AT THE BELL, and it's from seven people, and there's a space after the seventh. Dana says it's just how they've signed it. I don't know. It's quite a neat space. Ask for Ugo. He's under the tower in Castelbianco, and he'll be the one looking up. Hal.”` },
  meet: { who: '', chapter: 'The Long Way Round', goal: 'Find Ugo, under the bell tower in Castelbianco', where: () => who('ugo'), pay: 10,
    say: `${MONTE}. White roads, dark trees in pairs, and everything on top of a hill. Seven old men in wool are standing in a line on the Corso, one foot down, all ready to go. There's a gap in the line. Ugo's under the tower.`,
    then(s, ev) { if (!hasTrade(s, 'corkscrew')) handOver(s, 'corkscrew', ev); ev.push({ kind: 'say', who: 'Ugo', chapter: '', goal: 'Four things, and then it’s Sunday', text: `“The Transit! Good. Those are the nonni. They go on the bell, with water, eight of them, up to lunch. That's how it's done. So. I've no bell, the water's red, there's seven, and lunch never finished. Any order. Here, my corkscrew. It's done most of the damage round here. It may as well help.”` }); } },
  after: !HERE ? [] : [
    { id: 'gap', who: 'Ugo', chapter: 'Sunday', goal: 'Take the gap in the line, on the Corso', where: GAP, near: GAP, reach: 2.6, pay: 2,
      say: `There's the bell. There's the water. Lunch is laid at the top, in San Gimignello. They've all put their feet on the pedals. Nobody's looking at you. They're all very carefully not looking at you. Go on. It's your size.`,
      then(s, ev) { s.work.rolled = true; ev.push({ kind: 'ring', pitch: 330 }, { kind: 'say', who: 'Gino', chapter: 'Sunday', goal: 'Easy, now', text: `“Nice and easy, eh? We're old men.”` }); } },
    { id: 'top', who: '', chapter: 'Sunday', goal: 'Ride with the nonni to San Gimignello, or a bit behind them', where: TOP, near: TOP, reach: 7, pay: 12,
      say: `The Corso, the valley, and then the road goes up. Somebody in front is telling a story. You can hear every word. He hasn't stopped to breathe since the fountain.`,
      then: (s, ev) => { ev.push({ kind: 'say', who: 'Aldo', chapter: 'Sunday', goal: 'At the top, with coffee', text: `Eight cups. Yours is still hot. Nobody mentions the hill. They look at the view, and at the sugar, and at each other. It lasts very nearly a minute. “So,” says Aldo. “You stopped for the view.” They've laid eight places. There was something under the eighth plate.` }); postcard('strade', 'Rode with the nonni. Dropped on the first hill. They waited at the top with coffee and didn’t mention it for nearly a minute.')(s, ev); } }],
  last: { who: 'A letter from Hal', chapter: MONTE, goal: 'About next Sunday', say: `“Dear Chief. They've written again. It says SUNDAY?, and there's eight names. I can't read the eighth. Dana says it's yours, but we don't have a sample. The loaf got here. It was still warm. How's she doing that? Hal.”` },
  stops: !HERE ? [] : [
    { order: 'lunch', n: 'Fosca’s oven', gives: 'focaccia', where: near('ovenstop', FOSCA, 2.5, 9) },
    { order: 'red', n: 'The nonni’s table at San Gimignello', gives: 'espresso', where: near('tablestop', TOP, 2.5, 10) },
  ],
};
