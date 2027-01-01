# Saves, sign-in and riding with friends

Cloud saves, the main menu and three saves, rides and games with friends.

- Cloud saves (Finn, 2026-12-21: "safely do game saves for people. Like just a little login screen ... simple, safe, easy";
  he picked the lowest-risk plan): optional, under Settings › Map and save. Sign in with Google only (no passwords kept anywhere;
  Apple needs a paid developer account). The game talks to Supabase Auth and PostgREST with fetch (cloud.js, PKCE), in its own
  project (`altbike`, icmfbewyruajaujpacqy; Finn, 2026-12-21: not cksim). One row per player, `altbike_saves` (user id, the Export save object, server
  time); row level security keeps each row to its owner; `altbike_delete_me()` deletes the sign-in and, by cascade, the save.
  Nothing else is kept. Only the real save syncs (`SAVE_TAG === ''`): a test tab never touches the cloud. On load, before the
  game reads the save (`cloudboot.js`, imported by index.html ahead of main.js), a cloud row newer than this browser's last
  sync is loaded (newest wins; the browser's own progress is kept among its earlier copies, `src/backups.js`, and its own settings are kept);
  the first sign-in on a browser with progress of its own asks which to keep (the account's, this browser's, or a new game).
  A start screen (Finn, 2026-12-21: "one save for everyone just with their Gmail account"): until a browser has signed in or
  picked Play as guest (`altbike.cloud.guest`), the game opens on a card with both (`welcome`, `choose` in cloud.js, over the
  loading screen; mouse, keys or a pad). Signing in to an empty account from a browser with progress asks: bring it, or start a
  new game. Settings › Map and save › Start a new game (`newGame`): downloads this browser's save as a file, clears it (keeping
  the settings and rigs), starts on Starling Island, and when signed in the new game replaces the account's save 5 s in. While playing it sends the save every minute
  and when the page is hidden, only if it changed, and only if the account still holds the save this browser last saw (Finn, 2026-12-21:
  two devices at once): if another device has saved since, nothing goes up and a card asks to load that save (this one kept among
  the earlier saves) or keep this one and replace it. `privacy.html`: what is kept, Supabase in the US, delete, 13 and older, and what riding with friends shares.
  `terms.html` (Finn, 2026-12-21): plain terms, linked from the sign-in card and Settings; the code and art may be looked at, reuse is by asking.
  Supabase setup needed by hand (Finn's accounts): the Google provider (a Google Cloud OAuth client) and the redirect URLs
  (the Pages address and `http://localhost:5183/`). Tested headless against a mocked Supabase only.
- Main menu and three saves (Finn, 2026-12-22, on a story mode beside the game: "How hard would that be if you wanted to have a few different saves?";
  he picked saves and menu first, no story yet). The game opens on Explore (carry on with the save played last), Saves and Stories (coming
  later, can't be picked). Not for a browser with no progress (it starts at once, as before), nor on a reload, a crossing, a ride or bike
  link, or a test tab; Main menu on the pause menu comes back to it. Save 1 keeps the keys the game always had; 2 and 3 end in `~2` and `~3`
  (`slotTag`; also `altbike.map~2`). A tab keeps its own save (`sessionStorage altbike.slot`), so two tabs can play two. "Is this the real game" is `!TEST`
  (maps.js), no longer `SAVE_TAG === ''`. The account's one row carries all three (`exportAll`: the first as before, the others under
  `slots`), so a row from an old page leaves 2 and 3 alone. Saved rigs are shared by all three; the photo album shows the save's own.
  Export, Import and Start a new game work on the save being played. The Stories design is a doc in the project. Not played by Finn.
  Since 2026-12-28 the menu is four rows, Story, Explore, Tales (it was Stories) and Kendama (kendama.md), with Saves a small word under them (Finn: "just story, explore, stories (or tales or something), and kendama mode"). Explore is the one lit, so one press still carries on. "Tales" and what is small are Claude's.
  Kingpin Pass and Ski Four Winds are small words too, on localhost only (Finn: "hide longboard and ski simulator links in the site main menu. I'll use localhost for tweaks from here on"; `DESK` in menu.js); `?board` and `?ski` still open them on the site.
- Riding with friends (Finn, 2026-12-20: "a simple version of this. I want 4 players ... drop items and other people pick them up"):
  Pause menu › Ride with friends › Invite friends hosts a ride on this device and copies a link (`…/#ride=CODE`); friends anywhere open
  it and join (no accounts). The relay (Supabase Realtime broadcast on Finn's `cksim-rooms` project, channel `altbike-CODE`, the
  publishable key in net.js) only introduces browsers; riding data goes over WebRTC data channels straight to the host, who passes
  each rider's state (`pack`, 10 a second, about 75 bytes) to the others. STUN only, no TURN yet: a few strict networks can't connect.
  The host's map (a guest's page restarts on it and rejoins), clock, day and night, season, weather and wind are everyone's; a guest's own
  are given back on leaving. Each rider keeps their own save, bike, parts, stashes and story. A spare part can be dropped (the ride
  card's "Drop a part here"); the host gives it to the first to ride over it (`createGround`). The relay project sleeps when idle; a join
  wakes it and retries for about half a minute. A host on an iPhone must keep the game open; their page leaving ends the ride, and
  guests try once more ten seconds later (the host rehosts the same code after a reload or the train).
- What friends see you do (Finn, 2026-12-26: "in the multiplayer, you can't see the other player doing anything, like playing kendama or, shooting things or any
  of that in real time"; `src/showing.js`). Off the bike your figure goes over as it is posed, with everything you use: kendama, slingshots, bows, guns and what they
  shoot, discs, golf, fishing, boats, flying, lifts, paintball, tools, camping, drinks, sitting down, skis and poles, the horse you ride (as numbers: horses.md), and being thrown off in a ragdoll crash (`packLoose`: both are the ragdoll's figure, whose joints are read where they lie); on the bike, barspins, tailwhips, no-handers and a foot out.
  **A new activity shows itself with one line**: `shown(mesh)` where the mesh is made (the top of showing.js has the other forms: a line, a figure of its own, a thing
  ridden on the bike). A part that moves by itself is shown by itself; the rest of a thing is taken as stiff. No instanced or see-through parts are sent, nor anything over 24,000 corners.
  A thing's looks are read off its mesh and sent once (`h`, on the sure channel); then only places, 20 a second (`a`, on the quick one; nothing for plain riding). A friend
  is drawn 0.13 s behind what comes, smoothed between messages. From your own eyes there is no figure to send: they see one stand where you stand, look where you look and
  hold its hands where yours are (`handAt`; `handMark` for a thing drawn with no hands). Old pages ignore both messages. Whatever comes is checked first (`sane`, `openShape`).
  Measured 2026-12-26 with two headless browsers: 7 to 12 KB a second off the bike (17 by a fire), up to 3 on it in a trick, 0.02 ms a look; one draw call a thing on the friend's side; nothing when riding alone.
  Not sent: trains from inside, sounds, the targets, cans and other players of a game (each has their own outside a game together), and a paint match's others.
  Kendama and cans played together still go the older way, below. Not yet seen by Finn; 20 a second and 0.13 s are guesses at what looks smooth over a real connection.
- Games with friends (Finn, 2026-12-21: "Definitely add number 3, play the games with friends"; `src/friendgames.js`). On a ride with
  friends, Play a game together (the ride card, or "Play with your friends" on a tee's, the kendama bench's or the range's own card) asks
  everyone; the action button joins, on the bike or on foot, and it starts once all have answered or after 45 s (`LOBBY`). Everyone is
  brought to it and back on the bike beside each other after. A referee on the host keeps the whole small state `S` and sends it after
  every change; players send only what they did (`{ a, id, seq, ... }`). What the others only watch goes player to player as
  `{ show: { k, ... } }`. Never name a field of an action `show`: that is how party.js tells the two apart.
  Disc golf: three holes or the course, a throw at a time, everyone tees off (best on the last hole first), then farthest out; a throw is
  launched again on every screen and the thrower's own screen says where it lay; picked up at par + 4; 90 s a turn. Kendama is
  KEN (or KENDAMA), by the rules players use (Finn, 2026-12-28: "find rules online"; from Sol Kendamas' games page, From Your First Trick's 2021 and 2025 formats, Sweets and the Romania Open 2026): set a line of up to six moves and put it down,
  the others must land the same moves in three tries; the set goes round, landed or not; no line is set twice. On your last letter, out of tries, you may call a prove-it: whoever set it must land it again, or you keep your letter off. With prove-its at none, the last letter has a fourth try.
  Those are Finn's (2026-12-31: "ken is like horse in basketball, 3 tries, one prove-it or 4th try on your last letter. some people play 2 tries or no prove it"; "and you switch off sets even if someone makes it"). It was two tries, three on the last letter, prove-its on any letter, and the set kept until missed.
  Each has 0 to 3 of them, set as the game is asked for (one to begin with; kept in `state.settings.ken`). 
  The others watch it live: the go's dice are seeded (`seeded(S.seed)`) and the stick and buttons
  go over every 0.1 s rounded the same at both ends, so their kendama does exactly what yours did (about 0.8 KB a second; check.mjs
  plays 24,000 frames both ways). So anything new in kendama.js that rolls dice must use its `rand`. Cans: 60 s, all at once at the same
  cans with the starter's slingshot or gun, a can to whoever the host hears first, stood back up when all are down.
  Two turns in a row run out of time and you're out of the game; leaving (Esc twice) or dropping off the ride lets the rest go on. A win pays
  3 caps and 1 for each player beaten. Your own goals, bests and today's sheet count on your own turns. Played headless through the real
  relay with two and three browsers; not felt by Finn, nor on real phones or a bad connection. Not built: mini golf, dominoes and fishing together.
- Three saves of the story, and its scenes again (Finn, 2026-12-24: "also have the option for save editing on the story. I want to be able to restart it later to show my
  parents. and maybe have a cutscene replay feature in settings for ones you've seen"). "Save editing" was read as looking after its saves, not as changing numbers in them.
  **Saves** (`src/second/save.js`, the cards in menu.js `stories()`): main menu, Tales. Carry on, Start again, Go back to a chapter, Watch a scene again, Saves (play, rename, delete).
  Save 1 has the keys the only one had (`altbike.second`, `altbike.rider~second` and the maps'), so a story begun before this goes on as it was; 2 and 3 end in `~2`, `~3`. Start again and going back take
  an empty save and leave the one you are in alone; with all three in use it asks which to replace. Going back brings the bike, caps and bags along, and the notes as they were at that chapter (`notesAt`).
  A save remembers the furthest it has been (`far`), so what was seen can be watched after starting again. The story's saves are not in Export save; since 2026-12-28 they are in the account (below).
  **Watching again**: 76 of the 104 steps, those with a name in `src/second/seen.js`. From Stories, from the story's pause card, and in Settings under Story (Explore too). It plays in a fourth save, `again`,
  a copy thrown away when the scene ends, so nothing in it can reach the story (`AGAIN` in maps.js, `watch` and `goBack` in save.js); you come out where you picked it. They are the real steps: where the story has you ride or press, so does this.
  Settings also lists the repair story's cutscenes on the island you are on, once each has been earned (`scenesHere` in main.js).
  A new step or note() must go in seen.js: check.mjs says so. The names of the scenes, the words and which stretches are left out (riding about between them) are Claude's. Not played by Finn.
- Stories never go back to the start by themselves (Finn, 2026-12-28, after an evening of Story mode: "I went to main menu and story is now fully restarted me"; "have a good save system for all the various stuff").
  Three faults, each made to happen on the live version that night; which one it was for Finn isn't known. (1) At an address with a story's word in it (`?year`) Main menu deleted that story's progress. Now `leave` in
  `src/second/save.js` never does, and `cloudboot.js` takes a bare story word off the address and opens your own save of it, and drops what a link picks up on its way (`fbclid`, `utm_...`), which gave a save of its own.
  (2) The end of a story was written as the part `over`, and Story mode has a part with that id, The second train: anybody who stopped there was told they were at The train, and at the end of it all would have been put back on the second.
  The end is `DONE` now; old saves are read right (`tidy`). (3) Carrying on from the middle of a `fresh` part (the first evening on Little Ringham) emptied the bags and the caps each time: now only as the part begins (`boot.js` `outside`).
  `check.mjs` stops at every step of every story and asks what the menu says. Never name a part `done` or `end`.
- Stories in the account (Finn, 2026-12-28: "Oh, I did switch browser", which is why the story was back at the start; stories had only ever been kept in the browser). Signed in, Story mode and the Tales go up beside
  Explore's three saves, in the same row (`stories` in it; `src/storysaves.js`, `src/cloud.js`): every minute while one is played, when the page is hidden, and when the menu opens. The menu brings down what the account has first.
  Each playing has a `run` of its own and the time it was last saved. The same playing in two browsers: the one saved last stands. Two playings: both are kept, the account's in an empty save if its place is taken; with all three
  in use here by others it isn't brought in. One deleted or started over is written down as gone (`altbike.gone`), so it doesn't come back. Nobody is asked anything: joining loses nothing. Explore keeps its own rule and its card, but a story
  that moved on elsewhere no longer counts as Explore having moved on. The account's copy of what was last sent is a short mark now, not a second copy of the whole save.
  An older page of the game that saves to the account leaves the stories out; the next new page puts its own back. Not in it: the chapter you are in on a visit from the suitcase, and scenes watched again. Tried with two pretend browsers and a pretend account, not yet
  with a real Google sign-in.
- Earlier saves, and Continue (Finn, 2026-12-28, same words). All of it is Claude's design, and not yet felt by Finn.
  **Earlier copies** (`src/backups.js`) of every save, stories and Explore, in the browser's IndexedDB, which has room the saves' own storage hasn't: at each step of a story, every 4 minutes in Explore, as the page opens and before a new version of the game
  touches anything, and before anything that writes over a save or takes it away. Kept: the newest, the oldest of each stretch gone by (5 and 30 minutes, 3 hours, a day, 3 days, more), and the last four from before something was written over. The times are guesses.
  Saves › a save › Go back to an earlier save lists them; where you were is copied first, so going back can itself be undone.
  **Damaged**: a save that isn't whole when the page opens is put back as it last was good, and a line says from when. With no copy, only the damaged part is set aside (`altbike.damaged...`). **Vanished**: Story or Explore with no save but a copy nobody deleted offers it before a new one begins.
  **Not kept** is always said (`src/keeping.js`): a browser with no room, and a save open in two tabs, where the tab opened last has it and the older one stops saving (before, each wrote over the other).
  **Continue** is the top row of the main menu, picked, with which game, where in it, and how long ago: the save played last, whichever kind. The rest of the menu is as it was.
  **Older versions**: `tools/oldsaves/` holds saves written by the game as it was on 2026-12-16, 17, 21, 24, 27, 28 and 29, and check.mjs loads each: caps, distance, parts, bikes, and for each story its step and notes. Before changing how anything is saved, or renaming a story's step, add one from the live version
  (`tools/oldsaves.mjs`). A new thing that is saved outside a save's own keys (`keysOf`) is not in the copies. Not in them: scenes watched again and visits from the suitcase.
- Explore not starting (Finn, 2026-12-29, with a picture: "undefined is not an object (evaluating 'world.WORKSHOPS[i].x')"). The collector's count of your visits was called `known` and put in `RIDER` on 2026-12-28,
  but `known` was already each island's list of shops found, by number. So the list went along, and an island with fewer shops than the last (The Big Ring has 18, Dropout 7) asked for one it hasn't got.
  The count is `regular` now. `known` is the island's again. `loadSaves` takes the list off a rider saved in between and sets it aside (`knownWas`); an island that lost its own gets back the numbers whose shops stand
  where its fog has cleared (a guess: a hidden shed you rode past unseen may come up as found). `settleShops` also lets go of any number with no shop to it. Never give the rider a field an island already has.
