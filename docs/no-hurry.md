# No Hurry: the story that is all bikes

A preview, not in the game: only the address `?hurry` opens it (`HURRY` in `src/maps.js`), on a save of its own, on Clearanceville. Nothing leads to it, and nothing of it shows without that address. For node: `HURRY=1 MAP=ridgegap node ...`.

**Finn, 2026-12-31:** "really think about what shops stock what. and maybe take a few islands that aren't used in the big story and work them over for this story"; "various types of bike shops. some that only sell newer models and standard components. and some that are like that but sell fancier parts. full variety. some little boutiques, that sell collections of the small factory shops. like real life"; "feel free to just look at all the assets and pop them wherever ... it's fine if there are two apiary locations in explore". On pace, the same night: "more bike progression opportunities in no hurry. that progression is way too slow".

## Shops (2026-12-31)

`src/hurry/shops.js`: `STOCK` is a kind of shop each, in the shape of `shopkinds.js`; `KEEPS` gives one to a workshop that was there already (`W.stock`, and `keeps(W)` reads it); `PLACES` are new shops, laid at the end of the island's list by `layTrade`. How many of each part is out is worked out from the catalogue (`laid`), so a new part is on the shelves the day it fits.

| Island | Shop | Keeps |
|---|---|---|
| Clearanceville | Gap Mills Cycle Works | used, before 2000, with the bins |
| | Main Street Cycles | new and standard |
| | Base Lodge Rentals | the old rental fleet |
| | The Bobbin Room (new, Alma) | nine small makers of the valley |
| | Good Clicks (a second one, Minna) | what shifts |
| | Whetstone | as it was, a maker's shed |
| Spindle Creek | Esofea Feed Mill | chains and small parts |
| | Norskedal Bicycle Works | racks, fenders, tall bars |
| | Ridgeville Implement | barn finds, before 1995 |
| | Hegg Ridge Harness Shop | leather |
| | Dead True (a second one, Ottoline) | wheels |
| | Grumble | as it was |
| Monte Cassetta | Marginal Gains (Lucio) | race parts from 2016 on, weighed |
| | Cicli del Corso (Fiamma) | nine small makers of the hills |
| | Officina Gino | silver race parts, 1950 to 1991 |
| | Bar La Piana | tires, tape, bottles, a pump |

Which shop has what, the prices, the names, the places and every line are Claude's. Finn has not played it or said yes to the route (Clearanceville, Spindle Creek, Monte Cassetta, Tallstem, Loch Ring). Tallstem's and Loch Ring's shops are designed and not built.

**Must hold:** without `?hurry` every shelf in the game is what it was (compared on Clearanceville, every shop, the first delivery). New shops go at the end of `PLACES`, because saves count workshops by position.

## The first leg (2026-12-31)

**Finn, 2026-12-31:** "make the jobs to get money plentiful and silly and simple. I want to move from island to island working on the bike and doing little quests. or like you go over a mountain pass that's on the far top of one map, sleep, and then the next map is over the pass and you ride downhill"; and earlier, of the stump, "yeah, like they do with breaks. I like the stump. I like the friends idea."

`src/hurry/leg.js` has who, where, the words and the rules; `src/hurry/play.js` draws it. `state.hurry.step` goes through `STEPS`:

1. **Frame, pile.** Three frames by a fence in Clearanceville, then three things off a pile of seven, each seen going on (the view stands beside the bike). One gear, a coaster brake.
2. **Town.** Nothing has to be done. Four jobs: a wedding cake that loses a layer with each hard landing, a kite that needs you past at 18 mph, a cat choosing a saddle, a race with Mr. Purcell, who takes the bus. None can be failed. What they pay goes through `quest()`. Three old bikes lean in the woods on the way up: one thing off each, or the frame.
3. **Camp**, by the fire tower on Ledge Ridge. Sitting down brings the evening on. Swap bikes for the morning or don't; the stump has a violet bar and a note; leave something of your own.
4. **Wake** over Spindle Creek at 9:12 on a fair morning, tents and all. The night is the change of map (`chooseMap('driftless')`), on a dark loading page. At 7:30 the valley is under its mist and you can't see the town.
5. **Down**, 1.4 mi, Bix and Hetty ahead of you (`rides.js`, as in the repairs), then the bike goes back to whoever's it is.

**Must hold:** `check.mjs` builds all 105 first bikes (three frames, every three of the seven) and each friend's and old bike. A borrowed bike is never in `owned`: `H.mine` keeps your own, the parts screen stays shut while you are on it, and a load puts the borrowed build back. `d.menu` while the view is lent wants `{ talk: {} }`, which puts the card at the left.

**Guesses, not felt by Finn:** all of it: the jobs, the words, the names, 18 mph, Mr. Purcell's pace, the pay, how fast friends ride down. Tried only by a bot that was carried between places: nobody has ridden it by hand.

## The second leg (2026-12-31)

Finn asked how it was coming ("progress on bike story?", 2026-12-31) and had said "okay nice, keep going with it all" of the shops and the route. `src/hurry/leg2.js` has who, where and the words, `src/hurry/creek.js` the jobs; the nights and mornings of both legs are tables in `leg.js` (`NIGHTS`, `DAWNS`, by map), which `play.js` runs alike. The step `done` is the stay at Spindle Creek, so a save from the first leg goes on by itself (`turn` puts the first stump's flags in `H.first`).

1. **Spindle Creek**, four jobs, none of which can be failed. Twelve ducks to herd back to the creek: they walk away from you, a little toward the water, and your bell brings them back over. Two wheels of cheese that roll 0.3 mi down Sugar Bush Trail: they wait for you at the top and stop at the bottom, and riding alongside catches one. Standing still for 18 s where the scarecrow was. A bike to build for Arvid: frame, tires, bars, saddle, basket, seen going together, and then he rides away on it.
2. **Camp** at the west mouth of Tunnel No. 3. Bix and Hetty have brought other bikes (an old Italian racer, a paper route bike). Arvid is there on yours if you built it, lends it, and rides down with you. The stump has violet pedals.
3. **Wake** at "the other end", a stone mouth in a bank high on Monte Cassetta (drawn by `play.js` at 540, -672, on that map only with `?hurry`), then a mile down the white road and up to the hill town.
4. **Monte Cassetta**, one job: carry five messages between Lucio and Fiamma, who don't speak. They have supper in the alley afterwards.

**Must hold:** `check.mjs` builds every bike Arvid could get, and both friends' second bikes. "It's Behind the Fence" stands at 545, -640: the tunnel's mouth keeps clear of it. The long grass is kept short where things stand in it (`MOWN` in `shops.js`).

**Guesses, not felt by Finn:** all of it, and most of all how the ducks steer and how fast the cheese goes (caught at 16 mph after about 0.1 and 0.2 mi by the bot). No sound was made for any of it. Tried by a bot, carried between places.

**Not built:** Tallstem, Loch Ring, the ride home and the end.
