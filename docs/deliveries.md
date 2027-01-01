# Deliveries

Parcels from shop to shop: who sends what, picking one up, riders who run some. `src/freight.js` has the rules, `freightMesh.js` the hand-over, `freightCard.js` the little map, `couriers.js` the riders.

## What Finn asked for

- 2027-01-01: "when you go to shops and it's like deliver a parcel is a thing, there should be a simpler menu ... there's like a short animation, they like give it to you. You pop it on the bike or something. Just like in game though, no cutscene. And it should be like, you know, pick up parcel ... Batch of brakes for this bike shop ... the specialty shops could, you know, deliver to the shops that stock them, and just that rule could be true in general, and it could just kind of make sense, and you could help those shops out with those deliveries. And, like, little NPCs could also, like, occasionally run them on routes."
- "there should be a button like that's like pick up parcel, and another button that's like go into shop is what I mean."
- "from the, like, disc golf locations or whatever, like, you could deliver to general stores that could have those things in them in the towns."
- "for the deliver a parcel, it should like show where on the map you're delivering it in general, so you can just know."

## What it does

- **Who sends what** (`routes`). A maker sends what it makes, and a shop that goes deep on something (`DEEP`) what it is deep on, only to shops that stock that part (`stocks` in economy.js). The bike shop and the co-op send to the sheds; a shed sends spares to the co-op and to other sheds. What is broken goes to whoever mends it (`MENDS`). The disc shop and the slingshot shop supply the corner store; the store sends snacks and coffee round. Nobody sells parts to a maker or a framebuilder.
- **A place** is a number in `WORKSHOPS`, or `'store'`, `'disc'`, `'club'`. Ask `placeOf`, never `WORKSHOPS[q.to]`. The three hobby counters are off in Story mode (`SPECIAL`).
- **Two a shop**, new ones every 4 km ridden, the first for somewhere nearer by. The keys are the notice board's old ones, so a parcel taken or done in an older save still counts.
- **At the counter**: with a parcel for them, the action button hands it over. With one waiting and room for it, the button picks it up, and Square (I on the keys) goes into the shop. Otherwise it is talking to them, as before. On the bike and on foot (`dealAt` in main.js). The first parcel always fits, on your back if nowhere else. The shop screen's notice board still lists them.
- **The little map** is over the round one while a parcel is offered: you, a dotted line, a star where it goes, how far and which way. Once you take it, it is followed and the waypoint is set, as since 2026-12-20.
- **The hand-over**: the box comes up in their hands, goes to yours if you are on foot, and onto the rack, basket or your back, in about a second. Off the bike, it stays in your arms until you are by the bike, or 20 seconds. The save has it from the press. The three hobby counters have somebody by the door for it, with no name.
- **What arrives is on the shelf** (`arrived`, `state.brought`, the newest six a place): at a shop "came in by bike", at the corner store a shelf of discs and slingshots that is only there while there are some.
- **Riders** run one every 150 seconds, two at most at once, in Explore and No Hurry: to the shop, seven seconds there, over the trails with the box on, and it is on the shelf where it went. They say what they have as they pass. One who is asked along by you, or races, drops the errand.

## Must not be broken

- Parcels from before have only `{ key, to, size, pay }`: "a parcel", and still good.
- `check.mjs` proves every parcel is for a shop that stocks it, and that it gets on the shelf.

## Not judged by Finn yet

Every word, weight, size, time and the pay (it goes by distance and size; in No Hurry 0.4 of it, no-hurry.md) is a guess. Not heard, not felt on a real controller, and a rider with a box was looked at on a bare page, not met on a trail.
