// The words of the fall: the four winds of The Big Ring (winds.js). Beside words.js, which has the rest of Story mode's, and lowwords.js, which has July's. All of them are Claude's.
import { MAPS } from '../maps.js';

// The train there, in a carriage with every window open.
export const PIN = {
  title: 'September', august: ['All of August, and not a drop.'], found: ['Conductor: Somebody left this. In March.'], take: 'Take it', stick: 'Stick it in the window',
  works: ['It works!', 'Conductor: That’s only us.'], stop: `Conductor: ${MAPS.fourwinds?.name ?? 'The Big Ring'}. Hold on to nothing.`,
};
export const WINDS = {
  title: 'September', where: MAPS.fourwinds?.name ?? 'The Big Ring',
  vane: ['Augusta: It isn’t pointing at anything.', 'Leopold: It’s pointing at me.', 'What does it usually do?', 'Augusta: Goes round.'],
  why: ['Leopold: The vane stopped, so the wind stopped.', 'Augusta: The wind stopped, so the vane stopped.', 'When was this?', 'Augusta: April. It hasn’t rained since, either.'], need: ['It has to rain. Or Wren can’t come home.', 'Augusta: Then you want the wind back. It brings the rain.'],
  four: ['Where does the wind come from?', 'Augusta: Four places.'], each: ['North. There’s a horn.', 'East. There’s a fish.', 'South. There’s a keyhole.', 'West. There’s a boat.'], all: ['Are they all broken?', 'Augusta: I’ve been meaning to write to somebody.', 'I think it’s me.'], any: 'Augusta: Any order you like, dear. The train goes to all of them.', trains: 'The station’s down the road. There’s a train to each.',
  goals: { north: 'The north wind, at the Alm', east: 'The east wind, on Pine Beach', south: 'The south wind, at Keyhole Arch', west: 'The west wind, on the beach below Driftwood' },
  halts: { north: 'Alm Halt', east: 'Shiosai Halt', south: 'Hoodoo Halt', west: 'Driftwood Halt' }, blows: { north: 'The north wind’s blowing', east: 'The east wind’s blowing', south: 'The south wind’s blowing', west: 'The west wind’s blowing' },
  notes: { north: 'Frank and Edie came to hear a horn forty feet long. It’s in two pieces', east: 'Dee and Mo have a paper fish the size of a bus, lying down', south: 'Walt is sitting on a rock, looking at five months of tumbleweed', west: 'Casper and Zelda have a boat, and nothing to blow her along' },
  take: { north: 'talk to Edie and Frank', east: 'talk to Dee and Mo', south: 'talk to Dot and Walt', west: 'talk to Casper and Zelda' }, of: n => `${n} of 4`,
  came: { north: 'That’s the north wind.', east: 'That’s the east wind.', south: 'That’s the south wind.', west: 'That’s the west wind.' },
  // A yellow tag on a stick at each, in the order you come to them. Nobody put them there on purpose to be found: she writes her name on things.
  tags: [['W.', 'September 2', 'Looking for rain'], ['W.', 'September 9', 'Sweater on!'], ['W.', 'September 17', 'LEAVES'], ['W.', 'September 30', 'Never been this late']], tag: 'Read the tag', untie: 'Leave it there', wrote: [['That’s Wren.', 'In SEPTEMBER?'], ['Her again. A week later.'], ['She’s still here.'], ['She didn’t go back in!']],
  // The horn.
  alm: ['Edie: We came all this way to hear the horn!', 'Edie: Not a PEEP since April!'], two: ['Frank: It’s in two pieces.', 'Edie: WHAT DID HE SAY?', 'IT’S IN TWO PIECES!'], slide: 'Push it together', strap: 'Pull the strap tight', blow: ['Take a breath. Let go to blow', 'A bigger one', 'All the breath you’ve got'], parp: 'Frank: That’s how everybody starts.', cow: 'Frank: She heard you.', soon: ['Frank: Wait for it.'], cold: ['Edie: I HEARD THAT!'],
  // The fish.
  fish: ['Dee: He’s supposed to be in the SKY!', 'How do you get him up?', 'Dee: You RUN! I’ve done it nine times!', 'Mo: I make it two.'], tie: 'Tie him on', tow: 'Down the beach, as fast as you like', up: 'Dee: FASTER!', flies: 'Dee: LET HIM GO!', loose: 'Let him go', swim: ['Dee: The gate! He’s going through the GATE!'], supper: ['Where’s he going?', 'Mo: He’ll be back for supper.'],
  // The keyhole.
  keyhole: ['Dot: The wind lives behind there.', 'Dot: You can hear it knocking.', 'How long have you been sitting here?', 'Walt: It’s a very good rock.'], names: ['Dot: That one’s Gerald.'], ride: 'Straight at it. Don’t brake', bounce: ['Walt: You braked.'], again: 'Try that again, faster', wide: 'Aim for the tumbleweed', burst: 'Dot: Get DOWN!', bye: ['Dot: Bye, Gerald!'],
  // The boat.
  boat: ['Casper: No lake at home. So I borrowed a boat.', 'Zelda: The sails weigh a TON!', 'How many have you got to pull?', 'Zelda: SIX! Seven with you!'], rope: 'Take the end of the rope', heave: 'Casper: And… HEAVE!', pull: 'Pull', late: 'Casper: Together!', well: ['Casper: Now we wait.'], full: ['Everybody: OH!'], off: ['Where are you going?', 'Casper: Fishing!'],
  back: { goal: 'Back to Hollis, under the clock tower', note: 'All four of them are blowing', say: 'All four. I ought to see what the vane makes of it.' },
  // The tower.
  going: ['Augusta: It’s pointing at everything.', 'Leopold: It’s SHOWING OFF.'], stuck: ['It’s only the nut.', 'Leopold: So it was the vane.'], loosen: 'Loosen it', round: 'And let it go', points: ['What’s it pointing at?'], cloud: ['Leopold: That’s a cloud.', 'Augusta: It’s been there since April.', `I know that one. It’s over ${MAPS.bridges.name}.`, 'Augusta: Well, tell it to come here.'],
  go: { goal: `Take the train to ${MAPS.bridges.name}`, take: 'take the train', say: 'All the rain there is, in one cloud.', list: 'Four winds, and one cloud' }, drop: ['I told it.', 'Augusta: Told what?', 'Leopold: Something hit me.'], wait: ['Augusta: Leopold.', 'Augusta: Get my big hat.'],
  // The rain.
  dot: 'Dot: I’m KEEPING this one!', pim: 'Pim: It’s going in my BOOTS!', walt: 'Walt: I’ll never say a word against it.', phone: 'Hal’s on the phone.', ring: 'Pick it up',
  hal: ['Hal: It’s raining on Lamp Lane.', 'How deep is it?', 'Hal: It’s up to the sign.', 'Then she can get home.'], tonight: ['Hal: There’s one more train tonight.'],
  ebb: [`Augusta: That’s our share. The wind’s taking it on to ${MAPS.tutorial.name}.`, 'And all this?', 'Augusta: Leopold. You’re on the drain.'], stepped: ['Leopold: I wondered why it was pulling.'],
  shop: ['No wind, no kites. I’ve put them on the bottom shelf.', 'It’ll blow when it’s ready.'], shopLater: ['Hold on to your hat. I’ve sold out of string.'], list: 'Four winds, all stopped. One in each corner of the island', book: 'No wind, no rain. No rain, no Wren', end: 'There’s one more train tonight.', last: { goal: 'The last train', take: 'take the last train' },
};

