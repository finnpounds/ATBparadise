// The skill tree (Finn, 2026-12-24: "what if there was like an actual skill tree in the game? ... it could work with the quests and help you
// develop various things, and you could like learn how to do all the stuff in the game", and of building all eight branches at once, yes): an
// apple tree in your yard with a branch for each kind of thing there is to do and an apple for each skill. No rendering here: this is what
// the skills are, what counts as doing one, and what is kept. skilltree.js draws the tree, treeview.js is the screen, school.js the lessons,
// treespot.js where the tree stands and where each thing is taught.
//
// A skill is a bud till you have done it, a small green apple once you have, any way at all, and a red one once you have it down: a lesson
// from that branch's teacher, or `enough` times by yourself. Nothing is locked, no number of the rider's or the bike's changes, and nothing
// starts by itself. Things are counted two ways: hit('id') where it happens, or `read`, a number off the save that only grows.
import { quest } from './pay.js';
import { MOVES } from './moves.js';
import { LESSONS, AIR, AIR_RIDE as FAR, airGoal, apart, apartGoal } from './lessons.js';
import { fitOf } from './catalogue.js';
import { offOf, toFit } from './stand.js';
import { framePile } from './garage.js';
import { hasKit, packed } from './camp.js';
import { on as breaks, kitOf } from './breakdowns.js';

export const GROUP = 'Skills to learn', PAY = quest(3);
const by = (pad, touch, p, t, k) => touch ? t : pad ? p : k;
const act = (pad, touch) => by(pad, touch, 'Triangle', 'Act', 'Enter'), pump = (pad, touch) => by(pad, touch, 'Square', 'Pump', 'Shift'), hop = (pad, touch) => by(pad, touch, 'Circle', 'Pump, slid upward,', 'Space');
const rear = (pad, touch) => by(pad, touch, 'R2', 'Rear', 'X'), toss = (pad, touch) => by(pad, touch, 'Cross', 'Toss', 'Space'), stall = (pad, touch) => by(pad, touch, 'R1', 'Stall', 'E');
const flip = (pad, touch) => by(pad, touch, 'Square', 'Flip', 'R'), grip = (pad, touch) => by(pad, touch, 'Triangle', 'Grip', 'F'), tip = (pad, touch) => by(pad, touch, 'the stick', 'the stick', 'W A S D');
const parts = (pad, touch) => by(pad, touch, 'Parts (Create)', 'Parts', 'the parts (I)'), bag = (pad, touch) => by(pad, touch, 'Square', 'Bag', 'Tab');
const move = id => (pad, touch, s) => MOVES.find(m => m.id === id).say(pad, touch, s);
const list = (...ids) => s => ids.reduce((n, id) => n + (s.trickList?.[id] ?? 0), 0);
const own = id => LESSONS.find(l => l.id === id);

