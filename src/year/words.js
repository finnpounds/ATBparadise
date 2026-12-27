// Every word Story mode says about the job itself: the letter, the year, the list, what is locked and where its tool is (docs/story-mode.md). They are Claude's, and Finn hasn't said yet that a year's job is the
// story, so they are all here and nowhere else: change them in this file and the scenes follow. No browser in here.
import { MAPS } from '../maps.js';

export const TOWN = MAPS.tutorial.name.replace(/ Island$/, '');
export const LETTER = {
  head: ['ARCHIPELAGO', 'TRANSIT AUTHORITY'],
  job: 'To our new fix-it person',
  lines: ['You start today, on', `${TOWN}.`, '', 'Wren had the job before', 'you. She left in August.', '', 'Fix what’s broken on', 'every island. Then you', 'can go home.'],
  then: ['So I’m the fix-it person now.'],
};
export const BOOK = { title: ['STANDING', 'WATER'], by: 'Wren', found: ['There was a book in the envelope, too.', 'It’s by Wren.'], n: '1', name: 'Eight holes',
  first: ['My first day on the road', 'crew it rained, and I was', 'late. Nobody had told me', 'where the shed was.'],
  last: ['“Was she in the chair?”', 'he said.', '', 'I said yes.'] };
// What you draw on the book's last page, a piece after each chapter (rules.js).
export const RULES = { turn: 'Turn to the back', head: 'HOW THE WATER WORKS', now: ['Today', ''], half: ['Half a year', 'ago'], year: ['A year', 'ago'], ride: 'Ride in', dry: 'dry', wet: 'wet', two: ['There are two of you in there.', 'Never catch your own eye.'], cross: 'Things can cross.', out: 'People can be got out.' };
// The passenger across from you on the first train, who knits, and is only a passenger (Finn, 2026-12-27: "a little too on the nose. And the fact that he's on every train ride is a little weird"). You say
// here, once and outright, what the book does.
export const CHRIS = { leak: ['Chris: You’re soaked.', 'I was reading. Then I was in the book.', 'Chris: In it?', 'I was riding down a hill. In the rain.', 'Chris: I’ll stick to knitting.', 'Chris: Have an orange.'], orange: 'Take the orange' };
export const STOP = [`Conductor: ${TOWN}. Last stop.`, 'Conductor: Mind the gap.'];
// Hal, on the platform. The list is all there is to the job, so far as anybody has said.
export const HAL = {
  hello: ['Hal: You’re the new fix-it person.', 'That’s me. Where did Wren go?', 'Hal: Nobody knows. She rode off one night in August.'],
  list: ['Hal: This was her list. Now it’s yours.'],
  lamps: ['Hal: Start with the lamps. Ride past one with your light on.'],
};
HAL.shop = ['You did the lamps. I could see it from here.', 'No train yet. It’s on the timetable, though.', 'If you’re after a welder, everybody’s after a welder.'];      // over the co-op's counter, afterwards
export const LIST = { head: 'WREN’S LIST', rows: ['Lamps, Lamp Lane', 'A bike, at your shed', 'Harbor drawbridge'], foot: 'turn over' };
// Dot and Walt, at dominoes in the dark under the sixth lamp.
export const TABLE = {
  jacket: 'That’s the yellow jacket from the book!',
  dark: ['Dot: Is that a six?', 'Walt: That’s a hole in the table.'],
  lit: ['Walt: It is a hole in the table.', 'Dot: You’re soaked. Sit down.'],
  puddle: ['Somebody just rode out of a puddle.', 'Dot: Out of it?', 'In a yellow jacket.', 'Dot: Wren had a yellow jacket.'],
  turn: ['Dot: Have my go. We’ve been stuck since Tuesday.'], wrong: ['Dot: Lovely try.', 'Walt: That’s how I do it.'], right: ['Dot: Oh, that’s good.', 'Dot: Oh, that’s annoying.'],
  home: ['Dot: Your shed’s back up the lane. Somebody’s left you a bike.'],
};
export const NOTE = ['Make it go', 'where I point it.', '', 'Pim'];
// Pim, who is eight, and whose bike it is.
export const PIM = { keys: ['Three keys. One of them fits.'], wrong: ['Too small.', 'Too big.'], done: ['Pim: Does it go where I point it?', 'Point it.'], back: ['Pim: It DOES.', 'Pim: I’ve only got a marble.', 'That’ll do.'], read: ['Pim: What’s next?'] };
// What can't be fixed yet says what it needs and who has it in tools.js; this is what goes after that.
export const LOCKED = { bridge: { when: 'Till then, nobody gets across the harbor.', look: 'look at the drawbridge' } };
export const BRIDGE = { told: ['Walt: It’s been stuck since August.', 'Walt: Wren rode over it, and it’s never moved since.'], walk: ['So I need a welder.', `Walt: There’s one on ${MAPS.wheelhouse.name}.`, 'How do I get there?', 'Walt: By train, once somebody fixes the signal.'], orange: ['Walt: Oh, lovely.'] };
// What is in your pockets, and what is still to do, for the bag and the mission book. What can be eaten has a name for the save (state.eaten).
export const POCKETS = [['📖', 'Standing Water', 'So far: a puddle shows half a year ago. The next chapter is for the next train'], ['📋', 'The list', `Lamps, done. A bike, done. The harbor drawbridge, not yet: it wants a welder, and there’s one on ${MAPS.wheelhouse.name}`], ['🔵', 'A marble', 'From Pim. Paid in full'], ['🍊', 'Half an orange', 'Walt had the other half', 'orange']];
export const HOME = { goal: 'Go home to bed', bed: 'go to bed', say: 'That’s enough for one day. There’s a bed in your shed.' };
export const ROLL = { pad: 'Your tool roll is on Create, and on □ when you’re on foot.', keys: 'Your tool roll is on I.', touch: 'Your tool roll is under Bag, at the top.' };       // said once it is yours to open