// The last train.
export const LAST = {
  title: 'The last train', under: ['Conductor: The line’s under water.', 'Conductor: Does anybody mind?', 'Pim: No.'], look: 'Look out', went: ['Hello?'],
  wave: 'Wave', wren: ['Wren: You said when it rains.', 'YOU said when it rains.', 'Wren: Is there nobody else on this?'], was: ['There was.', 'I’m the one who said I’d find you.'], pin: ['Wren: I lost one of those.'], where: ['Wren: Where’s it going?', 'The end of the line. Then home.'],
};

// The night before you came: Homespoke, last October (before.js).
export const BEFORE = {
  title: 'Homespoke', month: 'October, last year',
  here: ['Wren: I know this one.', 'This was home. I haven’t left yet. I’m in there, packing.', 'Wren: What are you like?', 'Busy.'],
  book: ['Somebody put your book in my envelope.', 'Wren: I never did.', 'No. That’s tonight.'], joan: ['Is it true, the book?', 'Wren: All of it.', 'And Joan?', 'Wren: I went in and got her.'], street: ['I lived on that street.', 'Wren: The first one was outside your window.', 'I never noticed.', 'Wren: Nobody does. They go round.'], emil: ['Emil: Evening, Wren.', 'Wren: Evening, Emil.', 'THAT’S Emil?', 'Wren: I said. All of it.'],
  goal: 'Go home, to your old house on Spoke Street', mine: 'Come on. I’ll show you where I lived.', note: 'You’re in there, a year ago, packing for Little Ringham', take: 'look in at your own window',
  lake: { take: 'sit by the lake with Wren', words: ['Wren: I only stayed for one more swim.', 'How many was that?', 'Wren: All of them.'], after: ['Wren: It’s a good lake.'] },
  peek: ['Wren: You fold your socks?', 'I did then.'], notyet: ['Wren: It isn’t finished.', 'It’s how I found you.'], give: 'Take the book', creep: 'Reach in while you’re not looking', put: 'Put it in the envelope', who: 'Hello?', heard: ['Hello? Is somebody there?'], cat: 'Meow',
  meow: ['Meow.', 'It’s only the cat.'], out: ['Wren: You’ve got a cat?', 'No. I looked for it for an hour.'], off: ['Wren: Who’s seeing you off?', 'Nobody. I didn’t tell anybody.', 'Wren: Why not?', 'There was nothing left to fix.'],
  list: 'The night before you came', shop: ['We’re shut. Is that you? You look older.', 'Weren’t you just in here for socks?'], shelf: 'One line left on the list', end: 'The first train’s yours. It’s tomorrow at noon, and Wren’s in no hurry.', board: { goal: 'The first train', take: 'take the first train', note: 'You’ll be on it. Sit behind yourself' },
};

