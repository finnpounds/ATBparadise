// What the people of Wrenchberg say, for chapter two (thetech.js): words only, some of them from the story's script. smalltalk.js picks which line,
// and its header says what each kind is. What they ask for, what they say where a repair has taken them (HOURS) and what they point at (HINTS) is in
// thetech.js; the standing line each has there ('line') takes its turn with these.
// How they talk: nobody nags, nobody says thank you, nobody is in a hurry, and nobody explains a joke.
export const LINES = {
  // Norma (the co-op) and Clive (Wrenchberg Cycles) say theirs over the counter.
  Norma: {
    first: 'You’ll be the tech. I’m Norma. Everything in here belonged to somebody on this street, and they still come in to visit it.',
    hours: {
      morning: ['I open at nine. I’m here from seven. I like it when it’s just me and the wheels.'],
      afternoon: ['Somebody’s brought in the same bike three times. I don’t think there’s anything wrong with it. I think it’s the chat.'],
      evening: ['That’s me shut. You can stay. I only turn the sign round so I can sit down.'] },
    rain: 'Everybody finds they need something small when it rains. I sell a lot of valve caps.',
    hint: ['metro', 'I can hear when the metro’s running. The spokes hum. They’ve not hummed in ages. I keep thinking I’ve gone deaf in just the one note.', 'Hear that? No, under that. The spokes are humming. That’s the metro. That’s an E.'],
    after: [
      ['gondola', 'I’ve had four people in for a warm hat. Nobody needed a hat till there was a way up.'],
      ['canal', 'The Long Bridge is down, and I’ve had visitors from the other side. They’re just like us. Slightly further away.'],
      ['light', 'The light goes across my back wall now, once a night, just over the forks. I’ve moved the good forks.']],
    subject: [
      'The free bin’s not rubbish. It’s just between people.',
      'Two crates of left cranks. Somewhere there’s somebody with two crates of right ones, and we’ll never meet.',
      'I don’t fix them up too much. You take off all the marks and it doesn’t know who it is.'],
    likes: [['Wendell', 'Wendell and I had a price war once. We both got down to free and had to go home.'], ['Clive', 'Clive down the road sells them new. I just tell him: I can wait.']],
    bike: [[['light', 'headlamp'], 'You’ve got a light. Good. The street’s lovely with a bit of light going down it.'], [null, 'Ooh, that’s new. New to you. What did you do with the old one? No, don’t tell me. I’ll see it.']],
  },
  Clive: {
    first: 'Clive. New bikes, mostly. Don’t touch that one, it’s still in its first hour. All right, touch it.',
    hours: {
      morning: ['I’ve put them in a line by size. I’ll put them in a line by colour after lunch. It’s that sort of business.'],
      afternoon: ['Sold one! They said they’d think about it, and then they thought about it right in front of me.'],
      evening: ['I ride a different one home every night. Then I ride it back and say it’s new. It is new. It’s just been to my house.'] },
    rain: 'I don’t like them going out in this. I know. That’s what they’re for.',
    after: [
      ['gondola', 'First frames up from the harbour since the gondola went. Nice ones. I opened the box and just stood there for a bit.'],
      ['north', 'There’s a queue for wide tyres. Somebody told them the North Gondola was going. I think it was the North Gondola.'],
      ['metro', 'A fellow came in off the metro and bought a bike to go home on. I didn’t like to say anything.']],
    before: { north: 'I’ve a bike in the window that’s only for going down. Nobody can get it up. It’s a very peaceful bike.' },
    subject: [
      'Nobody buys the one they came in for. I’ve stopped asking. I just leave the door open and look at something else.',
      'Every new bike has one noise. You’ll look for it for a month. It’s the bell.',
      'A bike’s finished when you stop looking at the shop window.'],
    likes: [['Norma', 'Norma has everything I’ve ever sold. It just gets there later.'], ['Tomo', 'Tomo came in and measured the door handle. Said it was the best thing in the shop. I’ve felt good about it ever since.']],
    bike: [[['bell'], 'A new bell. Ring it. Go on. Every bell in the shop’ll answer, if you do it right.'], [null, 'You’ve changed something. Don’t tell me. It’s the... no. Yes. It’s nice, whatever it is.']],
  },
  Wendell: {
    hours: {
      morning: ['I sweep the front so people think we’re open. We’re always open. They need telling.'],
      afternoon: ['Take one, leave one. Same number of bolts in that tin for thirty years. Different bolts.'],
      evening: ['I close at six. It’s gone six. Somebody always needs one bolt.'] },
    rain: 'Rain brings them in. Nobody fixes a gutter in the sun.',
    hint: ['works', 'Ferris used to make my washers. Now they come in a packet, and every one’s the same. I don’t know how anybody finds the one they want.', 'Ferris is making my washers again. No two alike. You should see people’s faces.'],
    after: [
      ['mill', 'The mill’s going. I can hear the bakery from here. Well. Smell it.'],
      ['canal', 'Four people came over the bridge for a hinge. It was the same hinge. They made a day of it.'],
      ['metro', 'There’s a rumble under the nails every eight minutes. The two-inch ones have started to line up.'],
      ['summit', 'Anselm bought a hook to hang his coat on, up there. He’s never needed a hook down here. He’s never stayed.']],
    subject: [
      'Don’t tell me what you want. Tell me what it’s for.',
      'There’s a drawer back there I’ve never opened. It’s labelled. It says “later”.',
      'Bram has my good level, out at the light. Since the spring. Which spring, I couldn’t tell you.'],
    likes: [
      [null, 'Hal writes twice a year. Always about a kettle. I write back about the weather. We’re very close.'],
      ['Ferris', 'Ferris wants bolts by the handful. I say, whose hand? Yours are enormous.'],
      ['Bram', 'Bram sent word about my level. It’s level. I could’ve told anybody that.']],
    bike: [[['light', 'headlamp'], 'That’s a good lamp. I’ve the screws for that lamp. You won’t lose them. But if you did.'], [null, 'Everything on that bike’s a five mil, except the one that isn’t. Find out which before you’re on a hill.']],
  },
  Maud: {
    hours: {
      morning: ['Smell that? That’s Tuesday. Thursday smells better.'],
      afternoon: ['Forty litres on the front, forty on the back. Brakes are a rumour.'],
      evening: ['I taste it at six. Then I taste it at seven, to see what I meant.'] },
    rain: 'The steam wants out and the rain wants in. They can sort it out between them.',
    before: { spring: 'The yard’s shut. No water, no beer. No beer, no yard. It’s a short chain.' },
    after: [
      ['canal', 'Hops came over the bridge this morning, still cold. I nearly kissed the driver. He’s nearly recovered.'],
      ['meadow', 'A town should taste like something. This one’s going to taste like peaches.'],
      ['metro', 'The metro stops right under the yeast. It rises every eight minutes. I’ve had to tell it it’s not a tide.'],
      ['swing', 'The tug took a barrel out and brought the barrel back. That’s all I know. That’s all they’d tell me.']],
    subject: [
      'Bubbles are only impatience. You want small ones.',
      'People ask for something light. I say, it’s all light. It’s holding it that’s heavy.',
      'My grandmother’s recipe says “until it’s done”. That’s the whole page.'],
    likes: [['Sunny', 'Sunny grows it slow and I brew it slow. We’d be friends if either of us got round to it.'], ['Greta', 'Greta says the grain’s for bread. Bread’s just beer that gave up.']],
    bike: [[['cargo', 'rack'], 'That’s a proper rack. That’s a keg’s worth. I’m only saying.'], [null, 'New bit on the bike? Give it a week. Everything’s better after a week.']],
  },
  Greta: {
    first: 'Mind the sacks. I’m Greta. That’s a mill. It doesn’t. Don’t ask.',
    hours: {
      morning: ['You’re late. For bread, I mean. For anything else you’re early.'],
      afternoon: ['This is when I sit. I’ve been up since three. It’s practically tomorrow for me.'],
      evening: ['I should be in bed. The dough’s in bed. I go and look at it.'] },
    rain: 'A sack’s just a hole with good intentions. Is it coming in on you? It’s coming in on me.',
    before: { mill: 'It points at the sunset, and it stops there. I’d be cross, but have you seen where it’s pointing?' },
    after: [
      ['mill', 'Hear that? That’s the stones. I’d forgotten I’d know it.'],
      ['meadow', 'Peach loaf. I said never. It was very good. I’ve said never again, to see if it works twice.'],
      ['light', 'I bake for the boats now. They pay in fish. I’ve more fish than friends.'],
      ['summit', 'One loaf goes up the hill now. It’s the only one that comes back as a clean cloth, folded.']],
    subject: [
      'West wind’s for milling. East wind’s for complaining. We get both.',
      'You don’t knead it to death. You knead it till it stops arguing.',
      'Everybody wants the end piece. A loaf’s got two. That’s all the trouble there is in the world.'],
    likes: [['Maud', 'Maud says bread’s beer that gave up. Beer’s bread that couldn’t hold its shape.'], ['Bram', 'Bram sends my tin back washed. You can tell a lot from a washed tin.']],
    bike: [[['cargo'], 'That would take two loaves. Three, if you don’t mind about the top one.'], [null, 'That’s new. I can’t see it, I’ve flour in my eyes. But it’s got a new sort of tick.']],
  },
  Ferris: {
    first: 'Can’t shake your hand. It’s filthy. So’s yours? Go on, then. Ferris.',
    hours: {
      morning: ['First heat’s always ugly. Second’s better. By the tenth you’ve got tube.'],
      afternoon: ['Steel remembers. Bend it wrong and it’ll bring it up for years.'],
      evening: ['I sit here to cool. Same as the tube.'] },
    rain: 'Listen to that roof. Ten thousand little hammers. Best sound in the trade.',
    hint: ['north', 'There’s a gondola up north wants a gear. Forty-one teeth. It’s an odd number of teeth, that. You’d have to like it.', 'Forty-one teeth, and it’s gone round all day. I walked up to hear it. I don’t walk up things.'],
    before: { works: 'The works had a whistle. Noon, every day. The whole town ate by it. Now nobody knows when they’re hungry.' },
    after: [
      ['works', 'Hm? Oh. I didn’t know I was doing that. I only whistle when it’s going.'],
      ['works', 'The stork’s looking at me from the post. It’s a better post. It’ll come round.'],
      ['mill', 'That mill’s running on a pin I made when I was nineteen. I didn’t say. I’m saying now.'],
      ['light', 'They want a new hinge, out at the light. For a cat door. I’m doing it properly. Brass.']],
    subject: [
      'People say cold as steel. They’ve not met any at the right time of day.',
      'You can’t hurry red. Orange, you can have a word with.',
      'I made a spoon once. It was too good. I had to stop.'],
    likes: [['Tomo', 'I gave Tomo a crooked tube once, by mistake. Next week there’s a bike built round the bend.'], ['Wendell', 'Wendell charges for bolts by the each. By the EACH. A bolt’s a handful or it’s nothing.']],
    bike: [[['bars', 'stem', 'cranks'], 'Give it here. Hm. Somebody cared about that. Not enough to sand the back, but they cared.'], [null, 'New part. It’ll outlast the argument about whether you needed it.']],
  },
  Sunny: {
    first: 'Hey. Hey. Sorry, I was looking at that cloud. Sunny.',
    hours: {
      morning: ['I was up at dawn. I hadn’t been to bed, but I was up.'],
      afternoon: ['I’m working. This is the part where it grows.'],
      evening: ['This is the best bit. The green goes sort of blue. I don’t do anything about it.'] },
    rain: 'Good rain. You can hear the plants saying it’s good. I mean, you can’t. But you can.',
    before: { farm: 'I’ve been carrying water in a hat. It’s not a great system.' },
    after: [
      ['farm', 'I named a strain for the day you fixed it. It’s called Tuesday. It was a good Tuesday.'],
      ['lantern', 'You can see lanterns from the hammock now. I thought they were stars being friendly.'],
      ['mill', 'The mill’s waving. I know it’s not waving. I wave back.'],
      ['metro', 'The train goes under the back field. The plants lean over to listen. It’s made them a bit wonky.']],
    subject: [
      'That one’s a boat. Now it’s a shoe. Clouds don’t commit. I respect it.',
      'The scarecrow was by the gate last night. He’s by the well now. I don’t ask. We’re not really speaking.',
      'I had a watch. I planted it. Nothing yet.'],
    likes: [['Maud', 'Maud took an afternoon off and came and sat here. Forty minutes. She said it was the longest anything’s ever been.'], ['Kip', 'Kip’s crew came to dig me a ditch. It’s a beautiful ditch. It’s got a jump in it.']],
    bike: [[null, 'Is that new? It looks happy. Bikes can look happy.']],
  },
  Tomo: {
    first: 'Don’t move. Seventy-one degrees, give or take. Your head angle. Sorry. Tomo. I build frames, when there’s tube.',
    hours: {
      morning: ['Filing’s most of it. The torch is the fun five minutes.'],
      afternoon: ['It’s a napkin. All the good ones start as a napkin.'],
      evening: ['I’m not doing anything. I’m looking at it from over here. That’s the last stage.'] },
    rain: 'Good brazing weather. No draughts. Close the door.',
    before: { works: 'I’ve got four tubes left and three are spoken for. The fourth’s a secret.' },
    after: [
      ['works', 'Real tube. From up the road. It’s still a bit warm. I slept with one next to the bed. For the temperature.'],
      ['sides', 'Kip’s berm has a radius of nine metres and a bit. I love the bit.'],
      ['metro', 'The metro seats are at ninety-four degrees. Who DID that? I’d like to meet them.']],
    subject: [
      'Quick or calm. You can’t have both. You can have a bit of each, and that’s the whole job.',
      'I’m not riding. I’m measuring with my hands.',
      'Nobody’s ever noticed the inside of my lugs. I do little stars in there. Now you know.'],
    likes: [['Ferris', 'Ferris can hear a bad weld across the yard. And you’ll be told, too.'], ['Oona', 'Oona doesn’t say if a bike’s good. Oona says when it is. To the tenth.']],
    bike: [[['bars', 'stem', 'saddle'], 'You’ve moved. Two centimetres, up here. It suits you. You look like you’re about to say something.'], [null, 'Who fitted that? You? It’s fine. It’s fine! The bolt’s a choice.']],
  },
  // They talk as two, wherever you find them; Frank has his own say when you ask him.
  Edie: {
    first: 'Edie. That’s Frank. Forty-one years, no sugar. Now sugar. He’s exploring.',
    hours: {
      morning: ['We wave at everybody now. It’s easier than remembering who we know.'],
      afternoon: ['Yellow coat, red umbrella. Frank’s seen her. I’ve to find him a new one.'],
      evening: ['Same bench, he says. I say, different sunset.'] },
    rain: 'We brought two umbrellas. We’re only using the one. Don’t look at us.',
    after: [
      ['canal', 'We walked over the Long Bridge and back. Nothing the other side. Nice, though, to have had a look at it.'],
      ['light', 'Frank said that’s the lighthouse. I said I know what it is, Frank, it’s on. We stood there for ages.'],
      ['maple', 'There’s a rude word in the league’s scoreboard. Frank noticed. It’s his word. He’s very proud.']],
    subject: [
      'Forty-one years of rides, and he’s never fixed a flat. He’s supervised every one.',
      'We had a tandem. We sold it. We needed to be able to see each other.',
      'The secret’s separate sandwiches.'],
    likes: [['Ambrose', 'Ambrose made us a lantern with two handles. We’ve not worked out how to walk with it. That’s half the evening gone.'], ['Anselm', 'Anselm told us there’s no bad weather. Frank said he’s not met my sister.']],
    bike: [[['saddle'], 'One saddle. Brave, I call that.'], [null, 'Frank! Come and look at this. It’s new. He says it’s new.']],
  },
  Frank: {
    subject: [
      'I’ve supervised every flat we’ve ever had. Somebody has to hold the torch.',
      'I had a thing to say. Edie said it.',
      'Two sugars, I’m up to. I might stop at three. I might not.'],
    hours: { morning: ['Morning. That’s mine. She lets me have that one.'], afternoon: ['I’ve a sandwich in this pocket. I’m not telling her which pocket.'], evening: ['I’m watching the sky. She’s watching me watch it. It’s a system.'] },
    rain: 'It’s not raining on my side.',
    after: [['gondola', 'I asked her again, up there. She’s thinking about it. It’s been a very good forty-one years of thinking.']],
    likes: [['Edie', 'She’ll have told you about the tandem. I was at the back. I’ve seen a lot of that coat.']],
    bike: [[null, 'That’s new, is it? Very nice. What is it?']],
  },
  Kip: {
    first: 'Don’t step there. Or there. That’s drying. Stay on the brown bit. Kip. Trail crew.',
    hours: {
      morning: ['McLeod, rake, bucket, flask. In order of importance, back to front.'],
      afternoon: ['A berm’s just a corner that’s been asked nicely.'],
      evening: ['I washed. This is washed.'] },
    rain: 'Water tells you everything about a trail. It’s a terrible gossip.',
    before: { sides: 'I can’t get the barrow up. I’ve tried. The barrow won.' },
    after: [
      ['sides', 'The barrow came up on the chair. Sat next to me like a person.'],
      ['north', 'They’re coming down off the north faster than we can build it. We’ve started putting benches in, to slow them up.'],
      ['summit', 'Anselm says our path’s washed out below the hut. I said it’s a path. He said it’s a stream, and he likes it.']],
    subject: [
      'Good dirt holds a thumbprint. That’s how you choose dirt.',
      'Somebody’s cutting the third switchback. I put a log there. Then a second log. I’ve got more logs.',
      'The best trail I ever built, nobody’s found. That’s how good it is.'],
    likes: [['Mo', 'Mo said nice drain to me once. A drain. I think about it a lot.'], ['Sunny', 'Sunny’s ditch wanted a lip on it. I couldn’t help it. It was right there.']],
    bike: [[['tyres'], 'New tyres. The trail says thanks. It says it quietly.'], [null, 'That’s clean. You’ll want to do something about that.']],
  },
  Anselm: {
    first: 'Anselm. I keep the summit hut. I’m down here. You see the difficulty.',
    hours: {
      morning: ['I’m up at five to look at the weather. It’s always there already.'],
      afternoon: ['People say bad weather. There isn’t any. There’s weather, and there’s the wrong coat.'],
      evening: ['I leave a lamp in the window. It’s not for anybody. That’s what makes it work.'] },
    rain: 'Door stays open. Somebody’s always wetter than you think.',
    before: { summit: 'I look up at it every morning. It looks back. We both know about the kettle.' },
    after: [
      ['summit', 'Kettle’s on, door’s open, boots off. Those are the rules. I’ve been saying them to a café since April.'],
      ['light', 'I can see the light from my bed. It comes in, has a look round, and goes out again. Good manners.'],
      ['north', 'Tomo’s crowd came up to the hut by mistake. They’d overshot. They had soup.']],
    subject: [
      'Sign the book. “Cloud” is fine. Most of it’s “cloud”.',
      'Three came by yesterday. Two for the view, and one who was lost and too proud. That one got the soup.',
      'The stove’s from ninety-one. So’s the soup, in a manner of speaking. I’ve never let it get empty.'],
    likes: [['Greta', 'Greta’s bread is better at altitude. I’ve told her it’s the air. It’s the walk.'], ['Kip', 'Kip built me forty steps. I counted thirty-nine. We’ve agreed not to discuss it.']],
    bike: [[['light', 'headlamp'], 'Good light. You’ll want it. The way down’s darker than the way up, always.'], [null, 'That’s new. Did it come up here by itself? No. Then it’s had a nice day out.']],
  },
  // Those a repair brought. What they came for is in thetech.js.
  Posy: {
    hours: {
      morning: ['I say good morning to it. It’s a tree. It’s not going to say it first.'],
      afternoon: ['They’re warm all through at this time of day. You have to eat one over the grass.'],
      evening: ['It drops one at dusk. Always the one. I’ve put a cushion there.'] },
    rain: 'They don’t bruise in the rain. They just get heavier, and think.',
    after: [['spring', 'There’s one of mine in every barrel. I asked Maud what happens to the stone. She said, that’s how you know you’ve finished.'], ['works', 'Ferris made me a picker on a long pole. It’s got a little hand on it. It waves, if you’re careless.']],
    subject: [
      'Nobody planted it. I’ve asked everybody. Somebody had a peach, once, and a nice view.',
      'You don’t pull. You turn it a bit and see if it was leaving anyway.',
      'I’ve had the ladder longer than the tree. I’ve no idea what it was for.'],
    likes: [['Fitz', 'Fitz asked could the tree be a hole. Par four. I said you’d have to ask the tree.'], ['Maud', 'Maud held one up to the light for a full minute. I had to go for a walk.']],
    bike: [[['cargo', 'rack'], 'Ooh, you could get a crate on that. Not for me. I’m only looking at it as a crate person.'], [null, 'Something’s ripened on that bike since last time.']],
  },
  Hugo: {
    hours: {
      morning: ['Sorted by street, then by size, then by how much they’ll like it.'],
      afternoon: ['I’ve done my round. I’m going round again, without the bag. You see more.'],
      evening: ['There’s a last collection at six. It’s usually just me, and I collect a chair.'] },
    rain: 'Stay under here a minute. I’ve a letter that’s wetter than it is a letter.',
    after: [['metro', 'They want me to take the metro. I tried it. No letterboxes. I didn’t know where to look.'], ['summit', 'Anselm’s had eleven years of post at once. He’s reading one a day. He’s up to the first Christmas.']],
    subject: [
      'People write “urgent” on it. I put those at the front. Then I walk at the same speed.',
      'There’s one for “The Occupier, The Lake”. I’ve been out in a boat twice.',
      'You get to know a door. Some of them are pleased to see you.'],
    likes: [['Cass', 'Cass has a wave for post. It’s a different wave. More elbow.'], ['Bram', 'Bram writes to every lighthouse there is. They write back. It’s all about paint.']],
    bike: [[['cargo', 'rack', 'seatbag', 'framebag'], 'Now THAT’s a bag. Does it do the thing where it swings round and hits you? They stop doing that after a year.'], [null, 'New. I noticed. I notice everything, and then I deliver it.']],
  },
  Cass: {
    hours: {
      morning: ['She doesn’t like mornings. I give her a minute. I’ve had a boat a long time, I know when not to talk.'],
      afternoon: ['I’m not fishing. The rod’s just so nobody asks.'],
      evening: ['You put the kettle on and the whole boat hums. I don’t need a radio. I’ve got a radio. It’s jealous.'] },
    rain: 'It’s only the river, coming at you from a different side.',
    after: [['canal', 'They put the Long Bridge up for us. All that road, just standing there with its hat off.'], ['light', 'She turns her nose to that light every time. I don’t touch the wheel. I couldn’t tell you which of us is steering.']],
    subject: [
      'Eleven tonnes and she stops for ducks. That’s not me. I’ve asked her about it.',
      'Four knots. You get to see who’s in.',
      'A rope’s a friend. Two ropes is a conversation.'],
    likes: [['Hugo', 'Hugo gets seasick on the quay. Comes down every night all the same.'], ['Bram', 'Bram keeps a tin of biscuits for boats. You have to come alongside and hold out a net.']],
    bike: [[['bell'], 'That’s a good bell. Pudding’ll want to answer it. Give her a moment, she has to breathe in.'], [null, 'You’ve had something fitted. I can tell. You’re sitting different in the water.']],
  },
  Odile: {
    hours: {
      morning: ['It’s coldest now. That’s why there’s nobody. That’s why there’s me.'],
      afternoon: ['You go in to the knees and have a long talk with yourself. Then you go in.'],
      evening: ['Warm as anything, once you can’t feel it.'] },
    rain: 'I’d go in, but then where would I put my towel?',
    after: [['lantern', 'There’s a lantern at the end of my line now. Somebody’s hung it where the bulb should be. You read slower by it.'], ['canal', 'I swam under the Long Bridge. I sang a bit. It does lovely things to a voice, a bridge.']],
    subject: [
      'I always sit at the front. There’s no driver to talk to. We get on very well.',
      'Everybody gets off in the middle. The ends are always free.',
      'The fish look in as you go under the lake. I’ve started dressing for it.'],
    likes: [['Ambrose', 'Ambrose fell asleep on the last train once and got four stations’ worth of ideas.'], ['Cass', 'Cass throws me a rope if I look tired. I’m never tired. I like being thrown a rope.']],
    bike: [[null, 'Is that new? You should bring it down on the train. There’s a hook. Nobody uses the hook.']],
  },
  Oona: {
    hours: {
      morning: ['First cabin up. The grass is still lying the way it slept. That’s your fast line.'],
      afternoon: ['Two minutes eleven. I’m not telling you what for. It’d be on your mind.'],
      evening: ['One more. I said that at four.'] },
    rain: 'Slower by nine seconds in the wet. Better by about a mile.',
    after: [['sides', 'Kip’s built a corner on the east side you can’t get wrong. I got it wrong. I’ve gone back to look at it.'], ['meadow', 'Took the Meadow Chair by mistake and had to come down slowly, with a peach. I was furious till about half way.']],
    subject: [
      'Look where you’re going. No, further. No, further than that.',
      'You don’t brake IN it. You brake before it, and then you’re somebody who already has.',
      'Fell off yesterday. Lovely landing. I’d have fallen off sooner.'],
    likes: [['Tomo', 'Tomo asked what the bike felt like. I said, like being right. That got written down.'], ['Kip', 'Kip shouts “drainage!” when I go past. I think it’s a compliment.']],
    bike: [[['tyres'], 'What are you running in those? No, don’t tell me. Softer. Whatever it is.'], [null, 'New bit! Does it make it faster? It doesn’t matter. Does it make YOU faster?']],
  },
  Ambrose: {
    hours: {
      morning: ['They look like washing in the daytime. I come up and forgive them.'],
      afternoon: ['I’m between lanterns.'],
      evening: ['Now. Watch. No, don’t look at it. Look next to it.'] },
    rain: 'They don’t go out, you know. They go in. You can see them being small.',
    after: [['light', 'That’s ONE light, out there. One! And everybody can see it. I’ve been thinking about it all week.'], ['metro', 'They’ve asked me to do the whole Lantern Shore station. Thirty-one. I said I’d do fifteen, and let them wonder.']],
    subject: [
      'The paper’s nothing. The paper just gives the light somewhere to be.',
      'I made a square one. It came out as a very worried circle.',
      'Somebody took one home. Good. That’s one more house.'],
    likes: [['Edie', 'Edie asked for one with two handles. I sat up all night. You’d have to be very fond of somebody.'], ['Sunny', 'Sunny thought they were stars. I didn’t correct it. I’ve had worse reviews.']],
    bike: [[['light', 'headlamp'], 'That’s bright. That’s very bright. Could it perhaps be a bit more... no. It’s a bicycle. It’s fine.'], [null, 'There’s something new on it. It catches the light on one side. I’d have it on both.']],
  },
  Fitz: {
    hours: {
      morning: ['There’s dew on the baskets. It’s a fast green, if it had a green.'],
      afternoon: ['I’m two under. I haven’t said what of.'],
      evening: ['You can’t see the disc after six, so you listen for it. I’m better after six.'] },
    rain: 'They fly lower. Everything does. I’ve gone up a jumper.',
    after: [['gondola', 'I threw one off the Lake Gondola. For distance. It’s still going, for all I know. It’s a very good throw till somebody finds it.'], ['works', 'Ferris made us a trophy. It’s too heavy to win. You have to be given it and then leave it there.']],
    subject: [
      'That’s not a miss. That’s a long putt.',
      'The tree on the third’s been hit so often it’s got a nickname. It’s Gerald.',
      'Rule one: you call your own. Rule two: nobody’s listening.'],
    likes: [['Posy', 'Posy won’t let us use the tree. Posy’s right. We’ve put a basket where you can look at the tree.'], ['Anselm', 'Anselm threw one from the hut door in his slippers. Chains. He said, “Is that good?” and went in.']],
    bike: [[['cargo', 'framebag'], 'How many discs does that take? You don’t know? You’ve got it on your BIKE and you don’t know?'], [null, 'You’ve changed your bike. It’s a two-stroke penalty. I’m joking. There’s no strokes. There’s barely rules.']],
  },
  Bram: {
    hours: {
      morning: ['I’ve alphabetised the tea.'],
      afternoon: ['I log every boat. Name, time, and how they seemed.'],
      evening: ['Lit. You do it a minute early, so nobody has to wonder.'] },
    rain: 'I’m happiest in the rain. Everybody’s slower. It’s as if the whole town’s come round to my way of thinking.',
    after: [['metro', 'There’s a station under me now. People come up the steps and say “Oh!” All day long. “Oh!” I’ve started a column for it.'], ['canal', 'Three masts today. They’d come under the Long Bridge. Over it? They’d come, anyway.']],
    subject: [
      'Boat people wave with the whole arm. You can trust a whole arm.',
      'Tell Wendell I’ve got the level. Say it’s level.',
      'It goes round every eleven seconds. You could set a clock by it. Nobody should.'],
    likes: [['Greta', 'Greta leaves a loaf. I leave the tin back, washed. It’s the nearest I’ve come to a romance.'], ['Anselm', 'Anselm and I don’t say much. We’ve got it down to about four words, and we’re saving one.']],
    bike: [[['bell'], 'A bell! Good. Ring it at people. Never at bridges.'], [null, 'New. I’ll put it in the book. Bicycle, one, seemed pleased.']],
  },
};

