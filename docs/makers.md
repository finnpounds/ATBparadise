# Made-up makers

The world's own bike companies, what they call their parts, and how good each part is. Only on with `?brands` in the address until Finn says otherwise.

- **Our own names for everything** (Finn, 2026-12-28: "the loot system is so awesome, but hilariously imbalanced and constantly using proprietary names. I think this is fun but what if ... we make all new
  names for all items and use that to deepen the loot system. more is better I love loot. I want tiers, lots of stuff for every item class, and to retain all the fun of the bike building experience. maybe have
  different companies, like real life, and different groupsets of different ages and all that, and also the full blue lug equivalents of accessories and such. like a hyper real version of atb building. could
  really deepen the world, have factories and workshops for all the brands, collabs, the whole nine yards"). **Not live**: Finn has not yet seen the names or the tiers, and they show everywhere.
  - **Switch**: `BRANDS` in `src/makers.js`, true with `?brands` in the address (`BRANDS=1` for node). Like anything after a `?` it has a save of its own. Off, everything is as it was: on 2026-12-28 what world.js,
    venues.js, catalogue.js, completes.js and boxes.js export, 200 generations of drops, and the shelves were hashed on all 18 maps before and after, and none differed. To go live: make `BRANDS` true.
  - **A name is one line.** `src/makers.js` has the makers (name, island, town, years, what they make, their story, their usual grade); `src/partnames.js` has a line a part, `id=New name*grade`. **Ids never change**, so saves,
    builds, share links and every rule of what fits are untouched. A new part needs a line there; check.mjs says so.
  - **How** (`src/brands.js`): `relabel` runs at the end of catalogue.js and gives each part `brand`, `name`, `by` (its maker's key), `grade`, and `real`, the maker it had. A rule that goes by the maker must ask `madeBy(p)`, not
    `p.brand` (loot.js, localbook.js, weekend.js and others do). Decals, tyre labels and derailleur names are drawn from brand and name, so they follow. Groupsets are a family and a year (Alpine 91), by the word lists at the top of partnames.js.
  - **Grades** (`GRADES`): Parts bin, Everyday, Good stuff, Heirloom, Unicorn. A grade sets the price (0.6, 1, 2, 4, 8 times), how often a drop is one (24, 41, 25, 8, 2 in 100), how fast it wears (1.3 down to 0.5) and the caps
    that come with a find. It never changes how a part rides: its own numbers do that. The cause of the imbalance: a price went by the slot and the wear alone, so every hub cost the same, and `rarity()` called every hub, rim and frame rare.
    All five sets of numbers are guesses nobody has played.
  - **Collabs** (`COLLABS`): 24 parts from two makers, a shape already modelled (`looks`) in a colour nobody else gets. In the preview only; they are added to the lists last, and are `late`.
  - Names were looked up on the web against real bike brands on 2026-12-28 and the clashes changed (Fettle, Gnarwhal, Snaggletooth, Trigon, Molten, Tanuki). About 60 of the 94 were searched. That is not a trademark search.
  - **Still real, or not done**: people's lines, the logbook, local quests and the told stories say real names; clothes, skis, boards, discs, kendamas, guns, rods, drinks; ids and comments in the code. PDOX, the bikes Finn has owned, and
    real places wait on Finn. No maker has a building yet.
  - **What still points at a real thing without its name**: the colored spokes, if Tizzy & Hush ever get them, and the paint fades: in general use. The frames that did (Threecorner's triangle, Celestino's sky color, the Lump's step-through
    and brass edges, the Avalon's cream panels, the Dune's black and yellow) were reshaped or repainted on 2026-12-28, with `?brands` only (`RESHAPED` in brands.js; docs/world-frames.md).
