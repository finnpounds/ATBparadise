// Every word Story mode says about the job itself: the letter, the year, the list, what is locked and where its tool is (docs/story-mode.md). They are Claude's, and Finn hasn't said yet that a year's job is the
// story, so they are all here and nowhere else: change them in this file and the scenes follow. No browser in here.
import { MAPS } from '../maps.js';

export const TOWN = MAPS.tutorial.name.replace(/ Island$/, '');
export const LETTER = {
  head: ['ARCHIPELAGO', 'TRANSIT AUTHORITY'],
  job: 'Fix-it person, all islands',
  lines: [`Start at ${TOWN}.`, 'One year. Shed, bike', 'and list provided.', 'List done, you go home.', 'Bring a coat.'],
  then: ['One year of other people’s broken things.'],
};
export const BOOK = { title: ['STANDING', 'WATER'], found: ['This was in the same envelope.', 'Nobody’s put their name to it.'], n: '1', name: 'Eight holes',
  first: ['My first day on the road', 'crew it rained, and I was', 'late. Nobody had told me', 'where the shed was.'],
  last: ['“Was she in the chair?”', 'he said.', '', 'I said yes.'] };
// Chris, across from you, who has read other books (Finn, 2026-12-26: "someone who's not surprised you had this whole book thing happen, and maybe had something even crazier happen when they [read] a different book"),
// and is not believed ("oh yeah that's chris, he has some crazy stories"). The orange is from there.
export const CHRIS = { leak: ['Chris: You’re dripping.', 'I was only reading.', 'Chris: I had that with a cookbook. Couldn’t get out of Portugal for a week.', 'Chris: I’m still getting through the oranges.'], orange: 'Take the orange' };
export const STOP = [`Conductor: ${TOWN}. Last stop.`, 'Conductor: Mind the gap, it’s new.'];
// Hal, on the platform. The list is all there is to the job, so far as anybody has said.
export const HAL = {
  hello: ['Hal: You’re the fix-it person.', 'For a year.', 'Hal: That’s what the last one said.'],
  // Whether Chris is to be believed: Hal has an explanation, and Walt, at the drawbridge, spoils it.
  orange: ['Hal: Nice orange.', 'From a man on the train. He got it in Portugal.', 'Hal: Oh, that’s Chris. He has some crazy stories.', 'Hal: He gets them at my shop.'],
  list: ['Hal: Here. That’s everything that’s broken.'], rest: ['It’s only three things.', 'Hal: Read the bottom.'],
  read: ['Hal: Did the book come with the job, too?', 'It was in with the letter. Have you read it?', 'Hal: I’ve been busy. I do the timetable.', 'Hal: I’ve never found out how one ends.'],
  lamps: ['Hal: Start with the lamps. They come on for a bike light.', 'Has anybody tried?', 'Hal: Everybody’s been waiting for somebody.'],
};
HAL.shop = ['You did the lamps. I could see it from here.', 'No train yet. It’s on the timetable, though.', 'If you’re after a welder, everybody’s after a welder.'];      // over the co-op's counter, afterwards
export const LIST = { head: 'TO FIX', rows: ['Lamps, Lamp Lane', 'A bike, at your shed', 'Harbor drawbridge'], foot: 'and the rest' };
// Dot and Walt, at dominoes in the dark under the sixth lamp. Finn, 2026-12-26: "maybe you keep asking people if they read, and they keep saying they've been too busy doing other things", "except a few".
export const TABLE = {
  dark: ['Dot: Is that a six?', 'Walt: That’s a hole in the table.'],
  lit: ['Walt: It is a hole in the table.', 'Dot: You’re soaked. Sit down.'],
  puddle: ['Somebody just rode out of a puddle.', 'Dot: Nobody’s come past here but you.', 'Walt: We’d have stopped them. We need a third.'],
  turn: ['Dot: You’ll do. Have my go. We’ve been stuck since Tuesday.'], wrong: ['Dot: Lovely try.', 'Walt: That’s how I do it.'], right: ['Dot: Oh, that’s good.', 'Dot: Oh, that’s annoying.'],
  read: ['Dot: I’m Dot. The one losing is Walt.', 'There’s a Walt in the book I’m reading.', 'Walt: Does he win?', 'I’m only one chapter in. You can have it after me.'],
  walt: ['Walt: I would. But the perch are running.', 'Dot: And it’s dominoes season.', 'Walt: It’s always dominoes season.'],
  home: ['Dot: Go and see your shed, back up the lane. You’ve got a customer already.'],
};
export const NOTE = ['Make it go', 'where I point it.', '', 'Pim'];
// Pim, who is eight, and whose bike it is.
export const PIM = { keys: ['Somebody’s tool roll. Three keys, and room for a lot more.'], wrong: ['Too small.', 'Too big.'], done: ['Pim: Does it go where I point it?', 'Point it.'], back: ['Pim: It DOES.', 'Pim: How much?', 'What have you got?', 'Pim: A marble.', 'Done.'], read: ['Pim: What’s on that paper?', 'What to fix. You can read it.', 'Pim: I only read signs.', 'Pim: The bridge has one. It says NO.'] };
// What can't be fixed yet says what it needs and who has it in tools.js; this is what goes after that.
export const LOCKED = { bridge: { when: 'That’s where your next train goes.', look: 'look at the drawbridge' } };
export const BRIDGE = { told: ['Walt: I told you. Perch.'], walk: ['Walt: It’s been like that since August.', 'Walt: Half a bridge is a very good place to fish from.'], orange: ['Walt: Where’s this from?', 'Hal’s shop, Hal says.', 'Walt: Hal hasn’t had oranges since June.'] };
// What is in your pockets, and what is still to do, for the bag and the mission book. What can be eaten has a name for the save (state.eaten).
export const POCKETS = [['📖', 'Standing Water', 'You’ve read chapter one. The next is for the next train'], ['📋', 'The list', `Lamps, done. A bike, done. The harbor drawbridge, not yet: it wants a welder, and there’s one on ${MAPS.wheelhouse.name}`], ['🔵', 'A marble', 'From Pim. Paid in full'], ['🍊', 'Half an orange', 'From Portugal, by way of Chris', 'orange']];
export const END = 'That’s your first evening. The next train isn’t built yet, so the island is yours.';
export const ROLL = { pad: 'Your tool roll is on Create, and on □ when you’re on foot.', keys: 'Your tool roll is on I.', touch: 'Your tool roll is under Bag, at the top.' };       // said once it is yours to open
