// Every word Story mode says about the job itself: the letter, the year, the list, what is locked and where its tool is (docs/story-mode.md). They are Claude's, and Finn hasn't said yet that a year's job is the
// story, so they are all here and nowhere else: change them in this file and the scenes follow. No browser in here.
import { JULY_SIDE, DRAWINGS } from './lowwords.js';
import { SEPT_SIDE } from './septwords.js';
import { MAKER_SIDE, HANDS_SAID } from './makerwords.js';
import { SKYFALL_SIDE } from './skyfallwords.js';
import { MAPS } from '../maps.js';
import { STOPS } from './earlywords.js';

export const TOWN = MAPS.tutorial.name.replace(/ Island$/, '');
export const LETTER = {
  head: ['ARCHIPELAGO', 'TRANSIT AUTHORITY'],
  job: 'To our new fix-it person',
  lines: ['You start today, on', `${TOWN}.`, '', 'Wren had the job before', 'you. She left in August.', '', 'Fix what’s broken all', 'down the line. Then you', 'can go home.'],
  then: ['Fix everything, go home. Shouldn’t take long.'],
};
export const BOOK = { title: ['STANDING', 'WATER'], by: 'Wren', front: 'For whoever’s next.', found: ['There was a book in the envelope, too.', 'It’s by Wren. It’s about this job.'], n: '1', name: 'Eight potholes',
  first: ['My first day on the road', 'crew it rained, and I was', 'late. Nobody had told me', 'where the shed was.'],
  last: ['“Was she in the chair?”', 'he said.', '', 'I said yes.'] };
// What you draw on the book's last page, a piece at a time (rules.js).
export const RULES = { turn: 'Turn to the back', head: 'HOW THE WATER WORKS', places: ['Here', 'Before', 'Before that'], ride: 'You get in', left: ['if you said', 'you’d fix it'], home: ['Home the', 'same way,'], dries: ['before it', 'dries up'], further: 'Further back', two: ['Your past self is in there.', 'Never catch your own eye.'], cross: 'What you’re holding comes with you.', twice: 'Twice in is a whole year. Twice home.', out: 'People can be got out.' };
// The passenger across from you on the first train, who knits, and is only a passenger (Finn, 2026-12-27: "a little too on the nose. And the fact that he's on every train ride is a little weird"). You say
// here, once and outright, what the book does.
export const CHRIS = { leak: ['Chris: You’re soaked.', 'I was reading. Then I was in the book.', 'Chris: Hello.', 'Who was that?', 'Chris: Two newspapers.', 'Chris: You were in the book?', 'I was Wren. I met Joan. She’s missing.', 'Chris: I’ll stick to knitting.', 'Chris: Have an orange.'], orange: 'Take the orange' };
export const STOP = [`Conductor: ${TOWN}. Last stop.`, 'Conductor: Mind the gap.'];
// Hal, on the platform. The list is all there is to the job, so far as anybody has said.
export const HAL = {
  hello: ['Hal: You’re the new fix-it person.', 'That’s me. Where did Wren go?', 'Hal: Nobody knows. She rode off one night in August.'],
  list: ['Hal: This was her list. Now it’s yours.', 'Hal: Five islands. That’s as far as the train goes.'],
  lamps: ['Nobody’s fixed the lamps since August?', 'Hal: We go to bed earlier. It’s been lovely.', 'Hal: Start with those. Ride past one with your light on.'],
};
HAL.shop = ['You did the lamps. I could see it from here.', 'No train yet. It’s on the timetable, though.', 'If you’re after a welder, everybody’s after a welder.'];      // over the co-op's counter, afterwards
export const LIST = { head: 'WREN’S LIST', rows: STOPS, first: ['Lamps, Lamp Lane', 'A bike, co-op house', 'Harbor drawbridge'], foot: 'turn over' };      // a line an island; the later ones have nothing under them yet
// Dot and Walt, at dominoes in the dark under the sixth lamp.
export const TABLE = {
  jacket: 'That’s the yellow jacket from the book!', shh: 'Somebody: Shh.',
  dark: ['Dot: Is that a six?', 'Walt: That’s a hole in the table.'],
  lit: ['Walt: It is a hole in the table.', 'Dot: You’re soaked. Sit down.'],
  puddle: ['Somebody just rode out of a puddle.', 'Dot: Out of it?', 'In a yellow jacket.', 'Dot: Wren had a yellow jacket.'],
  turn: ['Dot: Have my go. We’ve been stuck since Tuesday.', 'I’m working.', 'Dot: So are we.'], wrong: ['Dot: Lovely try.', 'Walt: That’s how I do it.'], right: ['Dot: Oh, that’s good. Do you play?', 'No.', 'Dot: You do now.'],
  home: ['Dot: You’re staying at the co-op house, up the lane.', 'Dot: There’s a bed and a fire. And somebody’s left you a bike to fix.'],
};
export const NOTE = ['Make it go', 'where I point it.', '', 'Pim'];
// Pim, who is eight, and whose bike it is.
export const PIM = { tight: 'Too tight.', keys: ['Three keys. One of them fits.'], wrong: ['Too small.', 'Too big.'], done: ['Pim: Does it go where I point it?', 'Point it.'], back: ['Pim: It DOES.', 'Pim: I’ve only got a marble.', 'That’ll do.'], read: ['Pim: What’s next?'] };
// What can't be fixed yet says what it needs and who has it in tools.js; this is what goes after that.
export const LOCKED = { bridge: { when: 'Till then, it’s the long way round.', look: 'look at the drawbridge' } };
export const BRIDGE = { told: ['Walt: It’s been stuck since August.', 'Walt: Wren rode over it, and it’s never moved since.', 'Does nobody fix anything here?', 'Walt: I fixed my rod on Monday.'], walk: ['So I need a welder.', `Walt: There’s one on ${MAPS.wheelhouse.name}.`, 'How do I get there?', 'Walt: By train, once somebody fixes the signal.'], orange: ['Walt: Oh, lovely.'],
  rain: ['Walt: Rain. That’s the square under water, then.', 'Does it always do that?', 'Walt: Since Wren left. Nobody’s cleared the drain.', 'Walt: Dot’s gone down in her boots. She could use a hand.'] };
// What is in your pockets, and what is still to do, for the bag and the mission book. What can be eaten has a name for the save (state.eaten).
export const POCKETS = [['📖', 'Standing Water', 'So far: a puddle shows half a year ago. The next chapter is for the next train'], ['📋', 'The list', `Lamps, done. A bike, done. The harbor drawbridge, not yet: it wants a welder, and there’s one on ${MAPS.wheelhouse.name}`], ['🔵', 'A marble', 'From Pim. Paid in full'], ['🍊', 'Half an orange', 'Walt had the other half', 'orange']];
// The street under water (street.js), on the way home from the drawbridge.
export const STREET = { drain: { look: 'look at the drain', says: ['Blocked solid.', 'It’s not on the list.'] }, name: 'Give Dot a hand in the square', first: 'That wasn’t there before.', more: 'They’re getting bigger.',
  flooded: ['Dot: The whole square’s flooded! The drain’s backed up.', 'Dot: Come and look at it!', 'Wait. There’s somebody riding in the water.'], when: 'Over to Dot, whenever you like', clear: 'Stop by Dot',
  over: 'Dot: No rush, dear. I’ve got my boots on.', dot: ['Walt sent me. Why is it still light in there?', 'Dot: It’s April in there. The evenings are longer. I had tulips.', 'Dot: You get them where something’s broken.'], wait: ['Dot: We’d tell Wren, and it would be gone by Friday.', 'Dot: We’ve all been waiting on Wren.', 'I’ll fix it.'], pull: ['Pull out the leaves', 'And some more', 'And the last of it'],
  gone: ['Dot: Oh, good. I can get to the shops.', 'Dot: It’s a shame about the tulips.'] };
export const HOME = { behind: ['Hello? Is somebody there?', 'It’s only a cat.'], bridge: 'See about the drawbridge', loose: 'The drawbridge isn’t going anywhere. That’s what’s wrong with it.', goal: 'Bed at the co-op house, whenever you like', bed: 'go to bed' };
// The card that goes with the first evening's bed (kit.js `tonight`): what there is to do besides, and where that is kept.
export const TONIGHT = { head: 'You don’t have to go to bed yet', open: 'Also on the island:', more: n => `and ${n} more`, safe: 'Sleep if you like. It will all be here tomorrow.', where: { pad: 'Press Options, then Missions, for all of them.', keys: 'Press O for all of them.', touch: 'The menu, then Missions, for all of them.' } };