// ---- The second day (day.js). ----
export const LIST2 = { head: 'OTHER SIDE', rows: ['The little lift', 'Station signal', 'A hole, Lamp Lane'], foot: 'not yet' };
export const MORNING = {
  knock: ['Hal: I knocked. Then I felt bad about it.'],
  hal: ['Hal: I could see your lamps from my bed.', 'Hal: I’ve had to put up a curtain.'],
  tools: ['Hal: Here. These came with the job.'],
  list: ['Hal: Now turn your list over.'], after: ['What’s this one? It says “not yet”.', 'Hal: She said that every time I asked.', 'Hal: Fix the signal and you can take a train to that welder.', 'Hal: But do the lift first. Dee’s stuck on it.'],
};
export const PIM2 = ['Pim: Race you to the corner!', 'Pim: Which corner?'];
export const DEE = {
  up: ['Dee: Hello! Are you the fix-it person?', 'Dee: I’ve been up here since nine.'],
  trip: ['Dee: It’s the big nut, on the wheel!'],
  runs: ['Dee: Oh! I was just getting good at this.'],
  ride: ['Dee: Tell Mo I got to ninety.', 'Ninety what?', 'Dee: Catches. I’ve had all morning.'],
};
export const MO = {
  hello: ['Dee says ninety.', 'Mo: Ninety in a row? On a chairlift?', 'Mo: I need to beat somebody. Here, borrow a disc.'],
  has: ['Dee says ninety.', 'Mo: Ninety in a row? On a chairlift?', 'Mo: I need to beat somebody. Get one in. I’ll watch.'],
  known: ['Dee says ninety.', 'Mo: Ninety in a row? On a chairlift?', 'Mo: I need to sit down. Here, these are for flats.'],
  how: 'Your first disc. Throw it from the pad, at the chains.', go: 'Throw it from the pad, at the chains.',
  mid: ['Mo: Aim left of it. They all go home in the end.'],
  done: ['Mo: That’s in!', 'Mo: Keep it. It never went in for me.', 'Mo: And take these. They’re for flats.'],
  after: ['Mo: Ninety. On a chairlift.'],
};
export const WALT = {
  hello: ['Walt: Hold this a minute.', 'What do I do?', 'Walt: Nothing. That’s most of it.'],
  has: ['Walt: Oh good, you’ve brought one.', 'Walt: Two of us not catching anything. That’s a hobby.'],
  known: ['Walt: You’ve caught one already? Which end of the bridge?', 'Any end.', 'Walt: I’ve been doing it from the middle.'],
  how: 'Your first rod. Stop at the edge of the water and cast.', go: 'Stop at the edge of the water and cast.',
  mid: ['Walt: You’re doing it very well.'],
  done: ['Walt: I’ve been after that one since August.', 'Walt: You’d better keep the rod. It’s stopped listening to me.'],
  after: ['Walt: I’ve got a hand free now. I don’t know what to do with it.'],
};
export const SIGNAL = {
  hal: ['Hal: It’s been red since March.', 'Didn’t Wren fix it?', 'Hal: She’d stopped fixing things by then.', 'Hal: Nothing leaves till it’s green.'],
  nest: ['There’s a nest in it.', 'It’s made of timetables.', 'Hal: So that’s where winter went.'],
  roof: ['Hal: Put it up on the roof. They’ll want it in spring.'],
  train: ['Hal: It’s on time.', 'Hal: I’ve never had one of those.'],
  ines: ['Ines: I’ve been on that train since March.'],
  end: ['Hal: That’s everything but the bridge.', `And the welder’s on ${MAPS.wheelhouse.name}.`, 'Hal: Then that’s your train.'],
};
export const DAY = {
  goals: { lift: 'Fix the little lift', signal: 'Fix the station signal' }, take: { lift: 'see about the lift', signal: 'open up the signal', mo: 'talk to Mo', walt: 'talk to Walt' },
  mo: { title: 'Tell Mo about the ninety', note: 'Mo is at the first tee, near your shed', then: 'Get a disc in for Mo', how: 'One hole, any hole. Mo is at the first tee' }, walt: { title: 'See how Walt’s doing', note: 'Walt is fishing off half a bridge', then: 'Land a fish', how: 'Any water will do. Walt is at the drawbridge' },
  list: n => `${n ? 'The little lift, done. ' : ''}${n > 1 ? 'The station signal, done. ' : 'The station signal, not yet. '}${n ? '' : 'The little lift, not yet. '}The harbor drawbridge wants a welder`,
  shop: ['Mended anything?', 'I’ve moved the curtain. I like to know they’re on.', 'Dee was in. Ninety, apparently.'],
};
export const LEAVE = { goal: 'Take the train to ' + MAPS.wheelhouse.name, take: 'take the train', say: `The bridge needs a welder, and the welder is on ${MAPS.wheelhouse.name}. The train’s in when you are.` };

