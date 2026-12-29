// The words of Story mode's two early visits (hobby.js, ten.js): a November day on High Flange with nothing to mend, and ten minutes on Old Chainstay's lake in January. Beside words.js, as lowwords.js is.
import { MAPS } from '../maps.js';

export const NOVEMBER = {
  change: [`This isn’t ${MAPS.wheelhouse?.name ?? 'Wrenchberg'}.`, 'Dee: You change here. It goes at ten past four.', 'That’s six hours.', 'Mo: I KNOW.'],
  blank: ['Dee: What’s on the list for here?'], look: 'Look at the list', off: ['It’s blank.', 'Dee: Then it’s a day off.'],
  noise: ['What’s that noise?', 'Wim: The ball. It goes on top.', 'Has anybody looked at it?', 'Wim: Everybody looks at it.'],
  key: ['Dee: Hand it over.', 'Hand what over?', 'Dee: The hex key. It’s in your hand.'], give: 'Hand over the hex key', rule: ['Dee: You get it back at four.'],
  link: ['That lift’s got a bad link in it.', 'Mo: That’s just how it goes.'], disc: ['Mo: Throw it at the chains.', 'What happens if it goes in?', 'Mo: It goes IN.'], throw: 'Throw it',
  miss: ['Mo: That’s a good tree. Everybody hits that one.', 'Mo: Closer’s allowed.', 'Mo: Again!'], in: ['Mo: You’re smiling.', 'I’m squinting.'],
  ball: ['One of the balls in there is bad. Hear it?', 'Dee: No.', 'Dee: Sit down.'], lean: 'Lean', stop: ['How do I stop?', 'Dee: It gets flat.'], grass: 'Dee: That’s the grass.',
  late: ['Dee: Again?', 'What time is it?', 'Dee: Ten to four.', 'It can’t be.'],
  mended: ['Wim: What did you mend?', 'Nothing.'], four: ['Four?', 'Wim: You kept looking at the ball.'], card: '4', back: ['Dee: Here. Your key.', 'I forgot you had it.'],
  wind: ['Does it always do that?', 'Wim: Only when it’s windy.'],
};
export const TEN = {
  early: [`Conductor: ${MAPS.bridges?.name ?? 'Old Chainstay'}. We’re early. Ten minutes.`, 'What’s there to see?', 'Conductor: The lake.'], out: 'Out on the ice',
  luck: ['Any luck?', 'Casper: Any minute.'], deep: ['How deep is it?', 'Casper: Thirteen feet. Always has been.'], look: 'Look down the hole',
  fish: ['Casper.', 'Casper: Shh. He’ll hear you.'], who: ['He’s gone.', 'Casper: Who has?'],
  horn: ['Casper: That’s you.', 'I’ll come back when it’s warm.', 'Casper: It’ll be here.'],
};
// The five islands on Hal's line, in the order the train comes to them: on the front of Wren's list and of the timetable (kit.js). Hers, by the part of the story that brings you there; what was never written down stays blank.
export const STOPS = ['tutorial', 'highflange', 'bridges', 'wheelhouse', 'fourwinds'].map(id => MAPS[id]?.name ?? '');