// ---- The second day (day.js). ----
export const LIST2 = { head: 'OTHER SIDE', rows: ['The little lift', 'Station signal', 'A pothole, Lamp Lane'], foot: 'not yet' };
export const MORNING = {
  knock: ['Hal: I knocked. Then I felt bad about it.'],
  hal: ['Hal: I could see your lamps from my bed. I’ve had to put up a curtain.'],
  bag: ['Hal: Your bag’s still packed.', 'I’m only here till the list’s done.', 'Hal: And then?', 'Then it all works. Nobody needs me.'],
  tools: ['Hal: Here. These came with the job.'],
  list: ['Hal: Now turn your list over.'], after: ['This pothole says “not yet”.', 'Hal: Wren said that every time I asked.', 'Hal: Leave that one. She said she’d do it herself.'], next: ['Hal: Fix the signal and you can take a train to that welder.', 'Hal: But do the lift first. It finally stopped this morning, with Dee on it.'],
};
export const PIM2 = ['Pim: Race you to the corner!', 'Pim: Which corner?'];
export const DEE = {
  up: ['Dee: Hello! Are you the fix-it person?', 'Dee: I’ve been up here since nine.'],
  trip: ['Dee: It’s the big nut, on the wheel!'],
  runs: ['Dee: Oh! I was just getting good at this.'],
  ride: ['Dee: Tell Mo I got to ninety.', 'Ninety what?', 'Dee: Catches. I’ve had all morning.'],
  // (shut for now: deeken.js)
  ken: { title: 'See what Dee’s doing', note: 'Dee is at the top of the little lift', take: 'talk to Dee', hello: ['Dee: You’ve got good hands. I watched you with the nut.', 'I’ve got a signal to fix.', 'Dee: It’s been red since August. Here, have my spare.'],
    has: ['Dee: You’ve got one too!', 'Dee: Go on, then. I’ll watch.'], known: ['Dee: You’ve landed one already?', 'Just the one.', 'Dee: That’s how ninety starts.'],
    how: 'Your first kendama. Get the ball in the big cup.', go: 'Get the ball in the big cup.', done: ['Dee: That’s one!', 'Dee: Keep it. I like the one with the bad string.', 'Dee: Eighty-nine to go.'] },
};
export const MO = {
  hello: ['Dee says ninety.', 'Mo: Ninety in a row? On a chairlift?', 'Mo: I need to beat somebody. Here, borrow a disc.'],
  has: ['Dee says ninety.', 'Mo: Ninety in a row? On a chairlift?', 'Mo: I need to beat somebody. Get one in. I’ll watch.'],
  known: ['Dee says ninety.', 'Mo: Ninety in a row? On a chairlift?', 'Mo: I need to sit down. Here, these are for flats.'],
  how: 'Your first disc. Throw it from the pad, at the chains.', go: 'Throw it from the pad, at the chains.',
  mid: ['Mo: Aim right of it. They all go home in the end.'],
  done: ['Mo: That’s in!', 'Mo: Keep it. It never went in for me.', 'Mo: And take these. They’re for flats.'],
  after: ['Mo: Ninety. On a chairlift.'],
  // The first throws, a line before each (disclesson.js). hands: only if you stand there with it and nothing happens.
  lesson: {
    aim: 'Mo: Look at the chains. Pull back, let go.', left: 'Mo: You’re off left. Look at the chains.', right: 'Mo: You’re off right. Look at the chains.',
    power: 'Mo: Now pull it all the way back.', more: 'Mo: All the way. It can take it.',
    tip: 'Mo: Tip it sideways as you pull. It’ll bend.', tipMore: 'Mo: Sideways, while you’re pulling.',
    putt: 'Mo: Short one. Pull into the gold.', short: 'Mo: Short. Come closer.', long: 'Mo: Long. Come closer.',
    in: 'Mo: That’s in. See?', skip: 'Mo: Suit yourself.', again: 'Mo: Throw me a few from the tee. I’ll watch.',
    hands: { pad: 'Right stick down, then flick it back', keys: 'Drag the mouse down, then let go', touch: 'Drag down, then let go' }, no: 'Skip Mo’s lesson',
  },
  // (before you have met Dee: the first evening, and the morning after)
  early: { hello: ['Mo: See the chains? I’ve been here since Tuesday.', 'I’ve got a list to do.', 'Mo: Put this on it.'], has: ['Mo: See the chains? I’ve been here since Tuesday.', 'I’ve got a list to do.', 'Mo: Put those on it.'], known: ['Mo: You’ve already had one in? I’ve been here since Tuesday.', 'Mo: Here. These are for flats.'], after: ['Mo: Since TUESDAY.'] },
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
  hal: [`Hal: That’s the ${MAPS.wheelhouse.name} line. Red since August.`, 'Didn’t Wren fix it?', 'Hal: She was on the last train through.', 'Hal: Nothing comes or goes on it till it’s green.'],
  nest: ['There’s a nest in it.', 'It’s made of timetables.', 'Hal: So that’s where winter went.'],
  roof: ['Hal: Put it up on the roof. They’ll want it in spring.'],
  train: ['Hal: It’s on time.', 'Hal: I’ve never had one of those.'],
  ines: ['Ines: I’ve been on that train since August.'],
  end: ['Hal: That’s everything but the bridge.', `And the welder’s on ${MAPS.wheelhouse.name}.`, 'Hal: Then that’s your train.'],
};
export const DAY = {
  goals: { lift: 'Fix the little lift', signal: 'Fix the station signal' }, take: { lift: 'see about the lift', signal: 'open up the signal', mo: 'talk to Mo', walt: 'talk to Walt' },
  mo: { early: 'See what Mo’s throwing', title: 'Tell Mo about the ninety', note: 'Mo is at the first tee, near the co-op house', then: 'Get a disc in for Mo', how: 'One hole, any hole. Mo is at the first tee', lesson: 'Throw a few with Mo', lessonNote: 'Mo is at the first tee, near the co-op house' }, walt: { title: 'See how Walt’s doing', note: 'Walt is fishing off half a bridge', then: 'Land a fish', how: 'Any water will do. Walt is at the drawbridge' },
  list: n => `${n ? 'The little lift, done. ' : ''}${n > 1 ? 'The station signal, done. ' : 'The station signal, not yet. '}${n ? '' : 'The little lift, not yet. '}The harbor drawbridge wants a welder`,
  shop: ['Mended anything?', 'I’ve moved the curtain. I like to know they’re on.', 'Dee was in. Ninety, apparently.'],
};
export const TICKET = { goal: 'Three things on your tree, then the train', say: ['There’s a rule about this train. It’s on the timetable.', '“Nobody leaves till there are three things on their tree.”', 'I’m going to have to get a hobby.'], again: ['Same rule here. Three things.'], where: { pad: 'Press Options, then Missions, to see what there is.', keys: 'Press O to see what there is.', touch: 'The menu, then Missions, to see what there is.' }, enough: 'That’s three. The train will take you now.' };
export const LEAVE = { goal: 'Take the train to ' + MAPS.wheelhouse.name, take: 'take the train', say: `The bridge needs a welder, and the welder is on ${MAPS.wheelhouse.name}. The train’s in when you are.` };

// ---- What you think has happened, said to Hal before each train: who it was, what it means, what to do about it (Finn, 2026-12-27: "conversations that just confirm through the story like what is kind of going on"). ----
export const ASK = {
  think: ['In Wren’s book, Joan has the job, and she goes missing.', 'Hal: Like Wren did.', 'I saw somebody ride out of a puddle. I think Wren rode into one.', 'Hal: She did always come back wet.'],
  give: ['Hal: Take a timetable. My number’s on it.', 'Hal: If you see any sign of her, ring me.'],
  card: ['TIMETABLE', TOWN.toUpperCase(), 'Hal, 4-1-0'], sky: ['Topcap', 'look up'],
};
export const CALL = {
  ring: 'Ring Hal', hello: ['Hal: Station.', 'I saw summer in a puddle.', 'Hal: Wren said they run half a year behind.'],
  pencil: 'Work it out',      // (on the back of the timetable: the page, SHEET)
  so: ['It’s only June in there.', 'Hal: Wren left in August.', 'I’ll keep writing them down.'],
};
// ---- The second train (train.js): October gets on it and December gets off. ----
export const BOOK2 = { ...BOOK, n: '2', name: 'Night shift', first: ['Gail said there was another', 'shift. She said I’d know it', 'when I saw it. It would be', 'the one with a light on.'], last: ['“You only get in if you', 'said you’d fix it,”', 'Joan said.', '', '“When did I say that?”', '', '“You signed for them.”'] };
export const OVER = {
  late: [`Conductor: ${MAPS.wheelhouse.name}. We’re running a little behind.`, 'How far behind?', 'Conductor: December.'],
  leak: ['My boots are wet.', 'Every time I read it, I end up in it.'],
  stop: [`Conductor: ${MAPS.wheelhouse.name}. Mind the gap.`],
};
// ---- The island of lifts, in December (wren.js). ----
export const RAIN = {
  look: ['It’s summer in there.'],
  edie: ['Edie: Have you lost something?', 'There’s summer in that puddle.', 'Edie: So there is. And I’ve got a wet foot.', 'Edie: Wren used to go right in. Come on, I’ll walk you to the co-op house.'],
};
export const LIST3 = { head: 'LIFTS', rows: ['The gondola', 'All the other ones'], foot: 'sorry. Edie' };
export const SNOW = {
  edie: ['Edie: Good morning! Did you sleep?', `Like a log. It’s just like the one in ${TOWN}.`, 'Edie: There’s a co-op house on every island.', 'Edie: A bed, a fire, and bikes. Stay as long as you like.'], news: ['Edie: Frank has some news.'], frank: ['Edie: Give him time.'],
  list: ['I’m here to borrow a welder.', 'Edie: Oh. We were hoping you’d fix the lifts.'], after: ['And nobody’s fixed them?', 'Edie: We fixed the sleds.', 'Edie: Get the gondola going, and we’ll find you that welder.', 'I’ll fix it.'],
};
export const HUM = {
  step: 'Go up to it', deep: ['There’s no bottom to it!', 'Edie: There is for me.'],
  hum: ['Edie: Hear that? It wants to go.'], tooth: ['One of the teeth is cracked.', 'Edie: Oh, good. We thought it was Frank.'],
  ferris: ['Edie: Ferris can weld that. Up the river, at the ironworks.'],
};
export const FIRE = {
  hello: ['Ferris: The fire isn’t out. It’s resting.', 'Since when?', 'Ferris: What month is it?'], how: ['Ferris: Slowly. You’re waking it up, not winning.'], said: ['Ferris: That’s it. Down.', 'Ferris: And let it fill.', 'Ferris: It likes you.'],
  smoke: ['Ferris: That’s only smoke.', 'Ferris: Let it fill. It’s not a doorbell.'], miss: ['Ferris: That’s the table.', 'Ferris: Back on the crack.'],
  lit: ['Ferris: There. Good morning.'], weld: ['Ferris: Follow the crack.'], done: ['Ferris: That’s the strongest part of it now.'],
  give: ['Can I borrow the welder? There’s a drawbridge.', 'Ferris: Take it. I’ve got a fire now.'],
};
export const CABIN = { runs: ['Edie: Frank. FRANK. Get your hat.'], frank: ['Frank: It snowed.'], end: ['Edie: He’s been saving that all day.', `Edie: It blew in off ${MAPS.fourwinds?.name ?? 'The Big Ring'}. All our weather does.`, 'I should get back to that bridge.', 'Edie: The bridge will keep. Look out of the window.'] };
export const WREN = {
  goals: { hum: 'Look at the gondola’s motor', fire: 'Find Ferris at the ironworks', ride: 'Take the gear back to the gondola' }, take: { hum: 'open up the motor', fire: 'talk to Ferris', ride: 'put the gear back' },
  notes: { hum: 'It’s down by the lake, and it hums', fire: 'Up the river. There’s no smoke', ride: 'The welded part is the strongest part' },
  list: n => n > 2 ? 'The gondola, done. All the other ones, not yet' : `The gondola, not yet${n ? ': one tooth of one gear' : ''}. All the other ones, not yet`,
  book: 'So far: it’s half a year back, you only get in if you said you’d fix it, and you come home the way you went',
};
export const LEAVE2 = { goal: `Take the train back to ${TOWN}`, take: 'take the train', note: 'You’ve got a welder now, and it has a drawbridge', say: `You’ve got a welder now, and ${TOWN} has a drawbridge that wants one.` };

// ---- New Year’s Eve on half a bridge (bridge.js). ----
export const EVE = {
  race: ['Pim: You’re late! It’s nearly midnight!', 'It’s half past four.', 'Pim: We do midnight at five. I’ve got a bedtime.'], follow: ['Pim: Come ON!'], name: 'Midnight',
  hal: ['Hal: You’re back. Is that the welder?', 'That’s the welder.', 'Hal: I’d been telling people it was bigger.'],
  nell: ['Nell: That’s my boat. I came in for bread in August.'],
  spot: ['Walt: If you mend it, I’ll lose my spot.', 'Nell: There’s a spot on the back of the boat.', 'Walt: Does it move?', 'Nell: It’s about to.'],
  dot: ['Dot: Weld the crack, then wind it up. You’ve got eleven minutes.'],
  pim: ['Pim: Is it going to explode?', 'No.', 'Pim: Oh.'], ooh: ['Everybody: Ooh.', 'Everybody: Aah.', 'Everybody: Oooooh.'],
  sparks: ['Dot: Best New Year’s we’ve had.', 'Hal: Last year it was a candle.'],
  miss: ['Pim: You missed!', 'Walt: That was the bit that worked.'], sinks: 'Dot: Don’t let go! It goes back!',
  ready: ['Dot: Right. You turn, we’ll count.'], count: ['Ten!', 'Nine!', 'Eight!', 'Seven!', 'Six!', 'Five!', 'Four!', 'Three!', 'Two!', 'One!'],
  boat: ['Walt: I’ve got one! I’ve GOT one!', 'Nell: That’s the anchor.'],
  year: ['Dot: Happy New Year.', 'It’s five o’clock.', 'Dot: Then we’ve got plenty of it left.'],
  snow: ['Hal: It doesn’t snow here.', 'I think it followed me.'],
  marble: ['Pim: That’s for the fireworks.'], first: ['Hal: Go on, then. You mended it. You go first.'], across: 'The other side',
  note: ['To whoever mends this:', '', 'Keep reading.', '', 'Wren'], find: 'Read the note', keep: 'Put it in the book',
  over: ['It’s from Wren.', 'Hal: She never left me one.'],
  look: ['Pim: Look! In the water!'], july: ['Pim: That’s the summer fireworks.', 'Pim: That’s Wren!'], gone: ['That was July.', 'Hal: Half a year behind.', 'So she’s in there.'],
  goal: 'Go to bed at the co-op house', bed: 'go to bed', say: 'Happy New Year. That’s the whole list, but for one pothole.',
  late: ['Happy New Year. We’re shut, but go on.', 'It went up. It came down. I may cry.'],
  shop: ['Happy New Year. It’s the same bread.', 'I walked across it twice this morning. No reason.', 'Walt’s sent a postcard. It just says PERCH.'],
  list: 'Both sides of it, done, but for a pothole. It says “not yet”', book: 'So far: you only get in if you said you’d fix it, and you come home the way you went', bridge: 'The harbor drawbridge goes up and down',
};
export const MARBLES = ['🔵', 'Two marbles', 'From Pim. One was for the fireworks'];

