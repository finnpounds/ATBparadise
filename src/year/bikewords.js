// Every word of the first bike (firstbike.js, docs/first-bike.md): Dana, who keeps the bike shop on Harbour Street. The words are Claude's. No browser in here.
// Who made what and where is makers.js and partnames.js: check.mjs holds these lines to them.
export const RIDE = ['Ride what?', 'Hal: Dana’s been hoping somebody would ask.'];                       // said to Hal, on the platform, and then to Dana
export const DANA = {
  shop: ['Ride what?', 'Dana: Say that again.'],
  sheet: ['Dana: I’ve been saving this one.'], pull: 'Pull off the sheet',
  off: ['Dana: There.', 'Dana: Old mountain bike. Twenty-six inch wheels, fat tires.', 'Dana: Road, dirt, grass, it doesn’t mind. It just wants to go out.'],
  // What it is, a part at a time, and the picture goes to each.
  parts: ['Dana: It’s an Amble, from Spindle Creek. They started in a red barn.', 'Dana: Tires from The Big Ring. They take longer over the name than the tire.', 'Dana: Saddle’s from Loch Ring. It hurts for four hundred miles, and then never again.'],
  met: ['And it all fits together?', 'Dana: You’d think they’d met.'],
  sit: ['Dana: Now. How do you like to sit?', 'I don’t mind.', 'Dana: You will.'],
  bars: { 'nitto-b352-albatross': 'Dana: The Pelican. You sit up and see things.', 'nitto-b353-bosco': 'Dana: The Grove. Higher still. It’s an armchair.', 'nitto-randonneur': 'Dana: The Long Way. You get down low, for when there’s more road than day.', 'crust-towel-rack': 'Dana: The Coat Hanger. Low as well, but wide, so it steers in the dirt.' },
  keep: { bars: 'Those ones', rings: 'That one', lever: 'Those ones' }, sat: ['Dana: Good. You looked at them the longest.'],
  gears: ['Dana: It came with three rings. You can have one, if you’d rather.'],
  rings: { '3x': 'Dana: Three rings. The little one’s for a hill you haven’t met yet.', '1x': 'Dana: One ring, and a back one like a dinner plate. That’s your hills.' },
  levers: ['Dana: Last thing. Do you want it to click?'],
  lever: { friction: 'Dana: These don’t click. You feel for the gear.', index: 'Dana: These click. One click, one gear.' },
  try: { friction: ['Dana: Push it till it goes quiet.'], index: ['Dana: Go on. Click it.'] },
  push: { friction: 'Push the lever till it goes quiet', index: 'Click through three gears' }, near: 'Dana: Hear it rattle? A bit more.',
  which: { friction: ['What gear is that?', 'Dana: It doesn’t know. You do.'], index: ['What gear is that?', 'Dana: The one after the last one.'] },
  quiet: { friction: ['I don’t hear anything.', 'Dana: That’s it. That’s the sound.'], index: ['It’s very sure of itself.', 'Dana: Isn’t it lovely?'] },
  more: ['Can I do it again?', 'Dana: All the way to the lamps, if you like.', 'Dana: There’s a headlamp in your bag. It gets dark early.'],
  owe: ['What do I owe you?', 'Dana: Come back and tell me how it went.', 'Dana: Wren had one just like it. It always came back wet.'],
  // Afterwards, by the shop, on the evening that is yours and the day after.
  told: ['It’s very quiet.', 'Dana: ISN’T it?', 'Dana: Take a bell. Pim rides in the middle.'], fit: 'have the bell put on', rung: 'Dana: Go on. Ring it.', after: ['Dana: Go on, then. It doesn’t like standing about.'], take: 'tell Dana how it went', again: 'talk to Dana',
  hobday: ['Dana: You want to meet Hobday. Harbour Street, with a clock in pieces.'],      // only where Hobday is about (sidelist.js)
};
// On the way to the lamps: what is different about yours, a button at a time.
export const LEARN = {
  feel: { 'nitto-b352-albatross': 'I can see everything from up here.', 'nitto-b353-bosco': 'I should have brought a cup of tea.', 'nitto-randonneur': 'The road’s a lot closer.', 'crust-towel-rack': 'I’ve got very wide.' },
  friction: { up: 'A harder gear. Hold it to go on through them', down: 'And an easier one. No clicks, so listen for it' },
  index: { up: 'A harder gear. One click each', down: 'And an easier one' },
  rings: 'The front rings: small for hills, big for the flat', stand: 'Stand up on the pedals',
};
// And then the year (dana.js): a parcel an island, and the same question.
export const DANA_POST = {
  title: 'A parcel from Dana', where: 'It’s by the road, where you set out', open: 'open the parcel', fold: 'Fold it up', put: 'put it on', either: 'Put it on now, or keep it with your parts.', kept: 'It’s with your parts.',
  notes: {
    wheelhouse: ['Teeth, for the snow.', 'How do you like to sit?'], highflange: ['For the ball on a string.', 'Is it the bars?'],
    bridges: ['Fill this before you go.', 'Is it the saddle?'], fourwinds: ['It’s dark by seven.', 'You must know by now.'],
  },
  think: { wheelhouse: 'I still don’t mind.', highflange: 'What ball on a string?', bridges: 'I moved the saddle once. I moved it back.', fourwinds: 'I might, actually.' },
  on: { wheelhouse: 'They’ve got a lot of teeth.', highflange: 'It’s the right size for something.', bridges: 'It sloshes.', fourwinds: 'That’s a proper lamp.' },
  // Two Octobers on, by the start of the race (homeward.js).
  end: ['Dana: Well? How do you like to sit?'], told: ['Dana: I SAID you would.'], moved: 'Not how I started.',
};
// How you like to sit, by the bars that are on your bike by then.
export const SITS = { 'nitto-b352-albatross': 'Up. So I can see things.', 'nitto-b353-bosco': 'Like it’s an armchair.', 'nitto-randonneur': 'Low down. I like the road there.', 'crust-towel-rack': 'Low and wide.', other: 'Like this. Exactly like this.' };
// What anybody says of what you have changed since she gave it you, by what it is; once each.
export const NOTICED = {
  frame: 'That’s a whole other bike.', bars: 'New bars? You look like somebody else.', tyres: 'New tires. I heard you coming.', saddle: 'You’ve changed the saddle. You’re smiling.', paint: 'It was another color last time.', light: 'I saw that lamp from the hill.',
  rims: 'Those wheels are new. They’re still round.', cargo: 'What are you going to carry?', bell: 'Is that a bell? Ring it.', stembag: 'What’s in the little bag?', bottle: 'You’ve got a drink with you. Clever.', grips: 'New grips. Can I hold them?',
  pedals: 'Those are good pedals. Look at them.', cranks: 'Shiny.', brakes: 'New brakes? I’ll stand here, then.', shifters: 'It sounds different.', fork: 'Your front end’s new.', rack: 'You could carry a goat on that.', seatbag: 'What’s in the bag?', framebag: 'Is that where the sandwiches go?',
};
// Wren, on the last night, riding beside you (before.js): she had one just like it. n: how many things you have changed.
export const HERS = { same: ['Wren: I had one just like that.', 'Dana said it always came back wet.', 'Wren: Did yours?', 'Every time.'], other: ['Wren: I had one just like that.', 'Not any more. I’ve changed a few things.', 'Wren: Did it hurt?', 'Only the first one.'] };