// The first train again, from the seat behind.
export const FIRST = {
  title: 'The first train', head: 'THE RINGHAM POST', news: ['DRAWBRIDGE', 'STILL UP'], more: ['Rain expected', 'New fix-it person', 'on the last train', 'Lost: one umbrella', 'Found: one glove'],
  wrong: ['Wren: It’s upside down.'], turn: 'Turn it round', look: 'Look over the top', you: ['Wren: That’s you?', 'That’s me.', 'Wren: You look dry.', 'Give it a minute.'],
  wet: ['Wren: That’ll be the hill.'], soaked: ['Chris: You’re soaked.', 'You: I was reading. Then I was in the book.'], morning: ['Chris: Hello.'], up: 'Paper up!', who: ['You: Who was that?', 'Chris: Two newspapers.'],
  over: ['Chris: One each.'], take: 'Take the orange', thanks: ['Wren: I like Chris.'], stop: ['Conductor: Mind the gap.'], go: ['Wren: After you.', 'I’ve just gone.'],
};

// The first evening again, from the grass; and home (homeward.js).
export const HOME2 = {
  title: 'The first evening', dark: ['Wren: The lamps are out.', 'Wait.'], who: ['Wren: Who’s doing that?', 'Me.', 'Wren: Are you in a hurry?', 'I was.'], hello: 'Somebody: Evening!', shh: 'Shh.', coat: ['Wren: That’s my jacket.', 'That’s me as well.', 'Wren: How many of you are out tonight?', 'Three.'],
  go: 'Go to the puddle', rain: ['Wren: It’s raining in there.', 'That’s April. Home’s the one after.'], hold: ['Wren: Have you got room?', 'Get on the back.'], on: 'Get on', name: 'Home', now: 'October', half: 'April',
  two: ['Pim: THERE’S TWO! THERE’S TWO OF THEM!'], hal: ['Hal: You’re late.', 'Wren: I stopped for a swim.'], letter: ['Hal: Did you get my letter?', 'Wren: It says goodbye.', 'Hal: I’d like it back.'], give: 'Hold the lantern up',
  morning: 'The next morning', first: 'Wren: One pothole left. The first one.', fill: 'Fill the first pothole', last: ['It’s the last thing on your list.', 'Hal: It only takes one.', 'Wren: Two’s quicker.'], look: 'Look in', april: ['Pim: Is there another you in there?', 'No. That’s just us.', 'Wren: Then we’re all home.'], shut: ['Hal: That was the last way in.', 'Wren: I was the last one out.'], road: ['Pim: I didn’t feel ANYTHING.', 'Pim: Where do I splash?', 'Hal: It’ll rain.'],
  // Saturday: Pim asked in March. Everybody's line is something of theirs come round: the six (dusk.js), ninety catches (day.js), Frank, who says one word, and Hal's curtain (MORNING).
  race: { title: 'Saturday', knees: ['Pim: My knees keep hitting.', 'You’ve grown.', 'Pim: I haven’t.'], loose: 'Undo the bolt', up: 'Raise the saddle', tight: 'Do it up', grown: ['Pim: How much is that?', 'About an inch.', 'Pim: Since WHEN?', 'Since October.'], line: ['Pim: It’s SATURDAY. And the list’s DONE.', 'Walt: It WAS a six.', 'Dot: Don’t start. They’re racing.', 'Edie: Frank’s going to say it.'], go: ['Frank: Go.', 'Edie: WHAT DID HE SAY?'], name: 'Race Pim to the harbor', dee: 'Dee: NINETY-ONE!', mo: 'Mo: I make it forty.', hal: 'Hal: Come on! COME ON!',
    lost: ['Pim: I WON! On a SATURDAY!', 'Best of three?'], won: ['Pim: Best of THREE!', 'Next Saturday.'], now: ['What happens now?', 'Wren: I don’t KNOW! I’ve never had this one!'] },
  ticket: ['Hal: That’s the list. This is yours.'], one: ['THERE AND BACK', 'Homespoke', 'GOOD ANY DAY'], any: ['Any day?', 'Hal: That’s what it says.', 'Wren: Does it go anywhere with a jungle?', 'Hal: You’ll have to find out.'], none: ['There’s nothing left to fix.', 'Hal: No. Pim wants to know about next Saturday.'], his: ['Where are you going?', 'Hal: Wrenchberg. Frank says it’ll snow.', 'When are you back?', 'Hal: Sunday.'], bye: ['Goodbye, Hal.', 'Hal: Goodbye. Oh. That’s not so bad.'], mark: 'It makes a good bookmark', extra: 'A loose board', new_: ['That wasn’t there before.', 'Hal: On the bridge. It’s come loose.'], now2: ['I’ll fix it.', 'Hal: When?', 'Now.', 'Wren: I’ll hold the other end.'], fold: 'Go and look',
  end: 'The end', list: 'A loose board, the bridge', shop: ['She’s had three coffees and she’s paid for none of them.', 'That ticket’s good any day. No hurry.'], book: 'Finished. There’s a train ticket in it', say: 'That’s the story. It’s October, and nobody’s in a hurry.',
};