// ---- A morning in January, and the train back to the lifts (bridge.js, train.js). Joan's mitten comes back with you. ----
export const RANG = {
  hal: ['Hal: Edie rang. It’s the lifts.', 'Which ones?', 'Hal: She said, “All the other ones.”'],
  goal: LEAVE.goal, take: 'take the train', note: 'Edie rang. All the other ones', say: 'The train’s in whenever you are.', shop: ['She rang twice. The second time was only Frank, breathing.', 'It snowed here once. Everybody still talks about it.'],
};
// ---- All the other lifts (slope.js). Wendell looks after them; the skis were Wren's, and so was the glove. ----
export const SLOPE = {
  van: ['Edie: You came back!', 'Edie: Get in. Mind the rolls.'],
  worn: ['Edie: Frank looks after the lifts.', 'Frank: I look at them.', 'Edie: The rope’s worn through! Mending one takes two!'],
  how: 'Frank: I open it, you tuck it in.', early: ['Frank: Not yet.', 'Frank: Let it open.', 'Frank: It knows when.'], said: ['Frank: That’s one.', null, 'Frank: It wants to be one rope.'], tuck: 'Tuck it in',
  done: ['Where’s the join?', 'Frank: Exactly.'], more: n => [`Frank: ${n} more.`],
  runs: ['Edie: FRANK! THEY GO!'], give: ['Edie: Keep the kit. You’re better at it than Frank.'],
  skis: ['Edie: These were Wren’s. She left them.', 'Edie: Frank’s kept them waxed.'], take: 'Take the skis', ahead: ['Edie: You two go ahead.'],
  chair: ['Frank: Wren skied this one backward.'], what: ['Edie: WHAT DID HE SAY?', 'HE SAID WREN SKIED IT BACKWARD!', 'Edie: HE TAUGHT HER THAT!'], end: ['Frank: She’ll want those back.', 'I’ll bring them back.'],
  top: ['Edie: Have you done this before?', 'No.', 'Edie: Follow Frank.'], way: ['Edie: Did I say he was the champion?', 'Edie: Three times!'], wait: 'Edie: He’ll wait. He’s had practice.',
  goal: 'Follow Frank down', bottom: ['Edie: Look at you! You’re covered in it!', 'Can we go again?'],
  fire: ['Ferris: I brought the fire.'], legs: ['My legs don’t work.', 'Edie: That’s how you know it was a good one.', 'Frank: One more?'], light: 'Light the lantern', snow: ['Frank: It’s snowing.'],
  list: n => `All ${n} lifts, done`, book: 'So far: you only get in if you said you’d fix it, you come home the way you went, and what you’re holding comes with you', shop: ['Skis are by any of the lifts. Mind Frank’s wax.', 'There’s a road out over the lakes. We ran out of land.'],
};
export const GLOVE = {
  tree: ['Edie: People hang up the gloves they find.'], take: 'Take the yellow one', wrens: ['Edie: That was Wren’s.', 'It’s wet. Everything else is frozen.'], look: ['It’s July in there.'], drop: 'Drop it in', back: 'Fish it out',
  tag: ['Who’s', 'this??'], keep: 'Keep it', hand: ['Edie: That’s Wren’s writing.'], reach: 'Reach in', only: ['There’s a bottom to it.', 'Edie: Did you say you’d fix something here?', 'I fixed it.', 'Edie: Then it’s only a puddle.'],
  goal: 'Ring Hal from the station', at: 'use the phone', note: 'Hal knew Wren. Tell him about the glove', say: 'Hal should hear about this. There’s a phone at the station.',
};
// ---- And Hal, by phone: what happened, what it means, what next. ----
export const JULY = {
  hello: ['Hal: Station.', 'I dropped Wren’s glove in a puddle. She sent it back.', 'Hal: That was YOU?', 'Hal: She showed me that glove in July.'],
  so: ['So it had already happened.', 'Hal: And she never knew who it was.', 'Hal: Go and see if she’s all right.'],
};
export const BED = { goal: 'Go to bed', at: 'go to bed', light: 'Go in by the fire', in: 'go in by the fire', say: 'The co-op house is a long way down. Edie lent me a cabin. It’s getting warm out.', note: 'The cabin by the fire is yours. It’s getting warm out' };
// ---- A page of your own, on the back of Hal's timetable (sheet.js, sheetart.js): your months over the water, Wren's under it, half a year behind. Two of them in December, one at New Year's, one in January, and the last the night before the thaw, in the cabin. mine, hers: a month and what you saw of it. no: said when the last of hers is put under a month that has something. ----
export const SHEET = {
  title: 'Where am I?', me: 'ME', wren: 'WREN', rule: 'Same place. Half a year under me.',
  mine: [['October', 'my tree'], ['December', 'by the station'], ['New Year', 'on the bridge'], ['January', 'her glove'], ['February', '']],
  hers: [['April', 'her tree'], ['June', 'by the station'], ['July', 'fireworks'], ['July', 'her glove'], ['August', 'she left']],
  mine2: [['March', 'too early'], ['April', 'me again'], ['May', 'the fair'], ['July', 'a dinner plate'], ['September', 'wind']], hers2: [['September', 'still up'], ['October', 'me'], ['November', 'the ball'], ['January', 'snow'], ['March', 'blossom']],
  add: 'Write it down', keep: 'Put it in the book',
  wake: ['It’s dripping.', 'Hold on. Where am I?'], open: 'Unfold the timetable',
  put: ['August. The night she left.'], here: 'Put it here', no: ['No. October had April in it.', 'No. December was June.', 'No. New Year’s was July.', 'No. January was July as well.', null],
  all: ['It’s the same all the way along.'], write: 'Write that down', fold: 'Fold it along the water', lamp: 'Hold it up to the lamp', see: ['She’s right under me.', 'And that’s tomorrow.'], away: 'Put it in the book',
  pocket: ['🗒️', 'Your page', 'Your months, and Wren’s half a year under them'], look: 'Look at it', shut: 'Close', over: 'Turn it over',
};
// ---- February (thaw.js). Nobody speaks till the water is only water again. ----
export const THAW = {
  title: 'February', hold: 'Hold up her glove', ride: 'Ride through the light in the water',
  seen: ['Edie: That was Wren.', 'You saw her?', 'Edie: We all did.'],
  left: ['Edie: That was the street party. The night she left.', 'Edie: She said she’d forgotten something.'],
  shop: ['The snow’s gone. It went under the door.', 'I waved at Wren for a good minute.', 'Fall off the boards and you can hop back on. Everybody has.'],
  goal: 'Ring Hal from the station', at: 'use the phone', note: 'You saw her', say: 'Hal will want to know.',
  hello: ['Hal: Station.', 'I saw her. She waved.', 'Hal: How was she?', 'Happy. She had the other glove on.'],
  so: ['She left the party. She’d forgotten something.', 'Hal: So she got the last train here, and rode over the bridge.', 'Hal: Then why isn’t she back?', 'Hal: High Flange. She went every year. I never asked who with.'],
};
export const SPRING = { goal: `Take the train to ${MAPS.highflange?.name ?? 'High Flange'}`, take: 'take the train', note: 'Wren went there every year', say: 'The train’s in whenever you are.' };
// ---- The train to High Flange, in March. ----
export const MILD = { snow: ['Conductor: That’s the last of the snow.', 'When does the rain start?', 'Conductor: Three weeks ago.'], fair: ['Conductor: Off to the fair?', 'What sort of fair?', 'Conductor: Every sort. It’s in May.'], stop: [`Conductor: ${MAPS.highflange?.name ?? 'High Flange'}. Mind the gap.`] };
export const BOOK3 = { ...BOOK, n: '3', name: 'Soup', first: ['Emil was on his porch with', 'his umbrella up. He said it', 'was about his lunch. It was', 'about his lunch last year.'], last: ['“She knew it was me,”', 'he said.', '', 'He looked very pleased', 'about it.'] };
// The train to a new island (train.js, aboard): you get the book out, and it is open at the chapter that comes next.
export const BOOK4 = { ...BOOK, n: '4', name: 'A real one', first: ['It was ninety-six, and they', 'were all in the lake. Gail', 'said to take the jacket off.', 'It had the radio on it.'] };
export const BOOK5 = { ...BOOK, n: '5', name: 'Fill', first: ['Joan was home. Gail said to', 'fill them in, all of them.', 'She’d sent for the gravel.'] };
export const ABOARD = {
  aboard3: [`Conductor: Next stop, ${MAPS.highflange?.name ?? 'High Flange'}.`, 'How long have we got?', 'Conductor: One chapter.'],
  aboard4: [`Conductor: Next stop, ${MAPS.bridges?.name ?? 'Old Chainstay'}.`, 'One chapter?', 'Conductor: One chapter.'],
  aboard5: [`Conductor: Next stop, ${TOWN}.`, 'One chapter?', 'Conductor: One and a bit. We’re going slow.'],
};
// ---- Little Ringham in April (hole.js): every repair has dried up a puddle, and the one that is left is on the list. ----
export const HOLE = {
  title: 'April', pim: ['Pim: I looked again. They’re all dry.', 'Pim: That was the one by the shed.', 'Pim: That was the bridge’s.'],
  did: ['I mended those.', 'Pim: You mended ALL of them.'], left: ['Hal: There’s one left. It’s on your list.'], lane: ['Hal: Lamp Lane. She’d never let me fill it.'],
  race: ['Pim: That one’s dry.', 'Pim: Dry.', 'Pim: That was a GOOD one. Dry.'], name: 'The last puddle',
  ask: ['Pim: Is she in there?'], look: 'Look in', see: ['That’s October. That’s before I came.', 'She left her shovel.'],
  where: ['Pim: So where is she?', 'She came to fill it. Then she looked in.'], forgot: ['Hal: One pothole. So that’s what she’d forgotten.'],
  fill: ['Hal: I brought the gravel. Fill it, and you can go home.', 'It’s the only way in.', 'Hal: Then it’s the only way out.'], more: ['There were more. I shut them.', 'Hal: You were mending things.', 'I’ll do this one, too.', 'Hal: When?'], not: 'Not yet', said: ['Not yet.', 'Hal: That’s what she said.'],
  lamp: 'Leave a light on', so: ['So she can find it.'],
  shop: ['No puddles. I walked here in a straight line.', 'I can see your light from my bed. I’ve left the curtain open.'],
};
// April (april.js), and last October in the puddle.
export const APRIL = {
  bed: HOME.bed, goal: 'Go to bed at the co-op house', say: 'The last puddle stays open. That’s the list, for tonight.',
  gone: ['Pim: Your light’s gone.', 'Pim: THAT was here instead.', 'Hal: That’s Wren’s jacket.'], look: 'Look in', there: ['Pim: It’s in THERE.'], you: ['Pim: And that’s YOU.', 'That’s the night I came.', 'Somebody rode out of here that night. I never found out who.'],
  cat: ['Hal: Don’t let yourself see you. Wren made me promise. Twice.', 'Pim: Can’t you tell yourself stuff?', 'Nobody told me anything.'],
  give: ['Hal: If you find Wren, that’s for her.', 'What is it?', 'Hal: Goodbye. I never got to say it.'], take: 'Take the letter', never: ['I never say it.', 'Hal: Why not?', 'I’m usually on a train.'], hold: ['Hal: Hold on to it. What you’re holding goes with you.'], way: ['Pim: Can I come?', 'Did you say you’d fix it?', 'Pim: No.', 'Then you’d only get wet.'], home2: ['Pim: How do you get home?', 'The way I went in. Before it dries up.'], coat: ['Pim: It was RAINING that night.'], wear: 'Put the jacket on',
  in: 'The night you came', hello: 'Evening!', me: 'That was me.',
  later: 'An hour later', behind: 'Don’t let yourself see you', how: 'That’s you, going to see the bridge. When the light swings round, stop.', stop: 'Stop!', seen: 'Hello?', again: ['Hello? Is somebody there?', 'I remember that. I thought it was a cat.'], rain: 'It rained, that night.',
  street: 'Across the green, and further back', more: 'A puddle in here goes back half a year more.', month: 'April, last year',
  wren: ['Wren: Nice jacket.', 'It’s yours.', 'Wren: Is it? I haven’t got one.'], coatFor: 'Give Wren the jacket',
  from: ['I’m from next April.', 'Wren: What’s it like?', 'Quiet. You’re missing.', 'Wren: Since when?'], since: ['August. You ride into a puddle.', 'Wren: I know about puddles. You just come home before they dry up.', 'Wren: I’ll be at the fair first. I’ve never missed one.'],
  letter: ['This is from Hal.', 'Wren: Hal’s right there.', 'It’s for later.'], give2: 'Give Wren the letter', keep: ['Wren: Then I’ll keep it till later.', 'Wren: Do you finish books?', 'I’m trying to finish yours.', 'Wren: Keep reading.'],
  drain: 'I’m about to clear that drain.', home: 'Home, before it dries up', pull: 'Dot: Go on. Pull.', oops: 'There goes the green.',
  bought: ['Hal: Where’s the jacket?', 'I gave it back to Wren.'], who: ['Pim: Where did SHE get it?', 'From me.', 'Pim: Where did YOU get it?', 'From her.'], buy: ['Pim: Then who BOUGHT it?'],
  next: ['Hal: Where was she, before August?', 'At the fair. She’s never missed one.', 'Hal: And the letter?', 'She’s keeping it till later.'], end: ['Hal: That’s Wren. Does she want to come home?', 'I couldn’t ask. She hasn’t left yet.', 'Hal: Then ask her.'],
  list: 'Every one of them but the last', shop: ['I looked in the lost property. No other jackets.', 'Half the town’s off up to the fair.'], book: 'So far: the same place, half a year back, and a puddle in there goes back half a year more',
};
export const LEAVE3 = { goal: `Take the train to ${MAPS.highflange?.name ?? 'High Flange'}`, take: 'take the train', say: `It’s nearly May. There’s a train to ${MAPS.highflange?.name ?? 'High Flange'}.` };
// ---- High Flange in May (fair.js) ----
// Wren's best day ever, twice over, and why she comes home from it (best.js). At most she says what it is; what it is like is played.
// The last pothole on her list, in August, each time a summer ends (august.js).
export const AUGUST = {
  title: ['August', 'August, again', 'September'], last: ['Wren: The last one on the list.', 'Wren: Then that’s summer.', 'Wren: What if that was the best summer I’ll ever get?', 'Wren: And it’s all uphill from here?'], look: 'Look in', snow: ['Wren: It’s snowing.', 'Wren: It’s all still to come.'], down: 'Put the shovel down', in_: 'Ride in',
  there: 'Wren: There I go.', know: 'Wren: I know all of it.', round: 'Go round it', catch_: 'Catch it', red: ['Wren: They go RED.', 'Wren: I’d forgotten.'],
};
export const BEST = {
  times: ['The first time', 'The second time'], again: 'Wren: That’s me, learning the spike.',
  never: ['Dee: You’ve never SPIKED one?', 'Wren: I fix doors.', 'Dee: Not today you don’t.'], got: 'Dee: She’s GOT it!', near: 'Dee: You’ll have it by tonight.',
  chain: ['Mo: Ever thrown one?', 'Wren: No.'], throw: 'Throw it', before: ['Mo: You’ve done this before!', 'Wren: I’ve done TODAY before.'], road: 'The long road', stood: 'Roz: You’re standing UP!', forever: 'Wren: I could do this forever.',
  only: ['Wren: And that’s only the fair.'], page: 'What I can do|The spike|The chains|The long road|Skis. Backward|The long swim|One fish', back: 'Give it back', summer: ['You learned all that in one summer?', 'Wren: It’s always the same one.'],
  hey: ['Wren: Is somebody there?', 'Edie: Who is it?', 'Wren: Nobody. I thought I knew them.'], pull: 'Pull Wren out of sight', thin: ['I can see through you.', 'Wren: It does that when I’m close.'], bea: ['That’s what happened to Bea.', 'Wren: I know. Emil told me.', 'Wren: She only looked once.'],
  lose: ['There are two of you here. Next time it’s three.', 'You’ll lose yourself in here, Wren.', 'Wren: It’s the best day I ever had.'], next: ['What happens next?', 'Wren: The train. Then Walt drops his pie.', 'And after that?', 'Wren: I know all of it.'], new_: ['There’s a summer out there you’ve never seen.', 'Wren: What if it’s all uphill from here?'], hubs: ['Have you tried the new Fennimore hubs?', 'Wren: What new hubs?', 'They came out this spring.'], planes: ['What if there’s airplane racing on the next island?', 'Wren: I’ve never done that.'], discs: ['There’s disc golf on every island I’ve been to.', 'Do you ever get sick of the same courses?', 'Wren: You only get your first ace on a course once.', 'Wren: I haven’t had a first in a while.'], pim: ['You should race Pim. Pim’s getting fast.', 'Wren: How fast?', 'Come and find out.'], fifty: ['Wren: I promised Pim a Saturday.', 'Wren: I’ve had a dozen since.'],
  back2: ['Get on the back. Come home now.', 'Wren: Let me finish this summer first.'], list: ['Wren: Is my list done?', 'All but one.', 'Wren: Leave it open. That’s my way home.'], rain: ['Wren: It has to rain first. A lot.', 'Wren: When it does, I’ll be on Old Chainstay.'], yours: ['Wren: Is yours drying up?', 'Oh.'],
};
export const FAIR = {
  title: 'High Flange', where: ['What are you judging?', 'Wim: Nothing. Since November.'], ball: ['Wim: That goes on top.', 'Wim: No ball, no fair.'], look: 'Look in the puddle', there: ['It’s dark in there.', 'Wim: That’s November. The day it fell.'],
  more: ['Dee: What else is broken?', 'Wim: The wheel up the hill. The lift in the trees.', 'Dee: I’ll have the wheel.', 'Mo: I’ll have the trees.'],
  goals: { top: 'Help Dee with the wheel', chains: 'Help Mo with the lift', ball: 'Back to the ball' }, take: { top: 'help Dee', chains: 'help Mo', ball: 'help with the ball' },
  notes: { top: 'At the top of the hill, in Topmount', chains: 'In the east woods, up in the trees at Chains', ball: 'Everybody’s in Big Cup, to pull' },
  short: ['Dee: That won’t reach.', 'Wim: It’s the short rope.'], held: 'Dee: Go on! We’ve got it!', inside: 'Roz: Everybody in!',
  rope: [`Wim: The long one’s on ${MAPS.bridges?.name ?? 'Old Chainstay'}.`, 'What’s it doing there?', 'Wim: Swimming.', 'I’ll go and get it.'], train: 'Wim: There’s a train now.', fetch: { goal: `Fetch the long rope from ${MAPS.bridges?.name ?? 'Old Chainstay'}`, take: 'take the train' },
  heard: ['Dee: Listen to that.', 'That’s the one I heard.', 'Dee: It’s the brown one.'], knock: 'Knock it out', press: 'Push a new one in', spin: 'Give it a push', hear: ['Dee: Hear that?', 'No.', 'Dee: Nor me.'], keep: ['Dee: Roz says keep the bearing press.'],
  lift: ['Mo: It was the link.', 'Can you get down?', 'Mo: I haven’t looked.'], chain: 'Pick up the chain', pin: 'Push the pin in', going: ['Mo: It’s going!', 'Mo: It’s going UP.'],
  pull: ['Dee: Everybody got some rope?', 'Wim: Pull.'], heave: 'Pull', dry: ['Mo: The puddle’s going.', 'Put it down! If the ball goes up, it dries up!'], first: ['That’s my way to Wren.', 'Dee: She’s in NOVEMBER?', 'Further. Last May, two puddles back. She never missed a fair.', 'Dee: Go on, then. We’ll hold it.'],
  into: 'Into last November', month: 'Last November', creak: ['What’s that noise?', 'It’s the ball.'], back: 'Get back from it', dent: ['There’s a new one.', 'That’s last May. That’s her fair.'], again: 'Into last May, to Wren', last: 'Last May',
  see: ['There she is.'], after: 'Go after Wren', bell: 'Wren!',
  wren: ['Wren: Quiet. I’m over there.'], two: ['That’s you?', 'Wren: The first time I was here. Don’t wave.'], why: ['Why did you go in?', 'Wren: I only meant to look.'], letter: ['Wren: I read Hal’s letter.', 'Then come home.', 'Wren: I was going to. After the swimming.'], stay: ['Wren: Then there was this.', 'Wren: A list will keep. This won’t.'],
  home: 'Back to November, before it dries up', november: 'Round the ball, and home to May',
  found: ['Dee: Did you find her?', 'She’s coming home. When it rains.', 'Wim: It hasn’t rained in five weeks.'], stuck: ['Dee: It won’t go any higher.', 'Mo: We need somebody stronger.'], now2: ['Dee: Can it go up now?', 'It can go up now.'], horn: ['Wim: That’s the ten past four.', 'Dee: The TRAIN’s stronger!', 'Dee: Hook the rope on. It goes, the ball goes up!'], hook: 'Throw the rope on the train', up: ['Wim: Ten.'], next: 'Dee: Lanterns! Top of the hill! Everybody!',
  top: 'The long road, all of you', ride: ['Mo: Last one down buys the cocoa!'], dusk: 'That evening', done: 'The fair’s open.',
  list0: 'The ball, the wheel and the lift, not yet', list3: 'The ball, the wheel and the lift, done', shop: ['It’s May, and I’ve sold one bell all week.', 'They’re all up in Big Cup, looking at it.'], open: ['The fair’s on. I’m out of bells.', 'Yellow jacket? Every year. She never buys anything. She fixes the door.'], book: 'So far: twice in is a whole year, and both of them dry up behind you',
};
export const LEAVE4 = { goal: `Take the train to ${MAPS.bridges?.name ?? 'Old Chainstay'}`, take: 'take the train', say: `Wren said ${MAPS.bridges?.name ?? 'Old Chainstay'}. When it rains.` };
// July is done, and it still hasn't rained: to the island with the winds on it.
export const LEAVE5 = { goal: `Take the train to ${MAPS.fourwinds?.name ?? 'The Big Ring'}`, take: 'take the train', say: ['Wren can’t come home until it rains.', `Rain blows in off ${MAPS.fourwinds?.name ?? 'The Big Ring'}. And there’s no wind.`, 'I’d better go and see why.'] };