// Overheard, where a repair or their hours have brought two of them together (thetech.js says when and where).
export const PAIRS = [
  { id: 'picnic', who: 'Edie and Frank', says: 'Edie: “Is that my sandwich?” Frank: “It’s our sandwich.” Edie: “It’s got my bite in it.” Frank: “That’s how I knew it was a good one.”' },
  { id: 'yard', who: 'Ferris and Tomo', says: 'Ferris: “How long d’you want it?” Tomo: “Five hundred and sixty-one.” Ferris: “Sixty.” Tomo: “And one.” Ferris: “You’ll never know.” Tomo: “I’ll know.”' },
  { id: 'peach', who: 'Maud and Posy', says: 'Maud: “How many can I have?” Posy: “How many do you want?” Maud: “All of them.” Posy: “You can have the ones it’s finished with.”' },
  { id: 'again', who: 'Tomo and Oona', says: 'Oona: “It pulls left.” Tomo: “It doesn’t pull left.” Oona: “The hill goes left.” Tomo: “Then it’s perfect.” Oona: “That’s what I said.”' },
  { id: 'loaf', who: 'Greta and Anselm', says: 'Greta: “You’ve not touched it.” Anselm: “I’m looking at it.” Greta: “It’s bread.” Anselm: “It’s a long way up, for bread.”' },
  { id: 'watch', who: 'Anselm and Bram', says: 'Bram: “Boat.” Anselm: “Mm.” Then nothing, for one whole turn of the light. Anselm: “Good boat.”' },
  { id: 'nine', who: 'Edie and Ambrose', says: 'Ambrose: “That one’s called Dusk.” Edie: “And that one?” Ambrose: “That one’s also Dusk.” Frank: “I like the second one.”' },
  { id: 'knot', who: 'Hugo and Cass', says: 'Cass: “Over, under, through.” Hugo: “Under, over, through.” Cass: “That’s a different knot.” Hugo: “What’s it for?” Cass: “Post, I should think.”' },
  { id: 'league', who: 'Fitz and Kip', says: 'Fitz: “Your trail goes through my fairway.” Kip: “Your fairway goes over my trail.” Fitz: “Shall we call it a feature?” Kip: “I already dug it.”' },
];

