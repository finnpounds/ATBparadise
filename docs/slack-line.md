# Slack Line, the fishing town on Old Chainstay

Finn, 2026-12-27: "the islands that go deep on the different hobbies should have all sorts of assets that are specific to the hobby ... all with their own fun architecture styles and quirky npc's"; "if there's a fishing town there need to be boats with motors on the back ... boarding and swimming and such should all be fully fleshed out"; "we need to rely more on showing". The name, the people, every word and every shape are Claude's, and **Finn has not played it yet**.

## The place (`src/slackline.js`, no drawing)

- On Big Lake's south shore. Everything is in the town's own frame: u meters east, v meters out from the bank, `at(u, v)` to the map's x and z. The Long Plank goes out to the square, which has a hole in it that five people fish; piers go on to the boats and the swimming platform, and there are decks to the smokehouse (west) and the houses (east).
- Every roof is a boat upside down. Lamps are bobbers on strings. The way in is two great fishing rods bent over the path. Keep to that: no plain gable, no plain lamp post.
- `laySlack` is called at the end of `layMarinas`, after everything that looks for a place of its own (the boxes too), so **it moves nothing already placed**. It gives floors (`marina: true`, or falling off beside them is not into deep water), solids, two lobster boats, two skiffs, an airboat, a jet ski and six traps.
- In Story mode it is there, on this island only (`!SECOND || BARE && MAP_ID === 'bridges'` in main.js); the told stories were written without it and don't have it.

## What there is to do (`src/slackfolk.js`)

- The five show you with their hands how big the fish is, each differently. It does go by, under them, now and then, and nobody looks up in time. The Museum of the Fish has it in two halves that don't match.
- Four shops (`SLACKS` in mainstreet.js): Slack & Sons, The Full Creel, Hook, Line & Sweater, The Smokehouse. On foot △ talks and □ opens the shop; from the bike, at the door, it is the shop.
- The bait machine, a cap a go. The landlord is a heron, and the rent is one fish.
- **Casting the post**: five parcels, five baskets. A stick aims, ✕ held loads the rod, letting go casts. The ring turns green when it would land. Forgiving on purpose. How it feels is a guess.
- In winter the lake is ice and the boats stay in, as at any dock.

## For a story (`window.slack`)

- `lean(k, now)`: Mrs. Plumb's hut from straight (0, as in Explore) to 12° over (1). Her furniture was cut to stand level while it leans, so it is crooked once the hut is straight. That is the joke: leave it. `SPOTS.bollard` is the anchor on the far side, `LEAN.hook` the hook on the hut, `SPOTS.front` a clear 3 m before the door.
- `gather(yes)` brings the shopkeepers out round the hole; `SPOTS.view` sees all of it with nothing in front. `hide(id, yes)` keeps somebody out of the way of a cast of its own, `who(id)` is their figure, `passes()` sends the fish by, `post.start()` is the casting.
- Casper has the winch: "Under the bench."

## Traps

- A roof boat's snow is worked out in the town's frame; Mrs. Plumb's is in her hut's own, or it stays behind when the hut leans.
- Falling in beside a deck counts as deep water even over the shallows (`dunk` in motoring.js), or the bike sits on the lake bed under the town.
- check.mjs walks and rides the whole town ("Slack Line: ..."): add new people, benches and baskets to the lists in slackline.js and it checks them too.
- Under the town with the lake dry (Finn, 2026-12-30, playing Story mode: "riding around under the old fishing town is glitched"). Two faults. The camera did not know there was a deck over it and sat in it or on top of it in 1,584 of 5,760 frames
  ridden by a bot (0 now: `src/viewroom.js`, rider-photos.md). And the huts, benches and boxes up on the decks were solid all the way down, so you hit walls that weren't there. Each now has the deck for its underside (the last number given to
  `addSolid`): **anything new and solid on the decks needs it too**, and check.mjs asks. The posts still stop you. Going in under the edges nobody was lifted onto a deck (199 places tried). Not tried with a real controller.