// name, how it is done. task: [how many, in words] for the lesson. enough: how many times by yourself. at: where it is taught (treespot.js).
// show: what the teacher does while you watch (school.js). ask: what they say as you ride up; keep: what is true about it, said at the end.
export const BOUGHS = [
  { id: 'riding', name: 'Riding', who: 'kai', skills: [
    { id: 'keep', name: 'Keep the pedals turning', at: 'path', show: 'ride', task: [1, 'Pedal for 15 seconds without a break'], enough: 40,
      how: (p, t) => p ? 'Tap Cross twice, quickly, and let go. The pedals keep turning by themselves. Or just hold it' : t ? 'Push the stick up and leave it there' : 'Hold W, and keep holding it',
      ask: 'Everybody starts too hard. Pick a gear you can turn all day and then actually turn it all day.', keep: 'Light and quick beats slow and heavy. Your legs last longer when the pedals go round about once a second or a bit more, so change down before you have to.' },
    { id: 'pump', name: 'Pump a dip', at: 'roll', show: 'pump', task: [3, 'Gain speed out of three dips'], enough: 60,
      how: (p, t) => `Tap ${pump(p, t)} as you roll down into a dip, and let go over the top. Don’t pedal`,
      ask: 'You can go faster without pedaling. Not a trick. Well, a bit of a trick.', keep: 'Push down where the ground falls away and go light where it comes up. Do it over the top of a bump instead and the bump slows you down.' },
    { id: 'log', name: 'Hop a log', at: 'log', show: 'hop', task: [2, 'Hop clean over a log, twice'], enough: 15,
      how: (p, t) => `Roll at it square on, and tap ${hop(p, t)} about a bike length before it`,
      ask: 'That log has been there two years. Nobody is moving it. So.', keep: 'Go at it straight. A wet log hit at an angle takes your front wheel sideways, and then you’re looking at the log from much closer.' },
    { id: 'skid', name: 'Hold a skid', at: 'path', show: 'skid', task: [1, 'Skid for 30 ft'], enough: 25, read: list('skid'),
      how: (p, t) => `Get some speed, then pull the rear brake hard with ${rear(p, t)}. Hold it for 30 ft`,
      ask: 'I shouldn’t teach you this one. It chews up trails. Come on, I’ll teach you this one.', keep: 'A locked wheel stops you slower than one that’s still just turning. So a skid is for fun, and for gravel lots, and not for the nice trail somebody dug.' },
    { id: 'berm', name: 'Rail a berm', at: 'berm', show: 'berm', task: [2, 'Round two berms without skidding'], enough: 40,
      how: () => 'Brake before the bend, not in it. Then stay off the brakes and steer up onto the bank',
      ask: 'See the bank on the outside of that turn? That’s a wall that wants to help you.', keep: 'Look at the way out, not at your front wheel. The bank holds you up, so you can lean the bike as if the ground were flat.' },
    { id: 'track', name: 'Track stand', at: 'path', show: 'track', task: [1, 'Balance on the spot for 5 seconds'], enough: 10, read: list('track'),
      how: (p, t) => `Stop, hold ${pump(p, t)}, and balance with ${p || t ? 'the stick' : 'A and D'} for 5 seconds`,
      ask: 'Red lights are boring. This is what you do at red lights.', keep: 'Turn the front wheel a little, pedals level, and rock against it. Uphill is easier than flat, because the hill does half of it.' },
    { id: 'skinny', name: 'Ride a skinny', at: 'skinny', show: 'ride', task: [1, 'Ride one from end to end'], enough: 8, read: list('skinny', 'logride'),
      how: () => 'Line it up early, keep a steady walking-and-a-bit pace, and touch the steering as little as you can',
      ask: 'It’s eighteen inches wide. You ride a line narrower than that all day long and never notice.', keep: 'Look at the far end. Look at the edge and you go off the edge. That works for most things, honestly.' },
    { id: 'sprint', name: 'Beat a sprint', at: 'sprint', show: 'ride', task: [1, 'Get round a sprint under par'], enough: 5,
      how: () => 'Stop at the first post to race it, stay on the trail, and be past the last one before par',
      ask: 'Par on this one is mine. I wasn’t even trying. I was a little bit trying.', keep: 'Save your legs for the hard part. Most people go flat out off the line and have nothing left at the hill, which is where the time is.' } ] },
  { id: 'bikes', name: 'Bikes', who: 'dana', skills: [
    { id: 'air', name: 'Tire pressure', at: 'yard', show: 'tell', task: [1, 'Change your tire pressure and ride on it'], enough: 5, job: 'school-air', had: ['school-air'],
      how: (p, t) => `At your shed or any workshop, open ${parts(p, t)}, then Bike, Bike fit, Tire pressure: what to press next is lit up. Three clicks or more, then ride up the road on it`,
      ask: 'Start with air. It costs nothing and you’ll feel it more than any part I sell.', keep: own('school-air').learn },
    { id: 'oil', name: 'Oil a chain', at: 'yard', show: 'tell', task: [1, 'Oil your chain'], enough: 5, job: 'school-oil', had: ['school-oil'],
      how: (p, t) => `At your shed or any workshop, open ${parts(p, t)}, go to Carried, and Lube the chain`,
      ask: 'I can hear that chain from here. I’ll wipe it down, and you can put it right. Here’s a bottle.', keep: own('school-oil').learn },
    { id: 'flat', name: 'Fix a flat', at: 'yard', show: 'tell', task: [1, 'Fix your flat tire'], enough: 4, job: 'school-flat', had: ['school-flat'], can: s => own('school-flat').can(s),
      how: (p, t) => `Stopped by the trail with a flat, press ${act(p, t)}. A tube or a patch and a tool roll will do it`,
      ask: 'I’m going to put a thorn in your back tire. You did ask. Here’s a tool roll and a spare tube.', keep: own('school-flat').learn },
    { id: 'apart', name: 'Take a bike apart', at: 'yard', show: 'tell', task: [1, 'Take three parts off, and put them back'], enough: 3, had: ['school-apart'], can: s => s.free ? 'Not in free build: nothing there comes off' : '',
      how: (p, t) => `At home, ${parts(p, t)}: Bike, This bike. Take three things off, then put them back on: what to press next is lit up. ${by(p, t, 'The touchpad undoes it', 'There’s an Undo', 'U is undo')}`,
      ask: 'You can’t break it by taking it apart. Pedals, saddle, whatever you like. Then put them back on.', keep: own('school-apart').learn },
    { id: 'fit', name: 'Parts that fit', at: 'yard', show: 'tell', task: [2, 'Two questions over the bike in the stand'], enough: 25, quiz: ['school-tyre', 'school-stem'], had: ['school-tyre', 'school-stem'],
      how: (p, t) => `Every part’s card in ${parts(p, t)} says whether it goes on your bike, and if not, why`,
      ask: 'Two questions. Nobody’s grading it. I’m a little bit grading it.', keep: 'Wheel size, fork size, bar size, axle width. If those four match, most of the rest will. If somebody says it’ll fit with a bit of force, don’t buy it.' },
    { id: 'brakes', name: 'Brakes and shifters', at: 'yard', show: 'tell', task: [3, 'Three questions about levers, clicks and gears'], enough: 10, quiz: ['school-levers', 'school-clicks', 'school-hill'], had: ['school-levers', 'school-clicks', 'school-hill'],
      how: (p, t) => `Fit brakes, levers, shifters or a drivetrain in ${parts(p, t)}, and read what the card says about how they work together`,
      ask: 'Everything on the handlebar pulls a cable, and everything on the other end cares how far.', keep: 'The lever and the brake have to agree on how much cable gets pulled. Same with the shifter and the derailleur. That’s the whole subject, and people have written books.' },
    { id: 'true', name: 'True a wheel', at: 'yard', show: 'tell', task: [1, 'Get your wheels round again'], enough: 4,
      how: () => 'At the workbench at home, True the wheels. Any workshop does it too',
      ask: 'I gave your back wheel a bit of a knock. It’s for science. Go and get it round again.', keep: 'A wheel is spokes pulling against each other. If it leans left, tighten the ones on the right, a quarter turn at a time. Stop when you’re bored, not when you’re angry.' },
    { id: 'bare', name: 'Build one from a bare frame', at: 'yard', show: 'tell', task: [1, 'Put a bare frame in the stand and finish it'], enough: 2, can: s => s.free ? 'Not in free build: every part is yours there' : framePile(s).length || offOf(s).length ? '' : 'You want a spare frame first: find one, or buy one at a workshop',
      how: (p, t) => `At home, ${parts(p, t)}, Garage: a frame off your pile, Put it in. Then fit a part to every place on it`,
      ask: 'Everyone should do this once. It takes as long as it takes. Nothing’s on fire.', keep: 'Fork, headset, wheels, cranks, then everything that pulls a cable, then the cables. Leave the bars for last, since you’ll change your mind about them.' } ] },
  { id: 'kendama', name: 'Kendama', who: 'bea', skills: [
    { id: 'mosh', name: 'Moshikame', at: 'kendama', show: 'ken:Moshikame', task: [1, 'Ten in a row, big cup to base cup'], enough: 10, done: ['mosh10'],
      how: (p, t) => `Big cup, base cup, big cup. ${toss(p, t)} as each one lands, with ${tip(p, t)} forward for the base cup`,
      ask: 'It’s the one everybody learns first, and the one everybody goes back to.', keep: 'It’s all in the knees. Go down as it comes down, and the ball just stops, instead of bouncing out.' },
    { id: 'spike', name: 'Spike', at: 'kendama', show: 'ken:Spike', task: [3, 'Three spikes in one sitting'], enough: 25, done: ['spike'],
      how: (p, t) => `${toss(p, t)}, and pull ${p || t ? 'the stick back' : 'S'} before it comes down`,
      ask: 'The hole’s bigger than you think. The ball’s heavier than you think. That’s all I’ve got.', keep: 'Get the ball going straight up and let it hang. If it’s spinning, the hole goes round with it, so no spin.' },
    { id: 'world', name: 'Around the World', at: 'kendama', show: 'ken:Around the World', task: [1, 'Big cup, small cup, base cup, spike, no drops'], enough: 8, done: ['world'],
      how: (p, t) => `Big cup, small cup, base cup, spike. ${toss(p, t)} each time: ${p || t ? 'stick centered, left, forward, back' : 'nothing, A, W, S'}`,
      ask: 'Four easy things in a row. That’s all hard things are.', keep: 'Don’t hurry the next one. Every catch is a place to stop and breathe, and nobody’s timing you.' },
    { id: 'light', name: 'Lighthouse', at: 'kendama', show: 'ken:Lighthouse', task: [2, 'Two lighthouses in one sitting'], enough: 15, done: ['lighthouse'],
      how: (p, t) => `Hold it by the ball: ${grip(p, t)} changes grip. Then ${toss(p, t)} with ${p || t ? 'the stick forward' : 'W'}, and let it settle`,
      ask: 'So now you’re holding the ball, and the stick stands on it. I know. I know.', keep: 'Soft hands. You’re not balancing it, you’re just not knocking it over.' },
    { id: 'bird', name: 'Bird', at: 'kendama', show: 'ken:Bird', task: [3, 'Three birds in one sitting'], enough: 15, done: ['bird'],
      how: (p, t) => `${stall(p, t)} from a big cup, and let the ball settle on the edge and the spike`,
      ask: 'It sits on the edge of the cup and leans on the spike. It looks like a bird. It looks a bit like a bird.', keep: 'The ball touches in two places, the cup’s edge and the spike. Find both and it stays there by itself.' },
    { id: 'kflip', name: 'Kenflip', at: 'kendama', show: 'ken:Kenflip spike', task: [3, 'Catch three kenflips'], enough: 30, done: ['kenflip'],
      how: (p, t) => `${flip(p, t)} throws the ken round once. Catch it on a cup, or ${p || t ? 'stick back' : 'S'} for the spike`,
      ask: 'This one looks like showing off, and it is.', keep: 'Throw it up, not forward. The flip happens by itself if your thumb lets go last.' },
    { id: 'juggle', name: 'Juggle', at: 'kendama', show: 'ken:Juggle spike', task: [2, 'Two juggles in one sitting'], enough: 20, done: ['juggle'],
      how: (p, t) => `${toss(p, t)}, then ${grip(p, t)} twice while it’s in the air`,
      ask: 'You let go of everything for a second. It’s fine. It’s on a string.', keep: 'Look at the one you’re about to catch, not the one you just let go of. That’s good advice for a couple of other things too.' },
    { id: 'stilt', name: 'Stilt', at: 'kendama', show: 'ken:Stilt', task: [1, 'Land one and hold it'], enough: 8, done: ['stilt'],
      how: (p, t) => `Holding the ball: ${toss(p, t)} for a lunar, then ${stall(p, t)}`,
      ask: 'It took me one whole winter. You’ve got better buttons.', keep: 'It stands on the spike and one cup. If it falls the same way every time, move your hand that way before you throw.' } ] },
  { id: 'tricks', name: 'Tricks', who: 'remy', skills: [
    { id: 'wheelie', name: 'Wheelie', at: 'path', show: 'wheelie', task: [2, 'Two wheelies of 80 ft'], enough: 20, read: list('wheelie'), how: move('wheelie'),
      ask: 'Sit down, easy gear, lean back, pedal. The back brake is your friend. Your best friend.', keep: 'If you’re going over backwards, touch the back brake and the front comes straight down. Learn that part first and you won’t be scared of the rest.' },
    { id: 'manual', name: 'Manual', at: 'path', show: 'manual', task: [2, 'Two manuals of 50 ft'], enough: 20, read: list('manual'), how: move('manual'),
      ask: 'It’s a wheelie for lazy people. No pedaling at all.', keep: 'Hips back and low, arms straight. You steer it with your knees. You don’t pull up, you push your feet forward.' },
    { id: 'r180', name: 'Hop a 180', at: 'path', show: '180', task: [2, 'Two 180s'], enough: 15, read: list('180', '540'), how: move('180'),
      ask: 'Hop, turn your head, and the bike comes along. Then you’re going backwards, which is a whole other thing.', keep: 'Look where you want to end up before you leave the ground. The shoulders go, then the hips, and the bike is last.' },
    { id: 'stall', name: 'Stall on a log', at: 'log', show: 'stall', task: [1, 'Stall on it, then hop off'], enough: 12, read: list('stall', 'frontstall', 'rearstall', 'nosepick', 'backstall'), how: move('stall'),
      ask: 'You hop up on it and then you just live there for a second.', keep: 'Both brakes on before you land. If the wheels can turn, they will, and the log’s not that wide.' },
    { id: 'whip', name: 'Whip', at: 'jump', show: 'whip', task: [2, 'Two whips'], enough: 15, read: list('whip'), how: move('whip'),
      ask: 'Lean it over on the way up, then let it come back. The letting it come back is important.', keep: 'It starts on the lip, not in the air. Carve a little as you leave the ground, and it swings back by itself.' },
    { id: 'nose', name: 'Nose manual', at: 'jump', show: 'nose', task: [1, 'Roll 25 ft on the front wheel'], enough: 8, read: list('nosemanual'),
      how: (p, t) => `${p || t ? 'Stick forward' : 'Press W'} in the air, land on the front wheel, and roll 25 ft`,
      ask: 'Front wheel only. No brakes. Well, one finger. Don’t use the finger.', keep: 'Weight over the bars, legs light. The back end wants to come over, so sit back a hair the moment it feels high.' },
    { id: 'backflip', name: 'Backflip', at: 'jump', show: 'flip', task: [1, 'Land one'], enough: 5, read: list('backflip', 'doubleback'), how: move('backflip'),
      ask: 'Every single person who can do this was scared of it. Then they did it, and then they were still scared of it.', keep: 'Commit off the lip and look for the ground behind you. Half a backflip is much worse than none.' },
    { id: 'line5', name: 'A line of five', at: 'path', show: 'manual', task: [1, 'Five tricks in a row, no foot down'], enough: 5, was: s => (s.trickLine ?? 0) >= 5 ? 1 : 0,
      how: () => 'Start the next trick within 3 seconds of the last one. Hops, manuals, skids and wheelies all count',
      ask: 'One trick is a trick. Five in a row is a conversation.', keep: 'Pick the last one first, then work back. If you know how it ends you don’t panic in the middle.' } ] },
  { id: 'camp', name: 'Camp', who: 'ola', skills: [
    { id: 'pack', name: 'Pack the bike', at: 'camp', show: 'tell', task: [1, 'Have a shelter and a sleeping bag packed on it'], enough: 4, is: s => hasKit(s) && !packed(s),
      how: () => 'Any workshop sells a tarp or a tent, and a sleeping bag. They go in a bag, a basket or on a rack: Pack, on the parts screen',
      ask: 'People bring too much. I brought a waffle iron once. I’d do it again.', keep: 'Heavy things low and near the middle, soft things up high, and the rain jacket on top. You’ll want it first, and in a hurry.' },
    { id: 'pitch', name: 'Pitch the shelter', at: 'camp', show: 'tell', task: [1, 'Put it up, out of town'], enough: 4,
      how: (p, t) => `On foot out on open grass, open the bag (${bag(p, t)}): Camp, then Set up camp. Put the tent down where you like it and raise it`,
      ask: 'Find somewhere flat. Lie down on it first. You’ll feel the root now, or at three in the morning.', keep: 'Not in the lowest spot, however cozy it looks. That’s where the cold air goes, and the rain.' },
    { id: 'hammock', name: 'Hang the hammock', at: 'trees', show: 'tell', task: [1, 'Hang it between two trees'], enough: 4,
      how: (p, t) => `On foot with a hammock packed, pick it in the bag (${bag(p, t)}). Then a strap round one tree, and one round another 10 to 18 ft off`,
      ask: 'Two trees and you’re home. It’s the best deal in camping.', keep: 'Hang it with a good sag and lie across it at a slant. Then you’re nearly flat, and your back thanks you.' },
    { id: 'fire', name: 'Light a fire', at: 'camp', show: 'tell', task: [1, 'Pick up wood and light one'], enough: 6,
      how: (p, t) => `On foot, open the bag (${bag(p, t)}). Pick up sticks under the trees till you have three armfuls, then Make a fire`,
      ask: 'Small sticks, then less small sticks. That’s the entire secret, and people still start with a log.', keep: 'It needs air more than it needs wood. If it’s smoking and not burning, lift it, don’t feed it. And drown it before you leave.' },
    { id: 'cook', name: 'Cook on it', at: 'camp', show: 'tell', task: [1, 'Cook something over a fire'], enough: 6,
      how: (p, t) => `Sit by a fire with something to cook: a fish you kept, or something from a store. It’s in the bag (${bag(p, t)})`,
      ask: 'Everything tastes better outside. I’ve tested this with some terrible food.', keep: 'Cook on the coals, not the flames. Flames burn the outside and leave the middle cold.' },
    { id: 'coffee', name: 'Camp coffee', at: 'camp', show: 'sip', task: [1, 'Brew a pot on the stove'], enough: 8,
      how: (p, t) => `Sit down anywhere with a stove and some beans (any workshop has both), open the bag (${bag(p, t)}) and put the coffee on`,
      ask: 'First coffee of the morning, outside, in your socks. I ride all day just for that.', keep: 'Take the water off the boil for half a minute before you pour. Too hot and it goes bitter.' },
    { id: 'night', name: 'Ride at night', at: 'camp', show: 'tell', task: [1, 'Ride a mile in the dark'], enough: 10,
      how: (p, t) => `After dark with a light on, ride a mile. ${by(p, t, 'Lights are in Parts: Bike, Accessories', 'Lights are in Parts: Bike, Accessories', 'Lights are in the parts (I): Bike, Accessories')}`,
      ask: 'Come back when it’s dark, or stay till it is. The woods are the same woods. They’re just closer.', keep: 'One light on the bars for the ground, and one on your head for where you’re going next. And slow down. You see less than you think.' },
    { id: 'saw', name: 'Saw out a fallen tree', at: 'tree', show: 'tell', task: [1, 'Clear one off a trail'], enough: 3, read: s => s.trail?.cleared?.length ?? 0,
      how: (p, t) => `Buy a saw at any workshop, under Supplies. Ride up to a tree across the trail and press ${act(p, t)}`,
      ask: 'Somebody has to. Today it’s us.', keep: 'Look at which way it’s bent before you cut. The bent side is full of push, and it lets go all at once.' } ] },
  { id: 'aim', name: 'Aim', who: 'sam', skills: [
    { id: 'back', name: 'Backhand', at: 'disc', show: 'throw', task: [2, 'Two throws of 150 ft'], enough: 25,
      how: (p, t) => `At a tee, ${p ? 'pull the right stick back for power, then flick it forward' : t ? 'drag back for power and let go' : 'drag the mouse back for power and flick it forward'}. 150 ft or more`,
      ask: 'It’s a frisbee until you care, and then it’s disc golf.', keep: 'Smooth goes farther than hard. Reach back, pull it across your chest, and let the disc leave when it wants to.' },
    { id: 'fore', name: 'Forehand', at: 'disc', show: 'throw', task: [2, 'Two forehands of 120 ft'], enough: 15,
      how: (p, t) => `At a tee, ${by(p, t, 'Square', 'Style', 'R')} changes to a forehand. Throw it 120 ft or more. It bends the other way`,
      ask: 'Two fingers inside the rim, and flick it. Like you’re skipping a stone at somebody you like.', keep: 'It’s all wrist. A forehand curves the opposite way to a backhand, so that’s the one for a hole that bends the wrong way.' },
    { id: 'putt', name: 'A 30 ft putt', at: 'putt', show: 'throw', task: [1, 'Into the chains from 30 ft or more'], enough: 6,
      how: () => 'From 30 ft or farther, any basket, round or not. Put the target on the chains, pull till the disc is in the gold, and flick',
      ask: 'Thirty feet. It’s the difference between a three and a story about a three.', keep: 'Pick one link of the chain and throw at that. If you aim at the whole basket, you’ll hit the whole pole.' },
    { id: 'mini', name: 'Mini golf', at: 'mini', show: 'tell', task: [2, 'Sink two holes'], enough: 18,
      how: (p, t) => `At the course, aim, then ${by(p, t, 'Cross', 'Hit', 'Space')} starts the meter and again hits it`,
      ask: 'I take this more seriously than the real kind. The windmill and I have a history.', keep: 'Use the rails. A ball that dies at the hole drops in, and one that’s flying goes over the top.' },
    { id: 'sling', name: 'Slingshot', at: 'range', show: 'shoot', task: [3, 'Three cans down'], enough: 40,
      how: (p, t) => `On the mat at the range, hold ${by(p, t, 'R2', 'the button', 'Space')} to draw and let go to shoot. Far cans want aiming over`,
      ask: 'Cans don’t move and they never get better at it. It’s a good first opponent.', keep: 'Same spot on your cheek every time. If your anchor moves, the shot moves, and you’ll blame the wind.' },
    { id: 'long', name: 'Long range', at: 'long', show: 'tell', task: [2, 'Ring two plates'], enough: 20,
      how: () => 'At the shooting club, on the long range. Look at the wind first, then hold over for the distance',
      ask: 'You shoot, and then you wait, and then it goes ding. The waiting is the good part.', keep: 'Everything drops the same whatever you shoot, it just has more time to when it’s far. Wait for the wind to do the same thing twice.' },
    { id: 'bow', name: 'Archery', at: 'bow', show: 'tell', task: [3, 'Three arrows on the face'], enough: 25,
      how: () => 'At the shooting club, by the straw butts. Nearest one first, and wait for the sight to settle',
      ask: 'Quietest thing on this list. You’ll hear your own ears.', keep: 'Let the string leave your fingers. Don’t let go of it. I know that sounds like the same thing.' },
    { id: 'skeet', name: 'Skeet', at: 'skeet', show: 'tell', task: [3, 'Break three clays'], enough: 25,
      how: () => 'At the shooting club’s skeet field. Press to pull, swing past the clay, and shoot in front of it',
      ask: 'You don’t shoot at it. You shoot at where it’s about to be sorry.', keep: 'Keep the gun moving after you’ve shot. Stop swinging and you’re behind it, every time.' } ] },
  { id: 'slow', name: 'Slow days', who: 'june', skills: [
    { id: 'cafe', name: 'Coffee outside', at: 'cafe', show: 'sip', task: [1, 'Have a cup, sitting down or not'], enough: 15,
      how: () => 'From the café, the store, your own kitchen or your stove. Anywhere there’s a sky over it',
      ask: 'I ride to the café and back. That’s the ride. It’s the best one there is.', keep: 'Leave the phone in the basket. It takes about four minutes for the birds to forget you’re there.' },
    { id: 'cat', name: 'Meet a cat', at: 'cafe', show: 'squat', task: [1, 'Let one come and say hello'], enough: 15, read: s => s.hellos ?? s.catsMet?.length ?? 0,
      how: () => 'Stop by a building and wait. If there’s a cat, it comes over when it’s ready',
      ask: 'You can’t go to the cat. That’s the lesson. That’s nearly the entire lesson.', keep: 'Get down low, hold out a finger, and look at something else. If it blinks at you slowly, blink back.' },
    { id: 'name', name: 'Name a bird', at: 'yard', show: 'point', task: [2, 'Name two birds'], enough: 15,
      how: () => 'On foot with the binoculars out, look at one till it’s sharp and pick its name. A photo works as well',
      ask: 'You hear them first. Then you stand there like a lamp post until you see them.', keep: 'Size, beak, what it’s doing, and only then the color. Color lies to you in bad light.' },
    { id: 'photo', name: 'Take a photo', at: 'yard', show: 'tell', task: [1, 'Take one of anything you like'], enough: 15, read: s => s.photos ?? 0,
      how: () => 'On foot, take the camera out of the bag, look through it and press the shutter',
      ask: 'Take one of something nobody would take one of. You’ll like that one best in ten years.', keep: 'Get closer. Then get a bit closer. And if the light’s behind you it’s easy, but if it’s behind them it’s pretty.' },
    { id: 'plant', name: 'Know a plant', at: 'yard', show: 'point', task: [2, 'Put two new plants in your field guide'], enough: 40, read: s => Object.keys(s.flora ?? {}).length,
      how: () => 'On foot, stand still by something that grows, till its name comes up. It goes in the field guide',
      ask: 'You ride past forty kinds of plant on the way to the café. I counted once. I was late.', keep: 'Look at how the leaves sit: two by two across from each other, or taking turns. That splits the whole woods in half before you’ve opened the book.' },
    { id: 'wild', name: 'Eat something wild', at: 'yard', show: 'point', task: [1, 'Pick something you can eat'], enough: 20, read: s => Object.values(s.foraged ?? {}).reduce((a, n) => a + (+n || 0), 0),
      how: (p, t) => `By the trails there are berries, nuts and greens. On foot, stop at one and ${by(p, t, 'press Cross', 'tap Pick', 'press E')} to pick it`,
      ask: 'There are blueberries. I’m not telling you where. It’s up, that’s all I’ll say.', keep: 'If you’re not certain what it is, it’s not food. Real mushrooms and berries can hurt you, so in the real woods go with somebody who knows.' },
    { id: 'domino', name: 'Dominoes', at: 'table', show: 'tell', task: [1, 'Play a game to the end'], enough: 8, read: s => s.dominoes ? (s.dominoes.won ?? 0) + (s.dominoes.lost ?? 0) + (s.dominoes.drawn ?? 0) : 0,
      how: (p, t) => `At the table outside the café, press ${act(p, t)}. Match the ends, and first one out wins`,
      ask: 'They’ll let you win the first one. Don’t mention it. They think you don’t know.', keep: 'Get rid of your doubles early, and keep one of each number as long as you can. And watch what the other one knocks on.' },
    { id: 'hang', name: 'Hang out', at: 'yard', show: 'tell', task: [1, 'Stop somebody and stay a while'], enough: 15, read: s => Object.values(s.mates ?? {}).reduce((a, m) => a + (m.met || 0), 0),
      how: (p, t) => `Stopped, with a rider going by, ${act(p, t)} calls them over`,
      ask: 'This is the hard one, for some people. You just stand there with somebody.', keep: 'You don’t have to be interesting. Ask about their bike. That’s twenty minutes right there.' } ] },
  { id: 'air', name: 'Water, air', who: 'dez', skills: [
    { id: 'rope', name: 'Rope swing', at: 'swim', show: 'tell', task: [1, 'Swing out and let go over the water'], enough: 8,
      how: (p, t) => `On foot at the swimming hole, take the rope, swing, and let go at the far end with ${by(p, t, 'Cross', 'Jump', 'Space')}`,
      ask: 'Check the rope. I checked the rope. I mean, I looked at it.', keep: 'Let go at the top of the swing, when you stop going up. Earlier and you skip like a stone. Later and you’re back at the tree.' },
    { id: 'canoe', name: 'Paddle a canoe', at: 'boat', show: 'tell', task: [1, 'Paddle 650 ft'], enough: 10, read: s => Math.floor((s.boats?.paddled ?? 0) / 198),
      how: (p, t) => `By a canoe on the bank, press ${act(p, t)}. The bike goes across it. Paddle with ${p || t ? 'the stick' : 'W A S D'}`,
      ask: 'You turn it from the back, and everybody argues about the front.', keep: 'Turn your whole body, not just your arms. And at the end of the stroke, push the blade out a little: that’s what keeps it straight.' },
    { id: 'fish', name: 'Land a fish', at: 'water', show: 'cast', task: [1, 'Get one to the bank'], enough: 15, read: s => s.fishing?.total ?? 0,
      how: (p, t) => `By the water, ${act(p, t)}: Go fishing. Hold ${by(p, t, 'Cross', 'Cast', 'Space')} to load the rod, let go to cast, and ${by(p, t, 'Square', 'Set', 'R')} sets the hook`,
      ask: 'I’ve caught four fish and one boot. The boot put up more of a fight.', keep: 'Keep the rod up and the line tight, and when it runs, let it run. You reel when it’s resting.' },
    { id: 'fly', name: 'Fly fishing', at: 'water', show: 'cast', task: [1, 'Land one on a fly rod'], enough: 8,
      how: () => 'With a fly rod (the store and the bait shop have them) and a fly on, cast up the stream and let it float down',
      ask: 'It’s like regular fishing, but you get to have opinions.', keep: 'You’re casting the line, not the fly. Stop the rod up high, wait for the line to straighten out behind you, and then go.' },
    { id: 'sail', name: 'Sail', at: 'sail', show: 'tell', task: [1, 'Sail 650 ft'], enough: 8, read: s => Math.floor((s.boats?.sailed ?? 0) / 198),
      how: (p, t) => `At a sailboat’s mooring, press ${act(p, t)}. Steer across the wind, and never straight at it`,
      ask: 'The wind does it. You just disagree with the wind a little.', keep: 'Let the sail out till it flaps, then pull it in till it stops. That’s right, wherever you’re pointing. Nobody can sail straight into the wind.' },
    { id: 'glide', name: 'Hang glide', at: 'launch', show: 'tell', task: [1, 'Fly one down to the ground'], enough: 6,
      how: (p, t) => `At a launch up high, press ${act(p, t)}. Run off, keep it level, and pull up just before you land`,
      ask: 'You run at the edge. Everything in you says no. Then your feet are going and there’s no ground.', keep: 'Speed is what keeps it flying. If it goes quiet and mushy, let the nose down before you do anything else.' },
    { id: 'para', name: 'Paraglide', at: 'launch', show: 'tell', task: [1, 'Fly it off a hill and land it'], enough: 6,
      how: (p, t) => `With a paraglider in the bag, on foot, on a slope that faces the wind, take it out and use it (${by(p, t, 'R2', 'Use', 'F')})`,
      ask: 'It’s a tent that wants to leave. So let it leave, and hold on.', keep: 'Get the wing over your head first, and look at it, and then run. Most bad launches are somebody running before they looked.' },
    { id: 'heli', name: 'Fly the helicopter', at: 'heli', show: 'tell', task: [1, 'Take it up and set it down again'], enough: 5,
      how: (p, t) => `At the helipad, press ${act(p, t)}, once it’s been mended. Up slowly, and land it even slower`,
      ask: 'I’m not allowed to fly it anymore. I am allowed to stand here and tell you things.', keep: 'Small moves, and then wait. It answers late, so if you keep pushing till it answers, you’ve pushed too far.' } ] },
];
BOUGHS.forEach((b, k) => b.skills.forEach((q, i) => { q.bough = b; q.k = k; q.i = i; }));
export const SKILLS = BOUGHS.flatMap(b => b.skills), SKILL = Object.fromEntries(SKILLS.map(q => [q.id, q]));
// How it's done, as a sentence.
export const howTo = (q, pad, touch, s) => `${q.how(pad, touch, s).replace(/\.$/, '')}.`;
// What the teacher says to a throw of yours that didn't do it, while you are on that lesson: one thing to change (r: activities.js told). Null: nothing to say. ft: a distance in words.
export const LONG = { back: 45.7, fore: 36.6, putt: 9.1 };
export function threwSay(id, r, ft) {
  if (id === 'putt') {
    if (r.in) return r.far >= LONG.putt ? null : `In. Now from ${ft(LONG.putt)}.`;
    if (r.out == null || r.out < LONG.putt || r.out > 20) return null;
    return r.past > 0 ? 'Long. Stop in the gold.' : 'Short. Pull down into the gold.';
  }
  if (!LONG[id] || r.in || r.putt || r.far >= LONG[id] && (r.hand > 0) === (id === 'back')) return null;
  if ((r.hand > 0) !== (id === 'back')) return id === 'back' ? 'That was a forehand.' : 'That was a backhand. Other side.';
  if (r.tree) return 'Found a tree. Step to the side.';
  const far = ft(r.far);
  return r.power < 0.9 ? `${far}. All the way back this time.` : r.pitch < 0.08 ? `${far}. Aim a bit higher.` : r.pitch > 0.4 ? `${far}. Too high. It stalls.` : Math.abs(r.bank) > 0.2 ? `${far}. Keep it flat.` : `${far}. Try a faster disc.`;
}
export const TEACHER = { kai: 'Kai', dana: 'Dana', bea: 'Bea', remy: 'Remy', ola: 'Ola', sam: 'Sam', june: 'June', dez: 'Dez' };

