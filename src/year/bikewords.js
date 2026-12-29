// Every word of the first bike (firstbike.js, docs/first-bike.md): Dana, who keeps the bike shop on Harbour Street. The words are Claude's. No browser in here.
// Who made what and where is makers.js and partnames.js: check.mjs holds these lines to them.
export const RIDE = ['Ride what?', 'Hal: Dana’s been hoping somebody would ask.'];                       // said to Hal, on the platform, and then to Dana
export const DANA = {
  shop: ['Ride what?', 'Dana: Say that again.'],
  sheet: ['Dana: I’ve been saving this one.'], pull: 'Pull off the sheet',
  // What it is, a part at a time, and the picture goes to each.
  parts: ['Dana: It’s an Amble, from Spindle Creek. They started in a red barn.', 'Dana: Tires from The Big Ring. They take longer over the name than the tire.', 'Dana: Saddle’s from Loch Ring. It hurts for four hundred miles, and then never again.'],
  met: ['And it all fits together?', 'Dana: You’d think they’d met.'],
  air: ['Dana: It’s been stood a while. Give it some air.'], pump: 'Hold to pump, and let go in the green', hard: 'Dana: Too hard. You’d feel every pebble.', soft: ['Dana: Lovely. Now it floats.'],
  sit: ['Dana: Now. How do you like to sit?', 'I don’t mind.', 'Dana: You will.'],
  bars: { 'nitto-b352-albatross': 'Dana: The Pelican. You sit up and see things.', 'nitto-b353-bosco': 'Dana: The Grove. It’s an armchair.', 'nitto-randonneur': 'Dana: The Long Way. Drops, for when there’s more road than day.', 'crust-towel-rack': 'Dana: The Coat Hanger. Drops, for dirt. It’s as wide as it looks.' },
  keep: { bars: 'Those ones', rings: 'That one', lever: 'Those ones' }, sat: ['Dana: Good. You looked at them the longest.'],
  gears: ['Dana: It came with three rings. You can have one, if you’d rather.'],
  rings: { '3x': 'Dana: Three rings. A gear for everything, and some for nothing.', '1x': 'Dana: One ring. Less to go wrong, less to think about.' },
  levers: ['Dana: Last thing. Do you want it to click?'],
  lever: { friction: 'Dana: These don’t click. You feel for the gear.', index: 'Dana: These click. One click, one gear.' },
  try: { friction: ['Dana: Push it till it goes quiet.'], index: ['Dana: Go on. Click it.'] },
  push: { friction: 'Push the lever till it goes quiet', index: 'Click through three gears' }, near: 'Dana: Hear it rattle? A bit more.',
  which: { friction: ['What gear is that?', 'Dana: It doesn’t know. You do.'], index: ['What gear is that?', 'Dana: The one after the last one.'] },
  quiet: { friction: ['I don’t hear anything.', 'Dana: That’s it. That’s the sound.'], index: ['It’s very sure of itself.', 'Dana: Isn’t it lovely?'] },
  more: ['Can I do it again?', 'Dana: All the way to the lamps, if you like.'],
  owe: ['What do I owe you?', 'Dana: Come back and tell me how it went.', 'Dana: Wren had one just like it. It always came back wet.'],
  // Afterwards, by the shop, on the evening that is yours and the day after.
  told: ['It’s very quiet.', 'Dana: ISN’T it?'], after: ['Dana: Go on, then. It doesn’t like standing about.'], take: 'tell Dana how it went', again: 'talk to Dana',
  hobday: ['Dana: You want to meet Hobday. Harbour Street, with a clock in pieces.'],      // only where Hobday is about (sidelist.js)
};
// On the way to the lamps: what is different about yours, a button at a time.
export const LEARN = {
  friction: { up: 'A harder gear. Hold it to go on through them', down: 'And an easier one. No clicks, so listen for it' },
  index: { up: 'A harder gear. One click each', down: 'And an easier one' },
  rings: 'The front rings: small for hills, big for the flat', stand: 'Stand up on the pedals',
};
