// The words of the day the rain is let out (topcap.js): Old Chainstay's dry lake in September, the town in the sky, and the lake coming back. All of them are Claude's.
import { MAPS } from '../maps.js';

export const SKY = {
  title: 'September',
  ask: ['Linnet: There’s a gap in that. Since yesterday.', 'That was me.', 'Linnet: It’s been raining in there since April.', 'Can we get in?'],
  stuck: ['Linnet: I can’t. I’m stuck.', 'Is that all?'], dig: 'Dig out the wheel', free: ['Linnet: You fly it. I get airsick.', 'You’re a pilot.', 'Linnet: I look straight ahead.'], chute: ['Linnet: Parachute’s under the seat.', 'What for?', 'Linnet: Getting home.'],
  goal: 'Fly the seaplane up to Topcap', note: 'Straight ahead, up, and in through the gap in the cloud', take: 'fly Linnet’s plane', gate: 'In through the gap in the cloud', land: 'Land on Topcap', slow: 'There’s a runway. Slow down, and down.', back: 'Back by the seaplane. Try that again.',
  philo: ['Philo: You’re dry.', 'Everybody is.', 'Philo: Everybody who?'], since: ['It hasn’t rained down there since April.', 'Philo: It hasn’t stopped.'],
  valve: ['What does that do?', 'Philo: Lets it out. It takes two.', 'How many of you are there?', 'Philo: Everybody else went in. It’s raining.'], bar: 'Take the other end', push: 'Push',
  stopped: ['Philo: What’s that?', 'That’s the sun.'], where: ['Philo: Where’s it all going?', 'Down.'], how: ['How do I get down?', 'Philo: Same way.'], jump: 'Jump',
  fall: 'It’s raining.', down: 'Down to the lake',
  wet: ['Linnet: You got it on my plane.'], floats: ['Linnet: Oh!', 'Linnet: She’s FLOATING!'], luck: ['Any luck?', 'Casper: Any minute.'], under: ['She said she’d be here when it rained.', 'She’s right under that. A year down.'],
  say: 'Augusta said to tell it to come. It’s on its way.', on: { goal: `Take the train to ${MAPS.fourwinds?.name ?? 'The Big Ring'}`, take: 'take the train' }, later: 'The lake’s back. All of it',
  shop: ['It’s coming in at the windows. Isn’t it lovely?', 'I’ve sold every umbrella. I had one.'],
};