// ---- What is kept (with the rider, in every map's save) ----
// n: times done. down: the ones you have got down. on: the lesson you are on, { id, step: 'go' | 'watch' | 'try', got }. hung: the branches
// finished, their thing on the tree. all: the day the last one came. bites: apples eaten off it, the day each was. cores: thrown from it.
export const tree = s => s.skills ??= seed(s);
const base = (s, q) => Math.max(q.read?.(s) ?? 0, q.was?.(s) ?? 0, q.is?.(s) ? 1 : 0, (q.done ?? []).some(id => s.kendamaDone?.includes(id)) ? 1 : 0);
// An old save starts with what it can show was done, and is paid nothing for it.
function seed(s) {
  const T = { n: {}, down: [], on: null, hung: [], bites: {} };
  for (const q of SKILLS) { const n = base(s, q); if (n) T.n[q.id] = n; if (n >= q.enough) T.down.push(q.id); }
  // What the save of one map alone knows, and only as it was when the tree was first looked at.
  const G = s.glides ?? {}, set = (id, n) => { if (n > 0) T.n[id] = Math.max(T.n[id] ?? 0, n); };
  set('glide', (G.n ?? 0) - (G.para ?? 0)); set('para', G.para ?? 0); set('heli', G.heli ?? 0); set('rope', s.swim?.holes?.length ?? 0);
  set('mini', Object.keys(s.golfHoles ?? {}).length); set('back', Object.keys(s.discHoles ?? {}).length ? 1 : 0); set('sprint', s.golds?.length ?? 0);
  set('pitch', s.camp?.nights ? 1 : 0); set('skeet', s.club?.skeet ? 1 : 0); set('bow', s.club?.archery ? 1 : 0); set('long', s.club?.farthest ? 1 : 0);
  set('name', Object.values(s.birds ?? {}).filter(e => e?.seen).length); set('keep', s.knows?.keep ? 1 : 0);
  for (const id in T.n) if (T.n[id] >= SKILL[id].enough && !T.down.includes(id)) T.down.push(id);
  BOUGHS.forEach((b, k) => { if (b.skills.every(q => T.down.includes(q.id))) T.hung.push(b.id); });
  return T;
}
// 0 a bud, 1 a green apple, 2 a red one.
export const looks = (s, q) => { const T = tree(s); return T.down.includes(q.id) ? 2 : T.n[q.id] ? 1 : 0; };
export const got = s => BOUGHS.map(b => b.skills.map(q => looks(s, q)));
export const count = (s, b, least = 1) => b.skills.filter(q => looks(s, q) >= least).length;
export const learning = s => { const on = s.skills?.on; return on ? { ...on, skill: SKILL[on.id] } : null; };

