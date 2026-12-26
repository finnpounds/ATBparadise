// The locals, as plain data (Finn, 2026-12-21: "an exploration-focused story ... if you made your way to an area, if the people
// there had quests and things that ... pointed you to nice things to do in that area, or cool things that are hidden, or ...
// this shop specializes in old crank sets ... or this person has an awesome collection of this or that"). locals.js runs them.
//
// Each map but the starting island is split into areas, and each area has somebody who lives there:
//   id, name   the area, as its passport stamp says it            who     the local's name
//   at         the place they stand by (a ref, see below)         hi      what they say when you first meet
//   known      said instead of hi once an order of the map's story chapter is done, for somebody who is in it
//   leads      three places they send you, one at a time          bye     what they say when they stamp your passport
//   show       what they collect, set out beside them, if they do: { title, slot, ids } (a board of parts) or { title, bikes } (presets)
// A lead: { go: the goal, say: what they say, ok: what you find there, at: where }, reached by riding or walking there. Also:
//   hide: a curio (curioMesh in localMesh.js) hidden off the trail near `at`: get within a few metres of it to find it
//   back: at is a workshop, whose back room (BACKROOMS) is open to you from then on
//   act:  something to do there instead of a place to reach (an id of awards.js ACTS), `n` times
// Refs: shop:, sight:, table:, trail: (its middle), camp:n, fire: (a hangout by name), summit:n, canoe:, bothy:, launch:, lift: (its
// top), bridge:, angler:n, course:, local: (another area's local), store, bar, dominoes, at:x,z,r (a spot with no name in the world's lists).
//
// People's names must not clash with the riders', the people by the sprints or the porches' (check.mjs looks).

// What a specialist keeps out the back. fits(part, slot); colours: true takes the coloured versions of parts too.
export const BACKROOMS = {
  cranks: { name: 'Old cranksets', slots: ['cranks', 'rings'], fits: p => p.year < 2000 || p.year == null },
  loud: { name: 'Hubs you can hear coming', slots: ['hubs'], fits: p => p.loud >= 0.8 },
  friction: { name: 'Shifters that don\'t click', slots: ['shifters'], fits: p => p.friction },
  leather: { name: 'Leather saddles, broken in', slots: ['saddle'], fits: p => /brooks|anatomica|berthoud|marco/.test(p.id) },
  fixed: { name: 'Track and single-speed', slots: ['cassette', 'hubs', 'cranks', 'rearMech'], fits: p => p.kind === 'fixed' || p.kind === 'cog' || p.kind === 'tensioner' || /track|eno|flip-flop|acs|dicta/.test(p.id) },
  cantis: { name: 'Cantilevers', slots: ['brakes', 'levers'], fits: (p, slot) => slot === 'brakes' ? p.type === 'canti' : p.year < 1995 || /paul/.test(p.id) },
  bars: { name: 'Odd handlebars', slots: ['bars'], fits: p => p.type !== 'drop' },
  drops: { name: 'Drop bars and bar-ends', slots: ['bars', 'shifters', 'levers'], fits: (p, slot) => slot === 'shifters' ? p.type === 'barend' : p.type === 'drop' || p.type === 'road' },
  bells: { name: 'Bells and lamps', slots: ['bell', 'tail', 'light'], fits: () => true },
  bags: { name: 'Bags, racks and baskets', slots: ['cargo'], fits: () => true },
  purple: { name: 'Purple anodised everything', slots: ['hubs', 'headset', 'brakes', 'levers', 'ringBolts', 'crankCaps', 'collar', 'skewers', 'nipples', 'pedals', 'rings'], fits: p => /purple|violet/i.test(p.finish ?? ''), colours: true },
  gold: { name: 'Gold anodised everything', slots: ['hubs', 'headset', 'brakes', 'levers', 'ringBolts', 'crankCaps', 'collar', 'skewers', 'nipples', 'pedals', 'rings'], fits: p => /gold/i.test(p.finish ?? ''), colours: true },
  suntour: { name: 'Nothing but SunTour', slots: ['cranks', 'frontMech', 'rearMech', 'cassette', 'shifters', 'brakes', 'levers', 'pedals', 'hubs'], fits: p => p.brand === 'SunTour' },
  xtr: { name: 'XTR and XT, before 2000', slots: ['cranks', 'frontMech', 'rearMech', 'cassette', 'shifters', 'brakes', 'levers', 'hubs', 'pedals'], fits: p => p.brand === 'Shimano' && p.year < 2000 && /xt|7\d7|m730|m950/.test(p.id) },
  japan: { name: 'Made in Japan', slots: ['bars', 'stem', 'pedals', 'cranks', 'bell', 'brakes', 'levers', 'cassette'], fits: p => /^(Nitto|MKS|Sugino|Crane|Dia-Compe|Fairweather)$/.test(p.brand) },
  italy: { name: 'Italian leather, French alloy', slots: ['saddle', 'tyres', 'brakes', 'rings', 'rims', 'headset'], fits: p => /^(Selle|Vittoria|Mafac|Stronglight|Mavic)/.test(p.brand) },
  tan: { name: 'Supple tyres', slots: ['tyres'], fits: p => /^(Rene Herse|Ultradynamico|Panaracer|Teravail|Vittoria)$/.test(p.brand), colours: true },
  paul: { name: 'Small American machine shops', slots: ['brakes', 'levers', 'hubs', 'rearMech', 'cranks', 'stem', 'headset', 'skewers', 'collar'], fits: p => /^(Paul|White Ind|Chris King|Phil Wood|Cook Bros|Ringl|Syncros)/.test(p.brand) },
  winter: { name: 'Studs and fat rubber', slots: ['tyres', 'rims'], fits: p => p.winter },
};

const L = (go, say, ok, at, more = {}) => ({ go, say, ok, at, ...more });

import { MAPS } from './maps.js';