// ---- The book itself, put more plainly than Standing Water puts it (retold.js): what a scene says there, and what is said here in its place. ----
// The day they went in together (peas.js), said by the two of them while it happens.
export const PEAS = { up: ['Bea: I wanted peas for the soup.', 'Bea: Look. They’re up, in there.', 'Emil: I said I’d fill that in.', 'Bea: It’s only peas.'], pick: 'Pick some peas', who: 'Bea: Who’s that in my kitchen?', me: 'Bea: Emil. That’s me.', reach: 'Reach for her', coat: 'Bea: Emil? What’s the coat for?' };
export const TWO = ['Emil, from May', 'Emil, from November'];       // over each of them in turn, once, so that there is no doubt that there are two (Finn, 2026-12-27: "I really don't get the Walt soup thing")
// The first time you meet her, in chapter one (book.js).
export const MEET = ['Joan: That’s my jacket.', 'You’re Joan. You’re missing.', 'Joan: Not yet. It’s only October.', 'Joan: That puddle’s drying up. You’d better get home.', 'How?', 'Joan: Down the hill. Through every puddle there is.'];
export const PLAIN = {
  book: {
    'Gail: You found the shed.': 'Gail: It’s Gail, on the radio. You found the shed.',
    'Gail: She went out in January. Didn’t come in.': 'Gail: Joan had this job before you, Wren. She’s missing.',
    'I asked for these?': 'Eight potholes in the road.', 'Gail: Clerical.': ['Gail: They’ve piled up since Joan.', 'I’ll fill them in.', 'Gail: That’s what Joan said.'],
    'Somebody in a yellow jacket.': 'Somebody just rode out of that puddle.', 'Gail: You’ve got the yellow jacket.': 'Gail: They do that.', 'I know.': null,
    'I have to fill that.': 'I have to fill that pothole.', 'Emil: Gravel floats.': 'Emil: Not this one.', 'Who’s that?': 'Who’s that in it?', 'Emil: My wife. Last fall.': 'Emil: My wife. Last fall.', 'Gail: That’s Emil. Do three.': 'Gail: Leave him that one. Do three.',
    'I can’t see the bottom.': 'There’s no bottom to this one.', 'Gail: One of yours.': ['Gail: You said you’d fix it. So you can get in.', 'Get IN?'],
  },
  nights: {
    'Joan: These are yours.': 'Joan: Here’s your list.', 'I never asked for this.': null, 'Joan: It’s your writing.': null, 'I filled that one.': 'I filled that pothole in April.', 'Joan: Then somebody had better dig it.': 'Joan: Then we’d better dig it.',
    'Joan: Now water. Off the bridge.': 'Joan: Now it needs water. From the bridge.', 'That’s the one I filled.': null, 'Joan: Not till April.': null,
    'What’s that for?': 'What was that for?', 'Joan: Wet, the water takes you home.': 'Joan: Being late.', 'And dry?': 'How do I get home?', 'Joan: Further back.': 'Joan: The way you came. Go on, it’s drying up.', 'Home, before the sun dries you': 'Home, before the sun dries it up',
  },
  soup: {
    'Emil: Last November I came in from the lake. She said, You’ve had your soup.': ['Emil: We went in together, for the peas.', 'Emil: I came out on my own.', 'Emil: Nobody told us you can’t look at yourself in there.', 'Emil: So I’m telling you.'], 'Emil: I hadn’t.': 'Emil: Last November I came in for lunch. She said I’d already had it.', 'So who ate it?': 'So who ate it?', 'Emil: I think I did.': 'Emil: Me. Today.',
    'Emil: You keep the other me at the lake.': ['Emil: I want one more lunch.', 'Emil: You keep last fall’s me at the lake.', 'What if he sees you?', 'Emil: I’ve thought about it.'],
    'Emil: She knew all along.': 'Emil: She knew it was me.',
    'Emil: Once round. Before we dry.': 'Emil: Home the way we came. Before it dries up.',
  },
  real: {
    'Gail: That’s when she went out.': 'Gail: That’s when she went missing.', 'Joan: You wanted one you could hear.': ['Joan: I came to put the cones out. Then I sat down for a minute.', 'Joan: You came in after me.'], 'I heard it.': null, 'Joan: On the nail. You needed it.': 'Joan: You’ve got it on.',
  },
  flat: {
    'Gail: Road inspection Friday. Fill them.': 'Gail: Fill them in. All of them.', 'Joan: Everybody’s home. We can close them.': 'Joan: I’m home. They can go.',
    'Gail: That leaves two.': 'Gail: That leaves Emil’s.', 'Gail: That’s two and six. Seven?': 'Gail: That’s all but one.', 'Not yet.': ['Leave that one. Somebody might want it.', 'Gail: Then somebody had better water it.'], 'Gail: Copy.': null,
  },
};