// ---- What the rest of the game calls ----
const heard = [];
export function hit(id, n = 1) { if (SKILL[id] && heard.length < 100) heard.push([id, n]); }
// What the kendama's rules said just now (kendama.js events), as skills: pure, so check.mjs can play it.
export function kenHits(e, spot) {
  if (e.type === 'mosh') return e.n && e.n % 10 === 0 ? ['mosh'] : [];
  if (e.type === 'line') return e.id === 'world' ? ['world'] : [];
  if (e.type !== 'land') return [];
  const out = { spike: ['spike'], lighthouse: ['light'], bird: ['bird'], stilt: ['stilt'], instilt: ['stilt'] }[spot]?.slice() ?? [];
  if (e.flips) out.push('kflip');
  if (e.juggles) out.push('juggle');
  return out;
}

// ---- A tick, a couple of times a second ----
// Returns what to show: [{ kind: 'green' | 'red' | 'step' | 'learnt' | 'bough' | 'all', skill, bough, pay }].
const NIGHT = 1609;
const BRAKING = ['brakes', 'levers', 'shifters', 'cassette', 'rearMech', 'frontMech', 'rotors'], NOT_PARTS = ['paint', 'cold', 'mods', 'fit'];
let last = null;
export const reset = () => { last = null; heard.length = 0; };
const reading = s => ({ of: s.skills, n: Object.fromEntries(SKILLS.map(q => [q.id, q.read?.(s) ?? (q.is ? +!!q.is(s) : 0)])), lubed: s.lubed ?? 0, flat: s.trouble?.kind === 'flat', true: s.true ?? 1, coffee: s.coffeeHad ?? 0, build: { ...s.build } });
// The bike in the stand: what has been off it, and whether it is whole again. main.js calls this while the parts screen is open too: the world waits
// then, so tick() alone never saw a bike in bits, and those two lessons could not be finished.
export function atStand(s) {
  if (!last || last.of !== s.skills || s.free) return;
  const T = tree(s), on = T.on?.step === 'try' ? T.on : null, out = toFit(s).length, frame = s.build.frame;
  let st = last.stand;
  if (!st || st.frame !== frame) st = last.stand = { frame, out, most: out };      // another bike in the stand, or out on the one you came on
  st.most = Math.max(st.most, out);
  if (on?.id === 'bare' && out >= 8) on.frame = frame;                             // it may take more than one visit
  const whole = !out && st.out > 0;
  if (whole && (st.most >= 8 || on?.id === 'bare' && on.frame === frame)) { heard.push(['bare', 1]); if (on?.id === 'bare') on.whole = 1; }
  if (on?.id === 'apart') { if (apart(on, s).done && !on.whole) { on.whole = 1; heard.push(['apart', 1]); } } else if (whole && st.most >= 3 && st.most < 8) heard.push(['apart', 1]);
  st.out = out; if (!out) st.most = 0;
}