export const LOCALS = {
  fourwinds: [
    { id: 'hollis', name: 'Hollis Square', who: 'Professor Lim', at: 'sight:The Founder on his High Wheel',
      hi: `You'll be the new one with the old bike. I teach history up at the college, or I did. Everyone rides through this town and nobody looks at it. Do three things for me and I'll stamp that passport.`,
      known: `You've seen the inside of our clock, which is more than the college can say. But everyone rides through this town and nobody looks at it. Do three things for me and I'll stamp that passport.`,
      leads: [
        L('Find the Common Fountain', `Start with the water. The Common has a fountain older than the college, and everybody rides straight past it.`, `The Common Fountain. Cold, loud and older than the college.`, 'sight:The Common Fountain'),
        L('Find the garden gnome in the woods past the Mossy Ring', `Now a scandal. A gnome was taken off the Dean's lawn in 1987. Word is it's living rough in the woods west of here, by the fire they call the Mossy Ring.`, `One garden gnome, moss to the knees. He looks happier here than on a lawn.`, 'fire:Mossy Ring', { hide: 'gnome' }),
        L('Sit on the Reading Bench', `He can stay lost. Last one: the Reading Bench, east along Garden Street. I wrote half a book on it. The wrong half, as it turned out.`, `The Reading Bench. Somebody has carved a chainring into the arm.`, 'sight:The Reading Bench'),
      ],
      bye: `The gnome, too! I shall tell the Dean nothing. Here: that's Hollis Square, stamped.` },
    { id: 'alm', name: 'The Nordkette', who: 'Resi', at: 'shop:Alm Bike Station',
      hi: `Grüss dich! You came up the hill, so you get coffee before talk. I've lived on this alm all my life and I still find new places. I'll send you to three.`,
      show: { title: `Resi's cowbells and bike bells`, slot: 'bell', ids: ['crane-suzu-riten', 'crane-karen', 'crane-e-ne', 'spurcycle-bell', 'knog-oi', 'mirrycle-incredibell'] },
      leads: [
        L('Find the shrine above the Alm', `There's a wayside shrine just up from here. My grandmother lit the lamp every evening. Now it's me, when I remember.`, `The Alm Wayside Shrine. The lamp is lit.`, 'sight:The Alm Wayside Shrine'),
        L('Find the Grünsee Hut and see its back room', `Old Toni keeps a shed by the Grünsee. It isn't on any map and Toni likes that. Toni has hubs you can hear from the next valley. Say Resi sent you.`, `The Grünsee Hut. Toni nods, and opens the door to the back room.`, 'shop:Grünsee Hut', { back: 'loud' }),
        L('Eat at the Marmots\' Table', `One more, and bring lunch. East along the hill there's a table where the marmots have learnt what a sandwich is.`, `The Marmots' Table. Something small whistles at you from a rock.`, `sight:The Marmots' Table`),
      ],
      bye: `So. Now you know the Alm better than the tourists. Here's the stamp, it has an edelweiss on it.` },
    { id: 'momiji', name: 'Momiji', who: 'Aiko', at: 'shop:Momiji Corners Store',
      hi: `Welcome. Slowly, slowly, the maples aren't going anywhere. People ride through Momiji in ten minutes. I would like you to take longer.`,
      leads: [
        L('Ride the gates to the Fox Shrine', `Ride Fox Shrine Trail, under all nine gates, up to the shrine itself. Ring nothing, touch nothing, bow a little.`, `The Fox Shrine. Two stone foxes, one of them with a bottle cap in its paw.`, 'sight:The Fox Shrine'),
        L('Find the Kasumi Tea House and see its back room', `There's a tea house above Kasumi Lake that doesn't advertise. Mr. Oda mends saddles there and keeps parts from home: Nitto, Sugino, MKS. Say my name.`, `The Kasumi Tea House. Tea first. Then Mr. Oda slides a screen aside: shelves of silver parts.`, 'shop:Kasumi Tea House', { back: 'japan' }),
        L('Catch a fish anywhere on the island', `You look calmer. Good. Now stand by the water until it lets you have a fish, and give it back.`, `One fish, caught and thanked.`, 'angler:2', { act: 'fishing' }),
      ],
      bye: `You took your time. That's all I ask of anybody. Hold still, the red ink runs.` },
    { id: 'slickrock', name: 'The Slickrock', who: 'Cruz', at: 'shop:Redrock Trading Post',
      hi: `Hey hey! Water? Everyone needs water. That rock out there is the best riding in the world and half of it nobody's found. Want in on some of it?`,
      show: { title: `Cruz's wall of odd bars`, slot: 'bars', ids: ['jones-loop-h-bar', 'surly-moloko', 'velo-orange-crazy', 'crust-towel-rack', 'magic-components-moth', 'nitto-b353-bosco', 'salsa-woodchipper', 'fairweather-b923-bullmoose'] },
      leads: [
        L('Find the disco ball near Coyote\'s Window', `Somebody left a disco ball out by Coyote's Window. At noon it throws lights all over the rock. I've never told anyone who. It was me. Go find it.`, `A disco ball on a stick, in the desert. It works, too.`, `sight:Coyote's Window`, { hide: 'disco' }),
        L('Find the Whaleback Shack and see its back room', `Way out east by the Whaleback there's a shack, and a fella called Dutch who sells crazy old parts out of it. Cranksets, mostly. Wouldn't sell me one. Might sell you one.`, `The Whaleback Shack. Dutch looks at your bike a long while and waves you round the back.`, 'shop:Whaleback Shack', { back: 'cranks' }),
        L('Soak in, or at least look at, the Hot Spring Tub', `You've earned a soak. There's a tub over west with the spring piped into it. Hop off and get in, clothes and all. Nobody minds.`, `The Hot Spring Tub, steaming away to itself.`, 'sight:The Hot Spring Tub'),
      ],
      bye: `Dutch let you round the back? Dutch never let ME round the back. Gimme that passport.` },
    { id: 'headlands', name: 'The Headlands', who: 'Marnie', at: 'shop:Driftwood Bait & Bike',
      hi: `Mind the step, it's rotten. Everything here is a bit rotten: it's the salt. You want to see the Headlands? See them my way.`,
      leads: [
        L('Watch for whales from Whale Watch', `North along the bluff there's a bench. Sit on it. If you see a spout you owe me a beer, and if you don't, you owe me a beer.`, `Whale Watch. Grey water, white tops, and just maybe a spout.`, 'sight:Whale Watch'),
        L('Find the Fog Ridge Lookout and see its back room', `Up in the redwoods, in the fog, there's a lookout that isn't on the map. Wendell's up there with every strange handlebar they ever made. Tell him the tide's going out. He'll know.`, `The Fog Ridge Lookout. "Tide's going out," you say. Wendell unlocks a door.`, 'shop:Fog Ridge Lookout', { back: 'bars' }),
        L('Climb to Point Hollis Light', `Then finish at the light. Point Hollis, right up the coast. My father kept it, and his mother before him.`, `Point Hollis Light. The door's shut, but the step is warm from the sun.`, 'sight:Point Hollis Light'),
      ],
      bye: `Told you: salt. Look at your chain. Here's the stamp, and wipe that down before you go home.` },
    { id: 'cays', name: 'The Cays', who: 'Celeste', at: `sight:The Rum Lantern`,
      hi: `You brought a bike over the bridge to a place with no hurry in it. I like that. There's not much on Mango Cay, but all of it's good.`,
      leads: [
        L('Find the flamingo on Mango Cay', `Desmond's flamingo has gone walkabout. Pink, plastic, one leg. It won't have got off the Cay. Have a look round by the bar.`, `There she is: one plastic flamingo, facing out to sea.`, `sight:Desmond's Bar`, { hide: 'flamingo' }),
        L('Have a drink or a coffee, anywhere', `She does that. Now you need to do nothing for five minutes. Get a coffee in you. That's the whole job.`, `Nothing done, and done well.`, `shop:Desmond's Beach Bar & Bikes`, { act: 'coffee' }),
        L('Find the Queen\'s Anchor', `One for the road: over the water on the Coast Road side is the Queen's Anchor. It's all they ever got back of her that wasn't on the beach.`, `The Queen's Anchor. Taller than you, and orange with rust.`, `sight:The Queen's Anchor`),
      ],
      bye: `See? Nothing on Mango Cay, and it took you all day. That's the stamp with the palm tree. Everybody likes that one.` },
  ],

  fells: [
    { id: 'northdam', name: 'North Reservation', who: 'Bev', at: 'shop:North Dam Kiosk',
      hi: `Forty years I've walked these woods and they still put me wrong now and then. Do three of my favourites and I'll stamp you for the north side.`,
      leads: [
        L('Ride the middle of the Reservoir Trail', `First the Reservoir Trail. Not fast. Stop halfway down and look at the water.`, `Halfway down the Reservoir Trail. The water goes on and on through the trees.`, 'trail:Reservoir Trail'),
        L('Find the rubber duck near the North water camp', `Now, somebody's hidden a duck by the camp on the north shore. Not a real one. A rubber one, big as a dog. I go and check on it.`, `A rubber duck the size of a dog, sat in the leaves.`, 'camp:0', { hide: 'duck' }),
        L('Find Long Pond Hut and see its back room', `You're good at this. West, by Long Pond, there's a hut that isn't signed. Sully's cousin runs it. Loudest hubs in Massachusetts.`, `Long Pond Hut. Something in the back is being spun, and it sounds like a hornet in a tin.`, 'shop:Long Pond Hut', { back: 'loud' }),
      ],
      bye: `And the duck's all right? Good. There: North Reservation.` },
    { id: 'eastwoods', name: 'East Woods', who: 'Marv', at: 'summit:2',
      hi: `Nobody comes over this side. Good. But you did, so I suppose I have to be nice. I know three things worth knowing.`,
      leads: [
        L('Find the East Woods Lean-to and see its back room', `One. There's a lean-to west of here with a fella in it who's got every crankset Shimano ever regretted. Look for smoke.`, `The East Woods Lean-to. Boxes and boxes of crank arms, most of them in pairs.`, 'shop:East Woods Lean-to', { back: 'cranks' }),
        L('Look in at the Hemlock Fire', `Two. North of here, in the hemlocks, there's a fire ring. Decent people. I don't talk to them, but they're decent.`, `The Hemlock Fire. Somebody has left kindling for the next person.`, 'fire:Hemlock Fire'),
        L('Find the television in the woods by the Lean-to', `Three. South, by the Lean-to fire, there's a television. In the woods. Nobody will say why.`, `A television, plugged into nothing. Something has nested in the back of it.`, 'fire:The Lean-to', { hide: 'tv' }),
      ],
      bye: `So now you know what I know. Don't go telling everyone. East Woods, stamped.` },
    { id: 'westgate', name: 'West Gate', who: 'Connie', at: 'shop:West Gate Stall',
      hi: `Ding ding! Sorry. Force of habit. Have you seen my bells? I've got all of them, I think. Go on, have a look, and then I'll give you some errands.`,
      show: { title: `Connie's bells`, slot: 'bell', ids: ['crane-suzu-riten', 'crane-karen', 'crane-e-ne', 'spurcycle-bell', 'knog-oi', 'mirrycle-incredibell'] },
      leads: [
        L('Look in at the Birch Ring', `There's a ring of birches just up the way with a fire in the middle. Best at dusk. Fine at any time.`, `The Birch Ring. White trunks all the way round, like a room.`, 'fire:Birch Ring'),
        L('Find Nanepashemet Hut and see its back room', `Then Nanepashemet Hut, up past the reservoir. It hides. Ask about shifters with no clicks in. He gets quite emotional.`, `Nanepashemet Hut. "Friction," says a voice from the back, "is just listening."`, 'shop:Nanepashemet Hut', { back: 'friction' }),
        L('Name a bird', `Lovely. Last one's for your ears: birds are just bells with legs. Stop somewhere quiet until you can name one.`, `One bird, by name.`, 'fire:Birch Ring', { act: 'birds' }),
      ],
      bye: `Ding! That's the sound the stamp makes. No? It should.` },
    { id: 'southdam', name: 'South Dam', who: 'Ezra', at: 'trail:South Dam Road',
      hi: `Morning. Or whatever it is. I look after the dam, and mostly it looks after itself, so I've time to talk. You like finding things?`,
      leads: [
        L('Find South Dam Shack and see its back room', `There's a shack right near here most people ride past. Bags, racks, baskets: if it carries something, she's got it.`, `South Dam Shack. Bags hang from the rafters like hams.`, 'shop:South Dam Shack', { back: 'bags' }),
        L('Paddle a canoe 650 ft', `Now get out on the water. The canoes are free. Two hundred yards will do, and don't stand up.`, `Two hundred yards, and dry.`, 'canoe:South Reservoir', { act: 'boat', n: 198 }),
        L('Look in at Owl Hollow', `Finish at Owl Hollow. You won't see the owl. The owl will see you.`, `Owl Hollow. You have the feeling of being looked at.`, 'fire:Owl Hollow'),
      ],
      bye: `Did it see you? It did. That's South Dam: one stamp.` },
  ],

  paradise: [
    { id: 'baldy', name: 'Old Baldy', who: 'Gretchen', at: 'shop:Summit Hut',
      hi: `You made it up! Did you ride or take the lift? Don't tell me. The view's the same. I know this mountain's three best secrets.`,
      leads: [
        L('Stand on Old Baldy\'s summit', `The hut isn't the top. Everybody thinks it is. The top's another minute up. Go and stand on it.`, `Old Baldy, the real top. The whole valley is laid out like a model.`, 'summit:0'),
        L('Find the trophy near the hilltop camp', `In 1994 somebody won the Baldy Downhill, got to the camp, and buried the evening. The trophy's still out there, just north of here.`, `The 1994 Baldy Downhill cup. There's rainwater in it, and a frog.`, 'camp:0', { hide: 'trophy' }),
        L('Look in at the Pine Knot Fire', `A frog! Good. Now go down to the Pine Knot Fire, in the trees by Roller Derby. There are people there who'll tell you I'm wrong about everything.`, `The Pine Knot Fire. Someone says Gretchen has never once taken the lift.`, 'fire:Pine Knot Fire'),
      ],
      bye: `They said that? Well. I've never once admitted it. Old Baldy, stamped.` },
    { id: 'mesa', name: 'The Mesa', who: 'Odell', at: 'shop:Mesa Trading Post',
      hi: `Sit, sit. Red dust gets in everything, you stop noticing. I trade a bit, I collect a bit. You see the board? Leather. Every one's been sat on by somebody interesting.`,
      show: { title: `Odell's saddles`, slot: 'saddle', ids: ['brooks-b17', 'brooks-b67', 'brooks-flyer', 'brooks-swift', 'selle-anatomica-x1', 'gilles-berthoud-aspin', 'selle-san-marco-rolls', 'selle-italia-turbo'] },
      leads: [
        L('Ride to the middle of Mesa Top', `First get up on the Mesa Top. It's flat as a table and you can see weather a day off.`, `Mesa Top. Flat, red and quiet.`, 'trail:Mesa Top'),
        L('Find the stone head near the west mesa', `Out on the western rim there's a stone head. I didn't put it there. I asked the others. They didn't put it there.`, `A stone head, looking west. It doesn't say anything either.`, 'summit:3', { hide: 'moai' }),
        L('Ask at the Dirt Lab Container about its back room', `Down in the flats, the Dirt Lab. They look like kids with shovels, but ask to see out the back: purple anodised everything. My eyes hurt for a week.`, `The Dirt Lab Container. The back half of it glows purple.`, 'shop:Dirt Lab Container', { back: 'purple' }),
      ],
      bye: `Purple, eh? I told you. Here, a nice brown stamp to rest your eyes on.` },
    { id: 'lake', name: 'Bluebird Lake', who: 'Winnie', at: 'shop:Lakeside Kiosk',
      hi: `Hello love! Ice cream's off, the freezer died in June. But the lake's still on. Shall I tell you where to go?`,
      known: `Hello love! You're the one going about mending things. I heard you from here. Shall I tell you where to go?`,
      leads: [
        L('Find Heron Island Boathouse and see its back room', `Ride the causeway to Heron Island. There's a boathouse tucked in behind, and Captain Ruth has bars in there you wouldn't believe. Bent like antlers.`, `Heron Island Boathouse. Captain Ruth has hung them on the wall like fish.`, 'shop:Heron Island Boathouse', { back: 'bars' }),
        L('Look in at the Root Cellar', `Next, back toward town on the Kingfisher Trail, the Root Cellar. There's a fire going, and it smells of potatoes. Nice ones.`, `The Root Cellar. It does smell of potatoes.`, 'fire:The Root Cellar'),
        L('Catch a fish', `And you can't leave a lake without a fish. Dee's by the outlet, and will talk you through it, and then through 1978.`, `A fish! And only some of 1978.`, 'angler:1', { act: 'fishing' }),
      ],
      bye: `Isn't it a lovely lake. I had the stamp made specially: it's a heron. It does look like a goose.` },
    { id: 'marsh', name: 'Cattail Marsh', who: 'Silas', at: 'trail:Marsh Boardwalk',
      hi: `Shh. No, it's fine, I just like saying it. Everything out here is quieter than you. Try keeping up with it.`,
      leads: [
        L('Find the Marsh Shack and see its back room', `End of the boards, off to the side, there's a shack on legs. He's got tyres in there soft as bread. You'll float.`, `The Marsh Shack. Tyres, tan as toast, stacked to the ceiling.`, 'shop:Marsh Shack', { back: 'tan' }),
        L('Find the lost boot near the marsh camp', `Somebody lost a boot at the camp by the water. A big one. If you meet the other foot, be polite.`, `One boot. It would fit a very large person, or a family of mice, which it does.`, 'camp:2', { hide: 'boot' }),
        L('Take a photo', `Now get the camera out and take a picture of anything at all. The marsh is always posing.`, `One picture, taken.`, 'angler:2', { act: 'photo' }),
      ],
      bye: `(very quietly) Stamp.` },
  ],

  ridgegap: [
    { id: 'hogback', name: 'Hogback Ridge', who: 'Bridget', at: 'shop:Base Lodge Rentals',
      hi: `Bottom of the hill, top of the morning. I run the lodge, which means I shovel, summer and winter. You want the mountain? Take it in this order.`,
      leads: [
        L('Find the Summit Warming Hut and see its back room', `Top of the lift there's a warming hut, not on the map because the owner of the map fell out with the owner of the hut. Friction shifters. He won't hear of anything that clicks.`, `The Summit Warming Hut. It is warm. It does not click.`, 'shop:Summit Warming Hut', { back: 'friction' }),
        L('Find the camp over the back of the ridge', `Then over the back of the ridge to the camp by Backside Loop. Everybody turns round at the lift and they're wrong to.`, `The camp by Backside Loop. Wind, a ring of stones, nobody.`, 'camp:0'),
        L('Look in at the Mossy Ring', `And then all the way down and over the river: the Mossy Ring, by the old cellar holes. Please don't sit on the moss, sit next to it.`, `The Mossy Ring. You sit next to it.`, 'fire:Mossy Ring'),
      ],
      bye: `The hut, the ridge and the far side of the river. That's more than some of my staff. Hogback, stamped.` },
    { id: 'quarrytown', name: 'The Quarry', who: 'Lorcan', at: 'shop:Mill Bridge Farm Stand',
      hi: `Eggs, corn, advice. The advice is free. The quarry's up the road: half this state's front steps came out of it, and now it's full of water and stories.`,
      show: { title: `Lorcan's cranksets`, slot: 'cranks', ids: ['shimano-xt-m730-cranks', 'cook-bros-e-cranks', 'suntour-xc-pro-cranks', 'middleburn-rs7', 'sugino-75-track', 'shimano-xtr-m900-cranks', 'white-industries-mr30', 'cane-creek-eewings'] },
      leads: [
        L('Ride the Quarry Rim', `Ride the rim first. Go gently, it's a long way down and the water's cold right through August.`, `The Quarry Rim. Green water, a very long way down.`, 'trail:Quarry Rim'),
        L('Find the Quarry Shed and see its back room', `You saw my cranks? I got half of them from the shed in the quarry. It's well hid. He still has some. He never has the one you want, he has a better one.`, `The Quarry Shed. Crank arms hang in rows, polished.`, 'shop:Quarry Shed', { back: 'cranks' }),
        L('Find the robot near the river camp', `Last. Down Bottom Road, by the river camp, there's a robot. The quarrymen's kids built it out of a boiler. It's a good robot.`, `A robot made out of a boiler. Somebody still oils it.`, 'camp:2', { hide: 'robot' }),
      ],
      bye: `Isn't it a good robot? Here's your stamp: a block of granite. It's just a square. I'm no artist.` },
    { id: 'beaver', name: 'Beaver Ponds', who: 'Opal', at: 'trail:Beaver Meadow Path',
      hi: `Oh! A person. I count beavers. There are eleven, or it's four and they're very busy. While you're here, help me look at things.`,
      leads: [
        L('Find Beaver Lodge Lean-to and see its back room', `West end of the ponds there's a lean-to that looks like a beaver lodge, and there's a woman in it with cantilever brakes. I don't know why either.`, `Beaver Lodge Lean-to. Little boxes, each with a pair of brakes wrapped in newspaper.`, 'shop:Beaver Lodge Lean-to', { back: 'cantis' }),
        L('Look in at the Hemlock Fire', `And at the other end, east, the Hemlock Fire. Quietly. The beavers can smell a marshmallow.`, `The Hemlock Fire, deep in the dark trees. No beavers. One marshmallow, missing.`, 'fire:Hemlock Fire'),
        L('Paddle a canoe 650 ft', `Now count from the water with me. Two hundred yards in a canoe, quietly.`, `You counted five. Opal writes down five.`, 'canoe:Beaver Ponds', { act: 'boat', n: 198 }),
      ],
      bye: `Five! That changes everything. Here, I'll stamp you: Beaver Ponds.` },
    { id: 'longmountain', name: 'Long Mountain', who: 'Clem', at: 'summit:1',
      hi: `Wind's up. Wind's always up. I ran the fire watch here till they got satellites. Satellites don't bake, though. Biscuit? I'll tell you what I can see.`,
      leads: [
        L('Find Notch Hut and see its back room', `I can see Notch Hut, and you can't, can you? It's right down there. Odd bars, odder owner.`, `Notch Hut. So that's where it is.`, 'shop:Notch Hut', { back: 'bars' }),
        L('Stand on the west summit of Long Mountain', `I can see the other summit, out west. Looks far. It isn't.`, `The west summit. Clem waves. It's definitely Clem.`, 'summit:2'),
        L('Find the rocket near Laurel Lean-to', `And I can see a rocket. East along the hill, by the Laurel Lean-to. Kids, 1969, very keen.`, `A rocket, built by children in 1969. It never left, but it's ready.`, 'fire:Laurel Lean-to', { hide: 'rocket' }),
      ],
      bye: `You waved back! Most don't. Long Mountain, stamped, and take a biscuit.` },
  ],

  bridges: [
    { id: 'biglake', name: 'Big Lake', who: 'Harriet', at: 'shop:Lakeview General Store',
      hi: `Afternoon. If it's on a shelf it's for sale, if it's on the porch it's Earl's. You've the look of someone with nowhere to be. Lucky you.`,
      leads: [
        L('Look at the lake from the water camp', `Then go round to the camp on the far side of Big Lake. That's the side the loons like.`, `Big Lake from the far side. A loon laughs at something.`, 'camp:0'),
        L('Find the armchair near the Hilltop camp', `West of here on the hilltop there's an armchair. My husband carried it up so he could watch the sunset in comfort. Never carried it down.`, `An armchair, facing exactly west. It's still comfortable.`, 'camp:2', { hide: 'armchair' }),
        L('Play a hole of disc golf', `He did love that chair. Now play a hole of the Links before you go: it's only next door, and Earl keeps the course record on a paper plate.`, `One hole played. Earl gets out the plate.`, 'course:Lakeview Links', { act: 'discgolf' }),
      ],
      bye: `Comfortable, isn't it? He was right about that chair. Big Lake, there you are.` },
    { id: 'palisades', name: 'The Palisades', who: 'Rufus', at: 'trail:Talus Traverse',
      hi: `Careful of the edge. I climb it, you ride along it, we're both daft. I know this cliff like my own kitchen. Better: I never found a hut in my kitchen.`,
      leads: [
        L('Find the Notch Shed and see its back room', `There's a shed in the Notch itself, where the brook comes down. All SunTour, only SunTour. Don't say the S word. The other S word.`, `The Notch Shed. Not one Shimano part in the building.`, 'shop:Notch Shed', { back: 'suntour' }),
        L('Go through Mirror Brook Bridge', `Down at the bottom, ride through Mirror Brook Bridge and stop in the middle. Say something. It says it back.`, `Mirror Brook Bridge. "Hello," says the bridge.`, 'bridge:Mirror Brook Bridge'),
        L('Find Palisades Lean-to and see its back room', `And at the far west end, up top, there's a lean-to right on the edge. Old saddles, long drop. Don't sleepwalk.`, `The Palisades Lean-to. The back window is mostly sky.`, 'shop:Palisades Lean-to', { back: 'leather' }),
      ],
      bye: `What did you say to the bridge? Everyone says hello. Palisades, stamped.` },
    { id: 'quarryhill', name: 'Quarry Hill', who: 'Agnes', at: 'shop:Quarry Hill Smithy',
      hi: `Stand clear, that's hot. I shoe horses, I mend gates, and I collect. Those are all the same thing: hubs. Listen to them. Go on, spin one.`,
      show: { title: `Agnes's hubs`, slot: 'hubs', ids: ['chris-king-classic', 'phil-wood-track', 'white-industries-mi5', 'suntour-xc-pro-hub', 'hope-pro-4', 'onyx-vesper', 'shimano-fh-m950', 'shimano-dura-ace-7600-track'] },
      leads: [
        L('Ride the Blue Hole Rim', `Go and see the Blue Hole. It isn't a hole and it's only blue on Tuesdays, but go and see it.`, `The Blue Hole. It is, today, quite blue.`, 'trail:Blue Hole Rim'),
        L('Look in at Owl Hollow', `Then west to Owl Hollow. I made the fire ring there. It's the only round thing I've ever got perfectly round.`, `Owl Hollow. It really is a very round fire ring.`, 'fire:Owl Hollow'),
        L('Find Bald Hill Hut and see its back room', `You noticed! Then you deserve Bald Hill Hut. It's out west, it's hid, and he sells things with one gear or none.`, `Bald Hill Hut. "Gears?" says the owner, and laughs for some time.`, 'shop:Bald Hill Hut', { back: 'fixed' }),
      ],
      bye: `One gear! In these hills! Well, here's your stamp. Mind, it's hot. Joking.` },
    { id: 'westbranch', name: 'West Branch', who: 'Dolly', at: 'shop:West Branch Barn',
      hi: `Come in out of the weather, or into it, the barn leaks. My mother ran this road before it was a road. I'll show you her bits of it.`,
      leads: [
        L('Go through West Branch Bridge', `She painted the inside of West Branch Bridge herself, one winter. You can see where she ran out of red.`, `West Branch Bridge. Two thirds of the way along, the red stops.`, 'bridge:West Branch Bridge'),
        L('Find the Sugarhouse and see its back room', `Then the Sugarhouse, south of here. It hides behind its own steam in the spring. Bags and baskets, and don't leave without syrup.`, `The Sugarhouse. It smells of maple, and so do the bags.`, 'shop:Sugarhouse', { back: 'bags' }),
        L('Find the bowling ball near the Birch Ring', `And there's her bowling ball. She threw it off the ledges in 1961 to settle an argument. It's up by the Birch Ring.`, `One bowling ball, with one pin still standing. She won, then.`, 'fire:Birch Ring', { hide: 'bowling' }),
      ],
      bye: `One pin standing! So she DIDN'T get the strike. Sixty years. Sixty years! Here, West Branch.` },
  ],

  driftless: [
    { id: 'norskedal', name: 'Norskedal', who: 'Solveig', at: 'sight:Bessie',
      hi: `Oh, for nice, a visitor! This is Bessie. She's fibreglass. She's the third Bessie, we don't talk about the second. You'll want to see the sights then.`,
      leads: [
        L('Ride through Tunnel No. 3', `Go through Tunnel No. 3 on the Bluestem. It's cool as a cellar in July and there's a fella in there who hums. Or it's the wind.`, `Tunnel No. 3. Definitely the wind. Probably.`, 'sight:Tunnel No. 3'),
        L('Stand on top of the Snowflake Jump', `Then the ski jump. You don't need to go off it. You can if you want to. I would not.`, `The top of the Snowflake Jump. The town looks very small, and very soft.`, 'sight:Snowflake Jump'),
        L('Find the gnome near the Root Cellar', `And would you look for our nisse? A little farm gnome. He moved out into the woods by the Root Cellar after the business with the second Bessie.`, `The nisse, in a red hat, arms crossed. He's not ready to talk about it.`, 'fire:The Root Cellar', { hide: 'gnome' }),
      ],
      bye: `Not ready yet, then. Well, he knows where we are. Here's your stamp, it's a cow.` },
    { id: 'ridgeville', name: 'Ridgeville', who: 'Verlyn', at: 'shop:Ridgeville Implement',
      hi: `Yep. (A long pause.) You'll be wanting something. Everyone up here's got a shed, and every shed's got something in it.`,
      leads: [
        L('Find Hemlock Camp and see its back room', `There's a camp west, down in the hemlocks. Fella's got gears from when I was young. XT. XTR. He dusts them.`, `Hemlock Camp. It is, for a shed in the woods, extremely dust-free.`, 'shop:Hemlock Camp', { back: 'xtr' }),
        L('Find the Norway Ridge Cross', `Yep. South on the ridge there's a cross. Norwegians. You can see three counties and a silo.`, `The Norway Ridge Cross. Three counties. You count four silos.`, 'sight:Norway Ridge Cross'),
        L('Find the Corn Bishop', `Four? Huh. (A longer pause.) Then go and see the Corn Bishop, out in the field. Don't wake him.`, `The Corn Bishop: a scarecrow in full vestments. The crows look respectful.`, 'sight:The Corn Bishop'),
      ],
      bye: `Four silos. (He looks at the horizon for a while.) Yep. Stamp.` },
    { id: 'esofea', name: 'Esofea', who: 'Birdie', at: 'shop:Esofea Feed Mill',
      hi: `You want feed? No. Then you want to know about my brakes. Everyone does. Cantilevers! Aren't they like little wings?`,
      show: { title: `Birdie's cantilevers`, slot: 'brakes', ids: ['mafac-cantilever', 'shimano-xt-m732-canti', 'suntour-xc-pro-canti', 'paul-neo-retro', 'dia-compe-986', 'tektro-oryx', 'paul-touring-canti', 'tektro-cr720'] },
      leads: [
        L('Sit at the Esofea Lookout', `Goat Prairie's right here by the mill. There aren't goats. The better bench is west of us, at the lookout: you get the whole coulee.`, `The Esofea Lookout. The whole coulee, and still no goats.`, 'sight:Esofea Lookout'),
        L('Ask at Hegg Ridge Harness Shop about its back room', `West along the ridge there's the harness shop. She does saddles now, for bikes. Same leather, same stitches, less horse.`, `Hegg Ridge Harness Shop. The back room creaks when you breathe.`, 'shop:Hegg Ridge Harness Shop', { back: 'leather' }),
        L('Say hello to a cat', `Now find a cat and say hello. Any cat. I like to know they're being visited.`, `One cat, visited.`, 'shop:Esofea Feed Mill', { act: 'cat' }),
      ],
      bye: `Was it a good cat? They're all good. Esofea, stamped. That's meant to be a wing.` },
    { id: 'badaxe', name: 'Timber Coulee', who: 'Merritt', at: 'shop:Timber Coulee Fly Shop',
      hi: `Quiet by the creek, please. There's a brown trout under that bank who's older than my truck. You fish? You will.`,
      leads: [
        L('Catch a fish', `Trout first. Any creek on the island, and let it go again.`, `One fish, released. It looked unimpressed.`, 'bridge:Timber Coulee Bridge', { act: 'fishing' }),
        L('Find Bad Axe Bait & Bike and see its back room', `You'll do. North-west, on Bad Axe Creek, there's a bait shop that isn't on the map. Studded tyres, fat rims. He's getting ready for a winter that hasn't come yet.`, `Bad Axe Bait & Bike. It's always January in the back.`, 'shop:Bad Axe Bait & Bike', { back: 'winter' }),
        L('Look in at the Pine Knot Fire', `Warm up after at the Pine Knot Fire. If somebody offers you lutefisk, you've somewhere to be.`, `The Pine Knot Fire. You had somewhere to be.`, 'fire:Pine Knot Fire'),
      ],
      bye: `You got away, then. Timber Coulee: here's a trout for your book.` },
    { id: 'coonprairie', name: 'Coon Prairie', who: 'Delmar', at: 'shop:Coon Prairie Cheese Factory',
      hi: `Squeaky, squeaky! That's the curds. If they don't squeak they're yesterday's. Eat, then ride, then come back and eat.`,
      leads: [
        L('Stand by the Bluff Top Cairn', `Up on the bluff behind us there's a cairn. Take the curds with you. They're better with a view.`, `The Bluff Top Cairn. Squeaky.`, 'sight:Bluff Top Cairn'),
        L('Find Castle Rock Hideout and see its back room', `North by Castle Rock there's a hideout: a real one, for a bank robber, long ago. Now it's old cranksets. I think the robber was tidier.`, `The Castle Rock Hideout. No bank robbers. Many cranksets.`, 'shop:Castle Rock Hideout', { back: 'cranks' }),
        L('Find the Hegg Windmill', `And over east, the Hegg Windmill. Hasn't pumped since the War, but it turns. It likes to.`, `The Hegg Windmill, turning because it likes to.`, 'sight:Hegg Windmill'),
      ],
      bye: `More curds? No? Your loss. Stamp! That one's cheese.` },
  ],

  fellsisland: [
    { id: 'harbour', name: 'Fells Harbour', who: 'Nan', at: 'sight:Harbour Anchor',
      hi: `Mind the ropes. I used to run the ferry, now I just watch it and mutter. You want to know this end of the island? I've a list.`,
      leads: [
        L('Find Molly\'s Spring', `Go and drink from Molly's Spring, up the carriage road. Molly was my great-aunt, or she was a horse. The story changes.`, `Molly's Spring. The water's so cold it aches. Good horse.`, `sight:Molly's Spring`),
        L('Find Fells Post 7', `There are numbered posts at the trail crossings. Find Post 7, down on West Dam Road. That's my one. I put it in. It's straighter than the others.`, `Fells Post 7. It is noticeably straighter than the others.`, 'sight:Fells Post 7'),
        L('Find the flamingo near the Lean-to', `You noticed! One more: there's a flamingo by the Lean-to. It came in on the ferry in a gale and nobody ever claimed it.`, `A plastic flamingo. It has a luggage tag on: "Not wanted on voyage".`, 'fire:The Lean-to', { hide: 'flamingo' }),
      ],
      bye: `Straightest post on the island. Here, that's the Harbour.` },
    { id: 'bearhill', name: 'Bear Hill', who: 'Walter P.', at: 'shop:Bear Hill Hut',
      hi: `Walter P. There's another Walt who fishes, so I'm P. There's no bear. I've been asked to say that first. What there is, is a tower.`,
      leads: [
        L('Stand under Bear Hill Fire Tower', `The fire tower, just up from here. You can see the city from the top, which is a good reason to stay down here.`, `Bear Hill Fire Tower. Somebody has scratched NO BEAR on the leg.`, 'sight:Bear Hill Fire Tower'),
        L('Find the Silver Mine Shed and see its back room', `Then the old silver mine, north. No silver in it. There is gold, though: gold anodised, out the back of the shed.`, `The Silver Mine Shed. The back room is blinding.`, 'shop:Silver Mine Shed', { back: 'gold' }),
        L('Look at the reservoir from Middle Reservoir Bench', `And come down by the Middle Reservoir Bench. Sit a while. If you see a bear, you didn't.`, `The Middle Reservoir Bench. You see nothing, officially.`, 'sight:Middle Reservoir Bench'),
      ],
      bye: `Officially nothing. You'll go far. Bear Hill: the stamp has a bear on it, there was a mix-up at the printer.` },
    { id: 'pinehill', name: 'South Reservoir', who: 'Isadora', at: `sight:Wright's Tower`,
      hi: `Don't mind me, I'm painting the tower. Again. This is the two hundredth. It keeps moving. Would you go and look at some things, and tell me what colour they are?`,
      leads: [
        L('Find Pine Hill Cabin and see its back room', `Pine Hill Cabin's close, and hard to spot: it's the same green as everything else. Saddles, inside. What brown are they?`, `Pine Hill Cabin. Honey, mostly. Some tan.`, 'shop:Pine Hill Cabin', { back: 'leather' }),
        L('Find the South Dam Gatehouse', `Honey! Of course. Now the gatehouse on South Dam. I had it grey. Is it grey?`, `The South Dam Gatehouse. Grey, with a bit of pink when the sun's on it.`, 'sight:South Dam Gatehouse'),
        L('Find the Wreck of the Medford Belle', `PINK. I knew it. And the Medford Belle, on the south shore: what colour is she now?`, `The Medford Belle. Rust, and gull.`, 'sight:Wreck of the Medford Belle'),
      ],
      bye: `Honey, pink and gull. That's a painting. Hold out your book, I'll do this stamp by hand.` },
    { id: 'eastledges', name: 'The East Ledges', who: 'Tobias', at: 'shop:Bellevue Farm Stand',
      hi: `Carrots, cider, and round the side, shifters. Those aren't for sale. Every thumb shifter that ever felt right. You can touch them. Gently.`,
      show: { title: `Tobias's thumb shifters`, slot: 'shifters', ids: ['suntour-power-ratchet', 'shimano-xt-m730-shifters', 'shimano-lx-m550-shifters', 'shimano-dx-m650-shifters', 'suntour-xc-pro-shifters', 'rivendell-silver2-thumb', 'suntour-xc-comp-shifters', 'shimano-dura-ace-bs77'] },
      leads: [
        L('Stand on Boojum Rock', `Boojum Rock's south of here, on the Rock Circuit. Some say if you stand on it at dusk you softly vanish away. It's got a nice view if you don't.`, `Boojum Rock. You check your hands. Still there.`, 'sight:Boojum Rock'),
        L('Find the Rock Circuit Lean-to and see its back room', `Not far from there's the Rock Circuit Lean-to, if it wants to be found. American parts, all machined by people with beards.`, `The Rock Circuit Lean-to. Aluminium shavings, coffee, beards.`, 'shop:Rock Circuit Lean-to', { back: 'paul' }),
        L('See Fells Head Light', `Finish at the light, right up in the corner. When the fog's in it sounds like a cow. We've all agreed not to mention it to the keeper.`, `Fells Head Light. You don't mention the cow.`, 'sight:Fells Head Light'),
      ],
      bye: `Good, he's sensitive about it. East Ledges, stamped.` },
  ],

  highland: [
    { id: 'kilbrae', name: 'Kilbrae', who: 'Morven', at: 'sight:The Kilbrae Phone Box',
      hi: `If it rings, don't answer, it's always for Hamish. Welcome to Kilbrae! It has one street, and you're on it. The good bits are off it.`,
      leads: [
        L('Find the Peat Stack', `Up the Moor Road there's our peat stack. Seven winters in it. Tell me nobody's been at it.`, `The Peat Stack. Somebody's been at it.`, 'sight:The Peat Stack'),
        L('Look in at the Birch Ring', `I KNEW it. That'll be the lot at the Birch Ring. Go and see if their fire smells of peat.`, `The Birch Ring. The fire smells very strongly of peat, and everyone is looking at their shoes.`, 'fire:Birch Ring'),
        L('Find the armchair near the Shepherd\'s Bothy', `Ach, let them have it, it's a cold wood. One more: my uncle's armchair. He took it to the hill up by the Shepherd's Bothy to get some peace.`, `An armchair on the open hill, facing nothing at all. Perfect peace.`, `bothy:Shepherd's Bothy`, { hide: 'armchair' }),
      ],
      bye: `And was it peaceful? Good. Then I'll leave it there. Kilbrae: there's your stamp. (The phone rings.) Leave it!` },
    { id: 'achadh', name: 'The North Moor', who: 'Fergus', at: 'shop:Achadh Croft Cycles',
      hi: `Aye, it's a shop, it's a croft, it's a wind tunnel. Lean forward and you'll be fine. There's more on this moor than heather, if you know where to stand.`,
      leads: [
        L('Drink at Tobar na Cloiche', `There's a well up the moor, Tobar na Cloiche. Three sips and a wish. Dinnae tell me the wish.`, `Tobar na Cloiche. Three sips.`, 'sight:Tobar na Cloiche'),
        L('Find the Smugglers\' Still and see its back room', `Not far on there's a still. Was. The exciseman never found it, so I'll not mark it. These days it's old Mafac brakes and Italian saddles that came in the same way as the brandy.`, `The Smugglers' Still. "Fell off a boat," says the owner. "In 1974."`, `shop:The Smugglers' Still`, { back: 'italy' }),
        L('See Rubha Light', `And ride out to the light at Rubha. On a clear day there's islands. On the other days there's a grand noise.`, `Rubha Light. A grand noise.`, 'sight:Rubha Light'),
      ],
      bye: `You'll be hungry, then. That's the North Moor. It's a sheep. Turn it round. No, the other way.` },
    { id: 'camus', name: 'The East Shore', who: 'Eilidh', at: 'shop:Camus Boat Shed',
      hi: `Hiya! I fix boats, so I like things with handles. See the wall? Every bar I've ever snapped, bent, or loved. Now, are you any good on a hill?`,
      show: { title: `Eilidh's handlebars`, slot: 'bars', ids: ['nitto-noodle', 'nitto-b352-albatross', 'jones-h-bar', 'tumbleweed-persuader', 'surly-truck-stop', 'soma-osprey', 'nitto-randonneur', 'sklar-pbj'] },
      leads: [
        L('Stand on Beinn Ruadh', `Beinn Ruadh, then, west of here. The red hill. Push if you have to, we all push.`, `Beinn Ruadh. The whole east shore, and your own breathing.`, 'sight:Beinn Ruadh'),
        L('Find Bealach Howff and see its back room', `South along the ridge there's a howff, tucked in where you'd never look. Bars and levers for the drop-bar folk. Knock twice.`, `Bealach Howff. You knock twice. The wall opens.`, 'shop:Bealach Howff', { back: 'drops' }),
        L('Find the Camus Anchor', `Then finish at the Camus Anchor. I pulled it up myself. Wasn't mine. Is now.`, `The Camus Anchor. "PROPERTY OF" and then a great many scratches.`, 'sight:Camus Anchor'),
      ],
      bye: `Finders keepers, that's maritime law. I think. East Shore, stamped!` },
    { id: 'ardmore', name: 'Ardmore', who: 'Ishbel', at: 'shop:Ardmore Machair Store',
      hi: `Shut the gate or the sheep will be in the biscuits. There. This end's the old end: people were living here before there were wheels, poor souls.`,
      leads: [
        L('See Dùn Ardmore', `The broch first. Dùn Ardmore. Two thousand years old and no mortar. My shed's nineteen and look at it.`, `Dùn Ardmore. Not a gap you could get a playing card in.`, 'sight:Dùn Ardmore'),
        L('Stand in the middle of Clach an Tursa', `Now the stones, Clach an Tursa. Eleven of them. If you count twelve, come straight home.`, `Clach an Tursa. Eleven. You count again. Eleven.`, 'sight:Clach an Tursa'),
        L('Find the Broch Hideout and see its back room', `Good. Then there's a hideout near the broch. He'll have your grandfather's bicycle in there, in pieces. Single-speeds and track things.`, `The Broch Hideout. One gear is plenty, says a sign, on a bike, on the wall.`, 'shop:Broch Hideout', { back: 'fixed' }),
      ],
      bye: `Eleven both times? Then you may stay for tea. Ardmore: there.` },
    { id: 'sgurr', name: 'The Sgùrr', who: 'Rory', at: 'shop:Balnain Smiddy',
      hi: `That's the Sgùrr up there with its head in the cloud. Everyone looks at it. Few go. I go, for the quiet, and I've left a thing or two up there.`,
      leads: [
        L('Find The Corrie Doss and see its back room', `Start with the Corrie Doss, east of here: a howff for climbers. They left, the parts stayed. Lights and bells, for getting down in the dark.`, `The Corrie Doss. Forty bells, and one candle.`, 'shop:The Corrie Doss', { back: 'bells' }),
        L('Reach the bothy in the corrie', `On up to Corrie Bothy. It's never locked. Sweep the floor when you go: that's the rent.`, `Corrie Bothy. You sweep the floor.`, 'bothy:Corrie Bothy'),
        L('Stand on Sgùrr Mòr', `And now there's nothing left but the top.`, `Sgùrr Mòr. There's nothing left but the top, and this is it.`, 'sight:Sgùrr Mòr'),
      ],
      bye: `Aye. (A long handshake.) That's all there is to say about that. The Sgùrr.` },
  ],

  redwood: [
    { id: 'tanbark', name: 'Tanbark', who: 'Juniper', at: 'sight:Sluggo',
      hi: `This is Sluggo! He's a banana slug, he's the mayor. I'm more the deputy. The mayor would like you to see three things, and he'd like you to take your time.`,
      leads: [
        L('Taste the Huckleberry Honey', `Up the Traverse there are hives. Huckleberry honey. The mayor can't have it, it's a whole thing with the ants.`, `Huckleberry honey, straight off the comb.`, 'sight:Huckleberry Honey'),
        L('Find the Bear Creek Cairn', `North on Bear Creek there's a cairn. Add a stone. The mayor started it, one stone, 1997, took him all year.`, `The Bear Creek Cairn. You add a stone.`, 'sight:Bear Creek Cairn'),
        L('Find the big boot near the Laurel Lean-to', `Last, a mystery. There's a boot in the trees by the Laurel Lean-to. Size: enormous. We're not saying it's Bigfoot's. We're saying he's got a cold foot.`, `A boot as big as a bath. Hand-stitched. Resoled twice.`, 'fire:Laurel Lean-to', { hide: 'boot' }),
      ],
      bye: `RESOLED? So he's careful with money. The mayor thanks you. The stamp's a bit slimy, that's how you know it's real.` },
    { id: 'bigtree', name: 'The Big Trees', who: 'Cedar', at: 'shop:Big Tree Woodworks',
      hi: `Hey. That one behind you's two thousand years old. I say good morning to it. You don't have to, but it's noticed you. Let me show you the neighbours.`,
      leads: [
        L('Ride through the Chandelier Tree', `Ride through the Chandelier Tree. Through it. They cut the hole in the thirties and it just kept growing. That's an attitude.`, `The Chandelier Tree. You ride through a living thing, and out the other side.`, 'sight:The Chandelier Tree'),
        L('See the Stump House', `There's a couple who lived in a stump. Raised three kids in it. The Stump House. Knock on the wall, listen.`, `The Stump House. It knocks like a drum.`, 'sight:The Stump House'),
        L('Find the Goosepen Stump and see its back room', `And there's another stump, that isn't on the map, with somebody still in it. He turns things. Paul, King, White Industries, that kind of thing.`, `The Goosepen Stump. Inside, by lamplight, a lathe.`, 'shop:Goosepen Stump', { back: 'paul' }),
      ],
      bye: `Say goodnight to it on your way out. Big Trees. The ring count on the stamp is accurate.` },
    { id: 'lostcoast', name: 'The Lost Coast', who: 'Skip', at: 'shop:Black Sands Surf & Cycle',
      hi: `Dude. You came by road? There's barely a road. This coast is so lost we get mail for other coasts. Want the tour? It's all sand. It's so good.`,
      leads: [
        L('Find the wreck of the Fannie Hare', `North up the beach: the Fannie Hare. Went aground in 1902 with a full cargo of pianos. Low tide, you can hear them.`, `The Fannie Hare. You put an ear to the hull. Middle C, or a crab.`, 'sight:The Fannie Hare'),
        L('Find the Driftwood Shack and see its back room', `Keep going and there's a shack made of driftwood. It moves, a bit, every winter, so nobody can map it. Fat tyres, studs. For the sand, man.`, `The Driftwood Shack. It's about six feet from where it was.`, 'shop:Driftwood Shack', { back: 'winter' }),
        L('Sit on the Lost Coast Bench', `And then the bench, on the way back down. That's the end of the tour. You just sit there till you're done.`, `The Lost Coast Bench. You sit there till you're done.`, 'sight:Lost Coast Bench'),
      ],
      bye: `You look different, man. Lost, but in a good way. Boom. Stamped.` },
    { id: 'baldhills', name: 'The Bald Hills', who: 'Loretta', at: 'shop:Elkhorn Feed & Tack',
      hi: `Elk got in the oats again, so excuse the language I was using. You come see my pedals? Wild, ain't they. Elk walked off with a pair once.`,
      show: { title: `Loretta's pedals`, slot: 'pedals', ids: ['suntour-xc-ii', 'mks-lambda', 'shimano-pd-m737', 'mks-sylvan-touring', 'onza-ho', 'time-atac', 'mks-allways', 'wellgo-mg1'] },
      leads: [
        L('Find the Elk Antlers', `Go on down to the post with the antlers. That was Gerald. He was a menace, and we miss him.`, `Elk Antlers. A little plaque: GERALD.`, 'sight:Elk Antlers'),
        L('Find the Elkhorn Windmill', `Next the windmill. If it's squeaking, good, that's what keeps the elk off. If it's not, run.`, `The Elkhorn Windmill. It's squeaking.`, 'sight:Elkhorn Windmill'),
        L('Find the rocket near the Elkhorn camp', `Now you'll think I'm pulling your leg. North by the camp there's a rocket. My brother. He got as far as the fence.`, `A rocket. There's a fence post through the fin.`, 'camp:0', { hide: 'rocket' }),
      ],
      bye: `He's fine! He sells insurance. Bald Hills, there you go. That's Gerald on it.` },
    { id: 'kingridge', name: 'King Ridge', who: 'Halvard', at: 'shop:King Ridge Fire Station',
      hi: `Fog's in. Fog's the job, really: no fires in fog. So I've time. You want to see the ridge? You won't see it. But you'll have been.`,
      leads: [
        L('Climb to the King Ridge Lookout', `The lookout's right at the top. On a good day you can see Japan, or a cloud shaped like it.`, `The King Ridge Lookout. A cloud, shaped like Japan.`, 'sight:King Ridge Lookout'),
        L('Look in at the Pine Knot Fire', `I'm only paid to worry about one fire: Pine Knot, at the north end. Go and check it's in its ring for me.`, `The Pine Knot Fire. In its ring, and well behaved.`, 'fire:Pine Knot Fire'),
        L('Find Fern Canyon Hut and see its back room', `Down the west side, in Fern Canyon, there's a hut under the ferns. Cantilevers, hanging up like bats. You'll feel it before you see it.`, `Fern Canyon Hut. You walk into it. That's the usual way.`, 'shop:Fern Canyon Hut', { back: 'cantis' }),
      ],
      bye: `One fire, in its ring. That's a good day's work. King Ridge. I've left the stamp a bit faint, for the fog.` },
  ],

  volcano: [
    { id: 'portember', name: 'Port Ember', who: 'Leilani', at: 'sight:The Harbour Anchor',
      hi: `Aloha! She's quiet today. The mountain, I mean. You'll get used to looking up. The town's small, but there's a trick or two in it.`,
      leads: [
        L('Find the Lava Lounge', `First you find the Lava Lounge, along the shore. Nobody's finished a sentence there since 1980.`, `The Lava Lounge. Somebody says "You know what I always-" and looks at the sea.`, 'sight:The Lava Lounge'),
        L('Eat at the Green Pool Table', `Then on to the Green Pool, there's a table. It isn't a pool table. People get upset.`, `The Green Pool Table. For lunch. By a pool. Which is green.`, 'sight:Green Pool Table'),
        L('Find the stone head near the south summit', `You got it! And last, inland west, by the hill: a stone head. Older than the town. He watches her for us.`, `A stone head, watching the mountain.`, 'summit:3', { hide: 'moai', face: 'summit:0' }),
      ],
      bye: `If he's watching, we can stop. Here: Port Ember. The black isn't ink, it's sand.` },
    { id: 'cauldron', name: 'The Cauldron', who: 'Ignacio', at: 'shop:Ember Chair Hut',
      hi: `I run the lift, and I collect stems. Yes, stems. Everyone says that. Look at them! That one is a hammer. Now: up you go.`,
      show: { title: `Ignacio's stems`, slot: 'stem', ids: ['syncros-hammerhead', 'syncros-cattle-prod', 'salsa-moto', 'ritchey-force', 'tioga-t-bone', 'nitto-dirt-drop', 'paul-boxcar', 'answer-atac'] },
      leads: [
        L('Look into the Cauldron from the overlook', `Look over the rim at the Cauldron Overlook. Don't throw anything in. She throws it back.`, `The Cauldron Overlook. A lake, in a crater, in a volcano. You put the stone back down.`, 'sight:Cauldron Overlook'),
        L('Stand on Ember Summit', `Now all the way round to the summit. The rim's narrow and the views are both ways, so choose one.`, `Ember Summit. Sea on every side.`, 'sight:Ember Summit'),
        L('Reach the Cauldron Spring', `And then down inside. Yes, inside. There's a hot spring on the floor of it. Get in. I'll keep an eye on her.`, `The Cauldron Spring. You are bathing in a volcano.`, 'sight:Cauldron Spring'),
      ],
      bye: `You see? A volcano is just a hill with a bath in it. Stamped.` },
    { id: 'treeferns', name: 'The Tree Ferns', who: 'Moana', at: 'shop:Tree Fern Shack',
      hi: `Careful, that fern's dripping. They're all dripping. This is the wet side: everything grows here, including my bike. Come and get lost.`,
      leads: [
        L('Soak at the Fern Spring', `Fern Spring's just down there, warm as tea. Best place on the island to be rained on.`, `Fern Spring. It starts to drip on you, very gently.`, 'sight:Fern Spring'),
        L('Find the Lehua Honey', `Now the bees, just west of us. Lehua honey, white as snow. They're polite bees, but say hello first.`, `Lehua honey. You said hello first.`, 'sight:Lehua Honey'),
        L('Find the Black Strand Hut and see its back room', `West, right round on the Black Strand, there's a hut the colour of the beach. Which is black. Good luck. Bags and baskets in there.`, `The Black Strand Hut. You find it with your shin.`, 'shop:Black Strand Hut', { back: 'bags' }),
      ],
      bye: `Everybody finds it with their shin. Tree Ferns, there. It'll dry. Probably.` },
    { id: 'redcone', name: 'Red Cone', who: 'Keoni', at: 'shop:Red Cone Store',
      hi: `You're orange. Everyone's orange out here, it's the cinders, it never comes out. You may as well see it all now, you're ruined.`,
      leads: [
        L('Find the Red Cone Cross', `Up on top of the cone there's a cross. A ship's crew put it up when the mountain missed them.`, `The Red Cone Cross. "MISSED US", it says, in Portuguese.`, 'sight:Red Cone Cross'),
        L('See the Sea Arch', `North-west, on the shore, there's the arch. When there's a swell on it breathes.`, `The Sea Arch. In. Out.`, 'sight:Sea Arch'),
        L('Find the wreck of the Kestrel', `And the Kestrel, on up the coast. She was the next ship.`, `The wreck of the Kestrel. The mountain did not miss.`, 'sight:The Wreck of the Kestrel'),
      ],
      bye: `Yeah. We don't put a cross up for that one, seemed rude. Red Cone. It's orange now, your passport. Sorry.` },
    { id: 'emberpoint', name: 'Steam Cove', who: 'Pilar', at: 'sight:Steam Cove Spring',
      hi: `I came for a week. That was eleven years ago. The water's a hundred and two degrees. You do the sums.`,
      leads: [
        L('Find the Steam Cove Kiosk and see its back room', `There's a kiosk right in the steam, you'll walk past it twice. Bells and lamps, sensibly: it's how we find each other.`, `The Steam Cove Kiosk. Somewhere in the white, a bell.`, 'shop:Steam Cove Kiosk', { back: 'bells' }),
        L('See Ember Point Light', `North to Ember Point Light. It's the only thing here that keeps a schedule.`, `Ember Point Light. On. Off. On.`, 'sight:Ember Point Light'),
        L('Go through the Ember Lava Tube', `And inland, the lava tube. Ride through it. It was a river once, and it was in a hurry.`, `The Ember Lava Tube. Cool and black, and smooth where the river ran.`, 'sight:Ember Lava Tube'),
      ],
      bye: `Back already? You could stay a week. No? Then take the stamp. Everyone comes back.` },
  ],

  strade: [
    { id: 'castelbianco', name: 'Castelbianco', who: 'Donatella', at: 'sight:Fonte del Corso',
      hi: `Ciao! You are covered in white dust, so you are one of us. Before you go anywhere you must drink a coffee and know three things.`,
      leads: [
        L('Drink a coffee', `The first is the coffee. Standing up. Quickly. Never with milk after eleven, I will hear about it.`, `Coffee. You stood up straighter just thinking about her.`, 'store', { act: 'coffee' }),
        L('Greet Il Pioniere', `The second: Il Pioniere, at the end of the Corso. He raced here in 1909 on one gear, and finished in the dark. Say good evening to him.`, `Il Pioniere. Bronze, one gear, and a very fine moustache.`, 'sight:Il Pioniere'),
        L('Climb to Bagno Bianco', `And the third: after the dust, the bath. Bagno Bianco, east, on the white rock. The water is free since the Etruscans.`, `Bagno Bianco. The dust comes off you in a cloud.`, 'sight:Bagno Bianco'),
      ],
      bye: `Bravissimo. Clean, awake and educated. Castelbianco: one stamp, and don't fold it.` },
    { id: 'sangimignello', name: 'San Gimignello', who: 'Ettore', at: 'shop:Bar Sport San Gimignello',
      hi: `Fourteen towers we had. Now two, and one is my cousin's chimney. Sit. You see the saddles? My father sat on all of them. Not at once.`,
      show: { title: `Ettore's saddles`, slot: 'saddle', ids: ['selle-san-marco-regal', 'selle-san-marco-rolls', 'selle-italia-turbo', 'selle-italia-flite', 'brooks-swift', 'brooks-b17', 'selle-anatomica-x1', 'gilles-berthoud-aspin'] },
      leads: [
        L('Find the shrine of San Rocco', `Ride east to the shrine of San Rocco. He looks after dogs and cyclists. Mostly dogs.`, `The Edicola di San Rocco. Someone has left a biscuit, and an inner tube.`, 'sight:Edicola di San Rocco'),
        L('Stand at the Croce di Pienzetta', `Now far east, the cross at Pienzetta. When the race came by, my father was leading here. Here! He stopped for the view.`, `The Croce di Pienzetta. You'd have stopped too.`, 'sight:Croce di Pienzetta'),
        L('Find the pilgrims\' fountain', `You understand him, then. South from me, the Fonte del Pellegrino. The pilgrims drank there on the way to Rome. Fill your bottle.`, `The Fonte del Pellegrino. Cold, and on the way to Rome.`, 'sight:Fonte del Pellegrino'),
      ],
      bye: `He finished eleventh. He never once regretted it. San Gimignello, with my father's compliments.` },
    { id: 'montepiano', name: 'Montepiano', who: 'Ornella', at: 'shop:Cantina e Biciclette',
      hi: `Wine on the left, wheels on the right, and never the other way round, we tried it. You are thirsty? First you ride. Then we see.`,
      leads: [
        L('Find Beppe\'s Ape', `Beppe has parked his Ape and forgotten where. Three wheels, full of grapes, very small. It will not be far.`, `Beppe's Ape. There's a cat on the grapes.`, `sight:L'Ape di Beppe`),
        L('Sit at the harvest table', `He'll be pleased. The cat, less so. Down in the vines is the long table, for the harvest. Sit where the shade is.`, `The Tavola della Vendemmia. Someone has already found the shade: the same cat.`, 'sight:Tavola della Vendemmia'),
        L('Ask at Officina Gino about the back room', `Now go to Gino, at the officina. Say "Ornella says show me the good ones". Saddles, tyres, French brakes. If he cries, let him.`, `Officina Gino. He shows you the good ones. He cries a little.`, 'shop:Officina Gino', { back: 'italy' }),
      ],
      bye: `He cried! Then he likes you. NOW we drink. And the stamp: yes, that ring is from a glass, it's traditional.` },
    { id: 'marina', name: 'La Marina', who: 'Fiorella', at: 'shop:Bottega di Marina',
      hi: `You came down to the sea with a bicycle. Like my grandfather, only he had a fish in the basket. Three things on the coast, and then you swim.`,
      leads: [
        L('Go to Bagno Luna', `Bagno Luna, on the beach. They'll give you an umbrella and an opinion.`, `Bagno Luna. The opinion is that you should have come earlier.`, 'sight:Bagno Luna'),
        L('See the Faro di Capo Bianco', `They're right. Go east along the cliffs now, to the Faro. It's white, so are the cliffs: at noon you cannot find it.`, `The Faro di Capo Bianco. You find it by walking into it.`, 'sight:Faro di Capo Bianco'),
        L('Find the disco ball near the Birch Ring', `And west in the pines there was a nightclub, in 1979. Il Delfino. All that's left is the ball, in the woods by the Birch Ring.`, `The mirror ball of Il Delfino. The pines are still dancing.`, 'fire:Birch Ring', { hide: 'disco' }),
      ],
      bye: `I met my husband under that ball. Terrible dancer. La Marina: here, and now you swim.` },
    { id: 'cipressi', name: 'Borgo Cipressi', who: 'Amedeo', at: 'shop:Frantoio Bike',
      hi: `Taste. New oil. It should hurt a little, here, in the throat. Good. Now I trust you, and I can tell you about the Etruscans.`,
      leads: [
        L('See the Tomba del Leone', `They cut their roads down into the stone, deep, so you ride in the cool. Down there is the Tomba del Leone. Take off your hat.`, `The Tomba del Leone. The lion's smiling. So would you be, in the cool.`, 'sight:Tomba del Leone'),
        L('Find the Grotta Etrusca and see its back room', `Near it, a cave. My friend has his shop in it, two thousand years he says, but it's since the nineties. Track bikes. The Etruscans had only the one gear.`, `The Grotta Etrusca. One gear, says a carving. It looks quite new.`, 'shop:Grotta Etrusca', { back: 'fixed' }),
        L('Find the Cappella di Vitalba', `And after the dead, the living: the chapel at Vitalba, between two cypresses. Everybody photographs it. You just look.`, `The Cappella di Vitalba. You just look.`, 'sight:Cappella di Vitalba'),
      ],
      bye: `Two thousand years, he tells everybody. Here. The stamp is a lion. He's smiling at the oil.` },
  ],

  fattire: [
    { id: 'flotsam', name: 'Flotsam', who: 'Marisol', at: 'sight:The Flotsam Anchor',
      hi: `Welcome to Flotsam! Everything here washed up, me included. Now, what pressure are you running? No. Lower. Lower. There. Three things and I'll stamp you.`,
      leads: [
        L('Find the Bead Seat', `East along the beach there's a bar with stools made of old rims. Don't sit on the one with the wobble. That's Terry's.`, `The Bead Seat. Every stool wobbles.`, 'sight:The Bead Seat'),
        L('Sit on the Snowline Bench', `Now up the Glacier Road, as far as the snow. There's a bench with one end in it. Take a scarf for one half of you.`, `The Snowline Bench. Your left leg is on holiday and your right leg is at work.`, 'sight:Snowline Bench'),
        L('Cross the Flotsam Bridge', `Last one. Ride out over the Flotsam Bridge and stop in the middle. If you can see the bottom, the tide's out. If you can see fish, it isn't.`, `The middle of the Flotsam Bridge. You can see both.`, 'bridge:Flotsam Bridge'),
      ],
      bye: `Half frozen, a bit sunburnt, and sand in everything. You're a local. Flotsam: there.` },
    { id: 'icecap', name: 'The Ice Cap', who: 'Thorvald', at: 'shop:Glacier Hut',
      hi: `People say, Thorvald, why a glacier, here? I say, why palm trees, here? The ice was first. Ride soft and do not brake. I will show you.`,
      leads: [
        L('Stand at the Top of the Ice', `Go round the Whiteout Loop to the cairn. Nobody grooms it. That is not laziness, that is powder.`, `The Top of the Ice. You make the only tracks, and then you ride round and see them, and wonder whose they are.`, 'sight:Top of the Ice'),
        L('Ride through the Blue Room', `So! You float. Now the west side, down the Crevasse Line, there is a cave through the edge. We call it the Blue Room. You will see.`, `The Blue Room. It's blue.`, 'sight:The Blue Room'),
        L('Soak in the Glacier Hut Hot Tub', `Yes, blue. We are not poets. And now you are cold, so: the tub, by my hut. Get in quick, get out never.`, `The hot tub in the snow. A coconut floats past.`, 'sight:Glacier Hut Hot Tub'),
      ],
      bye: `I do not know where the coconut comes from. Nobody does. The Ice Cap: I stamp it cold, so it cracks a little.` },
    { id: 'dunes', name: 'The Big Dunes', who: 'Zuri', at: 'shop:Big Dune Shack',
      hi: `Skinny tyres go home from here on foot. I've got a photo of every one of them. You, I like the look of. Want to see where the sand keeps things?`,
      show: { title: `Zuri's tyre wall`, slot: 'tyres', ids: ['surly-bud', 'surly-larry', 'surly-nate', '45nrth-dillinger-5', 'surly-knard', 'maxxis-minion-fbf'] },
      leads: [
        L('Find the Tubby Ann', `There's a ship up in the dunes. A ship! Go down the Big Dune Line and look for a mast.`, `The Tubby Ann. High, dry, and a good quarter of a mile from anything you'd call a harbour.`, 'sight:The Wreck of the Tubby Ann'),
        L('Find the flamingo by Five Corners', `She had cargo too. Plastic flamingos, nine hundred. We found eight hundred and ninety-nine. The last one's off the Shore Road, near Five Corners.`, `Flamingo number nine hundred. It has been waiting since 1927, which is odd, for plastic.`, 'sight:Five Corners', { hide: 'flamingo' }),
        L('Ride the North Dune Traverse', `Don't ask questions, it's bad luck. Now the big one: the traverse, up north. Eight dunes in a row. Weight back, spin easy, never stop on the up side.`, `The middle of the North Dune Traverse. You stopped on the up side.`, 'trail:North Dune Traverse'),
      ],
      bye: `Everybody stops on the up side. That's what the photo's for. Smile! The Big Dunes, stamped.` },
    { id: 'meltwater', name: 'Meltwater', who: 'Hollis Ann', at: 'sight:Meltwater Table',
      hi: `Shh. Listen. That's the glacier dripping. It drips in F. I moved here to write it down and I've got as far as the second bar.`,
      leads: [
        L('Find the Meltwater Hut and see its back room', `There's a hut in the trees, west of the lake, that isn't on anybody's map. Tell them I sent you. Studs and fat rubber, floor to ceiling. It smells wonderful.`, `The Meltwater Hut. It smells of a new inner tube the size of a sofa.`, 'shop:Meltwater Hut', { back: 'winter' }),
        L('Go under the Moraine Arch', `Isn't it? Now south, to the rocks the ice left behind. One leans on another. Go under, and hum. You'll see why.`, `The Moraine Arch. You hum. It hums back, a bit flat.`, 'sight:Moraine Arch'),
        L('Find the honey in the mango grove', `Flat! That's what I said! Then on down the Banyan Trail, there are bees who wear jackets. They're in F as well.`, `Mango Blossom Honey. The jackets have tiny buttons.`, 'sight:Mango Blossom Honey'),
      ],
      bye: `That's my second bar finished, then: drip, hum, bees. Here's your stamp. It's in F.` },
    { id: 'keys', name: 'The Keys', who: 'Captain Dewey', at: 'shop:Middle Key Bait & Bikes',
      hi: `Tide's on its way. Don't ask which way. That's the first thing you learn on the Keys, and the second thing is where I keep the canoes.`,
      leads: [
        L('Meet the Snowman of Windward Key', `Next key along there's a snowman made of coconuts. Say hello to him. He was mayor for a while.`, `The Snowman of Windward Key. He was a good mayor.`, 'sight:The Snowman of Windward Key'),
        L('See Turtle Key Light', `Did more than the last one. Go on over the Turtle Pass to the light at the end. She's still lit. Nobody's sure who by.`, `Turtle Key Light. It blinks. You blink first.`, 'sight:Turtle Key Light'),
        L('Reach the Pelican Bench', `Now the clever one. Pelican Key's got no bridge. There's a sandbar at low water and there's a canoe the rest of the time. Sit on the bench and tell me which you took.`, `The Pelican Bench. A pelican is on it. There is room for two.`, 'sight:Pelican Bench'),
      ],
      bye: `And you made it back! Half of them don't, they live there now. The Keys, stamped, and it'll run a bit when it gets wet.` },
  ],

  wheelhouse: [
    { id: 'town', name: 'The Town', who: 'Wilhelmina', at: 'sight:The Wheel Fountain',
      hi: `You hear that? Every wheel in this town hums the same note, and this morning it's a little flat. I've listened to it for sixty years. Go and look at three things for me, would you?`,
      leads: [
        L('Drink a coffee', `First, coffee. Nobody ever heard anything properly before a coffee.`, `Coffee. The cup hums, very slightly, on its saucer.`, 'store', { act: 'coffee' }),
        L('See the River Mill', `Better? Now the River Mill, up by the water. Forty turns to a loaf of bread. Count them, if you like.`, `The River Mill. You lose count at thirty, and there's a smell of toast.`, 'sight:The River Mill'),
        L('Ride out to the Island Mill', `Toast! Then it's not the mill. Go out over the Long Bridge to the one on the island. That's the one the gondola sings to.`, `The Island Mill. A cabin goes over, and for a moment they're in tune.`, 'sight:The Island Mill'),
      ],
      bye: `So it was only the wind having a lie-in. I feel much better. The Town: there's your stamp, still warm.` },
    { id: 'highmeadow', name: 'The High Meadow', who: 'Barnaby', at: 'shop:High Meadow Hut',
      hi: `Mind the kettle, it's the only thing up here that works first time. You want to see the good bits? I've got three, and none of them are uphill for long.`,
      show: { title: `Barnaby's loud hubs`, slot: 'hubs', ids: ['chris-king-classic', 'hope-pro-4', 'white-industries-mi5'] },
      leads: [
        L('See the High Meadow Mill', `Start with the mill, down the meadow. On a still night it pumps the lake back uphill. I've no explanation. The lake's never complained.`, `The High Meadow Mill. The puddle at the bottom is running the wrong way.`, 'sight:The High Meadow Mill'),
        L('Sit at the Falls Table', `See? Now the table by the falls. Bring a sandwich. If the fish jump for it, that's yours, that's the rule.`, `The Falls Table. Something jumps. You eat faster.`, 'sight:Falls Table'),
        L('Get in the Tarn Tub', `Fair's fair. Last one's the Tarn Tub. It's hot, it's always been hot, and there isn't a pipe.`, `The Tarn Tub. You look for the pipe. There isn't a pipe.`, 'sight:The Tarn Tub'),
      ],
      bye: `No pipe! I've had plumbers up here in tears. The High Meadow, stamped. It's a bit damp.` },
    { id: 'summit', name: 'The Summit', who: 'Philippa', at: 'shop:Junction Hut',
      hi: `Everything north goes through this junction: three lifts, four trails and me. Which way? All of them. In this order.`,
      leads: [
        L('Reach the Summit Lookout', `Up first. You can take the chair, and I'd think less of anybody who didn't. Climb the lookout and find your own front door.`, `The Summit Lookout. There's your door. You left the light on.`, 'sight:Summit Lookout'),
        L('Go under the Warm Arch', `Now the warm side. The sun gets stuck there. There's an arch that's still hot at midnight, and the lizards keep it to themselves.`, `The Warm Arch. A lizard looks at its watch.`, 'sight:Warm Arch'),
        L('Find the Slab Kiosk and see its back room', `Then down the slabs, off the trail, there's a kiosk that isn't on the map. Say Philippa sent you. Tyres the colour of toffee.`, `The Slab Kiosk. The shutter goes up by itself. Toffee, floor to ceiling.`, 'shop:Slab Kiosk', { back: 'tan' }),
      ],
      bye: `Up, over, down and back for tea. That's the whole hill. The Summit, stamped, and the chair's waiting.` },
    { id: 'lanterns', name: 'The Lantern Hills', who: 'Ottoline', at: 'shop:Lantern Hut',
      hi: `Oh good, you brought a bicycle. The lamps in these woods light themselves for bicycles. For walkers they pretend to be asleep.`,
      leads: [
        L('Find the First Lantern', `Begin at the First Lantern. Be polite. It was here before the hill.`, `The First Lantern. It brightens a little. You say good evening, to be safe.`, 'sight:First Lantern'),
        L('Find the gnome near the Maple Gate', `Very good. Now somebody small has been moving them about at night. Look off the trail by the Maple Gate, and don't startle him.`, `One gnome, one tiny ladder, one box of matches. He'd like you to say nothing.`, 'sight:Maple Gate', { hide: 'gnome' }),
        L('Sit on the Moss Bench', `Then I heard nothing. Off you go to the Moss Bench and sit until the woods forget about you. It takes about a minute.`, `The Moss Bench. After a minute, a deer. After two, the lanterns start talking again.`, 'sight:Moss Bench'),
      ],
      bye: `What did they say? No, don't tell me. The Lantern Hills. The stamp glows a bit, that's normal.` },
    { id: 'light', name: 'The Far Light', who: 'Cosmo', at: 'shop:Lighthouse Shack',
      hi: `You can see ${MAPS.fourwinds.name} from here on a clear day. On a very clear day it can see you. Stay for a bit. I've got old frames, and a view, and a job for you.`,
      leads: [
        L('Stand under the Far Light', `Go and stand under her. She turns once every eleven seconds and once a year she winks. I've missed it nine times.`, `The Far Light. Nine, ten, eleven. Did it?`, 'sight:The Far Light'),
        L('Find the television in the woods past the Farm Scarecrow', `It did! It must have. Now, the farm, right across the island. Their scarecrow has been getting ideas. They say it's got a television, in the trees.`, `A television in a tree. It's showing the cycling. The scarecrow is leaning.`, 'sight:Farm Scarecrow', { hide: 'tv' }),
        L('Find the Strand Anchor', `Who's winning? Never mind. Last one, down on the Strand there's an anchor, and nobody has found the ship. She may still be sailing round, looking for it.`, `The Strand Anchor. Far out, something toots.`, 'sight:Strand Anchor'),
      ],
      bye: `She'll come back for it. They do. The Far Light: hold it up, there. Wait for it. Eleven. Stamped.` },
  ],
  homespoke: [
    { id: 'spoketown', name: 'Spoke Street', who: 'Marguerite', at: 'sight:Mill Pond Bench',
      hi: `Sit, sit. The ducks have a question, but it'll keep. You came on the train? Well. Nobody's come on the train for a while. Go and see three things, and then you'll have been here.`,
      leads: [
        L('Leave something in the jar at the Hives', `Down past the orchard, the Hives. There's a jar that says HONEST HONEY. It's the honey that's honest. The jar's just a jar.`, `The Hives. You leave two caps in the jar. A bee comes out and checks.`, 'sight:The Hives'),
        L('Say hello to Ted in the orchard', `It's always the same bee. Now Ted, in the orchard. He's been standing there since spring. Ask him how it's going.`, `Ted. He's a scarecrow, in a helmet. It's going fine.`, 'sight:Ted'),
        L('Ask at the co-op about the bell drawer', `I'm glad. I worry. Last one: at the co-op there's a drawer you have to ask for. Say it's for me. Don't ring them all at once.`, `The co-op. The drawer opens, and everything in it rings, quietly, the way a drawer does.`, 'shop:Homespoke Bike Co-op', { back: 'bells' }),
      ],
      bye: `I heard it from here. So did the ducks, and that was their question. Spoke Street: there, and mind, it's wet.` },
    { id: 'therange', name: 'The Range', who: 'Anselm', at: 'shop:The Bench Hut',
      hi: `That's the hard part done. There's another part, but it's the same one again, only with a better view. Tea first? No? You'll want it later and it'll be cold.`,
      leads: [
        L('Swing on the Old Double', `Up and to the west there's a chair off the first lift. It never got to the top. Sit in it a bit. It likes to think it's going.`, `The Old Double. It swings. The mountain goes up and down slightly.`, 'sight:The Old Double'),
        L('Count the Six Small Travellers', `It'll get there. Now go on along, there's some people I'd like you to count. They're made of stone. Somebody knits for them.`, `The Six Small Travellers. Six of them, six hats. There's a seventh hat, folded, on the wall.`, 'sight:Six Small Travellers'),
        L('Put a stone on the Top Cairn', `Still seven, then. We leave it there in case. Now the top. Take a stone up with you. It doesn't have to be a good one.`, `The Top Cairn. You put your stone on. It looks as if it had been waiting for the gap.`, 'sight:Top Cairn'),
      ],
      bye: `The mountain's a stone taller. They'll have to change the sign. The Range. And your tea's here. It's cold.` },
    { id: 'kitehill', name: 'Kite Hill', who: 'Philomena', at: 'sight:Kite Hill Well',
      hi: `Shout something down it. Go on. It agrees with everybody. I came up here once to make a decision and it was no help at all. Lovely water, though.`,
      leads: [
        L('Light a candle at Saint Tubeless', `Down the road there's a chapel the size of a cupboard, to Saint Tubeless. Light a candle. Check your pressures. It's the same thing, really.`, `Saint Tubeless. One candle, one tire boot, and a very faint hiss, which stops.`, 'sight:Saint Tubeless'),
        L('Find the Eight Aunts on the downs', `Then you're looked after. South now, over the downs, to my aunts. They were dancing on a Sunday and they've not noticed it's over. Don't say anything.`, `The Eight Aunts. Eight tall stones, in a ring. One of them has just stopped.`, 'sight:The Eight Aunts'),
        L('Find the armchair near the Kite Field Bales', `That'll be Aunt Peg. She was never any good at it. Last thing: somebody carried an armchair up here for the kites, and then the grass grew. It's off by the bales.`, `An armchair, in the long grass. There's a kite string tied to one arm. It goes up quite a long way.`, 'sight:Kite Field Bales', { hide: 'armchair' }),
      ],
      bye: `Is it still up? It's been up since March! I haven't liked to pull it in. Kite Hill. Hold on to the stamp, it's windy.` },
    { id: 'lanternwood', name: 'Lantern Wood', who: 'Linus', at: 'shop:Lantern Wood Shed',
      hi: `You'll have seen the lanterns. No, I don't light them. I thought you did. Well, that's that conversation. There's some other things in the wood, if you've got time.`,
      leads: [
        L('Look at the Lost Axe', `There's an axe, south of here. It's been there as long as I have. The handle's as long as I am. Have a look and tell me I'm not imagining it.`, `The Lost Axe. You try to lift it. You decide it's fine where it is.`, 'sight:The Lost Axe'),
        L('Let something roll in the Crooked House', `So it's real. I was half hoping. Next, up the hill, the Crooked House. Put something round down on the floor.`, `The Crooked House. You put down an orange. It goes up the stairs.`, 'sight:The Crooked House'),
        L('Find the boot near the First Lantern', `It'll be down for supper. Now this one's been on my mind. There's a boot off the trail by the First Lantern. Just the one. I think it goes with the axe.`, `One boot. There's a bird living in it, and room for more birds.`, 'sight:First Lantern', { hide: 'boot' }),
      ],
      bye: `One axe, one boot. He can't have gone far. He could have gone very far. Lantern Wood, stamped. Good night. Is it night? Good night anyway.` },
    { id: 'bigtrees', name: 'The Big Trees', who: 'Thaddeus', at: 'sight:Ten Tree Table',
      hi: `Shh. Oh, it's all right, you can talk, I just like to say it. Everybody who comes in under here looks up, and walks into the table. That's what it's for.`,
      leads: [
        L('Call at the Stump House', `There's a stump along the way with a door in it. My sister's place. She'll be out. She's always out. Knock anyway.`, `The Stump House. You knock. The whole tree knocks back, much lower.`, 'sight:The Stump House'),
        L('Go in at the Doorway Tree', `That's her way of saying come in. Now the other one, the Doorway Tree. Go in one side and out of the other, and see if anything's different.`, `The Doorway Tree. You come out the other side. It's a bit later.`, 'sight:The Doorway Tree'),
        L('Check on the Dry Dock Canoes', `It does that. Last, there's a rack of canoes, half a mile from any water. Go and see if they've gone.`, `The Dry Dock Canoes. They're all here. One of them is wet.`, 'sight:Dry Dock Canoes'),
      ],
      bye: `Wet! They will go at night. I've asked them to leave a note. The Big Trees: this ink takes about four hundred years to dry.` },
    { id: 'slabs', name: 'The Slabs', who: 'Xiomara', at: 'shop:Slab Kiosk',
      hi: `Lemonade? It's the same lemonade as yesterday, but so is the weather. This used to be the bottom of the sea. You can tell, because everyone here is so relaxed.`,
      leads: [
        L('Meet the crab at the Pot Pile', `For example. There's a stack of eleven pots, by the shore. Ask for the crab.`, `The Pot Pile. The crab has seen eleven pots and chosen none of them.`, 'sight:Pot Pile'),
        L('Find Old Gerald', `He's retired. Now Old Gerald. He swam over this very spot, before the lemonade. He's lying down, over to the south.`, `Old Gerald. Forty feet of him, all bones, all smiling.`, 'sight:Old Gerald'),
        L('Look through the Keyhole', `He'd just heard a joke. It takes them a long time. Last one, the Keyhole. Put your eye to it and tell me who's in.`, `The Keyhole. The sea's in.`, 'sight:The Keyhole'),
      ],
      bye: `Of course it is, it never goes anywhere, it only says it will. The Slabs. The stamp's a bit sandy. So's the lemonade.` },
  ],
  harvard: [
    { id: 'square', name: 'The Square', who: 'Bartholomew', at: 'store',
      hi: `New here? Everyone is. I've been new here for thirty-one years. Let me send you round the Square. It isn't one, by the way. We've stopped bringing it up.`,
      leads: [
        L('Go down in the Pit', `There's a hole by the kiosk. They call it the Pit. Lovely acoustics, no ambition. Go down in it and look up.`, `The Pit. The whole town goes by, up there, from the knees down.`, 'at:7,18.5,6'),
        L('Breathe in at Leavitt & Peirce', `Did you see my knees? Good, aren't they. Next, the tobacconist on Mass Ave, the green one. Stand at the door and breathe in. That part's free.`, `Leavitt & Peirce. It smells of a long time ago. You breathe in about four caps' worth.`, 'at:114,72,8'),
        L('Watch the chess, and don\'t help', `You smell distinguished. Last thing: the chess tables, down by the bank. Go and watch. Don't help.`, `The chess tables. You don't help. It takes everything you have.`, 'at:23,43,7'),
      ],
      bye: `I helped once. In 1994. They still bring it up. The Square: there's your stamp. It's square, which makes one of us.` },
    { id: 'yard', name: 'The Yard', who: 'Constance', at: 'at:138,-103,8',
      hi: `Have you met the statue, through there? The sign on it says three things and they're all wrong. He's very popular. Have you got a minute? I've lost some things in the Yard. Not all at once.`,
      leads: [
        L('Look for an idea on the library steps', `The library steps, first. I went up them in October with an idea, and I came down without it.`, `The library steps. No idea. Quite a lot of pigeons, thinking.`, 'at:216,-41,9'),
        L('Ask after a saddle at Crimson & Chrome', `Then a pigeon has it, and good luck to them. Next, Crimson & Chrome. I left a saddle there to be broken in. Say it's for me.`, `Crimson & Chrome. It's broken in. It's been here so long it has opinions. They show you the shelf where it learned them.`, 'shop:Crimson & Chrome', { back: 'leather' }),
        L('Find an afternoon on the Quad Path', `It always had opinions. It wanted to be a sofa. Last one: I lost a whole afternoon on the Quad Path. See if it's still there.`, `The Quad Path. One afternoon, hardly used. You use it.`, 'trail:Quad Path'),
      ],
      bye: `Well, somebody ought to. That's everything, then, but the idea, and I think now it may have been about pigeons. The Yard, stamped.` },
    { id: 'river', name: 'The River', who: 'Eustace', at: 'shop:Boathouse Shed',
      hi: `I steer the boat. The boat's out. They left without me, and they're much faster, and nobody's told them to turn round.`,
      leads: [
        L('See if the Crew Anchor is holding', `While we wait, there's an anchor along the bank. It's ours. Go and see if it's holding.`, `The Crew Anchor. It's holding. It isn't tied to anything, but it's holding.`, 'sight:Crew Anchor'),
        L('Look for the boat from the footbridge', `It's a very loyal anchor. Now the footbridge, downstream. Stand in the middle and tell me if you see them.`, `The footbridge. No boat. One duck, going very hard, with nobody shouting at it.`, 'at:111,514,10'),
        L('Pay your respects to the Allston Rat', `A duck doesn't need telling. Last, over the river, the Allston Rat. Pay your respects. He's seen off more landlords than anybody.`, `The Allston Rat. You nod. You're fairly sure it was you who nodded.`, 'sight:The Allston Rat'),
      ],
      bye: `He'll have nodded first. He has manners. The River: that's you stamped. If you see eight people going backwards, tell them left.` },
    { id: 'observatory', name: 'Observatory Hill', who: 'Cordelia', at: 'shop:Observatory Hut',
      hi: `Is it dark out? I never look up to check, I do the paperwork. There's some things want looking at. Nearer things. Would you?`,
      leads: [
        L('Count Halley’s Cairn', `The cairn, up there. It gets a stone each time the comet's back. Count them for me. It won't take long.`, `Halley’s Cairn. You count it twice, to be polite.`, 'sight:Halley’s Cairn'),
        L('Find the rocket near the cairn', `It's back in 2061. I've got the stone ready, it's in my other coat. Now, the students built a rocket. It went up. It'll have come down somewhere near that cairn.`, `One rocket, in the leaves, a little bent. There's a mouse living in it. It has a very good view of some leaves.`, 'sight:Halley’s Cairn', { hide: 'rocket' }),
        L('Look at the sky from the Fresh Pond Bench', `Then it's crewed. I'll have to change the form. Last, the bench at Fresh Pond. Best place on the island for the sky. Look down.`, `The Fresh Pond Bench. There's the sky, all of it, with a swimmer going across.`, 'sight:Fresh Pond Bench'),
      ],
      bye: `I'll put the swimmer down as a comet. There's no box for swimmers. Observatory Hill: it's a bit smudged. That's the Milky Way.` },
    { id: 'shadyhill', name: 'Shady Hill', who: 'Ambrose', at: 'shop:Norton’s Lean-to',
      hi: `One moment. I'm writing my thesis. It's about why it isn't finished. It's going so well that I can't see an end to it.`,
      leads: [
        L('Tell the Thesis Committee it\'s Tuesday', `You could do me a kindness. My committee's up in the woods, seven of them, in a ring. Tell them Tuesday.`, `The Thesis Committee. You tell them Tuesday. They have heard about Tuesday.`, 'sight:The Thesis Committee'),
        L('Check on the Footnote Table', `Did they say anything? No? Oh, that's them pleased. Next, there's a table I mention twice. See that it's there once.`, `The Footnote Table. It's there once. Somebody has carved SEE ABOVE on it. You look up. Trees.`, 'sight:Footnote Table'),
        L('Remind the Lost Axe', `Trees! I'll put that in. Last, the Lost Axe, out to the east. It's overdue at the library. Don't bring it back, just mention it.`, `The Lost Axe. You mention it. It takes it very well.`, 'sight:The Lost Axe'),
      ],
      bye: `I'll thank you in the front. You'll be the longest chapter. Shady Hill, there. Is it Tuesday? Don't tell me.` },
    { id: 'port', name: 'The Port', who: 'Perpetua', at: 'shop:Port Kiosk',
      hi: `Mind the gulls, they're on their break. This is where things arrive. Mostly they've got the wrong address. I'm three things short, if you're going that way. Any way.`,
      leads: [
        L('Look for a parcel on Dana Hill', `There was a parcel for a Dana Hill. I sent it to Dana Hill. I've been lying awake. Go and look.`, `Dana Hill. The parcel's here, and it's been signed for. The hill has lovely handwriting.`, 'trail:Dana Hill'),
        L('Ask about the crate at Lug Nuts & Bolts', `I knew it. Next, Lug Nuts & Bolts got a crate with no name on it, and they've been too shy to open it. Say I said they could.`, `Lug Nuts & Bolts. They open the crate. Everything in it is purple. Nobody speaks for a while.`, 'shop:Lug Nuts & Bolts', { back: 'purple' }),
        L('Find a flamingo near the Last Bench', `Purple. Well, it's theirs now. Last one, a flamingo, plastic, going to Florida. I think it got off early. Try out by the Last Bench.`, `One flamingo, in the trees, looking at the water. It thinks it made it.`, 'sight:The Last Bench', { hide: 'flamingo' }),
      ],
      bye: `Then we won't tell it. The Port. This stamp was meant for somebody in Ohio, but it suits you.` },
  ],
};
// The passport: the page for the starting island has one stamp, given with the rail pass.
export const START_ISLE = 'tutorial';
// The ink each page is stamped in.
export const INK = { fourwinds: '#2f5d8a', fells: '#3f6b3a', paradise: '#b4541c', ridgegap: '#7a3b2e', bridges: '#a32626', tutorial: '#1f8a70', driftless: '#8a6a12',
  fellsisland: '#2d6a6a', highland: '#6b3f8a', redwood: '#8a3a22', volcano: '#c2321a', strade: '#5b6b1f', fattire: '#1f7fa3', wheelhouse: '#3f7d78', homespoke: '#2f4a6b', harvard: '#8c1c2c' };