// ---- What you think has happened, said to Hal before each train: who it was, what it means, what to do about it (Finn, 2026-12-27: "conversations that just confirm through the story like what is kind of going on"). ----
export const ASK = {
  think: ['In Wren’s book, the last fix-it person goes missing.', 'Hal: Like Wren did.', 'I think she rode into a puddle.', 'Hal: She did always come back wet.'],
  give: ['Hal: Take a timetable. My number’s on it.', 'Hal: Anything else like that, ring me.'],
  card: ['TIMETABLE', TOWN.toUpperCase(), 'Hal, 4-1-0'],
};
export const CALL = {
  ring: 'Ring Hal', hello: ['Hal: Station.', 'I saw summer in a puddle.', 'Hal: Wren said they run half a year behind.'],
  pencil: 'Work it out', head: 'IN THE PUDDLES', rows: [['October', 'April'], ['December', 'June'], ['February', 'August']],
  so: ['Wren left in August.', 'Hal: So in February, you’d see where she went.', 'Then I need a puddle in February.'],
};
// ---- The second train (train.js): October gets on it and December gets off. ----
export const BOOK2 = { ...BOOK, n: '2', name: 'Night shift', first: ['Gail said there was another', 'shift. She said I’d know it', 'when I saw it. It would be', 'the one with a light on.'], last: ['“Go in wet and you come', 'forward,” Dee said.', '', '“And dry?”', '', '“Further back.”'] };
export const OVER = {
  late: [`Conductor: ${MAPS.wheelhouse.name}. We’re running a little behind.`, 'How far behind?', 'Conductor: December.'],
  leak: ['My boots are wet.', 'Every time I read it, I end up in it.'],
  stop: [`Conductor: ${MAPS.wheelhouse.name}. Mind the gap.`],
};
// ---- The island of lifts, in December (wren.js). ----
export const RAIN = {
  look: ['It’s summer in there.'],
  edie: ['Edie: Have you lost something?', 'There’s summer in that puddle.', 'Edie: Wren used to say that. Come on, you need some sleep.'],
};
export const LIST3 = { head: 'LIFTS', rows: ['The gondola', 'All the other ones'], foot: 'sorry. Edie' };
export const SNOW = {
  edie: ['Edie: It snowed.', 'So I see.', 'Edie: Frank wanted to be the one to tell you.'],
  list: ['I’m here to borrow a welder.', 'Edie: Oh. We were hoping you’d fix the lifts.'], after: ['Edie: Get the gondola going, and we’ll find you that welder.'],
};
export const HUM = {
  hum: ['Edie: Hear that? It wants to go.'], tooth: ['One of the teeth is cracked.', 'Edie: Oh, good. We thought it was Frank.'],
  ferris: ['Edie: Ferris can weld that. Up the river, at the ironworks.'],
};
export const FIRE = {
  hello: ['Ferris: The fire isn’t out. It’s resting.', 'Since when?', 'Ferris: What month is it?'], how: ['Ferris: Slowly. You’re waking it up, not winning.'], said: ['Ferris: That’s it. In.', 'Ferris: And out.', 'Ferris: It likes you.'],
  lit: ['Ferris: There. Good morning.'], weld: ['Ferris: Follow the crack.'], done: ['Ferris: That’s the strongest part of it now.'],
  give: ['Can I borrow the welder? There’s a drawbridge.', 'Ferris: Take it. I’ve got a fire now.'],
};
export const CABIN = { runs: ['Edie: Frank. FRANK. Get your hat.'], frank: ['Frank: It snowed.'], end: ['Edie: He’s been saving that all day.'] };
export const WREN = {
  goals: { hum: 'Look at the gondola’s motor', fire: 'Find Ferris at the ironworks', ride: 'Take the gear back to the gondola' }, take: { hum: 'open up the motor', fire: 'talk to Ferris', ride: 'put the gear back' },
  notes: { hum: 'It’s down by the lake, and it hums', fire: 'Up the river. There’s no smoke', ride: 'The welded part is the strongest part' },
  list: n => n > 2 ? 'The gondola, done. All the other ones, not yet' : `The gondola, not yet${n ? ': one tooth of one gear' : ''}. All the other ones, not yet`,
  book: 'So far: go in dry and it’s half a year back, go in wet and it’s half a year forward. The next chapter is for the next train',
};
export const LEAVE2 = { goal: `Take the train back to ${TOWN}`, take: 'take the train', note: 'You’ve got a welder now, and it has a drawbridge', say: `You’ve got a welder now, and ${TOWN} has a drawbridge that wants one.` };