// ---- What there is to do besides (sidelist.js, sides.js). None of it is asked of you: it waits, for as long as the island is yours to ride about on (Finn, 2026-12-27: "the side quests should be relatively
// optional, just make the world richer with more to do"). name and note: the mission book's; ask: what they want; then what is said as it goes; done: when it has; after: ever after; thing: what goes on the shelf at your shed. ----
export const SIDE = {
  group: 'If you like', nine: 'For your tree', tree: 'For your tree', strung: (what, n, of) => `On your tree: ${what}. ${n} of ${of}`, lent: { mo: 'a disc', walt: 'your first fish' },
  sketches: { name: 'Wren’s drawings', note: 'She pinned them up where she drew them', take: 'look at the drawing', keep: 'Leave it there', first: 'One of Wren’s drawings. Of here.', thing: 'Wren’s drawings', count: n => `${n} of 5`,
    done: ['That’s all five.'],
    tutorial: [['April', 'Nobody about. Good.'], ['May', 'Walt waved. I waved back.'], ['June', 'I keep coming up here.'], ['July', 'Fixed nothing today.'], ['August', 'I’d stay, if it stayed.']],
    bridges: DRAWINGS,
    highflange: [['May', 'You can hear all three towns from here.'], ['May', 'Top of the long road. Don’t look down.'], ['May', 'I could live up here.'], ['May', 'Same fair. Same rain. Same me.'], ['May', 'Next year I’ll stay longer.']],
    wheelhouse: [['December', 'Frank says it will snow.'], ['January', 'It snowed.'], ['January', 'Skied this backward.'], ['February', 'It’s melting.'], ['February', 'There’s summer in the puddles.']] },
  race: { name: 'Race Pim to the pond', note: 'Pim is by the co-op house, on the bike you fixed', take: 'talk to Pim', again: 'race Pim', goal: 'Beat Pim to the pond', ask: ['Pim: Race you to the pond.'], count: ['Pim: Three!', 'Pim: Two!', 'Pim: Go!'],
    lost: ['Pim: Best of three!'], done: ['Pim: You’ve got longer legs.', 'Pim: Here. It’s my second best one.'], after: ['Pim: Best of five?'], thing: 'Pim’s second best marble' },
  // The table under the sixth lamp, for as many games as you like (bones.js).
  bones: { name: 'Dominoes with Dot and Walt', note: 'Under the lamp you mended. One game, win or lose', over: '✓ Dominoes with Dot and Walt', take: 'play dominoes', up: 'Get up', first: ['Dot: Seven each. Match the ends.', 'Walt: I’ll watch. I’m good at it.'], again: ['Dot: Sit. I’ve kept your place.', 'Walt: She’s been practicing.', 'Dot: Back again? Good.'], won: ['Dot: Well! Look at you.', 'Walt: She never lets me do that.', 'Dot: Again. I wasn’t looking.'], lost: ['Dot: Ha!', 'Walt: You get used to it.', 'Dot: That’s one more for me.'] },
  signs: { name: 'Turn the signs round', note: 'Dot is at the table. Walt isn’t', then: 'Three signs point the wrong way', take: 'talk to Dot', turn: 'turn the sign', goal: 'Turn the signs round', ask: ['Where’s Walt?', 'Dot: Late. He follows the signs.', 'Dot: The wind’s been at them. Straight in off The Big Ring.'],
    right: ['That’s the way.', 'That’s the way.', 'That’s all of them.'], places: ['STATION', 'HARBOR', 'LIFT'], done: ['Dot: He was on time! I’d only just sat down.', 'Dot: Have the double six. It never helped me.'], after: ['Dot: He’s early now. It’s worse.'], thing: 'The double six' },
  gull: { name: 'Get Hal’s hat back', note: 'Hal is on the shore road, looking up', then: 'A gull has it', take: 'talk to Hal', goal: 'Get the hat off the gull', back: 'Take Hal his hat', ask: ['Hal: A gull’s got my hat.', 'Which gull?', 'Hal: The one in the hat.'],
    off: ['He’s off again.', 'Still got it.', 'He dropped it!'], done: ['Hal: It’s been to sea.', 'Hal: He left you a feather.'], after: ['Hal: I hold on to it now.'], thing: 'A gull’s feather' },
  record: { name: 'Beat Dee’s time', note: 'Easy Does It, from the top of the little lift', take: 'talk to Dee', goal: 'Down Easy Does It', ask: t => [`Dee: Easy Does It in ${t}! ONE HAND!`, 'Dee: I had the ball in the other one! You go! GO!'], go: 'It starts when you do.', over: 'Too slow. Dee’s still up there.', done: t => ['Dee: HOW LONG?', `${t}!`, 'Dee: I CAN’T HEAR YOU!'], after: ['Dee: I’ve started using both hands.'], thing: 'Dee’s egg timer' },
  mail: { name: 'Deliver the mail', note: 'Ines is outside the station with a bag', then: 'Four huts, four letters', take: 'talk to Ines', drop: 'post it', goal: n => `Deliver the mail · ${n} of 4`, ask: ['Ines: I wasn’t the only one on that train.', 'Ines: This is August’s mail.'],
    letters: ['“Come swimming Saturday.”', '“The boat is ready. Come before September.”', '“Sorry I missed your birthday. Which one was it?”', '“To the fix-it person. My gate still squeaks.”'], done: ['There’s nowhere to post that one.', 'Oh. That’s me.'], after: ['Ines: Somebody went swimming Saturday. In a coat.'], thing: 'A letter for the fix-it person' },
  finn: { name: 'Ride Finn home', note: 'There’s a horse on the station platform', take: 'say hello to him', goal: 'Ride Finn home', ask: ['Hal: That’s Finn. He’s met every train since August.', 'Who’s he waiting for?', 'Hal: He won’t say. The cat’s Roti.', 'Hal: Take him home. He likes to run it.'],
    tag: ['There’s a tag on him.', '“FINN. He meets the trains. Please ride him home.”'], drift: { pad: 'Hold L2 in a corner and he drifts.', keys: 'Hold Q in a corner and he drifts.', touch: 'Hold Drift in a corner and he drifts.' }, board: ['FINN', 'Trains met   71', 'On time   71'],
    done: ['Seventy-one trains, and he was on time for all of them.'], call: 'He’ll come if you whistle now. It’s in your pocket.', whistle: 'A whistle', pocket: 'Finn comes when he hears it. He won’t step in a puddle', comes: 'Here he comes.', met: 'He met my train.', thing: 'Finn’s old shoe' },
  flat: { name: 'Help Dot with a flat', note: 'On the way up to the woods. You’ve got a pump now', take: 'help Dot', pump: ['pump', 'pump', 'pump', 'and once more'], ask: ['Dot: It’s only flat at the bottom.'], done: ['Dot: Oh, it’s round! It’s been years.', 'Dot: Take the bell. I shout.'], thing: 'Dot’s bell' },
  kite: { name: 'Get Pim’s kite up', note: 'Pim is on the grass by the pond', take: 'take the string', goal: 'Ride fast enough to get it up', ask: ['Pim: It won’t go up.', 'Pim: I’ve asked it.', 'Pim: Tie it on your bike and GO.'], low: 'Faster!', done: ['Pim: It’s UP! IT’S UP!', 'Pim: Topcap can see THAT! The town in the SKY!', 'Pim: How do I get it down?'], after: ['Pim: I live here now.'], thing: 'A bow off Pim’s kite' },
  // The island of lifts.
  bread: { name: 'Take the rolls round', note: 'Edie is outside with a tray', then: 'Four doors. They like them hot', take: 'talk to Edie', drop: 'knock', goal: n => `Take the rolls round · ${n} of 4`, ask: ['Edie: Four doors. They like them hot.', 'Edie: Frank does it, but he arrives with two.'],
    doors: ['“Is that Edie’s? Is that HOT?”', '“We thought you were Frank.”', '“Just the one? Oh, well.”', '“Shh. I’m not sharing it.”'], done: ['Four. I didn’t eat any.', 'I might have eaten one.'], after: ['Edie: They’ve asked for you. By name. They called you Not Frank.'], thing: 'Edie’s tin' },
  hats: { name: 'Find the snowmen’s hats', note: 'Frank is looking at three snowmen', then: 'The wind took them down to the lake', take: 'talk to Frank', pick: 'pick up the hat', goal: n => `Find the hats · ${n} of 3`, back: 'Take the hats to Frank', give: 'give Frank the hats', ask: ['Frank: Somebody’s had the hats off my snowmen.', 'Frank: I’m not cross. They’re cold.'], done: ['Frank: Better.'], after: ['Frank: Snowed.'], thing: 'A very small hat' },
  wood: { name: 'Bring Ferris some wood', note: 'Ferris is at the ironworks, with a small fire', then: 'Three piles, in the woods round about', take: 'talk to Ferris', pick: 'pick up the wood', goal: n => `Bring Ferris some wood · ${n} of 3`, back: 'Take the wood to Ferris', give: 'put it on the fire', ask: ['Ferris: I can’t leave the fire. It sulks.', 'Ferris: Could you bring me some birch? It likes birch.'], done: ['Ferris: Listen to that. That’s it purring.', 'Ferris: Made you something.'], after: ['Ferris: It’s asked after you.'], thing: 'An iron leaf' },
  lamp: { name: 'Light the lamp on the hill', note: 'Wendell is by the bridge over the lake', then: 'It’s up on the island, in the middle of the lake', take: 'talk to Wendell', goal: 'Light the lamp on the hill', ask: ['Wendell: That lamp went out in June.', 'Nobody lit it?', 'Wendell: Everybody thought somebody had.'],
    look: 'It’s rusted shut. And there’s a puddle.', through: 'It’s summer in the puddle by it', june: 'Summer. It only just went out.', shut: 'Shut its little door', shutIt: 'shut the little door', light: 'light it', back: 'Back through the puddle', hurry: 'The puddle’s getting smaller.', home: 'Winter again.', edge: ['That little door’s banging.', 'The puddle’s behind me.'], back2: ['It’s still banging. Shut the door first.', 'It’s summer out there. The puddle’s this way.'], tell: 'Tell Wendell', see: ['It’s lit.', 'It’s been lit since summer.'],
    done: ['Wendell: That one? Never goes out.', 'You said it went out in June.', 'Wendell: Did I? Lovely lamp, that.'], after: ['Wendell: I steer by it. Everybody does.'], thing: 'One burnt match' },
  sled: { name: 'Race Bo down the meadow', note: 'Bo is at the top of the meadow, with two sleds', then: 'Two sleds, at the top of the meadow', take: 'talk to Bo', again: 'race Bo', goal: 'Beat Bo down the meadow', ask: ['Bo: That one’s yours! Hold the rope! LEAN!', 'We haven’t started.', 'Bo: That’s why you’re losing!'], count: ['Bo: Three!', 'Bo: Two!', 'Bo: Go!'], air: 'Bo: AAAAAAA!',
    hint: { pad: 'Left stick steers, forward tucks you in, back digs your heels in', keys: 'A D steer, W tucks you in, S digs your heels in', touch: 'Steer, up to tuck in, down to dig your heels in' }, lost: ['Bo: You have to lean!'], done: ['Bo: You leaned.', 'Bo: It’s only a tray, you know. Mine.'], thing: 'A piece of sled rope' },
  cans: { name: 'Knock off Junie’s cans', note: 'Junie is on the lake road, with a pile of snowballs', then: 'Six cans, on six posts', take: 'talk to Junie', throw: 'throw a snowball', goal: 'Knock off the cans', back: 'Tell Junie', ask: ['Junie: Six cans.', 'Junie: I can do it without stopping.'], hit: ['One.', 'That’s two.', 'Three.', 'Four!', 'One more.'], early: 'Rolling, you have to throw early.', count: n => `All six. ${n} snowballs.`,
    done: (n, of) => n <= of + 3 ? [`Junie: ${n}? That’s my number.`, 'Junie: It was my number.'] : ['Junie: I heard clanking.', 'Junie: And a lot of not clanking.'], after: ['Junie: I’m putting them further apart.'], thing: 'The lid of a can' },
  fish: { name: 'Catch one with Otto', note: 'Otto is sitting in the middle of the lake', then: 'Drill a hole anywhere on the ice', take: 'talk to Otto', goal: 'Catch a fish through the ice', back: 'Show Otto', ask: ['How long have you been here?', 'Otto: Tuesday.', 'Otto: Take the other rod. It’s luckier.'], how: 'Stop anywhere on the ice and drill. Lift the lure, and let it drop.', mid: ['Otto: They can hear you hoping.'], done: ['Otto: Put it back. It’s got a week ahead of it.', 'Otto: Keep the rod. I only like the sitting.'], after: ['Otto: Is it still Tuesday?'], thing: 'Otto’s spare lure' },
  cocoa: { name: 'Take Otto his cocoa', note: 'Tove is on the island hill, with a kettle on', then: 'Down the hill to the lake. Don’t spill it', take: 'talk to Tove', fill: 'fill the cup again', more: 'Back to Tove for more', goal: 'Take Otto his cocoa', ask: ['Tove: Would you run this down to Otto? He forgets he’s cold.', 'Tove: I’ve lost the lid. Sorry.'], again: ['Tove: He drank it that fast?'], little: ['Otto: Is there a cup under this cup?'], none: ['Otto: It’s a lovely cup.'],
    done: n => n > 84 ? ['Otto: It’s still full. Did you walk?'] : ['Otto: Most of it’s here.', 'Otto: You’re wearing the rest.'], after: ['Tove: I found the lid. It was on the pot.'], thing: 'Tove’s second best mug' },
  bells: { name: 'Free the storm bells', note: 'Wendell is by the bridge over the lake', then: 'Four of them, round the lake', take: 'talk to Wendell', knock: ['knock the ice off', 'and again', 'ring it'], goal: n => `Free the storm bells · ${n} of 4`, ask: ['Wendell: When you can’t see, you ride to the bells.', 'Wendell: They’ve frozen up. I haven’t heard one all week.'], done: ['They can hear each other.'], after: ['Wendell: I leave the window open now.'], thing: 'A small bell' },
  // The island of hobbies.
  posters: { name: 'Put the posters up', note: 'Ines is outside the station with a roll of paper', then: 'Five boards, with last year’s still on them', take: 'talk to Ines', put: 'put it up', goal: (n, of) => `Put the posters up · ${n} of ${of}`, back: 'Back to Ines', ask: ['Ines: The fair’s on Saturday.', 'There isn’t one.', 'Ines: Then nobody’s told the posters.'], late: ['Ines: These say there’s going to be a fair.', 'There is one. It’s on.', 'Ines: Then we’d better hurry.'], came: ['Ines: Everybody’s here already.', 'Ines: Now they know why.'],
    poster: ['HOBBY', 'FAIR', 'THIS MAY', 'LAST MAY'], two: 'Last year’s. There are two yellow jackets in it.', done: ['Ines: People are packing already.', 'Ines: Now there has to be one.'], after: ['Ines: Somebody asked me which day is best. I said both.'], thing: 'A rolled up poster' },
  ...JULY_SIDE,
  ...SEPT_SIDE,
  ...SKYFALL_SIDE, ...MAKER_SIDE, makers: HANDS_SAID.group,
  lost: { name: 'Find the lost discs', note: 'Junie is in the woods by Chains, looking up', then: 'Five of them, in the woods round Chains', take: 'talk to Junie', goal: (n, of) => `Find the lost discs · ${n} of ${of}`, back: 'Take them to Junie', ask: ['Junie: Where do lost discs go?', 'I don’t know.', 'Junie: Nobody does. That’s why there are so many.'],
    blue: 'A blue one. It says TILDA on it.', done: ['Junie: That’s Tilda’s! She lost it eleven years ago.', 'Junie: She’s been looking on the wrong side of the path.'], after: ['Junie: She’s thrown it again. She’s looking now.'], thing: 'Tilda’s blue disc' },
  road: { name: 'Beat Nell down the long road', who: 'Nell', note: 'Nell is at the top of the hill, stretching', then: 'It starts when you leave the top', take: 'talk to Nell', goal: 'Down Long Spoke Road', ask: t => [`Nell: ${t}, top to bottom.`, 'I could do that.', 'Nell: Everybody can, up here.'], go: 'It starts when you do.', over: 'Too slow. Nell’s time still stands.', done: t => [`${t}!`, 'Nell: Who measured it?', 'I did.', 'Nell: Hm.'], after: ['Nell: I had a headwind.'], thing: 'Nell’s sweatband' },
  cones: { name: 'Round Bo’s cones', note: 'Bo is on the grass north of town, with nine cones', then: 'Pass each on the side its arrow points', take: 'talk to Bo', back: 'Tell Bo', ask: ['Bo: This side, that side, this side, THAT side!', 'Bo: I put them all out BY MYSELF!'], hit: 'That was a cone.', miss: 'Wrong side of it.', done: t => [`Bo: ${t} seconds!`, 'Bo: It takes me that long to put them out.'], after: ['Bo: I found another cone.'], thing: 'A very small cone' },
  pig: { name: 'Get Walt’s pig home', note: 'Walt is by an empty pen, east of town', then: 'It runs away from you. Get round behind it', take: 'talk to Walt', goal: 'Get the pig into its pen', back: 'Tell Walt', ask: ['A pig just went by.', 'Walt: That’s MY pig!'], how: 'It runs away from you. Get round behind it.', in: 'She’s in.', done: ['Walt: Best in show.', 'It’s the only pig.', 'Walt: And look at her.'], after: ['Walt: I had second as well, but it was me.'], thing: 'A blue ribbon' },
  maypole: { name: 'Ride round the maypole', note: 'Dot is by the pole in the middle of town', then: 'Six times round, with a ribbon on your bike', take: 'talk to Dot', ask: ['Dot: Hold this ribbon a minute, would you?', 'Dot: Lovely. Now ride round and round.'], go: 'Round it, and stay close.', wrong: 'The other way! The ribbon’s coming off.', off: 'The ribbon came off. Go round again.', done: ['Dot: Oh, look at it.', 'Dot: Now somebody has to undo it.'], after: ['Dot: I tried to undo it. I’m in it, somewhere.'], thing: 'A red ribbon' },
  express: { name: 'Beat the train across', note: 'Frank is at the west end of the arches, listening', then: 'Along the top of the arches, all the way over town', take: 'talk to Frank', start: 'Up on to the arches', goal: 'Over the arches, ahead of the train', ask: ['Frank: Train.', 'Where?', 'Frank: Behind you.'], go: 'Go!', caught: 'It’s behind you. It’s very polite about it.', off: 'You’re off the line. It goes by.', won: 'You beat it. The whole island, end to end.', done: ['There’s nobody here to tell.'], after: ['Frank: Fast.'], thing: 'A flat penny' },
  throws: { name: 'Knock off Tove’s tins', who: 'Tove', note: 'Tove is at the edge of Chains, with a stack of discs', then: 'Six tins, on six posts', take: 'talk to Tove', throw: 'throw a disc', goal: 'Knock off the tins', back: 'Tell Tove', ask: ['What’s in the tins?', 'Tove: Wasps! Don’t stop pedaling!'], hit: ['One.', 'That’s two.', 'Three.', 'Four!', 'One more.'], early: 'Rolling, you have to throw early.', count: n => n === 1 ? 'One disc.' : `That took ${n} discs.`,
    done: () => ['Were there really wasps?', 'Tove: There were peaches. You pedaled, though.'], after: ['Tove: Next year, wasps.'], thing: 'A tin of peaches' },
  rolls: { name: 'Catch Edie’s rolls', note: 'Edie is on the grass north of town, with a basket', then: 'Ride round, and be under them', take: 'talk to Edie', ask: ['Edie: Lotte throws them across the street.', 'Edie: I throw them across the field.'], go: 'Get under the ring.', birds: 'For the birds.', back: 'Back to Edie', lost: 'Edie’s got more. Edie’s always got more.', done: ['Edie: Five! Frank only ever got one.', 'Edie: He was looking the other way.'], after: ['Edie: The birds have started a line.'], thing: 'A slightly dusty roll' },
};

