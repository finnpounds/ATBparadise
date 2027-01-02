# Menus

The pause menu and the Book, selling, the shop's supplies, what a find opens on, Pack, the bag on foot. The rest of the parts screen is in [screens](screens.md).

- **The whole menu review, built** (Finn, 2027-01-01: "take a look at menus and inventory management from a game designer's perspective", then, shown a ranked list, "do it all. these all sound like good changes"). The rule it was made by: no new screens, and fewer things said at once.
  Ridden headless with a pretend DualSense in Explore, Story mode and No Hurry, selling with keys and mouse too. Nothing felt by Finn yet.
  - **A find is what Create opens on.** `take` (game.js) puts `fresh: 2` on a new part in `state.got`; the next Create is on its place, close up, tried on, with what it changes in words (`gains` in workshop.js: "Climbs steeper", "2 mph faster in mud") and ✕ to keep it on. One that won't go on says why.
    Moving on drops it. Until it has been rested on or fitted it has a New ribbon (`fresh: 1`), and so does the tile of its place. Only the newest find opens; the others just have ribbons.
  - **Selling is held** (`SELL_HOLD`, 0.55 s, a guess; the fill in workshop.css takes as long): ✕, Enter, or the tile held by mouse or finger. A tap says so and sells nothing. One press used to sell a frame, and Undo never covered sales.
    What you sold stays on that shop's counter for what you got for it (`state.onCounter`, a RIDER field; not `state.sold`, which is the bikes people bought from you) until you are at a shop on another island. Buying back gives the same part in the same condition.
  - **The Sell page** has what goes on none of your bikes first (your own and every one in the garage; never a frame, never a part set aside for a build), fifteen at most, then a row for each kind. One is open at a time (`folded`, `fold`).
    A folded row's parts are not written at all: 900 spares took up to half a second to write. Keep it so.
  - **Supplies on shelves**: it was 90 rows, twelve screens. For the road (tubes, patches, lube, the box map) stands open; coffee, camping, treats, discs, fishing, cameras and trail tools are a row each, with how many and from what price. The field kit could not be bought before (its button was not listened for).
  - **One Book.** The pause menu is Resume, Map, Missions, Bike and parts, Book, Phone, Ride with friends, Settings, Main menu; on foot "Back to the bike" too, by touch Full screen. The Book is a page of the same card (`notes` in settings.js): Passport, Skill tree, Learn tricks, Day book, Trophies and records.
    Tricks is a row of its own again, after Map (the same day): Finn wants it "obvious that you can just go there and do it" (tricks.md, "The trick chapters"). Learn tricks in the Book is hidden where it is.
    Story mode has no Passport or Skill tree there. Closing any of them comes back to the Book (`reading` in main.js). Trophies and records is the parts screen's old Book tab, which is no longer a tab. "Stuck? Back to a path", skipping the first lessons and starting No Hurry over are in Settings. A new thing to read goes in the Book.
  - **□ is Bike fit**, and back. Play build is the top row of Saved builds (□ still plays somebody else's bike, which has no fit of yours). The bar says how to move about only the first four times (`FEW`, `settings.ringSeen`), and Undo only when there is something to undo.
  - **Pack counts only in No Hurry** (`strict` in packing.js), where running out of room is the game. Elsewhere no pips, no "Ready for a night out", a bag is just Full, and the backpack takes the rest.
    So a loaded front bag no longer slows the steering in Explore and Story mode (`weight().front` is 0 there): a riding change, and the only one.
  - **The bag on foot shows the real things**, the pictures the R1 wheel draws (`picture`, `bagThing` in activities.js; camping things are tripgear.js's). A tile says which with `pic: [kind, id]`; one that is something you do keeps its sign.
