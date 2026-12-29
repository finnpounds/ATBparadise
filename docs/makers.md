# Made-up makers

The world's own bike companies, what they call their parts, and how good each part is. On for everybody since 2026-12-28.

- **Our own names for everything** (Finn, 2026-12-28: "the loot system is so awesome, but hilariously imbalanced and constantly using proprietary names. I think this is fun but what if ... we make all new
  names for all items and use that to deepen the loot system. more is better I love loot. I want tiers, lots of stuff for every item class, and to retain all the fun of the bike building experience. maybe have
  different companies, like real life, and different groupsets of different ages and all that, and also the full blue lug equivalents of accessories and such. like a hyper real version of atb building. could
  really deepen the world, have factories and workshops for all the brands, collabs, the whole nine yards"). **Live** since 2026-12-28 (Finn, 20:36Z, asked whether the made-up names go live: "yes. go for it.").
  - **Switch**: `BRANDS` in `src/makers.js` is always on. `REALNAMES=1` turns it off for node only, to compare with before. Turning it on moved nothing: with and without, what world.js and venues.js hold on the whole land
  - **No real frame name is left** (Finn, 2026-12-28: "No more real frame names in the game. Looks are fine"): not Finn's own old bikes either; they keep their looks. An old save, a saved build and a shared link have the old names written in them:
    `renamed` in brands.js puts the new ones in as they load. A name somebody typed stays. The stories' folders count too: check.mjs reads every file under `src/` for a real name.
    was compared on all 18 maps on 2026-12-28, and only the eight makers' places (docs/trade.md), the plants under them and the drops' colors differ. The game with the real names and the old models is kept on Finn's Mac
    (`Games/AltBike real names`, commit 934d8600), at Finn's wish.
  - **A name is one line.** `src/makers.js` has the makers (name, island, town, years, what they make, their story, their usual grade); `src/partnames.js` has a line a part, `id=New name*grade`. **Ids never change**, so saves,
    builds, share links and every rule of what fits are untouched. A new part needs a line there; check.mjs says so.
  - **How** (`src/brands.js`): `relabel` runs at the end of catalogue.js and gives each part `brand`, `name`, `by` (its maker's key), `grade`, and `real`, the maker it had. A rule that goes by the maker must ask `madeBy(p)`, not
    `p.brand` (loot.js, localbook.js, weekend.js and others do). Decals, tyre labels and derailleur names are drawn from brand and name, so they follow. Groupsets are a family and a year (Alpine 91), by the word lists at the top of partnames.js.
  - **Grades** (`GRADES`): Parts bin, Everyday, Good stuff, Heirloom, Unicorn. A grade sets the price (0.6, 1, 2, 4, 8 times), how often a drop is one (24, 41, 25, 8, 2 in 100), how fast it wears (1.3 down to 0.5) and the caps
    that come with a find. It never changes how a part rides: its own numbers do that. The cause of the imbalance: a price went by the slot and the wear alone, so every hub cost the same, and `rarity()` called every hub, rim and frame rare.
    All five sets of numbers are guesses nobody has played.
  - **Collabs** (`COLLABS`): 24 parts from two makers, a shape already modelled (`looks`) in a colour nobody else gets. They are added to the lists last, and are `late`.
  - Names were looked up on the web against real bike brands on 2026-12-28 and the clashes changed (Fettle, Gnarwhal, Snaggletooth, Trigon, Molten, Tanuki). About 60 of the 94 were searched. That is not a trademark search.
  - **What people say** matches: talk, the local book, lessons, the riders' and ready-made bikes, and bike clothes say the new names. check.mjs fails when a line of talk in `src/` says a real bike maker's name. Finn's own old bikes are
    renamed too (My Moondance, My Bedrock, My Flirtateür): Claude's call.
  - **Still real**: PDOX, Harvard Square, the Fells and other real places; clothes that are not for cycling, skis, boards, discs, kendamas, guns, rods, camping things, drinks; ids and comments in the code.
  - **Prices moved with the grades**: a complete bike at Wrenchberg Cycles was 196 to 277 caps and is 234 to 832, at the co-op 85 to 123 and now 90 to 467. A guess, not played.
  - **What still points at a real thing without its name**: the colored spokes, if Tizzy & Hush ever get them, and the paint fades: in general use. The frames that did (Threecorner's triangle, Celestino's sky color, the Lump's step-through
    and brass edges, the Avalon's cream panels, the Dune's black and yellow) were reshaped or repainted on 2026-12-28, and then every frame was drawn again the same day (`src/ownframes.js`; docs/world-frames.md).
- **Three makers with a look of their own** (Finn, 2026-12-28: "what would you add?"; "one bike brand that's all drillium parts would be crazy"; "different design aesthetics throughout the different ones, and maybe there's ones of
  different eras, like the older stuff's all more like" silver and drilled; brands "like Paul and White Industries, where everything is like super cool and angular and distinctive, but also like a really nice accent piece on kind of
  like an old bike"). 44 parts, `src/makerparts.js` is the data, `src/houses.js` draws what you know each maker by, and `partMesh.js` the clamps and bearings every such part has.
  - **Mostly Air** (Dropout, 1979): one person with one drill press. A part in every slot that can take holes, 5 to 100 g lighter each. They wear 1.6 times as fast as their grade says (`FRAIL` in brands.js), and a bike with ten
    drilled parts on it, anybody's, whistles from about 18 mph (`whistle` in tune.js, `flute` in sound.js; eight parts whistle faintly).
  - **Kitewright** (Clearanceville, 2014): flat facets, one broad chamfer, kite-shaped windows and one bright color down inside them, in seven colorways. Meant as the one new thing on an old silver bike.
  - **Swann & Spooner** (Kilbrae, 1861 to 1958): old silver. Slim waists that swell at the end, a goose-necked stem, a fine beaded edge. Heavier than anything near it, and heirlooms.
  - **Drawn again** (Finn, 2026-12-28, of the first drawings: "Swan and Spooner looks pretty good. Those pedals need some work. Kite right is okay. Pedals need work too. Cranks don't look that good, but they're starting to", and of the lights and
    bells "okay, getting there"; also "Z-posts are pretty cool. Thumb shifters are nice", "the trailers might be overkill": add no more trailers).
    The wire-hoop pedal is gone: `swann-toast-rack-pedals` keeps its id but is now the Fish Knife, a bear trap: Finn, 18:35Z, of a plainer sawn cage, "should look like bear trap mks pedals somewhat". Kitewright's is a thin braced frame. A crank whose ring stays on it has a `star` (houses.js), the arms
    from the boss to the ring, where the ring used to float behind a bare arm. Arms are one outline with flutes or a pocket sunk in it: a pocket's half width plus the bevel must stay inside the arm's half width less the bevel, or the face closes over it.
    Every bell has a proper clamp and a sprung striker; the Long Note was a singing bowl and is a deep brass bell. The two made-up headlamps have shapes of their own (`porch`, `moon`), and so have the tail lights. Finn, 18:35Z, of Mostly Air's cranks: "the holes in the crank arms are too much, just make the arms fluted". So their arms have two flutes and
    **no holes**; their rings are still drilled.
  - **One language a maker, the same on every part**, so it can be named from across the room. Every shape is made up; no part is a copy of a real one.
  - **No joke shapes** (Finn, 2026-12-28, of the first new frames: "the gimmicky ones are bad"). A fourth maker, bronze cast from twigs with leaves on, was drawn and left out for it, and so were a stem with eyes and a pedal with a loop
    to carry it by. A part has to look as if somebody could have made and sold it.
  - A part here has `by` from the start, `house` (who draws it), `grade` and `says`, a line of what is known about it, shown when you find it and on its card in the parts screen. No line in partnames.js: `relabel` passes it by.
  - **Guesses:** every number, how fast the drilled ones wear, the whistle's pitch and loudness. Nobody has ridden them or heard it.
- **Six groupsets of our own** (Finn, 2026-12-28, 18:41Z: "more groupsets, one like paul, one that's like garbaruk, one that's like shimano xtr (that blue-ish pewter) and one that's like old shimano deerhead. and a sram type
  groupset. grx as well. these are the inspirations for the dream world of bike parts I want, among others").  `src/setparts.js` is the data (parts, the boxes they come in, colors), `src/setlooks.js`
  how each is drawn, in the same shape as a maker in houses.js, whose `HOUSES` they join. Drivetrain, and the brakes, hubs, rotors, pedals and small things that go with it.
  - **Rowlock**, Dottie Rae (Paul): 1x8 friction, silver plate with square shoulders, big slotted washers, one green stripe. Boat words. **Lace**, Koronka, a maker of its own (Garbaruk): 1x12, triangles cut out of everything, dyed.
    **Rainshadow**, Kitamori 1995 (XTR): 3x8, smooth blue-gray pewter, V-brakes. **Kamoshika**, Kitamori 1982 (Deerhead): 3x6 friction, polished, a serow's head engraved, the only Unicorns of the six. **Landslide**, Knurl (SRAM):
    1x12, black slabs, the three biggest cogs copper (`big` on a cassette). **Towpath**, Kitamori 2020 (GRX): 2x11 for drop bars, charcoal.
  - **What fits what:** Kitamori's pull is the ordinary one (`shimano`, `road11`, `friction`), so its sets mix with old parts; Lace takes `shimano12`; Landslide has a pull of its own, `knurl12`, and mixes with nothing.
  - **New with Towpath:** paddle shifters (`type: 'dual'`), drawn behind the blade of any drop-bar brake lever, and hydraulic levers for drop bars. A hydraulic brake goes on a bar if some lever with its hose is made for that bar.
  - **Finn's verdict** (2026-12-28, 20:16Z): "towpath is good, landslide is good but lose the orange chain, and make just the biggest rings on the cassette orange. kamoshika is awesoe, I like the gold accents. make the cantilevers
    better. I love all the paul models in the game too. keep them". Done: both; Kamoshika's cantilever is a forged arm of the wide 1982 sort with the head on a gold-rimmed cap; every cantilever's straddle yoke is a pressed plate, and a made-up
    maker's has a shoe round its pad. **The drawings of Paul's parts stay**, whatever happens to the names.
  - The serow is our own drawing: soft ears, short horns. An early one read as a horned skull.
  - Every other cog in a cassette is a shade darker, on every cassette, or a big one in one color is a flat disc.
  - **Guesses:** every weight, shift and braking number. Nobody has ridden them, and Finn has only seen the pictures.
- **The same companies in other years, three very small makers, and deep rims** (Finn, 2026-12-28, 20:16Z: "I like big tires but also variety is nice. deep dish rims. keep trying with components and groupsets. I want there to be different
  years of the component brands, like in real life. and a few companies that just make cool bespoke stuff").
  - **Years** (`src/yearparts.js`, drawn in `src/yearlooks.js`): seven boxed groupsets with their brakes, levers and hubs. Kitamori **Kamoshika 1986** (black, the serow in gold, 3x6 and the first that clicked), **Rainshadow 2003** (3x9, discs, darker) and
    **2019** (1x12, nearly black with one pale line); Knurl **Scree 1995** (3x8 twist shifters, molded, light gray, three slashes in blue, gold and red, the cheap one); Rondella **Cavalcata 1989** (3x7 friction, heavy and polished, a horseshoe, a Unicorn; called Mulattiera for an hour);
    Harukaze **Kogarashi 1992** (3x7, gun gray with red, blue or brass grease caps, a color a part: `YEAR_COLOURS`; its last group before it closed in 1994) and **Tsubame 1979** (2x6 friction, silver and gold, a swallow). What a family keeps from year to year is one thing you can name.
    The year is in the name only where another year has the same name. Pulls: `shimano`, `shimano12`, `sram`, `suntour`, `friction`, so each mixes with the old parts of its kind.
  - **Small makers** (`src/smallparts.js`, `src/smalllooks.js`): **Kiln Street**, enamel in two colors with a bright line where they meet, five pairs of colors; **Marrow**, titanium tube with the weld's straw, violet and blue at every joint;
    **Hobday**, brass off a lathe, with a band of teeth wherever a hand goes. Accent pieces, no whole groupsets.
  - **Deep rims** (`rims` in `src/setparts.js`): Soup Bowl 30, Deeper End 43, Catino 36, Tub Thumper (24 to 56), Colander 38 and 52, Overburden 45. None is yellow: docs/bike-looks.md, "No yellow rims". `deep` on a rim is how far it comes in toward the hub, in mm; the wheel is drawn that deep with shorter spokes and a longer
    valve (`rimWalls`, `rimHalf` in partMesh.js), and the Deep V that was there before has it too. It changes weight and strength by their own numbers only: no crosswind.
  - **Finn on those** (2026-12-28, 20:40Z to 20:44Z): "these all look great. make a really good m950-looking derailleur model for the xtr-like groupset. and show me more groupsets"; "make scree like the shimano tricolor colors.";
    "kogarashi is close, make the red screws a different color sometimes. maybe blue, or brass,I don't know. for mulattiera, make the groupset logo like a horseshoe, and change the name to something equestrian." Done. Scree's three colors are from memory, not from a source.
  - **Six more** (`src/moreparts.js`, drawn in `src/morelooks.js`): Violet Hour **Dusk 1994** (3x8, cut from the bar, purple, a Unicorn); Nobbut **Gritstone 2018** (1x12, blue with the cutter's lines left on); Rondella **Volata 1986** (2x7 friction for the
    road, silver, a swift, a Unicorn); Mirabelle **Bleuet 1958** (2x5 friction, a blue enamel cornflower on every pivot); Haguruma **Banked 1977** (track, fixed, gold chain); Goodenough **Plenty 2021** (1x10, black with one cream dot, the cheapest).
  - **Guesses:** every number. Finn has not ridden any of it.
- **Many Hands, the groupset you can only earn** (Finn, 2026-12-29: "I do enjoy the maker shops, and it could be cool to have them have side quests where you get like a group set or something if you do everything, like a special one, a special group set."). Read as: all the makers' quests, so it comes together as you go. Thirteen parts in `src/handparts.js`, from the five makers with a quest, one an island: shifters (Hobday), brakes and levers (Dottie Rae), crankset and pedals (Whetstone), hubs (Apiary), derailleurs, cassette and chain (Kitamori); last, when all five are done, the saddle (Birchall). The quests hand them over by id (`manyhands-…`); a piece can move to another maker by its `by`, never by its id.
  `bling: true` keeps them out of shops, sheds, boxes, drops and a rider's saddlebag; `check.mjs` looks through the shelves and stashes for them. No box in `drivetrain`, since boxes are sold. Friction and common sizes, a rim and a disc kind of the brake and the hub: give the one the frame takes.
  Look (`src/handslooks.js`): polished silver, dark blue enamel, brass; one mark on all, a wheel of five spokes, a maker each (a ring of dots looked like a flag); the cage is a harp. Guesses, not felt by Finn: every ride number.
