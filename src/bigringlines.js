// What the people of The Big Ring say, for chapter three (theclock.js): words only, some of them from the story's script. smalltalk.js picks which
// line, and its header says what each kind is. What they ask for and what they say where a repair has taken them (HOURS) is in theclock.js; the
// standing line some have there ('line') takes its turn with these.
// How they talk: nobody nags, nobody says thank you, nobody is in a hurry, and nobody explains a joke. Until the clock is mended nobody is late, either.
export const LINES = {
  // Reg (the co-op) and Vera (Hollis Square Cycles) say theirs over the counter.
  Reg: {
    first: 'Reg. You’ll be from the Authority. Everything’s used, everything’s fine. One of those is a lie, but it changes.',
    hours: {
      morning: ['I open when the first person leans on the door. They’re very good, they lean about the same time.'],
      afternoon: ['I’ve been putting the skewers in order of who I think they’d get on with.'],
      evening: ['I’d close, but there’s a wheel over there still going round. I’ll wait for it.'] },
    rain: 'I’ve got a bucket under every leak, and they’re all in tune but one.',
    hint: ['board', 'They come in here off the station with their bags and ask when the train is. I tell them what the board tells me. It says SOON.', 'The board’s flipping! You can hear it from here. Sounds like a pigeon that’s sure of itself.'],
    before: { clock: 'There’s a sign on my door says BACK AT 4:15. I hung it up at ten past. That’s the longest five minutes I’ve ever had off.' },
    after: [
      ['rack', 'Cheese came down on the rack railway. I’ve swapped it for a rear wheel. We both felt we’d won.'],
      ['trestle', 'Somebody brought a bike in off the Hoodoo train with sand in the bearings. Red sand. I’ve kept it. It’s in a jar.'],
      ['clock', 'I’m back! It’s quarter past. I said I would be.']],
    subject: [
      'That frame’s been here nine times. Every time it goes out it learns something.',
      'If it squeaks it’s telling you where it is. I’d worry about a bike that kept it to itself.',
      'I don’t do returns. I do visits.'],
    likes: [['Vera', 'Vera over the square polishes hers. I’ve seen it through the window. I’ve had to sit down.'], ['Professor Lim', 'The Professor brought me a bell and asked how old it was. I rang it. I said, about that old.']],
    bike: [[['shifters', 'cranks'], 'That’s gone on nice. I had one of those in the bin in the back. Don’t look at me like that, it was a good bin.'], [null, 'You’ve put something on it. Let it settle. They’re shy, the first ten miles.']],
  },
  Vera: {
    first: 'Vera. Yes, you may touch them. With the back of the hand, first, like a horse.',
    hours: {
      morning: ['I take them all outside, and then I take them all in again. It’s not for the shop. It’s for them.'],
      afternoon: ['There’s a point about three when the sun comes in and every spoke has its own shadow. I don’t serve anybody then.'],
      evening: ['Lights off, one at a time. You can hear them tick as they cool. That’s not true. I’d like it to be.'] },
    rain: 'Everybody walks theirs in from the rain and says sorry to the floor. It’s a good floor. It’s heard it all.',
    hint: ['middle', 'I sell people a bike for the Höhenweg, and up they go in the gondola, and it sails straight past. They come back and say the view was lovely. I feel awful.', 'They’re getting off half way up now. They come back filthy. I’ve never been so proud.'],
    before: { clock: 'Nobody can tell me what time I shut, so I haven’t. I sleep in the chair. It’s rather a good chair.' },
    after: [
      ['mesa', 'Three sets of brake pads, for the desert. In one morning! I said, what are you doing down there? They said, stopping.'],
      ['bay', 'A sailor came in for a bicycle. Never had one. Went off down the square with both feet out, shouting “ahoy”.'],
      ['clock', 'I shut at six. I’d forgotten what the back of the door looks like.']],
    subject: [
      'A new chain is the quietest thing in the world. You get one day of it.',
      'People say it’s too nice to ride. I say, then it’s lonely as well.',
      'I had a very expensive one in the window, and I sold it to somebody for being kind about the hinge.'],
    likes: [['Reg', 'Reg says I’m only his waiting list. He’s right. I send Reg a card at Christmas, saying which ones to expect.'], ['Rosa', 'Rosa wanted a rack that would carry forty loaves. I said, thirty-eight and a passenger. We’re still talking.']],
    bike: [[['tyres'], 'Oh, look at the little hairs on them still. Go round a bit before you go anywhere, for their sake.'], [null, 'That’s new. You’ve gone pink. It’s all right, I go pink.']],
  },
  'Professor Lim': {
    hours: {
      morning: ['I had breakfast at ten past four. I’ve had it every day at ten past four. One gets used to it.'],
      afternoon: ['Today I observed the clock for six hours. It did nothing. I’ve written it up, it’s very strong.'],
      evening: ['The college locks its doors when the clock strikes. I’ve had the run of the place for years.'] },
    rain: 'Listen. Rain on the bell. It’s keeping better time than the clock.',
    hint: ['tunnel', 'I’m told the train to the sea has stopped on account of the dark. I’ve some sympathy. I once stopped a lecture for the same reason.', 'The sea train’s running. I went down. I’d been meaning to look at a horizon. It’s very well made.'],
    before: { clock: 'Four faces. Four winds. One time, and it’s the wrong one. Nobody here has been late in eleven years. I’m not sure we ought to mend that.' },
    after: [
      ['rack', 'You’ll have noticed the north face. Four minutes a day! I’ve set my watch by it, and I’m already in Thursday.'],
      ['light', 'The west face goes backwards. I sat under it for an hour, and I’d swear I came away with more hair.'],
      ['rope', 'The east face and I had tea together. It got there first, and it hadn’t started.'],
      ['gnome', 'Three theories, and he was in none of them. That’s not failure. That’s three places he isn’t.'],
      ['clock', 'It’s right. All four. I’ve nothing left to study. Do you play dominoes? I understand it’s mostly counting.']],
    subject: [
      'I study the clock. No, I haven’t wound it. One doesn’t poke the subject.',
      'People say time flies. I’ve watched it very closely. It mostly stands about.',
      'My lecture’s called “On Waiting”. Nobody’s come yet. I feel they’ve understood it.'],
    likes: [['Aiko', 'Aiko’s bell rings when she feels it’s time. It’s the most accurate instrument on the island.'], ['Resi', 'Resi asked what I do. I said I’m a horologist. She said, “Eat something.” I felt better at once.']],
    bike: [[null, 'A bicycle is two clocks that have agreed with each other. Write that down. I did.']],
  },
  Resi: {
    first: 'You came up the road. On that. Sit. Eat. Then talk. I’m Resi.',
    hours: {
      morning: ['Milking’s done. You missed it. Everybody misses it. That’s why it’s peaceful.'],
      afternoon: ['This is the hour the cheese thinks. Keep your voice down.'],
      evening: ['Soup’s there. Bowl’s there. You know where your mouth is.'] },
    rain: 'Wet? That’s not wet. Wet is when the cows come in and ask.',
    hint: ['lake', 'There’s a lake above the lake. I haven’t been since the chair stopped. I’m told it’s cold. I’d like to be the judge of that.', 'Priya’s lot go up to the high lake every morning, and scream. The cows look at me. I say, it’s not us.'],
    before: { rack: 'Two hours up on foot, with a cheese. Two hours down, with no cheese, and that’s the harder one.' },
    after: [
      ['rack', 'First train, every cow at a window. Not one of them looked back. I taught them that.'],
      ['middle', 'They get off at the middle now and walk up here for lunch. Six of them. I’ve put a second bench. That’s all I’m putting.'],
      ['clock', 'They tell me it’s the right time. Good. I’ll tell the cows. They’ve been right all along, it’ll be nice for them.']],
    subject: [
      'Everything up here is steep or it’s cheese.',
      'You want a view? Turn round. There. Now you’ve had it. Chop some wood.',
      'City people ask do I get lonely. I’ve forty cows. I get interrupted.'],
    likes: [['Professor Lim', 'The Professor sent me a letter, four pages, about time. I lit the stove with it. It went very slowly.'], ['Gordie', 'That champion slept nine days in my hay. Hung the trophy up on a nail, neat as you like. I’ve had worse guests.']],
    bike: [[['cranks', 'shifters'], 'Low gears? Good. Pride doesn’t get up this hill. I’ve watched it try.'], [null, 'New thing on the bicycle. Does it work? Then why are you standing there?']],
  },
  Aiko: {
    first: 'Mind the fox. He isn’t there, but mind him. I’m Aiko.',
    hours: {
      morning: ['I sweep the step. Then a leaf comes down. Then I look at the leaf, and I leave that one.'],
      afternoon: ['This is the quiet part. Don’t fill it. There. Did you hear that? No. Good.'],
      evening: ['When you can’t tell the pink from the grey, that’s evening. That’s the whole test.'] },
    rain: 'It’s raining on the pond, so the pond has company.',
    hint: ['tunnel', 'The sea is nine minutes away by train, and nobody has seen it in years. We send it our regards by the river.', 'The train goes to the sea again. People come back with sand in their shoes and don’t say much. That’s how you know.'],
    before: { rope: 'Without the bell it’s just afternoon, and then you can’t find your shoes.' },
    after: [
      ['rope', 'It’s a good rope. A little new. It’ll be right in thirty years, I’ll listen out for it.'],
      ['tea', 'The pickers wave their hats when I ring now. I can’t see them. I’m told they do. I wave back.'],
      ['clock', 'So the clock strikes six, and I ring six. They’re not quite together. I like the bit in between.']],
    subject: [
      'He left a chestnut today. It’s not my birthday. I think he’s guessing.',
      'There are nine gates or there are ten. It depends if you’re counted.',
      'You don’t tidy moss. You’re introduced to it.'],
    likes: [['Professor Lim', 'The Professor asked how I know it’s six. I said, how do you know it’s you? He had to lie down.'], ['Hana', 'Hana says one size, one broth. I respect that. I’ve one bell.']],
    bike: [[['bell'], 'Ring it. ... Yes. Smaller than mine. More cheerful. They’d get on.'], [null, 'Something on your bicycle has changed. The fox will want to know. I’ll tell him tonight.']],
  },
  Cruz: {
    first: 'Whoa, you’re real! I thought you were a cactus. A moving one. I’m Cruz.',
    hours: {
      morning: ['I’m not up. I’m lying down over here instead of over there.'],
      afternoon: ['Too hot to ride. So we’re talking about riding. It counts for about half.'],
      evening: ['Right now, look, the rock’s still warm, and the air isn’t. Lie down on it. That’s free.'] },
    rain: 'Desert rain! There’s a smell. Nobody’s got a word for it. There is a word? Don’t tell me it.',
    hint: ['pump', 'There’s supposed to be an oasis. I’ve found it twice. I’ve looked for it nine times. It’s gone brown, last I saw.', 'The oasis is green again. I took somebody to see it and I found it FIRST TIME. I’ve never been so surprised.'],
    before: { mesa: 'Four people, one sofa, no chair. We got it a third of the way. It’s a good third. We’ve been sitting there.' },
    after: [
      ['mesa', 'It went up on chair eleven. The sofa. By itself. It looked so calm.'],
      ['trestle', 'There’s kids at Hoodoo selling lemonade. I asked one if there’s a discount for artists. She said, “Is there?”'],
      ['clock', 'So it’s Tuesday. Right? Somebody said it’s Tuesday. We’ve been having Saturdays.']],
    subject: [
      'You don’t ride the rock. The rock’s going somewhere really slowly, and you’re on it.',
      'I fell off here, here and there. That’s my constellation.',
      'My helmet’s got a dent the exact shape of a good decision I nearly made.'],
    likes: [['Basil', 'Basil’s seen my film more times than I have. Asked me who the lizard was. I said, what lizard?'], ['Theo', 'Theo asked if I’d come and talk to the school. About what? “What not to.” I’m honoured.']],
    bike: [[['tyres', 'saddle'], 'Ohh, that’s grippy. Lick your thumb and touch it. No, it doesn’t do anything. I just always do.'], [null, 'New stuff! Okay. Now go and put one scratch on it yourself, on purpose, and you’ll both relax.']],
  },
  Marnie: {
    first: 'If you’re after oysters, sit. If you’re after talk, sit, and don’t start. Marnie.',
    hours: {
      morning: ['Tide’s going. You can tell by the smell, or you can look at it.'],
      afternoon: ['I mend a net, the sea makes a hole. We’ve an understanding.'],
      evening: ['This is when you count. Not out loud.'] },
    rain: 'It’s only the bay, coming up to have a look at the houses.',
    hint: ['bay', 'Two schooners the wrong side of the bridge. One of them’s growing vegetables on the deck. You’d think somebody would ask them what they want. A bridge, I should think.', 'They came in under the bridge with every sail up. No wind at all. They just wanted us to see.'],
    before: { light: 'My boat’s tied up till there’s a light. She’s not cross. She’s got a gull.' },
    after: [
      ['light', 'I’d forgotten it does the ceiling. Once round the kitchen, and out by the clock.'],
      ['ferry', 'The ferry goes past with guitars on it. I don’t mind guitars. They’re better going past.'],
      ['tunnel', 'Hana’s train came. There was broth on it, still hot, with a lid. I washed the lid.'],
      ['clock', 'I heard it strike. Out on the water! Everybody stopped rowing. Then we were late, and we liked that as well.']],
    subject: [
      'My father could tell you the depth by the colour, and he never once told you.',
      'An oyster’s not doing nothing. It’s being an oyster. It takes all day.',
      'Folk say the sea’s never the same twice. It’s fairly similar.'],
    likes: [['Ines', 'Ines asked me to teach them knots. I said, what for? “In case.” That’s the right answer.'], ['Noor', 'Noor gave me a radish off a ship. It had been to more places than I have.']],
    bike: [[['light', 'headlamp'], 'Good. A light’s not so you can see. It’s so I can count you.'], [null, 'You’ve done something to that. Will it rust? Give it time.']],
  },
  Gordie: {
    first: 'Shh. No, all right, go on. Is there a crowd? There was a crowd.',
    hours: {
      morning: ['I’ve got half a doughnut in this pocket. From before. I’m saving it for the interview.'],
      afternoon: ['I do forty practice putts a day. I do them in my head, lying down. I’ve not missed.'],
      evening: ['They’ll have kept my spot. Champions get a spot. It’s usually by the bins.'] },
    rain: 'It rained in round two as well. I threw under it.',
    hint: ['middle', 'I came up in a gondola. It slowed down half way, and everybody looked out, and nobody got off. I thought it was for me.', 'You can get off half way up now? I’d have been home by Sunday.'],
    after: [
      ['rack', 'A whole train of cows came past the hut. I bowed. It’s just manners.'],
      ['clock', 'If the clock’s going, that makes me LAST year’s champion. That’s even better. That’s history.']],
    subject: [
      'Forty feet. It gets a bit longer every time I tell it, but it was a long time ago, and things stretch.',
      'The trophy’s got somebody else’s name on. That’s just the name of the trophy.',
      'One shoe’s plenty, for a putter.'],
    likes: [['Resi', 'Resi put a blanket on me and said, “That’s not a present.” I’ve had awards that were less.'], ['Isla', 'Isla asked for my autograph, and then lent me the pen. I’ve still got the pen.']],
    bike: [[null, 'Nice! Is that new? I’d sign it for you.']],
  },
  Cleo: {
    first: 'Welcome to Hoodoo Halt. Mind the gap. It’s about a mile, and there’s a town at the other end of it. I’m Cleo.',
    hours: {
      morning: ['Good morning, passengers. That’s you. You’re passengers.'],
      afternoon: ['It’s too hot to announce. I just hold it up and let people guess.'],
      evening: ['Last call. I don’t say for what. It gets them moving.'] },
    rain: 'Due to weather, there is weather.',
    hint: ['trestle', 'There’s a bit missing out of the trestle, just the size of a train. So no trains. It’s a shame, because I’ve got the voice.', 'They mended the trestle. I heard it before I saw it. I’d forgotten which way to face.'],
    before: { clock: 'The timetable says 4:10. It’s only got the one line on it. It’s a good line.' },
    after: [
      ['pump', 'There’s ice from the oasis now, in the depot. Well. Cold water. You’ve to be quick with it.'],
      ['mesa', 'You can hear the mesa chair from here if you hold the microphone up. I put it on for people.'],
      ['clock', 'I’ve a second line for the timetable. I’m not rushing it. I’ve got the chalk.']],
    subject: [
      'Three bags came in on the last train and nobody with them. I take them out for some air on Sundays.',
      'People throw things at the tank. I don’t mind. It’s the only thing round here that answers.',
      'The Express is on time. It’s not going anywhere, and it’s on time.'],
    likes: [['Theo', 'Theo’s lot do the announcements when I have my lunch. We’ve had a dragon on platform one twice.'], ['Basil', 'Basil asked me to do the voice for the coming attractions. I said, “Soon.” Best thing I’ve ever done.']],
    bike: [[['bell'], 'Do that again. Into this. ... Oh, that’s lovely. That’s the new chime.'], [null, 'The bicycle now arriving has had something done to it. Suits it.']],
  },
  Basil: {
    first: 'Sit, sit. Not there, that’s taken. It’s always taken. There. I’m Basil.',
    hours: {
      morning: ['You can’t see the picture in the daytime. You can hear it, though. It’s nearly better.'],
      afternoon: ['I sweep up the popcorn at three, and I put it out for the lizards at four. They come early.'],
      evening: ['Lights down. Well. Light. There’s the one, and I just look away from it.'] },
    rain: 'It rains in reel two as well. On a night like this you don’t know where it stops.',
    hint: ['mesa', 'Cruz used to come and tell me the ending. Now the chair’s stopped, and nobody’s told me the ending in ages. I do know it. It’s not the same.', 'They come down off the mesa for the late one now. They bring their own sofa. Part of a sofa.'],
    before: { clock: 'Starts at a quarter past four, it says on the ticket. We’ve been very nearly starting for years.' },
    after: [
      ['pump', 'The frogs are back at the oasis. You can hear them in the quiet bits. They laugh in the wrong places. So do I.'],
      ['trestle', 'The kids came on the train and asked, is it scary? I said, a bit. They all sat closer together, and that’s what it’s for.'],
      ['clock', 'We started on TIME. Nobody was here. I’ve put it back to “soon”.']],
    subject: [
      'I’ve seen it nine hundred times. He always goes back for the hat. One day he won’t.',
      'Everybody parks facing the screen but one. I’ve never asked. They seem to be having a lovely time.',
      'I do all the voices in reel four. The sound’s gone in reel four.'],
    likes: [['Cruz', 'Cruz can’t watch it. Goes behind the car and asks me, “Did I make it?” I say, just about.']],
    bike: [[['light', 'headlamp'], 'You couldn’t turn that down, during the picture? No, leave it. It’s lit up a moth. Look at that. That’s a second picture.'], [null, 'That bicycle’s been in the wars. No? It’s new? Well. It’s got a good face for it.']],
  },
  Noor: {
    first: 'Noor, off the Annie Lark. I’d offer you a seat, but it’s a cleat.',
    hours: {
      morning: ['I still wake up for my watch. I watch. Then I have toast.'],
      afternoon: ['We grew lettuces on deck, and then we had to stop, because of the slugs. You wonder how. We had a meeting about it.'],
      evening: ['You’d play cards about now. We’ve lost the seven of hearts. We’ve got a drawing of it.'] },
    rain: 'Hold your cup out. There. That’s how we did the washing-up.',
    hint: ['ferry', 'I’ve been watching that ferry. Somebody on it’s always pulling. I’ve a crew of six who’d love to pull something.', 'The ferry winds itself now. My lot are heartbroken. They’d got a song ready.'],
    after: [
      ['light', 'The light came round and we all said “Good evening” to it. We’d got out of the habit of being seen.'],
      ['clock', 'Somebody rang four bells, and there WERE four. The whole crew cheered. It doesn’t take much.']],
    subject: [
      'Two years at anchor. We painted her four times. She’s an inch bigger.',
      'People say you must have wanted to get on. On to where? We were at sea. It’s where we were going.',
      'Our other schooner’s the Second Wind. We send the cat across with notes.'],
    likes: [['Marnie', 'Marnie looked at our knots, and undid one, and did it up again the same. I’ve never been so told off.'], ['Ines', 'Ines says I walk like the ground’s going to do something. It might.']],
    bike: [[['cargo', 'rack'], 'That’d hold forty radishes. I’ve got to stop measuring things in radishes.'], [null, 'What’s that bit do? No. What does it do in a gale?']],
  },
  // Those a repair brought. What they came for is in theclock.js.
  Isla: {
    hours: {
      morning: ['We say we’ll be up for breakfast, and it’s always lunch by the time you’ve looked at everything.'],
      afternoon: ['Sandwich swap’s at the top of the hour. I’ll be honest, we do it whenever.'],
      evening: ['You can see the lamps come on in town from here. We try and guess whose. I’ve got the bakery.'] },
    rain: 'We all fit under one coat, if Kai breathes in.',
    hint: ['tea', 'There’s a hill over east you can smell from here when the wind’s right. It’s tea. The chair’s stopped, so it’s just up there, smelling.', 'Somebody brought tea over from the Kasumi side, in a flask. We’ve all gone very quiet and polite.'],
    after: [['lake', 'Priya’s kettle whistles, up at the high lake, and it comes down the valley, and we all shout “Two sugars!”'], ['clock', 'Now there’s a one o’clock we’ve got to have a lunch HOUR. We had a vote. It’s three hours.']],
    subject: [
      'It’s only the middle of the mountain. Everybody goes on about the top. The top’s cold, and there’s nowhere to put a flask.',
      'Kai did it in nine minutes, and then came back to see what we were laughing at.',
      'I took a photo of the view, and then I ate my lunch, and it was a different view.'],
    likes: [['Resi', 'Resi sold me a cheese, and then asked me what I was going to DO with it. I hadn’t prepared.'], ['Gordie', 'Gordie signed my sandwich. I had to eat round it.']],
    bike: [[null, 'Ooh, new! Put it here where we can all look at it. No, turn it. There. That’s gone very well with the lake.']],
  },
  Priya: {
    hours: {
      morning: ['We’ve been in. You can tell, because we’re all talking at once.'],
      afternoon: ['It’s warmest about now. About forty degrees. We try not to come in the afternoon, it’s cheating.'],
      evening: ['Tea first, then shoes. If you do the shoes first you can’t feel the laces.'] },
    rain: 'You’re wetter up here than you are in there. We’ve checked.',
    hint: ['rope', 'You used to hear a bell from the east side, evenings, and you’d think, ooh, get out. Now you just go blue.', 'The bell goes at six, and we all get out. Even the ones who hadn’t got in.'],
    after: [['rack', 'The cows came to look at us. All of them, in a line. Nobody’s ever been that disappointed in me.'], ['clock', 'Two minutes, we stay in. We always did. It turns out it was eleven.']],
    subject: [
      'It isn’t brave. It’s just doing it before you’ve finished thinking.',
      'There’s one of us only ever comes for the tea. We’ve given him a badge.',
      'You come out and everything’s got edges. You could count the needles on that tree.'],
    likes: [['Resi', 'Resi asked why we shout. I said, it’s the cold. She said, “It’s cold every day.” We’re trying to do it with dignity.'], ['Aiko', 'Aiko says the moss is out by the pond. I didn’t know moss could be in.']],
    bike: [[['framebag', 'seatbag'], 'Would a flask go in that? It would! That’s you in the club.'], [null, 'That’s nice, that. Does it mind getting wet?']],
  },
  Hana: {
    hours: {
      morning: ['Broth’s not ready. It knows when. I don’t lift the lid, it’s rude.'],
      afternoon: ['You’re between lunch and lunch. Sit.'],
      evening: ['Last bowl’s for me. I eat it standing, looking at the gate. I’ve never sat on one of my stools.'] },
    rain: 'Rain makes them hungry, and it makes the queue shorter. I don’t know how it does both.',
    hint: ['tea', 'The best thing with this would be tea from the Kasumi side. The chair up there’s full of it. I mean the chair. The wheel. It’s full of tea.', 'Tea’s coming down from Kasumi. They carry it like a baby. It’s leaves. I carry it like a baby too.'],
    after: [['light', 'I send broth across the island on the last train, for somebody called Marnie. The lid comes back so clean I’ve started using it as the mirror.'], ['clock', 'Now they come at noon. ALL of them. At noon! I liked it when they came when they were hungry.']],
    subject: [
      'The sand gets in. I tell them it’s texture.',
      'A crab came up to the counter, looked at the menu, and went away. There’s a crab on the menu. I’ve taken it off.',
      'You slurp. If you don’t slurp I think you’re being polite, and I worry.'],
    likes: [['Noriko', 'Noriko comes down, says nothing, and has two bowls. That’s the best review I’ve had.'], ['Aiko', 'Aiko brings her own bowl. The offering one. It’s been in a fox. I wash it twice.']],
    bike: [[null, 'You’ve changed it. It looks faster. You’ll still have to wait for the noodles.']],
  },
  Noriko: {
    hours: {
      morning: ['We start when the mist’s as high as the third row. You can’t see your hands, so they get on with it.'],
      afternoon: ['This is the nap. Everybody has the nap. The tea has the nap.'],
      evening: ['Smell your fingers. That’s a day’s work, that is. You can’t wash it off, you wouldn’t want to.'] },
    rain: 'You don’t pick in the rain. You stand under the eaves and listen to it being picked for you.',
    hint: ['rope', 'There’s a shrine bell down there we used to stop by. Without it we’ve picked right through to next door.', 'There goes the bell. Hats off, baskets down. Somebody’s always got one more leaf in their hand.'],
    after: [['tunnel', 'I’ve seen the sea. Forty years up here looking at it, and I went down and stood in it. It’s the same sea. It’s louder.'], ['clock', 'They’ve told us it’s an eight-hour day. I said, starting when? They had to go and find out.']],
    subject: [
      'You take the young ones. You leave the old ones, they’re holding the hill up.',
      'My basket’s got a hole in it. I leave a little trail. I’ve never once got lost.',
      'First cup’s for thirst. Second cup’s for the cup.'],
    likes: [['Hana', 'Hana put my tea in the soup. I said, that’s a crime. I had two bowls of the evidence.'], ['Aiko', 'Aiko said the row by the pine was a bit loud. I moved a stone. She was right.']],
    bike: [[['cargo', 'rack', 'seatbag'], 'That’s a basket! Of a sort. It wants to be on your back, but you’re young.'], [null, 'Something’s new. You’re pedalling like it’s somebody else’s.']],
  },
  Theo: {
    hours: {
      morning: ['I’ve counted them. Eleven. There were ten when we left.'],
      afternoon: ['We’re doing sums. It’s how much I owe them.'],
      evening: ['They’re not tired. They’ve told me. They’ve told me lying down, with their eyes shut.'] },
    rain: 'We’re doing “weather” today. That was easy.',
    hint: ['pump', 'One of them says there’s an oasis out here with a frog in the tap. I said, now, now. She’s drawn a map.', 'There IS a frog in the tap. I’ve apologised in front of the whole class.'],
    after: [['mesa', 'They’ve asked can school be on a sofa. On a cliff. I’m putting it in writing, so I can say I asked.'], ['clock', 'Home time! I said it, and it WAS. You should have seen them go. I nearly went.']],
    subject: [
      'I had a lesson plan. It’s a very good paper plane now.',
      'They’ve got a bank. I don’t know who opened it. I’ve a small loan.',
      '“Why’s it red?” I told them. “But WHY?” We had to go and sit in the shade, all of us.'],
    likes: [['Cruz', 'Cruz showed them how to fall off. They got nine out of ten. Cruz got a six.'], ['Pete', 'Pete came to talk about trains and missed it. Best talk we’ve had. We went out and looked for him.']],
    bike: [[['bell'], 'Please don’t ring that near them. They’ll want one each. Oh, it’s too late, look at their faces.'], [null, 'You’ve got something new, and eleven people are about to ask you how much it was.']],
  },
  Arlo: {
    hours: {
      morning: ['First in. It’s just me and the steam, and we neither of us know what we’re doing today.'],
      afternoon: ['I’ve gone like a raisin. It’s all right. It’s still me in here.'],
      evening: ['Lean your head back. That one’s a planet. That one’s a plane. That one’s a bug on my glasses.'] },
    rain: 'Hot underneath, cold on top. It’s like being a pudding.',
    hint: ['trestle', 'The train stops one bit short out here. You can see the end from the tub. We’ve been meaning to do something about it. We’ve been meaning to for about an hour.', 'Train goes right over now. We lift our cups. The driver lifts his.'],
    after: [['mesa', 'There’s cheering from up on the mesa. We cheer back. Neither of us knows what for.'], ['clock', 'Somebody told us the time. It was very kind. We’ve put it over there, by the towels.']],
    subject: [
      'I came for ten minutes. I still might.',
      'Eleven of us in here, and only one’s got a towel. We don’t discuss it.',
      'The frog’s got the good corner. He was here first. You have to respect that.'],
    likes: [['Cruz', 'Cruz came off the rock, walked straight in, helmet on, sat down, and said “ow”. It was about an hour ago, whatever it was.'], ['Priya', 'Priya does the same as us, but freezing. I said, why? She said, why not? We left it there.']],
    bike: [[null, 'Ah, that’s new. I can’t see it, I’m all steamed up. But you’ve got that walk.']],
  },
  Ines: {
    hours: {
      morning: ['Somebody’s up already. It’s the kettle.'],
      afternoon: ['You’ve come at the busy time. That’s me, turning over.'],
      evening: ['Fire’s going. There’s a guitar, but nobody knows the end of anything. It’s lovely, it just carries on.'] },
    rain: 'Everybody in the one tent. We’ve got to know each other’s elbows.',
    hint: ['bay', 'You can see two schooners from the beach here. They wave. We wave. It’s become a bit of a thing, about teatime.', 'They’ve gone in! Under the bridge! We waved at teatime and there was nobody there. I had a bit of a moment.'],
    after: [['light', 'The lighthouse does the inside of the tent. Every eleven seconds. You can read a book, if it’s a short book.'], ['clock', 'They say the clock’s right again. We’re not on the island with the clock on. I checked.']],
    subject: [
      'I packed for two days. I’ve still got the clean shirt. I’m saving it for the ferry.',
      'Desmond pays me in limes. I pay for breakfast in limes. There might only be the one lime.',
      'Sand’s just the floor, being friendly.'],
    likes: [['Marnie', 'Marnie counted us. She came over in the boat, counted, said “nine”, and went home. I’ve never felt so looked after.'], ['Noor', 'Noor can’t sleep on land. We rock the hammock. We take it in turns.']],
    bike: [[['cargo', 'rack', 'seatbag', 'framebag'], 'You’ve got it all on there. You could just not go home. I’m only saying, people do.'], [null, 'Is that new? Get some sand in it. It’ll feel like it belongs.']],
  },
  Pete: {
    hours: {
      morning: ['I got here early! For what? I got here, anyway.'],
      afternoon: ['Platform two’s my favourite. There’s only the one platform. But if there were two.'],
      evening: ['They do the last one slowly. Flap. Flap. You feel like you ought to clap.'] },
    rain: 'I had an umbrella. It’s having a nice time somewhere.',
    hint: ['tunnel', 'There’s one line on here that never comes up, the one to the sea. I bought a ticket for it. I bought another one, for when I lost the first.', 'I went to the sea! I came back with somebody else’s bucket. It’s a better bucket.'],
    after: [['rack', 'A cow came off the north train and looked at the board. Then it went to the right platform. I followed it.'], ['clock', 'Everything’s leaving on time. It’s awful! You’ve got to be there and everything.']],
    subject: [
      'I’m holding this bag for somebody. I think it’s me.',
      'You get a very good class of lost property here. I’ve found two of my hats.',
      '“Mind the gap,” they say. I do. I quite like it.'],
    likes: [['Theo', 'Theo’s class made me a badge with my name on. So if I get lost, I can check.'], ['Rosa', 'Rosa puts a loaf by for me with PETE on it. Somebody else keeps getting it. He’s called Pete.']],
    bike: [[['bell'], 'Ding! Sorry, I thought that was my train.'], [null, 'Hey, new bit! If you find an old bit, it’s mine.']],
  },
  Rosa: {
    hours: {
      morning: ['Nine o’clock! Hear it? Nine! I’ve got my apron on the right way round and everything.'],
      afternoon: ['We’re down to the odd-shaped ones. They’re the same bread. They’ve just had a more interesting morning.'],
      evening: ['I’m counting the buttons. People pay in buttons. I don’t stop them.'] },
    rain: 'Get the cloth over the bread! No, leave the hats, the hats can manage.',
    after: [['clock', 'I asked for a noon, and there’s one every day. I thought it’d be a special occasion.'], ['tea', 'There’s a tea stall next to me now, from up Kasumi. We’ve not discussed it. We’ve just moved the tables together.']],
    subject: [
      'You don’t want to sell out. Then you’ve got to go home.',
      'Somebody bought one plum. Went away, thought about it, and came back for the other one.',
      'I tell them it’s the last loaf. It’s always the last one of that one.'],
    likes: [['Professor Lim', 'The Professor bought a loaf at noon exactly, and wrote it down. I said, you’ve got to eat it, as well.'], ['Pete', 'Pete was ten minutes early. He’d come for yesterday’s.']],
    bike: [[['cargo', 'rack'], 'You could have a stall on that! You could be right there next to me. Think about it. What’ve you got too many of?'], [null, 'Look at you, with your new bit. Turn round. No, the bike.']],
  },
};