// ---- The train back, on the last day of the year (train.js). A stone comes back with you. ----
export const BOOK3 = { ...BOOK, n: '3', name: 'Soup', first: ['Walt was on his porch with', 'his umbrella up. He said it', 'was about his lunch. It was', 'about his lunch last year.'], last: ['“She knew all along,”', 'he said.', '', 'He looked very pleased', 'about it.'] };
export const HOMEWARD = {
  early: [`Conductor: ${TOWN}. We may be early.`, 'How early?', 'Conductor: I couldn’t say. It’s never come up.'],
  stone: ['That’s the stone I skipped.', 'It came back with me.'], keep: 'Keep the stone',
  stop: [`Conductor: ${TOWN}. Mind the gap.`],
};
// ---- New Year’s Eve on half a bridge (bridge.js). ----
export const EVE = {
  race: ['Pim: You’re late! It’s nearly midnight!', 'It’s half past four.', 'Pim: We do midnight at five. I’ve got a bedtime.'], follow: ['Pim: Come ON!'], name: 'Midnight',
  hal: ['Hal: You’re back. Is that the welder?', 'That’s the welder.', 'Hal: I’d been telling people it was bigger.'],
  nell: ['Nell: That’s my boat. I came in for bread in August.'],
  spot: ['Walt: If you mend it, I’ll lose my spot.', 'Nell: There’s a spot on the back of the boat.', 'Walt: Does it move?', 'Nell: It’s about to.'],
  dot: ['Dot: Weld the crack, then wind it up. You’ve got eleven minutes.'],
  pim: ['Pim: Is it going to explode?', 'No.', 'Pim: Oh.'], ooh: ['Everybody: Ooh.', 'Everybody: Aah.', 'Everybody: Oooooh.'],
  sparks: ['Dot: Best fireworks we’ve had.', 'Hal: Last year it was a candle.'],
  ready: ['Dot: Right. You turn, we’ll count.'], count: ['Ten!', 'Nine!', 'Eight!', 'Seven!', 'Six!', 'Five!', 'Four!', 'Three!', 'Two!', 'One!'],
  boat: ['Walt: I’ve got one! I’ve GOT one!', 'Nell: That’s the anchor.'],
  year: ['Dot: Happy New Year.', 'It’s five o’clock.', 'Dot: Then we’ve got plenty of it left.'],
  snow: ['Hal: It doesn’t snow here.', 'I think it followed me.'],
  marble: ['Pim: That’s for the fireworks.'], first: ['Hal: Go on, then. You mended it. You go first.'], across: 'The other side',
  note: ['To whoever mends this:', '', 'Keep reading.', '', 'Wren'], find: 'Read the note', keep: 'Put it in the book',
  over: ['It’s from Wren.', 'Hal: So she did come this way.'],
  look: ['Pim: Look! In the water!'], july: ['Pim: That’s the summer fireworks.', 'Pim: That’s Wren!'], gone: ['That was July.', 'Hal: Half a year behind.', 'So she’s in there.', 'Hal: Till February, then.'],
  goal: 'Go home to bed', bed: 'go to bed', say: 'Happy New Year. Everything on the list is mended.',
  shop: ['Happy New Year. It’s the same bread.', 'I walked across it twice this morning. No reason.', 'Walt’s sent a postcard. It just says PERCH.'],
  list: 'Both sides of it, done', book: 'So far: dry goes back, wet comes forward, and never catch your own eye in there. The next chapter is for the next train', bridge: 'The harbor drawbridge goes up and down',
};
export const MARBLES = ['🔵', 'Two marbles', 'From Pim. One was for the fireworks'];

