// The words of March on High Flange (march.js), two months early for the fair; and the five islands' names. Beside words.js, as lowwords.js is.
import { MAPS } from '../maps.js';

export const MARCH = {
  what: ['What happened here?', 'Wim: That goes on top.', 'Wim: No ball, no fair.'], look: 'Look in the puddle', there: ['It’s still up, in there.', 'Wim: That’s September.', 'Wim: It fell in November. I was sat here.'],
  who: ['Did Wren come here?', 'Wim: Every May. She never missed one.', 'It’s March.', 'Wim: Then you’re early.'], when: ['When does it go back up?', 'Wim: May. It takes a lot of us.'],
  blank: ['Dee: What’s on the list for here?'], list: 'Look at the list', off: ['It’s blank.', 'Dee: Then it’s a day off.', 'When’s the next train?', 'Mo: TEN PAST FOUR!'],
  key: ['Dee: Hand it over.', 'Hand what over?', 'Dee: The hex key. It’s in your hand.'], give: 'Hand over the hex key', rule: ['Dee: You get it back at four.'],
  link: ['That lift’s got a bad link in it.', 'Mo: That’s just how it goes.'], disc: ['Mo: Throw it at the chains.', 'What happens if it goes in?', 'Mo: It goes IN.'], throw: 'Throw it',
  miss: ['Mo: That’s a good tree. Everybody hits that one.', 'Mo: Closer’s allowed.', 'Mo: Again!'], in: ['Mo: You’re smiling.', 'I’m squinting.'],
  ball: ['One of the balls in there is bad. Hear it?', 'Dee: No.', 'Dee: Sit down.'], lean: 'Lean', stop: ['How do I stop?', 'Dee: It gets flat.'], grass: 'Dee: That’s the grass.',
  late: ['Dee: Again?', 'What time is it?', 'Dee: Ten to four.', 'It can’t be.'],
  mended: ['Wim: What did you mend?', 'Nothing.'], four: ['Four?', 'Wim: You kept looking at the ball.'], card: '4', back: ['Dee: Here. Your key.', 'I forgot you had it.'], train: ['Was that my train?', 'Mo: There’s one every day.'],
  goal: 'Ring Hal from the station', at: 'use the phone', note: 'She isn’t here till May', say: 'Hal will want to know.',
  hello: ['Hal: Station.', 'She only comes in May.', 'Hal: Hold on. Somebody wants you.'],
  pim: ['Pim: There aren’t any puddles at HOME!', 'Pim: You fix a thing, and the puddle by it dries up.', 'Pim: There’s ONE. It’s on your list.'], saturday: ['Pim: Are you ever here on a Saturday?', 'When the list’s done.', 'Pim: Okay.'], so: ['Hal: Come home. We’ll look.'],
  home: { goal: 'Take the train home', take: 'take the train', note: 'There’s one puddle left', say: 'One puddle left, and it’s on your list.' },
  doing: 'A day off, done. The ball wants a lot of people, in May', shop: ['No ball, no fair. Two months to go.', 'The ball came down in November. I thought it was the door.'], book: 'So far: you come home the way you went, never catch your own eye, and a puddle dries up once what’s by it is mended',
};
// May on Old Chainstay, with the lake full (lake.js): Casper's two lines are July's as well.
export const LAKE = {
  title: 'May', full: 'That’s a lot of lake.', out: 'Out along the plank',
  luck: ['Any luck?', 'Casper: Any minute.'], ask: ['The fair needs a long rope.', 'Casper: End of the pier.', 'Zelda: It’s the LONGEST!'],
  hers: ['Lottie: That’s Wren’s! She swims out to the end of it and back!', 'When?', 'Lottie: After the fair! Every year!', 'No rope, no fair.'], take: 'Pick up the rope', haul: 'Haul it in',
  plane: ['Linnet: Is this lake always here?', 'Lottie: It’s never been anywhere ELSE!'], cork: 'There’s a W cut in it.',
  goal: `Take the rope to ${MAPS.highflange.name}`, board: 'take the train', note: 'Everybody’s in Big Cup, and now there’s a rope', say: 'That’s the rope. They’re waiting for it.', shop: ['It’s in the lake. Most things are.', 'It was up to the door in April, that lake.', 'That cloud came in April. It hasn’t moved.'],
};
// The five islands on Hal's line, in the order the train comes to them: on the front of Wren's list and of the timetable (kit.js). Hers, by the part of the story that brings you there; what was never written down stays blank.
export const STOPS = ['tutorial', 'highflange', 'bridges', 'wheelhouse', 'fourwinds'].map(id => MAPS[id]?.name ?? '');