// ---- The tree by your shed: who teaches what, and the two things each of them says about it (learn.js). Nobody teaches you till you have helped them. ----
export const TREE = {
  first: ['Pim: That’s your tree. It comes with the job.', 'There’s nothing on it.', 'Pim: There was loads on Wren’s.'], hers: 'So there was.', learn: ['Pim: You get something for everything you learn.', 'I’m only here to fix things.', 'Pim: I can teach you. You fixed my bike.'], then: 'Help somebody, and they’ll teach you what they know.',
  shut: { Dee: 'Dee will teach you. Help her with the little lift first', Mo: 'Mo will teach you. Help Mo first', Walt: 'Walt will teach you. Help him first', Ines: 'Ines will teach you. Fix the signal first' }, sea: 'Walt’s on the boat. He’s back in the spring', kendama: `Requires a kendama. Get one on ${MAPS.highflange?.name ?? 'the next island'}`, later: 'Not yet',
  opened: who => `${who} will teach you things now. It’s on your tree.`,
};
// Every thing you use has a small tree of its own (sprout.js).
export const SPROUT = {
  caught: 'Something’s caught in your back wheel. Stop on some grass and have a look.', look: 'look at your back wheel', tree: 'It’s a tree. A very small one.', ride: 'Set off again. Put your weight into it.', oh: 'That was a good start.',
  where: 'Your bike has a tree of its own now, next to yours. Riding makes it grow.', remark: ['You’re quick off the mark.', 'Wren was.'],
};
// The places where they grow, and who looks after them (sidelist.js KEEPERS, keepers.js). how: what the button is, by what you play with.
export const KEEP = {
  look: 'look at the small tree', see: 'See what came up', group: 'Small trees',
  fall: { name: 'Fall off properly', note: 'Dot is on the grass north of her table, with a very big pile of leaves', take: 'talk to Dot', ask: ['Dot: Everybody falls off, dear. Hardly anybody practices.', 'Dot: Watch.'], shown: ['Dot: Be up before you’ve noticed.'], goal: 'Ride into the leaves', how: { pad: 'As you fall, press ✕.', keys: 'As you fall, press Space.', touch: 'As you fall, press Hop.' }, slow: ['Dot: You noticed. Again.'],
    done: ['Dot: There. Fifty years, and I’ve never been on the ground.', 'Is that true?', 'Dot: No.'], after: ['Dot: Fall off any time you like.'] },
  hop: { name: 'Hop, and hop again', note: 'Dot has another one for you, on the grass by her table', take: 'talk to Dot', ask: ['Dot: Hop. Then, before you’re down, hop.', 'Off what?', 'Dot: I’ve never looked.'], goal: 'Hop twice', how: { pad: 'Press ◯, and ◯ again in the air.', keys: 'Press Space, and Space again in the air.', touch: 'Press Hop, and Hop again in the air.' }, done: ['Dot: You looked down, didn’t you?'], after: ['Dot: I got as far as four, once. I was younger.'] },
  catch: { name: 'Something by Finn’s trough', note: 'There’s a small tree coming up at his stable', take: 'look at the small tree', ask: ['That wasn’t here before.', 'Finn looks like he wants you to run.'], goal: 'Get off, run, and whistle for Finn', how: { pad: 'Run, and press △. Then jump on as he comes past.', keys: 'Run, and press E. Then jump on as he comes past.', touch: 'Run, and press Act. Then jump on as he comes past.' }, done: ['He’ll come from anywhere, then.'] },
  line: { name: 'Mo’s up a tree', note: 'Mo is by the first tee, and not on the ground', take: 'talk to Mo', ask: ['Mo: Hi.', 'What are you doing?', 'Mo: My good one’s up here. Everything’s a branch, if you’ve got a line.'], goal: 'Jump, and catch hold of something', how: { pad: 'In the air, hold L2.', keys: 'In the air, hold G.', touch: 'In the air, hold the front brake.' }, done: ['Mo: Get mine while you’re up there!'], after: ['Mo: I could come down. I just don’t see why.'] },
  skim: { name: 'Something on the beach', note: 'There’s a small tree coming up on the stones west of Finn’s stable', take: 'look at the small tree', ask: ['It’s growing toward the water.'], goal: 'Ride at the sea, and don’t slow down', how: { pad: 'Fast. Then don’t stop.', keys: 'Fast. Then don’t stop.', touch: 'Fast. Then don’t stop.' }, done: ['Don’t look down. Don’t look down.'] },
  gallop: { name: 'Something else on the beach', note: 'There’s a small tree coming up on the stones southwest of Finn’s stable', take: 'look at the small tree', ask: ['There’s a hoofprint by it. Only one.', 'Finn won’t even step in a puddle.'], goal: 'Ride Finn at the sea, flat out', how: { pad: 'Whistle for him. Then flat out, and don’t stop.', keys: 'Whistle for him. Then flat out, and don’t stop.', touch: 'Whistle for him. Then flat out, and don’t stop.' }, done: ['Not one wet foot.'] },
  puff: { name: 'All at once', note: 'Ferris is at the ironworks, with his fire going', take: 'ask Ferris about the fire', ask: ['Ferris: It’s lazy. Give it all your breath at once, and it goes.', 'Ferris: Same with that hill.'], goal: 'Go, all at once', how: { pad: 'Press □ twice, and hold it.', keys: 'Press Shift twice, and hold it.', touch: 'Press Pump twice, and hold it.' }, done: ['Ferris: And now you breathe in again.'], after: ['Ferris: She still sulks if you’re polite to her.'] },
  plank: { name: 'Junie’s plank', note: 'Junie is by the sleds, with a very long plank', take: 'talk to Junie', ask: ['Junie: Ride onto the low end. Bike and everything.', 'Junie: We’ve only tried it on Bo.'], goal: 'Ride onto the low end of the plank', how: { pad: 'Whatever you land on, you’re all right.', keys: 'Whatever you land on, you’re all right.', touch: 'Whatever you land on, you’re all right.' }, ready: 'Junie: Ready?', done: ['Junie: Higher than Bo!', 'What did Bo say?', 'Junie: “Again.”'], after: ['Junie: It’s free. It’s always free.'] },
  snow: { name: 'Frank, on skis', note: 'Frank is by the station, in all his ski things', take: 'talk to Frank', ask: ['The snow’s nearly gone.', 'Frank: Not if you bring your own.'], goal: 'Ski off, any way you like', how: { pad: 'Hold ✕ to skate.', keys: 'Hold Space to skate.', touch: 'Hold Hop to skate.' }, done: ['Frank: Keep some for summer.'], after: ['Frank: Powder.'], bag: 'The skis are in your bag. They work anywhere now, snow or no snow.' },
  hover: { name: 'Nothing to listen to', note: 'Roz is at her bench on Topmount, not listening to a wheel', take: 'talk to Roz', ask: ['Roz: Wheels, bearings, grease. Always something.', 'Roz: So I took them off this one.', 'Doesn’t it need them?', 'Roz: I haven’t told it.'], goal: 'Ride it over the grass', how: { pad: 'Push with ✕.', keys: 'Push with Space.', touch: 'Push with Hop.' }, done: ['Roz: It’s very quiet, though. That’s the one thing.'], after: ['Roz: If it ever finds out, bring it back.'], bag: 'The board’s in your bag. It goes anywhere now.' },
  warp: { name: 'Gil doesn’t walk', note: 'Gil is on the first tee at Chains, looking comfortable', take: 'talk to Gil', ask: ['Gil: Everybody throws, and then they walk to it.', 'Gil: I can’t be bothered with the walking.'], goal: 'Throw a disc, and be there', how: { pad: 'Off the bike, hold R2, and let go.', keys: 'Off the bike, hold F, and let go.', touch: 'Off the bike, hold Use, and let go.' }, done: ['Gil: I haven’t walked since about April.'], after: ['Gil: My shoes are like new.'] },
  gone: { name: 'Where the lake went', note: 'Tunde is out in the middle of Big Lake, looking up', take: 'talk to Tunde', ask: ['Tunde: Where does a lake go?', 'Down?', 'Tunde: Up. Stand here.'], goal: 'Up you go. Whistle', how: { pad: 'In the air, press R2.', keys: 'In the air, press F.', touch: 'In the air, press Use.' }, done: ['Oh. There it is.'], after: ['Tunde: Was it up there?', 'All of it.', 'Tunde: I thought so.'], again: 'go up again' },
  late: { name: 'Enid’s staying up', note: 'Enid is by the water at Mirror Lake, waiting for it to get dark', take: 'wait with Enid', ask: ['Enid: They’re all asleep down there.', 'So what are we fishing for?', 'Enid: Leave your line in.'], goal: 'Leave your line in the water', how: { pad: 'Cast, and wait.', keys: 'Cast, and wait.', touch: 'Cast, and wait.' }, done: ['Enid: I always put mine back.'], after: ['Enid: Mine went back up.', 'Which one is it?', 'Enid: Third from the left.'], back: 'talk to Enid' },
};
// The small missions that teach a riding move (drills.js).
export const DRILL = {
  group: 'Learn a move',
  candle: { name: 'Nell’s rail', note: 'Nell is by the rail on the road into town, with a candle', take: 'talk to Nell', ask: ['Nell: That’s a whole birthday candle, on that rail.', 'Nell: Don’t waste it.'], goal: 'Slide the rail to the candle', how: { pad: 'Ride at the rail, press ◯, and land on it.', keys: 'Ride at the rail, press Space, and land on it.', touch: 'Ride at the rail, press Hop, and land on it.' },
    done: ['Nell: Out in one. You get a wish.', 'It isn’t my birthday.', 'Nell: It isn’t my candle.'], after: ['Nell: Anything’s a rail, if you’ve got a candle.'] },
  snowman: { name: 'It wants winding', note: 'There’s a tin snowman on Main Street, with a key in its back', take: 'look at the snowman', ask: ['There’s a key in its back.', 'It’s as wide as my handlebars.'], goal: 'Spin your bars to wind it', count: n => `Spin your bars to wind it · ${n} of 3`, how: { pad: 'Hold ◯ to hop, and press R1 in the air.', keys: 'Hold Space to hop, and press E in the air.', touch: 'Hold Hop, and press the harder gear in the air.' },
    done: ['It bowed.', 'I bowed back. It seemed rude not to.'] },
  kettle: { name: 'Dee’s going both ways', note: 'Dee is standing on First Air, thinking about a kettle', take: 'talk to Dee', ask: ['Dee: I was nearly home. Then I thought, the kettle.', 'So you’re going back?', 'Dee: I’m going back, forwards. Try it.'], goal: 'Roll back down the hill, and whip round', how: { pad: 'Stop, and roll backwards. Then all of L2, or all of R2.', keys: 'Stop, and roll backwards. Then hold C, or X.', touch: 'Stop, and roll backwards. Then all of one brake.' },
    done: ['Dee: See? You never turned back.', 'And the kettle?', 'Dee: I don’t have a kettle.'], after: ['Dee: Which way was I going?'] },
  noroad: { name: 'Not a road', note: 'There’s a sign on Skip Tooth, about the wall beside it', take: 'read the sign', sign: ['THIS WALL IS', 'NOT', 'A ROAD'], ask: ['“This wall is not a road.”', 'It’s a bit of a road.'], goal: 'Ride up the wall, and back down', how: { pad: 'At a good speed, steer up it, then steer back down.', keys: 'At a good speed, steer up it, then steer back down.', touch: 'At a good speed, steer up it, then steer back down.' },
    done: ['“This wall is a road.”', 'I didn’t touch it.'] },
  pancake: { name: 'Otto’s pancake', note: 'Otto is by the jump below Topmount, with one pancake', take: 'talk to Otto', ask: ['Have you tried tossing it?', 'Otto: It wants to see somebody go first.'], goal: 'Flip, and so will the pancake', how: { pad: 'Off the jump, press ◯ again, and hold the stick back till you’re round.', keys: 'Off the jump, press Space again, and hold Z till you’re round.', touch: 'Off the jump, press Hop again, and hold the stick back till you’re round.' },
    done: ['Otto: Golden.', 'Me, or the pancake?', 'Otto: You’re done on one side.'], after: ['Otto: The next one’s watching.'] },
  going: { name: 'Don’t get off', note: 'Tunde is up on Hut Road, looking down', take: 'talk to Tunde', ask: ['Tunde: Everybody stops to put the wing on.', 'Tunde: What if you didn’t?'], goal: 'From the bike to the wing, without stopping', how: { pad: 'Roll down the hill, hop, and press ◀ or ▶ on the d-pad in the air.', keys: 'Roll down the hill, hop, and press Enter in the air.', touch: 'Roll down the hill, hop, and press Act in the air.' },
    done: ['I never put a foot down.'], after: ['Tunde: Where did you land?', 'Down there.', 'Tunde: Pity.'] },
};
export const LESSON = {
  // Pim
  keep: ['I never stop pedaling. Ask my mom.', 'Don’t stop in the middle. Stop at the end.'], pump: ['You go down, you squish. You go up, you don’t.', 'Squish going down. That’s all of it.'], log: ['I can hop that. I’m eight.', 'Straight at it. Crooked and you eat bark.'],
  skid: ['I’m not allowed to teach you this one.', 'That was a good one. We were never here.'], berm: ['It’s a wall you’re allowed to ride on.', 'Look at the way out. Not at the wall.'], track: ['Bet you can’t stand still.', 'Turn the wheel a bit. Then don’t breathe.'],
  skinny: ['Don’t look at the edge.', 'You looked at the end. Good.'], sprint: ['I’ve got the record. I made the record.', 'It’s the hill. Save some for the hill.'],
  // Dot
  wheelie: ['I was champion in ’71. Sit up straight.', 'Finger on the back brake. It’s a very short argument.'], manual: ['It’s a wheelie for people with bad knees.', 'Push your feet away. Don’t pull your arms.'], r180: ['Look behind you, and the bike comes too.', 'Head first, then shoulders. Bikes are followers.'],
  stall: ['Hop up, and stay for a moment. Like a cat.', 'Brakes on before you land. Always before.'], whip: ['Lean it over. Then put it back. People forget that part.', 'It starts on the ground. Everything does.'], nose: ['Front wheel only. Don’t tell Walt.', 'Weight forward, and calm.'],
  backflip: ['I did one of these in a skirt.', 'Look for the ground. It’ll be there.'], line5: ['Five in a row, dear. No feet down.', 'Decide how it ends, and work back.'],
  // Hal
  air: ['Start with air. It’s free, and it’s most of it.', 'Soft for rough ground, hard for road.'], oil: ['I can hear that chain from the station.', 'A drop a link, then wipe it. The wiping’s the good part.'], flat: ['I’m going to put a thorn in your tire. Sorry.', 'Always find the thorn before you put the new tube in.'],
  apart: ['Take three things off. Then put them back.', 'If you’ve a bolt left over, it was important.'], fit: ['Two questions. It isn’t a test. It’s a bit of a test.', 'Measure it. Then measure what it goes on.'], brakes: ['Three questions. There’s bread afterward.', 'The lever and the brake have to agree.'], true: ['I’ve bent your wheel slightly. For learning.', 'Quarter turns. Stop when it’s boring.'],
  // Dee
  pack: ['Bring less. Then bring a blanket.', 'Heavy things low. Coat on top.'], pitch: ['Lie down on it first. Then put the tent there.', 'Not at the bottom of the hill. The rain knows.'], hammock: ['Two trees. That’s the whole hotel.', 'Lie across it, not along it.'],
  fire: ['Small sticks. Smaller than that.', 'It wants air. Leave it alone a bit.'], cook: ['Everything’s better outside. Even my cooking.', 'Over the red part, not the yellow part.'], coffee: ['Morning, outside, in socks. That’s why I do it.', 'Let it stop boiling before you pour.'], saw: ['There’s a tree down. It’s us or nobody.', 'See which way it’s bent before you cut.'],
  // Mo
  back: ['It’s a frisbee till you mind where it goes.', 'Smooth beats hard. I keep forgetting.'], fore: ['Two fingers, and flick it.', 'It bends the other way. Use that.'], putt: ['Thirty feet. I’ve had dreams about it.', 'Pick one chain. Throw it at that.'], mini: ['Nobody beats me at this. Dee beats me at this.', 'Slow drops in. Fast hops over.'], sling: ['Three cans. They’ve had it coming.', 'Hand on the same bit of your cheek, every time.'],
  // Walt
  rope: ['Hold on. Then don’t.', 'Let go at the top. I let go early, once.'], canoe: ['It goes where you look. Slowly.', 'Short strokes. It’s a long way back.'], fish: ['We’ll sit here till one feels sorry for us.', 'Lift when it pulls. Not before. Not after.'], fly: ['It’s fishing, for people who like waving.', 'Put it upstream, and let it come home.'], sail: ['You can’t go straight at it. Nobody can.', 'When it leans, let some out.'],
  // Ines
  cafe: ['I’ve two months of coffee to catch up on.', 'Sit by the window. That’s what it’s for.'], cat: ['Don’t call it. Just be somewhere.', 'It came. You did nothing. Perfect.'], plant: ['I watched one tree from that train for two months. I know it now.', 'Look at the leaf, then the bark.'], wild: ['There are berries. On a train there are no berries.', 'If you aren’t sure of it, don’t.'], domino: ['Dot says you’re the one who found the six.', 'Count what’s been played. Then you know.'],
};
// Where there is still something to grow, on the map (growing.js), and the first time you are told of it.
export const GROW = {
  group: 'Where your trees grow', lesson: (skill, who) => `${skill}, with ${who}`, left: (branch, n) => `${branch} · ${n} still to learn`, tree: (thing, far) => `${thing}’s small tree${far ? ` · ${far}` : ''}`,
  up: things => things.length > 1 ? `${['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][things.length - 2]} more small trees have come up. What you need for them’s in your bag.` : `A small tree’s come up for your ${things[0].toLowerCase()}.`,
  more: 'There’s more to go for on your trees. Any you like.',
  said: ['There are trees on your map.', 'Little ones. They weren’t there this morning.'], where: { pad: 'Touchpad for the map. Pick a tree, and somebody’s there to show you.', keys: 'Press M for the map. Pick a tree, and somebody’s there to show you.', touch: 'Tap Map. Pick a tree, and somebody’s there to show you.' },
};

