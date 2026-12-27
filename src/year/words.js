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
export const BOOK = { title: ['STANDING', 'WATER'], found: ['It came with the letter.', 'Nobody signed it.'], n: '1', name: 'Eight holes',
  first: ['My first day on the road', 'crew it rained, and I was', 'late. Nobody had told me', 'where the shed was.'],
  last: ['“Was she in the chair?”', 'he said.', '', 'I said yes.'] };
// Chris, across from you, who has read other books (Finn, 2026-12-26: "someone who's not surprised you had this whole book thing happen, and maybe had something even crazier happen when they [read] a different book"),
// and is not believed ("oh yeah that's chris, he has some crazy stories"). The orange is from there.
export const CHRIS = { leak: ['Chris: Oh, that’s a good one.', 'It had a puddle in it. With October in.', 'Chris: I read a cookbook once.', 'Chris: Couldn’t get out of Portugal for a week.'], orange: 'Take the orange' };
export const STOP = [`Conductor: ${TOWN}. Last stop.`, 'Conductor: Mind the gap, it’s new.'];
// Hal, on the platform. The list is all there is to the job, so far as anybody has said.
export const HAL = {
  hello: ['Hal: You’re the fix-it person.', 'For a year.', 'Hal: That’s what the last one said.'],
  orange: ['Hal: Where’d you get an orange?', 'Portugal.', 'Hal: Oh, that’s Chris. He has some crazy stories.'],
  read: ['Hal: Is that a book in your coat?', 'I’m only one chapter in.', 'Hal: I’m on timetables. I never find out how they end.'],
  lamps: ['Hal: You’d better do the lamps first. They come on for a bike light.', 'Hal: Everybody’s been waiting for somebody to try it.'],
};
HAL.shop = ['You did the lamps. I could see it from here.', 'No train yet. It’s on the timetable, though.', 'If you’re after a welder, everybody’s after a welder.'];      // over the co-op's counter, afterwards
export const LIST = { head: 'TO FIX', rows: ['Lamps, Lamp Lane', 'A bike, at your shed', 'Harbor drawbridge'], foot: 'and the rest' };
// Dot and Walt, at dominoes in the dark under the sixth lamp. Finn, 2026-12-26: "maybe you keep asking people if they read, and they keep saying they've been too busy doing other things", "except a few".
export const TABLE = {
  dark: ['Dot: Is that a six?', 'Walt: That’s a hole in the table.'],
  lit: ['Walt: It is a hole in the table.', 'Dot: You’re soaked. Sit down.'],
  puddle: ['Somebody rode through a puddle.', 'Dot: Nobody’s been past but you.'],
  turn: ['Dot: Well, you can have my go. We’ve been stuck since Tuesday.'], wrong: ['Dot: Lovely try.', 'Walt: That’s how I do it.'], right: ['Dot: Oh, that’s good.', 'Dot: Oh, that’s annoying.'],
  read: ['Walt: Sorry. I’m Walt.', 'There’s a Walt in the book I’m reading.', 'Walt: Does he win?', 'I don’t know yet. Do you want it after me?'],
  walt: ['Walt: I’ve been meaning to read one. The perch are running.', 'Dot: And it’s dominoes season.', 'Walt: It’s always dominoes season.'],
  home: ['Dot: If you’re the new fix-it person, your shed’s back down the lane. Somebody’s left you something.'],
};
export const NOTE = ['Make it go', 'where I point it.', '', 'Pim'];
// Pim, who is eight, and whose bike it is.
export const PIM = { keys: ['Somebody’s tool roll. Three keys, and room for a lot more.'], wrong: ['Too small.', 'Too big.'], done: ['Pim: Does it go where I point it?', 'Point it.'], back: ['Pim: It DOES.', 'Pim: How much?', 'What have you got?', 'Pim: A marble.', 'Done.'], read: ['Pim: What’s on that paper?', 'Everything that’s broken. You can read it.', 'Pim: I only read signs. I’m up to STOP.'] };
// What can't be fixed yet says what it needs and who has it in tools.js; this is what goes after that.
export const LOCKED = { bridge: { when: 'That’s where your next train goes.', look: 'look at the drawbridge' } };
export const BRIDGE = { told: ['Walt: Told you. Perch.'], walk: ['Walt: It’s been like that since August.', 'Walt: Half a bridge is a very good place to fish from.'], orange: ['Walt: Where’s this from?', 'Portugal.', 'Walt: Chris.', 'Walt: It’s a good orange, though.'] };
// What is in your pockets, and what is still to do, for the bag and the mission book. What can be eaten has a name for the save (state.eaten).
export const POCKETS = [['📖', 'Standing Water', 'You’ve read chapter one. The next is for the next train'], ['📋', 'The list', `Lamps, done. A bike, done. The harbor drawbridge, not yet: it wants a welder, and there’s one on ${MAPS.wheelhouse.name}`], ['🔵', 'A marble', 'From Pim. Paid in full'], ['🍊', 'Half an orange', 'From Portugal, by way of Chris', 'orange']];
export const END = 'That’s your first evening. The next train isn’t built yet, so the island is yours.';
export const ROLL = { pad: 'Your tool roll is on Create, and on □ when you’re on foot.', keys: 'Your tool roll is on I.', touch: 'Your tool roll is under Bag, at the top.' };       // said once it is yours to open
