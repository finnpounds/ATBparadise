# Bike shops and makers' sheds

Finn, 2026-12-28: "It would be kind of cool if the shops had like lots of inventory, like just think they were kind of like real bike shops, like some were more specialty than others, some had more of this, more of that, and yeah, like the actual bike factories in the game"; before that "have factories and workshops for all the brands, collabs, the whole nine yards". Offered: a co-op with bins, a race shop, a touring shop, a collector's tiny room, Red Ferrule, and sheds where you see a part made, with a bin of seconds and now and then one with your name on it. Finn: "Yes, please add all those."

`src/trade.js` is where they stand and how big they are, `src/shopkinds.js` what each kind of shop keeps and says, `src/making.js` what a shed makes, spoils and gives away, `src/tradeMesh.js`, `src/tradeLooks.js` and `src/tradeKit.js` how they look, `src/trading.js` the people, the stock on the walls and a part going through the machines. All designs, names, places, prices and lines are Claude's.

## What there is

| Place | Island | What it is |
|---|---|---|
| Slow Boat Cycles (Merrin) | Wrenchberg | The touring shop, on the car deck of an old ferry hauled up on the grass. Racks, bags, dynamos, wide tires. |
| Marginal Gains (Lucio) | Monte Cassetta | The race shop, in a stone barn. The newest there is, 1.6 times the price. |
| New Old Stock (Tobiah) | The Big Ring | The collector's one small room. Two in five of what is there isn't for sale until you've been in on three deliveries (`shy`, `KNOWN`). |
| Every co-op there was | everywhere | "The bins": 24 loose parts, worn, at about a third of the price. |
| Red Ferrule (Sumi), Kitamori Works (Osamu), Little Temple (Kiku) | The Big Ring | Colors and collabs; the one real factory; bells, one struck every 40 seconds. |
| Dottie Rae (Dottie), Birchall & Daughters (Orla), Whetstone (Al), Apiary (Bertil), Grumble (Magda) | Wrenchberg, Loch Ring, Clearanceville, Old Chainstay, Driftless | Brakes, saddles, cranks, hubs, frames. |
| Dead True (Ottoline), Five Points (Pascoe), Good Clicks (Minna) | Wrenchberg, on Ring Road round downtown | **Town shops that go deep on one thing**: wheels (rims, tires, hubs, spokes: about 80 out); what you touch (bars, saddles, grips, pedals: about 95); what clicks (derailleurs, shifters, cogs, cranks, and ten groupsets of any year in boxes). |
| Fat & Skinny (Bram) | Hollis, on Church Street | Tires: about 55, thin to fat. |

**The town shops** (Finn, 2026-12-28, 20:56Z: "this is getting good. in the towns like wrenchberg, have places like wheel shops with lots of different rims, tires, etc.."). Which four, their names, people and words are Claude's. Everything on a wall
is really for sale: `TOWN_SHOWS` in `src/townLooks.js` keeps each kind of thing in its own part of the shop (`of`) at a set size, the rest goes on `pegs`. What each keeps is in shopkinds.js. No whole bikes. One big thing says what a shop is from
down the street: a wheel turning on the roof, three cogs that turn each other, a row of bars, two stacks of tires. High Flange and Homespoke have no level place left by a road downtown (`tools/tradespots.mjs`), so there are none there.

A maker's shed sells only its own: **Made here** (new, a little under shop price; thirty at a time if it makes more than forty), **Seconds** (up to four a delivery at 0.45, each with what is wrong with it, and every third delivery one with your name on it, free) and **Have one made** (half as much again, yours at once, then seen going through the machines in about 15 seconds). Until 2026-12-29 a shed sold each part only in its first color; now three of the maker's colors come with each delivery (`dipped`), on every part that comes in them, and Have one made has a Color row and makes any (`dyesOf`). What was made for you, and what is a second, is remembered by part (`state.made`) and shown where the part is fitted.

## Rules

- **Saves count workshops by position**, and all eleven places are live since 2026-12-28, the makers' last. So whatever comes next goes after all of them, whoever it is for (`SPOTS` in trade.js).
- Laid last of all (`layTrade`, main.js and check.mjs), in Explore, no dice; nothing placed moves. Story mode has only the places with a `story` name (that is who keeps it there): Rae's, Bertil's and Osamu's sheds, never more than one on an island, since a save counts them by position (`makerjobs.js`). `tools/tradespots.mjs` finds a place: level, by a road, off trails, water, golf, footpaths and what else was laid.
- Their WORKSHOPS entries are `late`: main.js puts no yard round them, trading.js does all of it.
- **Fork racks** (Finn, 2026-12-29: "fork racks?", and "yeah" when told what they are): `FORKS_AT` in economy.js says how many forks hang in each kind of shop and which. Red Ferrule 18, on two rails along its back wall;
  Slow Boat 6 (bosses, big tires or springy blades), New Old Stock 5 from before 2000, a bike shop 4 from 2005 on, a co-op 3 old ones, Marginal Gains 3, the framebuilder 9 as before. Fat Tire Island's co-op and bike shop have only the ones for wide tires.
  Grumble's shed has Grumble's own two. The four town shops that go deep on one thing have none. Dice of its own, so no shelf changed; buying one leaves the rest where they hang. Each tile says if it goes on your bike and why not. How many, and the shops' mark-up on them, are guesses.
- A part added to the catalogue is on these shelves the day it fits a line in `shopkinds.js`; a maker's new part is in its shed at once. A new kind of part needs a line of its own there: seatposts, fenders, bottles, pumps and trailers got theirs the day they came (most at Slow Boat, droppers at Marginal Gains, old ones at New Old Stock, colored ones at Red Ferrule).
- You ride straight in. A step of over 0.2 m gets a ramp (a floor with `fall`).
- After dark: names glow a little, one lantern on a short post by the way in, gold light on the grass in front ("for lighting at night, think swedish/danish hygge", Finn, 2026-12-28). No white, nothing above head height.
- The upturned fishing boat Slow Boat was drawn as first is the glasshouse's on Loch Ring now: one hull in the game.
- One mesh each, drawn within 520 m; stock is hung when you come near, 4 ms a frame, and taken down when you leave.
- `check.mjs` rides into every one, and checks the stock. What a maker makes is only there with the names, so check one with `MAP=wheelhouse node check.mjs`.

## Not judged by Finn yet

Finn was sent the first two and had not answered when the rest went in. Not judged: every design, place, price and line; whether three visits is right for the collector; how the bell sounds (never heard, only that it is asked for). Not timed on Finn's Mac.