// dark: whether it is night out; metres: ridden since the last tick.
export function tick(s, dt, { dark = false, metres = 0 } = {}) {
  const T = tree(s), out = [];
  if (!last || last.of !== T) { last = { ...reading(s), psi: fitOf(s.build).psi, psiAt: null, stand: null, night: 0, cup: 1e9 }; heard.length = 0; return out; }
  const now = reading(s), up = (id, n = 1) => heard.push([id, n]);
  for (const q of SKILLS) if (now.n[q.id] > last.n[q.id] && now.n[q.id] - last.n[q.id] < 200) up(q.id, now.n[q.id] - last.n[q.id]);
  if (now.lubed > last.lubed + 100) up('oil');
  if (last.flat && !now.flat && breaks(s)) up('flat');
  if (last.true < 0.97 && now.true >= 0.99) up('true');
  last.cup += dt;
  if (now.coffee > last.coffee + 5) { if (last.cup > 90) up('cafe'); last.cup = 0; }
  // The air in the tires, changed by three clicks, and then ridden on.
  const psi = fitOf(s.build).psi; if (T.on?.id === 'air' && T.on.psi != null) last.psi = T.on.psi;      // on the lesson, from where it was as it began
  if (Math.abs(psi - last.psi) >= AIR) { if (last.psiAt?.psi !== psi) last.psiAt = { psi, odo: s.odo ?? 0 }; else if ((s.odo ?? 0) - last.psiAt.odo > FAR) { up('air'); last.psi = psi; last.psiAt = null; } } else last.psiAt = null;
  // In the stand: how much was off it at most, and whether it is whole again.
  atStand(s);
  if (last.build.frame === now.build.frame) {
    const other = Object.keys(now.build).filter(k => !NOT_PARTS.includes(k) && typeof now.build[k] === 'string' && now.build[k] !== last.build[k]);
    if (other.length && other.length < 6) { up('fit'); if (other.some(k => BRAKING.includes(k))) up('brakes'); }
  }
  if (dark && metres < 60) { last.night += metres; if (last.night >= NIGHT) { last.night -= NIGHT; up('night'); } }
  const { psi: was, psiAt, stand, night, cup } = last;
  last = { ...now, psi: was, psiAt, stand, night, cup };

  // Learnt at Dana's bench on the starting island: that counts as her lesson, told already.
  for (const q of SKILLS) if (q.had && !T.down.includes(q.id) && q.had.every(id => s.side?.done?.includes(id))) { T.n[q.id] ||= 1; T.down.push(q.id); out.push({ kind: 'red', skill: q }); }
  while (heard.length) {
    const [id, n] = heard.shift(), q = SKILL[id], before = T.n[id] ?? 0, on = T.on;
    T.n[id] = before + n;
    if (on?.id === id && on.step === 'try') {
      on.got += n;
      if (on.got >= q.task[0]) out.push(...learnt(s, q)); else out.push({ kind: 'step', skill: q, got: on.got, of: q.task[0] });
    } else if (!T.down.includes(id)) {
      if (T.n[id] >= q.enough) { T.down.push(id); out.push({ kind: 'red', skill: q }); } else if (!before) out.push({ kind: 'green', skill: q });
    }
  }
  return [...out, ...filled(s)];
}
// A lesson over with: down, paid once, whether or not it was red already by then.
function learnt(s, q) {
  const T = tree(s), first = !(T.taught ??= []).includes(q.id);
  T.on = null; T.n[q.id] ||= 1;
  if (!T.down.includes(q.id)) T.down.push(q.id);
  if (first) { T.taught.push(q.id); s.caps += PAY; }
  return [{ kind: 'learnt', skill: q, pay: first ? PAY : 0 }];
}
// A branch all red, and the whole tree.
export const BOUGH_PAY = quest(8), ALL_PAY = quest(40);
function filled(s) {
  const T = tree(s), out = [];
  for (const b of BOUGHS) if (!T.hung.includes(b.id) && count(s, b, 2) === 8) { T.hung.push(b.id); s.caps += BOUGH_PAY; out.push({ kind: 'bough', bough: b, pay: BOUGH_PAY }); }
  if (T.hung.length === BOUGHS.length && !T.all) { T.all = 1; s.caps += ALL_PAY; out.push({ kind: 'all', pay: ALL_PAY }); }
  return out;
}