// ---- A morning in January, and the train back to the lifts (bridge.js, train.js). Dee's mitten comes back with you. ----
export const RANG = {
  hal: ['Hal: Edie rang. The lifts are stuck again.', 'Which ones?', 'Hal: She said, “All the other ones.”'],
  goal: LEAVE.goal, take: 'take the train', note: 'Edie rang. All the other ones', say: 'The train’s in whenever you are.', shop: ['She rang twice. The second time was only Frank, breathing.', 'It snowed here once. Everybody still talks about it.'],
};
export const BOOK4 = { ...BOOK, n: '4', name: 'Requests', first: ['In June the road down was', 'blocked in seven places.', 'So was hers, in December,', 'but they were other places.'], last: ['Dee dropped a mitten in', 'on her side.', '', 'It came up on mine.'] };
export const AGAIN = { ontime: [`Conductor: ${MAPS.wheelhouse.name}. We’re on time.`, 'Is that good?', 'Conductor: It’s new.'], mitten: ['That’s Dee’s mitten.', 'It’s still got snow on it.'], stop: [`Conductor: ${MAPS.wheelhouse.name}. Mind the gap. It’s full of snow.`] };
// ---- All the other lifts (slope.js). Wendell looks after them; the skis were Wren's, and so was the glove. ----
export const SLOPE = {
  van: ['Edie: You came back!', 'Edie: Get in. Mind the rolls.'],
  wendell: ['Edie: This is Wendell. He looks after the lifts.', 'Wendell: I look at them.', 'Wendell: The rope’s worn through. Mending one takes two people.'],
  how: 'Wendell: I open it, you tuck it in.', early: ['Wendell: Not yet.', 'Wendell: Let it open.', 'Wendell: It knows when.'], said: ['Wendell: That’s one.', null, 'Wendell: It wants to be one rope.'], tuck: 'Tuck it in',
  done: ['Where’s the join?', 'Wendell: Exactly.'], more: ['Wendell: Six more.'],
  runs: ['Edie: FRANK! THEY GO!'], give: ['Wendell: Keep the kit. You’re better at it than Frank.'],
  skis: ['Edie: These were Wren’s. She left them.', 'Edie: Frank’s kept them waxed.'], take: 'Take the skis', ahead: ['Edie: You two go ahead.'],
  chair: ['Frank: Wren skied this one backward.'], what: ['Edie: WHAT DID HE SAY?', 'HE SAID WREN SKIED IT BACKWARD!', 'Edie: HE TAUGHT HER THAT!'], end: ['Frank: She’ll want those back.', 'I’ll bring them back.'],
  top: ['Edie: Have you done this before?', 'No.', 'Edie: Follow Frank.'], way: ['Edie: Did I say he was the champion?', 'Edie: Three times!'], wait: 'Edie: He’ll wait. He’s had practice.',
  goal: 'Follow Frank down', bottom: ['Edie: Look at you! You’re covered in it!'],
  fire: ['Ferris: I brought the fire.'], last: ['Wendell: LAST CHAIR!', 'Who are all those people?', 'Edie: Everybody. They’ve been walking up it since August.'], light: 'Light the lantern', snow: ['Frank: It’s snowing.'],
  list: 'All seven lifts, done', book: 'So far: dry goes back, wet comes forward, never catch your own eye, and things can cross. The next chapter is for the next train', shop: ['Skis are by any of the lifts. Mind Frank’s wax.'],
};
export const GLOVE = {
  tree: ['Edie: People hang up the gloves they find.'], take: 'Take the yellow one', wrens: ['Edie: That was Wren’s.', 'It’s wet. Everything else is frozen.'], look: ['It’s July in there.'], drop: 'Drop it in', back: 'Fish it out',
  tag: ['Who’s', 'this??'], keep: 'Keep it', hand: ['Edie: That’s Wren’s writing.'],
  goal: 'Ring Hal from the station', at: 'use the phone', note: 'Hal knew Wren. Tell him about the glove', say: 'Hal should hear about this. There’s a phone at the station.',
};
// ---- And Hal, by phone: what happened, what it means, what next. ----
export const JULY = {
  hello: ['Hal: Station.', 'I dropped Wren’s glove in a puddle. She sent it back.', 'Hal: That was YOU?', 'Hal: She showed me that glove in July.'],
  so: ['So it had already happened.', 'Hal: And she never knew who it was.', 'Hal: August comes up in February. Be by a puddle.'],
};
export const BED = { goal: 'Go to bed', at: 'go to bed', say: 'Edie lent me a cabin by the fire. It’s getting warm out.', note: 'The cabin by the fire is yours. It’s getting warm out' };
// ---- February (thaw.js). Nobody speaks till the water is only water again. ----
export const THAW = {
  title: 'February', hold: 'Hold up her glove',
  seen: ['Edie: That was Wren.', 'You saw her?', 'Edie: We all did.'],
  left: ['Edie: That was the street party. The night she left.', 'Edie: She said she’d forgotten something.'],
  goal: 'Ring Hal from the station', at: 'use the phone', note: 'You saw her', say: 'Hal will want to know.',
  hello: ['Hal: Station.', 'I saw her. She waved.', 'Hal: How was she?', 'Happy. She had the other glove on.'],
  so: ['Hal: You were wheel to wheel with last August.', 'Edie says she’d forgotten something.', 'Hal: She never came back for it.', 'Hal: Come home. It’s nearly spring.'],
};
export const SPRING = { goal: 'Take the train home', take: 'take the train', note: 'Hal says come home', say: 'The train’s in whenever you are.' };
// ---- The train home, and chapter five: somebody is got out. ----
export const BOOK5 = { ...BOOK, n: '5', name: 'A real one', first: ['It was ninety-six degrees.', 'Then it started snowing.', '', 'So we knew where she was.'], last: ['She’d been sitting there', 'since January.', '', 'We went in and got her.'] };
export const MILD = { snow: ['Conductor: That’s the last of the snow.', 'When does the rain start?', 'Conductor: Three weeks ago.'], out: ['Nothing fell out.', 'They got her back, though.'], stop: [`Conductor: ${TOWN}. Mind the gap.`, 'Conductor: It’s dry. It’s only a gap.'] };
// ---- Little Ringham in March (hole.js): every repair has dried up a puddle, and the one that is left is on the list. ----
export const HOLE = {
  hal: ['Hal: How was the book?', 'They got somebody out.', 'Hal: Out of a puddle?', 'So we can get Wren out.'],
  pim: ['Pim: There aren’t any puddles.', 'Pim: You fix a thing, and the puddle by it dries up.', 'Pim: I’ve been counting.'],
  left: ['Hal: There’s one left. It’s on your list.'], lane: ['Hal: Lamp Lane. She’d never let me fill it.'],
  race: ['Pim: That one’s dry.', 'Pim: Dry.', 'Pim: That was a GOOD one. Dry.'], name: 'The last puddle',
  ask: ['Pim: Is she in there?'], look: 'Look in', see: ['That’s September.', 'She left her shovel.'],
  where: ['Pim: So where is she?', 'Further back. She got dry, and she rode in again.'],
  fill: ['Hal: I brought the gravel. Fill it and the list’s done.', 'It’s the only way in.', 'Hal: Then it’s the only way out.', 'Hal: What do I put?'], not: 'Not yet', said: ['Not yet.', 'Hal: That’s what she said.'],
  lamp: 'Leave a light on', so: ['So she can find it.'],
};
export const END = `The last hole stays open. The town’s yours. The next island isn’t built yet.`;

