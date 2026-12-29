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
  sit: ['Dana: And how do you like to sit?', 'I don’t mind.', 'Dana: You will.'],
  bars: { 'nitto-b352-albatross': 'Dana: Tsuru’s Pelican. You sit up and see things.', 'answer-hyperlite': 'Dana: The Feathertube. You get there first. Nobody’s there.', 'velo-orange-klunker': 'Dana: The Clunk Bar. For going down hills on purpose.' }, keep: 'Those ones',
  inch: ['Dana: One inch across, all of them. It’s the only thing anybody ever agreed on.'],
  lever: ['Dana: And that’s a Harukaze. They made the best ones, and went under.', 'Dana: Push it till it goes quiet.', 'What gear is that?', 'Dana: It doesn’t know. You do.'], push: 'Push the lever till it goes quiet', near: 'Dana: Hear it rattle? A bit more.',
  quiet: ['I don’t hear anything.', 'Dana: That’s it. That’s the sound.'], more: ['Can I do it again?', 'Dana: All the way to the lamps, if you like.'],
  owe: ['What do I owe you?', 'Dana: Come back and tell me how it went.', 'Dana: Wren had one just like it. It always came back wet.'],
  // Afterwards, by the shop, on the evening that is yours and the day after.
told: ['It’s very quiet.', 'Dana: ISN’T it?'], after: ['Dana: Go on, then. It doesn’t like standing about.'], take: 'tell Dana how it went', again: 'talk to Dana',
  hobday: ['Dana: You want to meet Hobday. Harbour Street, with a clock in pieces.'],      // only where Hobday is about (sidelist.js)
};