// Overheard, where a repair or their hours have brought two of them together (theclock.js says when and where).
export const PAIRS = [
  { id: 'cold', who: 'Resi and Priya', says: 'Priya: “In, shout, out, tea.” Resi: “I don’t shout.” Priya: “You did.” Resi: “That was the lake.”' },
  { id: 'six', who: 'Aiko and Priya', says: 'Priya: “Is it six yet?” Aiko: “What does it feel like?” Priya: “About ten to.” Aiko: “Then have another bun.”' },
  { id: 'gate', who: 'Aiko and Hana', says: 'Hana: “It’s moved.” Aiko: “It hasn’t moved.” Hana: “I look at it every day.” Aiko: “Then one of you has moved.”' },
  { id: 'broth', who: 'Hana and Noriko', says: 'Noriko: “Is there tea in this?” Hana: “No.” Noriko: “It’s very good.” Hana: “It’s your tea.”' },
  { id: 'reel', who: 'Cruz and Basil', says: 'Basil: “This is where you jump.” Cruz: “Do I make it?” Basil: “You’re sat here.” Cruz: “That’s not a yes.”' },
  { id: 'crew', who: 'Cruz and Theo', says: 'Theo: “She says you’re looking at the camera.” Cruz: “I’m acting.” Theo: “She says act further away.”' },
  { id: 'count', who: 'Marnie and Ines', says: 'Marnie: “Seven.” Ines: “Yes.” Marnie: “Eight.” Ines: “Yes. Is that one a rock?” Marnie: “Seven.”' },
  { id: 'supper', who: 'Resi and Isla', says: 'Isla: “Is there any more?” Resi: “There’s always more. That’s not the question.” Isla: “Please is there any more?” Resi: “There.”' },
  { id: 'noon', who: 'Rosa and Pete', says: 'Pete: “Is it now?” Rosa: “It’s nearly now.” Pete: “Is it now?” Rosa: “You missed it. There’s another one tomorrow.”' },
  { id: 'reading', who: 'Professor Lim and Rosa', says: 'Rosa: “Go on, then, how does it end?” Lim: “It’s about time.” Rosa: “It is, I’ve got to be up at five.”' },
];