// ---- The train asks where to, and the book in your bag (trips.js, about.js). ----
export const TRIP = { title: 'Where to?', on: 'On with the story', story: 'Where you left off', visit: 'Back for a visit', early: 'Have a look', stay: 'Stay here', take: 'take a train',
  goal: name => `Take the train back to ${name}`, note: 'Where you left off', say: 'Back for a visit. The train’s in whenever you are.', still: 'Not a breath of wind. The train’s in whenever you are.' };

// What you know about where Wren is, in your own hand on the back of the envelope the job came in (findwren.js). after: the step it is written at the end of; not: the one that shows it was wrong, and it is crossed out; over: on the other side; done: ticked.
export const FIND = {
  name: 'Find Wren', mission: 'Find Wren', head: 'Find Wren?', over: 'Find Wren', look: 'Look at it', write: 'Write it down', keep: 'Put it in the book', tick: 'Cross it off',
  notes: [
    { after: 'dusk.street', says: 'Rode off one night in August' }, { after: 'dusk.street', says: 'Everybody was waiting on her' },
    { after: 'day.ask', says: 'Rode INTO one?' }, { after: 'wren.call', says: 'June in there. Too early' }, { after: 'bridge.rang', says: 'Gone skiing?', not: 'slope.up' },
    { after: 'bridge.over', says: 'July. At the fireworks' }, { after: 'slope.ring', says: 'July again. Got the glove' }, { after: 'thaw.ring', says: 'August. She’d forgotten something' },
    { after: 'thaw.ring', says: 'High Flange?', not: 'march.ring' }, { after: 'hole.look', says: 'The last pothole. That’s the way in' }, { after: 'hole.look', says: 'I shut all the others' },
    { over: true, after: 'april.wren', says: 'FOUND HER', not: 'april.wren' }, { over: true, after: 'april.wren', says: 'Too early. She hasn’t left yet' }, { over: true, after: 'ball.home', says: 'Last May. Two of her' },
    { over: true, after: 'ball.home', says: 'She’ll come home when it rains' }, { over: true, after: 'low.stilts', says: 'It isn’t raining' }, { over: true, after: 'winds.four', says: 'September! She didn’t go back in' },
    { over: true, after: 'sky.full', says: 'It’s raining. That’s what she said' }, { over: true, after: 'last.under', says: 'On the last train', done: true },
  ],
};