// ---- The book itself, put more plainly than Standing Water puts it (retold.js): what a scene says there, and what is said here in its place. ----
export const TWO = ['Walt, from May', 'Walt, from November'];       // over each of them in turn, once, so that there is no doubt that there are two (Finn, 2026-12-27: "I really don't get the Walt soup thing")
export const PLAIN = {
  book: {
    'Gail: She went out in January. Didn’t come in.': ['Gail: She had the job before you. She’s missing.'],
    'I asked for these?': 'Eight holes in the road.', 'Gail: Clerical.': 'Gail: Fill them in. That’s the job.',
    'Somebody in a yellow jacket.': 'Somebody just rode out of that puddle.', 'Gail: You’ve got the yellow jacket.': 'Gail: They do that.', 'I know.': null,
    'I have to fill that.': 'I have to fill that hole.', 'Walt: Gravel floats.': 'Walt: Not this one.', 'Who’s that?': 'Who’s that in it?', 'Walt: My wife. Last fall.': 'Walt: My wife. Last fall.', 'Gail: That’s Walt. Do three.': 'Gail: Leave him that one. Do three.',
    'Gail: Did you step in it?': 'I only got wet.', 'Gail: Everybody goes round. Ride in.': 'Gail: You have to ride in.',
  },
  nights: {
    'Dee: You’re late. This is nights.': ['You’re Dee. You’re missing.', 'Dee: Not yet. It’s only October.'],
    'Dee: These are yours.': 'Dee: Here’s your list.', 'I never asked for this.': null, 'Dee: It’s your writing.': null, 'I filled that one.': 'I filled that hole in April.', 'Dee: Then somebody had better dig it.': 'Dee: Then we’d better dig it.',
    'Dee: Now water. Off the bridge.': 'Dee: Now it needs water. From the bridge.', 'That’s the one I filled.': null, 'Dee: Not till April.': null,
  },
  soup: {
    'Walt: Last November I came in from the lake. She said, You’ve had your soup.': ['Walt: Bea died in December.', 'Walt: The month before, I came in for lunch. She said I’d already had it.'], 'Walt: I hadn’t.': null, 'So who ate it?': 'So who ate it?', 'Walt: I think I did.': 'Walt: Me. Today.',
    'Walt: You keep the other me at the lake.': ['Walt: I want one more lunch.', 'Walt: You keep last fall’s me at the lake.', 'What if he sees you?', 'Walt: My cat saw itself in there. There were two cats, then one. It never came home.'],
  },
  real: {
    'Gail: That’s when she went out.': 'Gail: That’s when she went missing.', 'Dee: You wanted one you could hear.': 'Dee: You came in after me.', 'I heard it.': null, 'Dee: On the nail. You needed it.': 'Dee: You’ve got it on.',
  },
};