// An order's card on the order wall, the day book's sentence once it is done, the title of Murph's theory, and where its page of the logbook is tucked.
export const CARDS = {
  rack: { book: 'The rack railway climbs. Bells on the high pasture. Cheese at the halt.', look: 'look in the luggage end' },
  middle: { book: 'The gondola stops half way. Somebody ate lunch on the Höhenweg and wrote their time on the wall.', look: 'look behind the station door' },
  lake: { book: 'Went up to the high lake. There were towels on the rocks.', look: 'look under the last chair' },
  rope: { book: 'New rope. The bell rang six. It was about six.', look: 'look under the smallest pine cone' },
  tunnel: { book: 'The tunnel’s lit. A noodle cart went through on the first train.', look: 'look behind the timetable' },
  tea: { book: 'Tea on the Kasumi side. Baskets on all the rows.', look: 'look under the kettle' },
  mesa: { book: 'There’s a sofa on the rim of the Halfpipe. Nobody knows how.', look: 'look in the old cradle' },
  trestle: { book: 'The trestle’s decked. Kids at Hoodoo Halt, selling lemonade to each other.', look: 'look round the back of the pier' },
  pump: { book: 'Green round the oasis by morning. A frog has views about it.', look: 'look under the pump handle' },
  light: { book: 'The light’s on. Small boats were out before I was up.', look: 'look in the empty crate' },
  bay: { wall: 'Bridge, headlands. Down. Ships waiting. Patiently.', book: 'The Headlands Bridge lifts. Masts in the harbour.', look: 'look behind the barrier' },
  ferry: { book: 'The ferry winds itself. Hammocks on Driftwood Cay.', look: 'look in the winch’s lid' },
  board: { book: 'The board flips. People stood and watched it flip.', look: 'look behind the board' },
  gnome: { wall: 'Gnome. One. Red hat. At large.', book: 'Looked for a gnome in three places. He was somewhere warm.', look: 'look under the Founder’s foot' },
  clock: { wall: 'Clock. 4:10. See Professor.', book: 'It struck. There was a market in the square at noon. There’s a noon.', look: 'look behind the clock tower door' },
};
