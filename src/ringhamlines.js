// What the people of Little Ringham say, for chapter one (firstday.js): words only, from the story's script. smalltalk.js picks which line, and
// its header says what each kind is. What they ask for, and what they say where a repair has taken them, is in firstday.js.
// How they talk: nobody nags, nobody says thank you, nobody is in a hurry, and nobody explains a joke.
export const LINES = {
  // Hal and Dana say theirs over the counter (shopkeep.js hello).
  Hal: {
    hours: {
      morning: ['Kettle’s on. It’s always on. I’ve stopped checking.'],
      afternoon: ['I walk the line every day. Nothing’s changed in years. I like to make sure.'],
      evening: ['Sit if you like. The bench is Authority property, so it’s half yours.'] },
    rain: 'Rain finds every loose bolt. Saves me looking.',
    hint: ['bascule', 'There’s a drawer in that shed of yours that sticks. I’ve always left it. It rattles a bit when the wind’s off the harbour. Paper, I think. Paper does that.', 'So that’s what was in the drawer. I did wonder. I wondered for six years, on and off.'],
    after: [
      ['signs', 'You’ve got the signs up. My map was wrong for years. You’ve gone and made it right.'],
      ['lift', 'The lift’s going. I went up. I came down again. I’d forgotten it did both.'],
      ['phone', 'The Authority’s phone book has eleven numbers in it. Four still answer. I rang them all, to say it was me.'],
      ['signal', 'Her name was Wren. The last Chief. Is. I never did get used to which.'],
      ['signal', 'I slept till eight. First time since the lamp went. Didn’t know what to do with myself, so I had a second breakfast.']],
    before: { shed: 'Work orders are on the wall. They’ll be there tomorrow. They were there yesterday.' },
    subject: [
      'Tight is tight. Too tight is broken. Most of life’s in between.',
      'You could get from here to anywhere without pedalling, once. People pedalled anyway. That was the nice part.',
      'The last Chief did the hard jobs first and the easy ones never. I do it the other way round.'],
    likes: [['Dot', 'Dot’s beaten me at dominoes four hundred times. I’ve stopped counting. Dot hasn’t.'], ['Murph', 'Murph’s got a theory. Murph’s always got a theory. I’ve got a kettle.']],
    bike: [[['light', 'headlamp'], 'That’s a proper light. You could run a signal off that.'], [null, 'That’s new. Torque it again after a day. Everything settles.']],
  },
  Dana: {
    first: 'New tech? Hal said. I’m Dana, this is the bike shop, that’s the free bin, and no, you can’t have the thing behind the counter. I’m saving it.',
    hours: {
      morning: ['Open in a minute. It’s been a minute for a while. Come in.'],
      afternoon: ['Somebody left a whole derailleur in the bin. People are wonderful. It’s seized, but still.'] },
    rain: 'Rain’s good for business. Everyone remembers their brakes.',
    hint: ['bascule', 'I’ve a clamp on order for that stand, from before I worked here. Mail doesn’t leave unless Ines does, and Ines doesn’t.', 'That clamp came. Ines brought it. Nine years, and it fits.'],
    after: [['lamps', 'I rode home after dark last night. With a bell. I rang it at nothing.']],
    before: { stand: 'I’d true this at home, but my stand’s a chair turned upside down.' },
    subject: ['Every bike wants to be something. That one wants to be a grocery bike. Don’t tell its owner.', 'I’m saving a crankset for the right person. I’ll know them when they come in. It isn’t you yet. No offence.'],
    likes: [['Mo', 'Mo goes through brake pads like biscuits. I keep a box with Mo’s name on.'], ['Walt', 'Walt says friction shifting builds character. Walt has plenty of character. He could index.']],
    bike: [[['light', 'headlamp'], 'Good. Now I’ll stop worrying when you ride home.'], [null, 'You changed something. Don’t tell me. Grips. No. Saddle. It’s the saddle.']],
    pride: ['People pass through on the way to somewhere with more shops. I’ve got one shop and I know where everything is.', 'Everyone who leaves comes back a bit out of breath.'],
  },
  // Dot says hers as you sit down to dominoes.
  Dot: {
    first: 'Sit down, dear. No, not there, that’s Walt’s. There.',
    hours: {
      morning: ['Seven across. “Goes round and comes back.” Five letters. Don’t tell me.'],
      afternoon: ['Soup’s leek today. It’s leek most days. I like to be asked.'] },
    rain: 'Same table. The rain knows where I sit.',
    hint: ['bridge', 'Walt looks at that pond like it owes him money. He hasn’t fished the far bank since the bridge went.', 'Walt’s fishing the far bank again. He’s insufferable. I’m very pleased.'],
    after: [['signal', 'I meet the train now. Just to see who gets off. Yesterday it was a man with a cello. He got straight back on.']],
    before: { lamps: 'We play till the light goes. Walt says he can’t see the pips in the dark. He can’t see them in the light either.' },
    subject: ['The old ferry had a brass band on Sundays. Three of them. One was the captain.'],
    likes: [['Walt', 'Walt cheats. Slowly, so you can watch. It’s almost polite.'], ['Hal', 'Hal comes Tuesdays. He loses, he has soup, he goes. It’s the best night of my week and you won’t tell him.']],
    bike: [[['cargo'], 'A basket. Now you’re a serious person.', s => /basket/.test(s.build.cargo ?? '')]],
    pride: ['Nobody ever hurt themselves in the little ring, dear.'],
  },
  Mo: {
    first: 'You’re new! Are you fast? Don’t answer. I’ll find out.',
    hours: {
      morning: ['Lap forty. Or four. I lose count and start again.'],
      afternoon: ['Still going. I had a sandwich at the far corner without stopping. Mostly without stopping.'],
      evening: ['I’m resting. This is what it looks like.'] },
    rain: 'Mud’s just slow dirt. I like it. Don’t tell my chain.',
    hint: ['lift', 'There’s a jump line on the hill nobody rides, because nobody wants to climb to it. Imagine not having to.', 'The jump line! People are riding it! I’m people!'],
    after: [['lift', 'Up on the lift, down the jumps, up on the lift. Eleven. Twelve. I’m counting out loud so it’s official.']],
    before: { signs: 'I’d race you, but nobody knows where the loop ends. I’ve been finishing wherever I’m tired.' },
    subject: ['Corners are about where you look. Snacks are about where you keep them. Jersey pocket, left.'],
    likes: [['Dee', 'Dee can catch that ball on that stick. I can’t even catch the bus. There isn’t a bus.'], [null, 'I had words with whoever I raced last. Then we had chips. It’s fine.']],
    bike: [[['tyres'], 'New tyres! They’ll be fast for a week and then they’ll be yours.']],
  },
  Walt: {
    first: 'Walt. Don’t shake, I’ve been tying flies.',
    hours: {
      morning: ['Coffee’s on the rail. That’s mine. There’s another cup if you want to be sociable.'],
      evening: ['Dot’s got the double six up her sleeve. She hasn’t got sleeves. That’s how good she is.'] },
    rain: 'Rain tomorrow as well. Fish don’t mind. They’re already wet.',
    hint: ['lift', 'A lamp flickered on the hill at dusk. Top of the old lift. Nobody’s been up there to flicker anything.', 'That lamp on the hill’s steady now. I liked the flicker. Don’t put it back.'],
    after: [['bridge', 'I left a fish at the café for Dot. Don’t say who. She knows who.']],
    before: { bridge: 'See that far bank? Best water on the island. I’ve been looking at it since the bridge went in the pond.' },
    subject: ['Red sky tonight. Means something. I forget which way round.'],
    likes: [['Dot', 'I let her win. Write that down. Nobody else will.'], ['Dana', 'Dana wants me to index. I’ve been finding my own gears for forty years. They’re my gears.']],
    bike: [[['shifters'], 'New shifters. If they click, well. Each to their own. It’s wrong, but each to their own.']],
    pride: ['A simple life. Coffee, a rod, and Dot cheating.'],
  },
  Dee: {
    first: 'Hang on. Missed. Hi, I’m Dee. That one doesn’t count, you distracted me.',
    hours: { afternoon: ['Around the world. It’s four catches. I can do three and a noise.'] },
    rain: 'It sounds better in the rain. The clack, I mean. Listen.',
    hint: ['signal', 'The signal’s the darkest thing on the island. You can see it from everywhere. It looks lonely.', 'I watch the train come in from up there. It looks like a toy. A nice one.'],
    before: { lift: 'Best view’s from the hill bench. I’d go every night if it wasn’t a climb with this in my hand.' },
    after: [['lift', 'There’s a glove on the bench up there. It was there when I got there. I don’t move it. It’s got the best seat.']],
    likes: [['Mo', 'Mo counts laps out loud. I count my misses. We’re the same person.'], ['Pete', 'Pete says the band’s good. I’ve heard the band. It’s one song, and he lost the other one.']],
    subject: ['My cousin’s on the mainland. She says there’s more to do. I say there’s more to miss.'],
    bike: [[['bell'], 'Is that a bell? Ring it when I land one. That’ll be a while.']],
    pride: ['It’s small, so you get good at things instead of looking for them.'],
  },
  Pete: {
    first: 'Have you seen a saddlebag? Brown. No? A hat? No. I’m Pete. I had a card with that on.',
    hours: {
      morning: ['I’m retracing my steps. I’ve lost count of them, which doesn’t help.'],
      afternoon: ['I come here to think. I leave things here to think about later.'] },
    rain: 'There’s a dry bit under every tree if you’re patient. I was. Then I lost which tree.',
    hint: ['signs', 'I knocked a trail sign over once. Leaned on it. It fell, I left. There are two more like it, and that wasn’t me.', 'The signs are up! I’d have told you where mine fell, if I could remember.'],
    before: { phone: 'I’d ring for firewood, but there’s no handset. I didn’t lose it. I want that noted.' },
    after: [['phone', 'Today’s parcel is a left boot. I ordered firewood. I’m starting a collection.']],
    subject: ['The Low Gears. You won’t have heard of them. Nobody has. I had the tape.', 'That crate’s the Lost Depot. Things other people lost. Never mine. Mine are in somebody else’s crate somewhere.'],
    likes: [['Dee', 'Dee’s wrong about the band and right about everything else.']],
    bike: [[['seatbag', 'cargo', 'rack'], 'Nice bag. Is it brown? Is it mine? No. Nice, though.']],
    pride: ['I went to Wrenchberg once. Too many places to put stuff down.'],
  },
  Ines: {
    first: 'You’re the one fixing things. I’m Ines. I’ve sailed off the edge of the chart and back. This is the bit I come back to.',
    hours: {
      morning: ['Wind’s from the west. It’s always from the west when I can’t use it.'],
      evening: ['Watch the light go. I’ve seen it in forty harbours and this one does it best.'] },
    rain: 'Mind your head, below deck. Everyone says they will.',
    hint: ['bascule', 'That bridge has been sitting on my boat for six years. I filled in the form. Did anyone look in the drawer? There’s always a drawer.', 'I took the mail over. There was a parcel for Hal coming back. Postmarked nine years ago. He just nodded.'],
    before: { bascule: 'I’ve varnished her eleven times. She’s the shiniest boat that’s never left. It’s the crank that’s rusted. Oil would do it. I have pride, which is why I haven’t asked.' },
    after: [['bascule', 'Round the island and back before lunch. I cried a bit. Salt, probably.']],
    subject: [
      'Bowline. The rabbit comes out of the hole, round the tree, back down the hole. If the rabbit gets confused, start again.',
      'There’s an island past the chart where the tide runs an hour slow. I’m not saying where. I’m not sure where.'],
    likes: [['Hal', 'Hal waves at every boat. He’s been doing it for years. I’ve never told him most of them are buoys.'], [null, 'The tide and I have an arrangement. It does what it likes and I complain.']],
    bike: [[['rack', 'cargo'], 'A rack. You could carry an anchor on that. A small one.']],
    pride: ['Only harbour I know with no fee and a bell you can ring.'],
  },
};
// Overheard when both are in one place, once a day.
export const PAIRS = [
  { id: 'dominoes', who: 'Walt and Dot', says: 'Walt: “Your go.” Dot: “I’ve been.” Walt: “When?” Dot: “While you were looking at the pond.”' },
  { id: 'bench', who: 'Mo and Dee', says: 'Mo: “Forty-one!” Dee: “Miss.” Mo: “Forty-two!” Dee: “Got it!” Mo: “Doesn’t count, I wasn’t looking.”' },
];
