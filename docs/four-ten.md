# The 4:10: the suitcase, and one way into every story

Finn, 2026-12-26: "I'm dreaming of one giant story somehow, tying together everything we've made into a combo of the railroaded stories and the open world stories, and make them all connect". Then: "something that pushes the story forward at
the start", missions with free time between them "where you can work on your stuff", and "the whole game is like a collection of short stories that you play through, in a sense, if you want to". **The suitcase, what is in it, the tags, the
4:10 as the way there and every word are Claude's.** Played by a bot and looked at in stills; Finn has not seen it. How the whole of it ends is in Claude's write-up and not in the game yet, so it isn't told here either.

## The evening it falls (`src/caseMoment.js`)

After the first evening on Little Ringham, when Hal has seen the train that isn't theirs, it comes by once more and drops something. Three scenes, about 80 seconds: `station` (it falls off the back; pick it up), `chase` (Shore Road with the case on the
rack, 1,100 ft; the train is on the road, always 25 to 80 ft ahead however you ride, and where the land stops it doesn't), `case` (nine things on a table by the shed, each with a tag; hold up as many as you like; Hal says whose writing it is).
It is the third scene list of an island that is no repair's (`also` in moments.js). Skipping it, or shutting the page in the middle, leaves you with the case: it is yours in the save before the scene starts.

A story game that is already past that evening finds the case on the platform of whichever island it is on (main.js `caseWaits`). **Never in Explore, and never while riding with friends.**

## The case (`src/suitcase.js`, no drawing in it)

- `THINGS`: nine, each with a tag that has a place on it and no name. Five belong to a told story (`story`): the badge to [Seven Owners](owners.md), the whistle to [The 8:15](train.md) (id `train`), the jacket to [Second Best Day Ever](second.md),
  the index card to [Independent Study](study.md), the jar of rain to [Standing Water](water-story.md). The other four, and any story the game doesn't have yet, say that the 4:10 doesn't stop there yet. They open by themselves once the story is in `TOLD` (second/story.js).
- At any station the action button offers the case. Pick a thing and you play **the next chapter** of its story, then you are back on that platform. A chapter may be several parts of one name: they are played on end.
- `state.suitcase` is in `RIDER` (saves.js), so it goes from island to island with you. `done` holds part ids. Things are saved by id: add, never rename.
- What comes home so far: Jo's song, on your own radio (`SONG`, one list for her chapter and for the case). Each story should bring something home that you can use on the islands; the rest are not built.

## A visit: a told story from the middle of your own game (`src/maps.js` `VISIT`)

- `goVisit({ story, part, thing, from })` puts it in this tab's sessionStorage and loads the page again as that story. `goHome(done)` (second/save.js) comes back, and leaves word in `altbike.home`, which main.js reads, puts you on the platform and says it on a card.
- It has a save of its own beside the three, `~case`, so **a story you are halfway through from the menu is not touched**, and neither is your own game. `STORY_NOW` is which save of a story is being played: a slot, `again` or `case`.
- **Each of your own three saves has its own `case`** (`caseOf` in maps.js: `case`, `case2`, `case3`; 2026-12-26). Before that they shared one, so a second player's suitcase took the first one's place in a chapter, and a new game found the old game's notes in the stories.
  Deleting a save or starting it over clears its visits too (`clearVisits`, saves.js). check.mjs holds both.
- The chapter's end is where the story would go on to a part with another name: `keep` and `finish` in second/save.js turn that into going home. Whoever calls those and then loads the page again must ask `goingHome()` first.
- **A story's last step has to end on a visit.** Second Best Day Ever's is the town, yours for good, and never does: from the suitcase you could only leave early, and the jacket could never be taken back (found by a bot, 2026-12-26). `open` in ch12.js is left out when `VISIT` is set. A new story that ends in free riding needs the same line.
- Come away early ("Home on the 4:10" on the pause card) and it goes on from the same step next time.
- A test tab keeps its own address in `from` and comes back to it.

## Testing

`?test&map=tutorial`, then in the console `moments.play('case')` (skip the arrival first). For the case without the evening: `import('./src/suitcase.js').then(m => m.pickUp(state))` and ride to the station. check.mjs holds the things, their stories and the order of chapters.

**A guess, and unfelt:** the pace of the chase, how far ahead the train keeps, all the sound, and whether choosing between nine things on the first evening is a pull or a pile.