// An order's card on the order wall, the day book's sentence once it is done, the title of Murph's theory, and where its page of the logbook is tucked.
export const CARDS = {
  gondola: { wall: 'Gondola, lake. Brake: on. Which end, though.', book: 'Two people watched the sun go down from the top.', pamphlet: 'WHAT IS HOLDING THE HILLS DOWN', look: 'look behind the brake lever' },
  spring: { wall: 'Spring. Gasket. Bring own cup.', book: 'Tables out at the bar. Somebody put a jug on every one, and nobody asked what for.', pamphlet: 'WHO IS IN THE PIPES', look: 'look under the one cup' },
  mill: { wall: 'Mill, river. Turns to the wind. Doesn’t.', book: 'There was bread.', pamphlet: 'WINDMILLS: WHERE THE WIND COMES FROM', look: 'look behind the turning gear' },
  meadow: { wall: 'Chair, meadow. Tower four hums. Key of G.', book: 'Someone was up under the peach tree with a ladder.', pamphlet: 'THE TOWER THAT KNOWS A TUNE', look: 'look behind the ladder on the tower' },
  canal: { wall: 'Long Bridge. Up. Should be both.', book: 'The Long Bridge came down, and people stood on it, about in the middle, for no reason.', pamphlet: 'A ROAD THAT GOES UP', look: 'look in the lid of the keeper’s box' },
  swing: { wall: 'South Bridge. Won’t turn. Tug waiting. Tug fine.', book: 'A tug came through with its hat on.', pamphlet: 'WHAT IS IN THE PUDDING', look: 'look under the smooth pebble' },
  works: { wall: 'Works. Fan bearing. Mind the bird.', book: 'Smoke from the stack. Somebody whistling.', pamphlet: 'SHAPES IN THE SMOKE, A LIST', look: 'look behind the bellows' },
  farm: { wall: 'Farm. Pump runs backwards. River delighted.', book: 'The field’s green. The scarecrow’s moved.', pamphlet: 'WHERE DO THE HORSES GO AT NIGHT', look: 'look on the back of the tag' },
  metro: { wall: 'Metro. All of it.', book: 'Took a train under a lake. A fish looked in.', pamphlet: 'UNDER THE UNDERGROUND', look: 'look behind the switchboard' },
  north: { wall: 'Gondola, north. One gear short. 41 teeth.', book: 'A bike I didn’t know was leaning at the junction, still ticking.', pamphlet: 'LIFTS THAT GO TO LIFTS', look: 'look in the gear case' },
  lantern: { wall: 'Chair, lantern. Only runs after dark. Not a fault?', book: 'Paper lanterns on the hill. I counted them twice and got two answers.', pamphlet: 'THE EMPTY CHAIRS: WHO ARE THEY FOR', look: 'look behind the light switch' },
  maple: { wall: 'Chair, maple. Leaves in. Leaves out.', book: 'There are baskets on the hill again, and somebody going “chains!” at nobody.', pamphlet: 'WHO TELLS THE TREES', look: 'look in the sandwich box' },
  sides: { wall: 'Chairs, west and east. One motor. Ask it nicely.', book: 'There’s a new berm.', pamphlet: 'PULLING THE HILL BOTH WAYS', look: 'look behind the East Chair’s motor' },
  summit: { wall: 'Chair, summit. Breaker. Weather permitting. Weather required.', book: 'Smoke from the hut, straight up.', pamphlet: 'THE VALVE FOR THE RAIN', look: 'look behind the brass valve' },
  light: { wall: 'Light. Lamp. Last.', book: 'The light’s on. A train went by that isn’t ours.', pamphlet: 'A MESSAGE FOR THE CATS', look: 'look under the second cup' },
};