// ---- Lessons ----
// Picked off the tree: `no` is why it can't be now, or ''. here: what is taught on this island (treespot.js), a place or null.
export const cant = (s, q, here) => !here ? 'Nowhere to do it on this island' : q.can?.(s) ?? '';
// It stays on the island you took it on (`from`, school.js). `stays`: taken since that was so (2026-12-25); one from before had come along
// from island to island, its own lost, and is let go.
export function begin(s, id) { tree(s).on = { id, step: 'go', got: 0, stays: 1 }; }
export function letGo(s) { const T = tree(s); if (T.on && !T.on.stays) T.on = null; }
export function drop(s) { tree(s).on = null; }
export function watch(s) { const on = tree(s).on; if (on) on.step = 'watch'; }
// Over to you. A job of Dana's sets something up on your bike first.
export function handOver(s) {
  const on = tree(s).on;
  if (!on) return;
  on.step = 'try'; on.got = 0;
  if (on.id === 'air') { on.psi = fitOf(s.build).psi; if (last) last.psiAt = null; }
  if (on.id === 'apart') apart(on, s);
  if (on.id === 'oil') own('school-oil').begin(s);
  if (on.id === 'flat') own('school-flat').begin(s);
  if (on.id === 'true') s.true = Math.min(s.true ?? 1, 0.8);
  if (on.id === 'coffee' && !(s.beans > 0)) s.beans = 1;
  if (last) { last.lubed = s.lubed ?? 0; last.flat = s.trouble?.kind === 'flat'; last.true = s.true ?? 1; }
}
// A lesson done in the parts screen, once it is yours to do: { id, done, ... }, or null: what the list says and the screen points at. at: where it can be
// done: 'home', 'wheels' (somewhere with a truing stand) or '' (your shed or any workshop).
export function benchNow(s) {
  const on = tree(s).on, id = on?.step === 'try' ? on.id : '';
  if (id === 'air') { const a = airNow(s); return { id, ...a, done: a.set, at: '', way: 'Bike, Bike fit, Tire pressure', what: 'Change your tire pressure' }; }
  if (id === 'oil') return { id, done: s.lubed > 0, at: '', way: 'Carried, Lube the chain', what: 'Oil your chain' };
  if (id === 'true') return { id, done: (s.true ?? 1) >= 0.99, at: 'wheels', way: '', what: 'True your wheels' };
  if (id === 'apart') { const b = { n: Array.isArray(on.off) ? on.off.length : 0, out: toFit(s).length }; return { id, ...b, done: !!on.whole, at: 'home', way: 'Bike, This bike, Take off', what: apartGoal(b) }; }
  if (id === 'bare') { const out = toFit(s).length, begun = !!on.frame; return { id, out, begun, building: out > 0, pile: framePile(s).length, done: !!on.whole, at: 'home', way: begun ? 'Garage, Your builds, and carry on with it' : 'Garage, Frame pile', what: begun ? 'Finish the bike in your stand' : 'Build up a bare frame' }; }
  return null;
}
// The tire pressure lesson, once it is yours to do: { clicks, set, goal }, or null. set: changed enough, and now to be ridden on.
export function airNow(s) {
  const on = tree(s).on;
  if (on?.id !== 'air' || on.step !== 'try') return null;
  const clicks = Math.abs(fitOf(s.build).psi - (on.psi ?? last?.psi ?? 0)), set = clicks >= AIR;
  return { clicks, set, goal: airGoal(clicks, set && last?.psiAt ? (s.odo ?? 0) - last.psiAt.odo : 0) };
}
// The questions of a quiz lesson still to ask, in order (lessons.js), and one answered right.
export const asking = s => { const on = learning(s); return on?.step === 'try' && on.skill.quiz ? LESSONS.find(l => l.id === on.skill.quiz[on.got]) ?? null : null; };
export const answered = s => { const on = learning(s); if (on?.skill.quiz) hit(on.id); };
export const hasTools = s => !!kitOf(s).roll;

// ---- Eating off it ----
// A red apple can be picked and eaten, and is back the next day (s.day.k, awards.js).
const today = s => s.day?.k ?? 0;
export const eaten = (s, id) => tree(s).bites[id] === today(s) + 1;
export function eat(s, id) {
  if (looks(s, SKILL[id]) !== 2 || eaten(s, id)) return false;
  tree(s).bites[id] = today(s) + 1;
  s.fed = Math.max(s.fed ?? 0, 180);
  return true;
}