// The parts a specialist has, of all the parts there are: [slot, part].
export const inBack = (id, PARTS) => { const B = BACKROOMS[id]; return B.slots.flatMap(slot => PARTS[slot].filter(p => p.id !== 'none' && !p.bling && !p.custom && (B.colours || !p.base) && B.fits(p, slot)).map(p => [slot, p])); };

// What people say about the island a new rider starts on (Finn, 2026-12-22: "have the various NPCs in the town be aware of it, but
// like have some kind of town pride. Like everyone says this is the starting area, but it's pretty nice here. I like a simple life").
// Said by riders you talk to (sesh.js) and over the counter (shopkeep.js), by map id. counter: the shopkeepers' own.
export const PRIDE = {
  tutorial: {
    riders: [
      "Everyone calls this the starting area. Fine. I started here in 1994 and I haven't finished.",
      "People get the rail pass and off they go. Then you see them back here on a Sunday, looking for a bench.",
      "The big island's got a gondola. We've got one chairlift and no queue.",
      "It's one hill. But it's a good hill, and it's always there when I want it.",
      "I like a simple life. Coffee, a lap of the pond, home before my toast goes cold.",
      "They say it's for beginners. I've been a beginner for thirty years and I'm getting quite good at it.",
      "My cousin moved to the big island for the mountains. She rings me up to ask how the pond is.",
      "Little Ringham. One ring up front, that's all you need round here.",
      "Six holes of mini golf, and I've never had to wait for one. You tell me who's living right.",
      "Nobody's ever been lost here. Some of us have tried.",
    ],
    counter: [
      "First time in Little Ringham? Everyone's first time is in Little Ringham.",
      "The starting area, they call it. I call it Tuesday. Have a look round.",
      "People buy one thing and catch the train. You can stay for a coffee, you know. It's nice here.",
      "I had an offer to open on the big island. Too many hills for the deliveries, and I'd miss the ducks.",
    ],
    hardware: [
      "Loose Screw Depot. If it's loose, we've got it. If it's a screw, we've probably got it.",
      "No, we're not part of a chain. There are just a lot of depots.",
      "Hammers, saws, the odd derailleur. A simple shop for a simple town, and I mean that as praise.",
      "Somebody asked if we do self-tapping screws. I said they can do what they like.",
    ],
  },
};
