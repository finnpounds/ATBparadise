// The words of March on High Flange (march.js), two months early for the fair; and the five islands' names. Beside words.js, as lowwords.js is.
import { MAPS } from '../maps.js';

export const MARCH = {
  what: ['What happened here?', 'Wim: That goes on top.', 'Wim: No ball, no fair.'], look: 'Look in the puddle', there: ['It’s still up, in there.', 'Wim: That’s September.', 'Wim: It fell in November. I was sat here.'],
  who: ['Did Wren come here?', 'Wim: Every May. She never missed one.', 'It’s March.', 'Wim: Then you’re early.'], when: ['When does it go back up?', 'Wim: May. It takes a lot of us.', 'I’ll help you fix it.'],
  blank: ['Dee: What’s on the list for here?'], list: 'Look at the list', off: ['It’s blank.', 'Dee: Then it’s a day off.', 'When’s my train?', 'Mo: TEN PAST FOUR!'],
  key: ['Dee: Hand it over.', 'Hand what over?', 'Dee: The hex key. It’s in your hand.'], give: 'Hand over the hex key', rule: ['Dee: You get it back at four.'],
  link: ['That lift’s got a bad link in it.', 'Mo: That’s just how it goes.'], disc: ['Mo: Throw it at the chains.', 'What happens if it goes in?', 'Mo: It goes IN.'], throw: 'Throw it',
  miss: ['Mo: That’s a good tree. Everybody hits that one.', 'Mo: Closer’s allowed.', 'Mo: Again!'], in: ['Mo: You’re smiling.', 'I’m squinting.'],
  ball: ['One of the balls in there is bad. Hear it?', 'Dee: No.', 'Dee: Sit down.'], lean: 'Lean', stop: ['How do I stop?', 'Dee: It gets flat.'], grass: 'Dee: That’s the grass.',
  late: ['Dee: Ten to four.', 'It can’t be.'],
  mended: ['Wim: What did you mend?', 'Nothing.'], four: ['Four?', 'Wim: You kept looking at the ball.'], card: '4', back: ['Dee: Here. Your key.', 'I forgot you had it.'], train: ['Was that my train?', 'Mo: There’s always another.'],
  goal: 'Ring Hal from the station', at: 'use the phone', note: 'She isn’t here till May', say: 'Hal will want to know.',
  hello: ['Hal: Station.', 'She only comes in May.', 'Hal: Hold on. Somebody wants you.'],
  pim: ['Pim: There aren’t any puddles at HOME!', 'Pim: You fix a thing, and the puddle by it dries up.', 'Pim: There’s ONE. It’s on your list.'], saturday: ['Pim: Are you ever here on a Saturday?', 'When the list’s done.', 'Pim: Wren said that.'], so: ['Hal: Come home. We’ll look.'],
  home: { goal: 'Take the train home', take: 'take the train', note: 'There’s one puddle left', say: 'One puddle left, and it’s on your list.' },
  come: { goal: 'Ride over to Big Cup', note: 'It’s the big wooden cup you can see from the platform', say: 'It’s quiet here.', doing: 'Hal sent you on here' },
  east: { goal: 'Meet Mo at Chains', note: 'East, in the woods. There’s no hurry' }, up: { goal: 'Meet Dee at Topmount', note: 'The Summit Chair goes all the way up, and takes bikes', say: 'Dee’s up at the top. There’s a chair.' }, day: 'A day off. The hex key is with Dee till four',
  stand: ['Dee: Now stand up.', 'On this?', 'Dee: Further down. It’s not so steep.'],
  doing: 'A day off, done. The ball wants a lot of people, in May', shop: ['No ball, no fair. Two months to go.', 'The ball came down in November. I thought it was the door.'], book: 'So far: you come home the way you went, never catch your own eye, and a puddle dries up once what’s by it is mended',
};
// May on Old Chainstay, with the lake full (lake.js): Casper's two lines are July's as well.
export const LAKE = {
  title: 'May', full: 'That’s a lot of lake.', out: 'Out along the plank',
  luck: ['Any luck?', 'Casper: Any minute.'], ask: ['The fair needs a long rope.', 'Casper: End of the pier.', 'Zelda: It’s the LONGEST!'],
  hers: ['Zelda: That’s Wren’s! She swims out to the end of it and back!', 'When?', 'Zelda: After the fair! Every year!', 'We need it for the ball.'], take: 'Pick up the rope', haul: 'Haul it in',
  plane: ['Linnet: Is this lake always here?', 'Zelda: It’s never been anywhere ELSE!'], cloud: ['Linnet: And that?', 'Zelda: That’s TOPCAP! It’s a whole TOWN!'], cork: 'There’s a W cut in it.',
  goal: `Take the rope to ${MAPS.highflange.name}`, board: 'take the train', note: 'Everybody’s in Big Cup, and now there’s a rope', say: 'That’s the rope. No rush. They can’t start without it.', shop: ['It’s in the lake. Most things are.', 'It was up to the door in April, that lake.', 'That cloud came in April. It hasn’t moved.'],
};
// The five islands on Hal's line, in the order the train comes to them: on the front of Wren's list and of the timetable (kit.js). Hers, by the part of the story that brings you there; what was never written down stays blank.
export const STOPS = ['tutorial', 'highflange', 'bridges', 'wheelhouse', 'fourwinds'].map(id => MAPS[id]?.name ?? '');
// The two things that day that are for nobody but you (dayoff.js).
export const DAYOFF = {
  spare: ['Dee: Now you’ve got an empty hand.', 'Dee: Here. Have my spare.'], take: 'Take the kendama',
  tricks: { big: 'Big cup', small: 'Small cup', base: 'Base cup', spike: 'Spike' },
  how: {
    big: { pad: '<b>✕</b>Pull it up into the big cup', keys: '<b>Space</b>Pull it up into the big cup', touch: '<b>Toss</b>Pull it up into the big cup' },
    small: { pad: '<b>Stick left</b>Hold it, then ✕', keys: '<b>A</b>Hold it, then Space', touch: '<b>Stick left</b>Hold it, then Toss' },
    base: { pad: '<b>Stick forward</b>Hold it, then ✕', keys: '<b>W</b>Hold it, then Space', touch: '<b>Stick up</b>Hold it, then Toss' },
    spike: { pad: '<b>Stick back</b>Hold it, then ✕', keys: '<b>S</b>Hold it, then Space', touch: '<b>Stick down</b>Hold it, then Toss' },
  },
  got: { big: 'Dee: That’s one!', small: 'Mo: The LITTLE one!', base: 'Dee: And the bottom.', spike: 'Mo: On the SPIKE!' }, near: 'Dee: Close enough.',
  keep: ['Dee: Keep it. I like the one with the bad string.', 'Mo: Chains next! I’ve got discs!'],
  ken: { pad: 'The kendama is yours. On foot, hold R1 for it.', keys: 'The kendama is yours. On foot, hold X for it.', touch: 'The kendama is yours. It’s in your bag.' },
  chalk: 'Stop at the chalk', push: { pad: '<b>✕</b>Push', keys: '<b>Space</b>Push', touch: '<b>Hop</b>Push' }, lean: { pad: '<b>Left stick</b>Lean', keys: '<b>A D</b>Lean', touch: '<b>Stick</b>Lean' },
  foot: { pad: '<b>□</b>Hold it: a foot down, and stop at the chalk', keys: '<b>S</b>Hold it: a foot down, and stop at the chalk', touch: '<b>Brake</b>Hold it: a foot down, and stop at the chalk' },
  over: ['Dee: That was the chalk.', 'Dee: Foot down sooner.', 'Dee: It gets flat in the end.'], stopped: 'Dee: That’s stopping.',
  after: 'Dee: Now from higher up.', follow: 'Follow Dee down', tuck: { pad: '<b>L2</b>Tuck, and it goes faster', keys: '<b>W</b>Tuck, and it goes faster', touch: '<b>Stick up</b>Tuck, and it goes faster' }, slow: { pad: '<b>□</b>Foot down for the tight bend', keys: '<b>S</b>Foot down for the tight bend', touch: '<b>Brake</b>Foot down for the tight bend' }, way: ['Dee: Lean, and wait for it!', 'Dee: Foot down! Tight one!', 'Dee: Now let it go!'],
  again: 'Dee: Again?', ask: 'Again?', picks: ['Once more', 'What time is it?'], yours: ['Dee: The board’s yours. I’ve got six.'],
  board: { pad: 'The longboard is yours. On foot, hold R1 for it, anywhere paved.', keys: 'The longboard is yours. On foot, hold X for it, anywhere paved.', touch: 'The longboard is yours. It’s in your bag, for anywhere paved.' },
  missed: { cups: { title: 'Dee has a spare kendama', note: 'Dee is in the square at Big Cup', take: 'talk to Dee' }, stood: { title: 'Stand up on a longboard', note: 'Dee is by the wheel at Topmount, with a board for you', take: 'talk to Dee' } },
};
