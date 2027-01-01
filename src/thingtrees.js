// A small skill tree for each thing you use (Finn, 2026-12-28: "skill trees for individual items"; "with enough horse progression you should
// unlock like a flaming steed"; "disc you should unlock teleport (maybe not after a ton of play)"). Rules only: thingview.js draws them, as a
// second page of the skill tree screen. The apple tree (skills.js) teaches and locks nothing; these are where something magic is unlocked.
//
// A tree is plain data, twenty-one skills at most: { id, name, icon, color, magic, skills: [{ id, name, say, needs, got, gives, unit }] }.
//   needs: the skills under it, which must be lit first. got(state): [have, need], read off the save, so what you have done already counts.
//   gives: what it unlocks, in a few words; most only lead on. magic: the id of the one at the top. unit: said after the numbers.
//   cost: what it costs in Explore, where the row it is in is not what it is worth. with: the ability it does nothing without.
//   own: the thing itself says when this one is unlocked, so no card here. flick: it can be switched off on the tree's page.
//   skips: it skips distance or time, so it is off while a side job wants you to go there (hold('skips')).
// Earned by doing it, never bought. In Explore every tree is there. In Story mode each is shut till the story opens it (openTree); the other
// told stories have none. Anything magic asks uses() before it does anything, and nothing else.
import { FT } from './units.js';
import { story, isOnKey, setOn } from './switches.js';
import { DISCS } from './gear.js';
import { TREE as STEEDS } from './horsetree.js';

const feet = m => Math.floor(m * FT + 0.5);
const times = (s, id) => s.skills?.n?.[id] ?? 0;                          // how often the apple tree has counted something done (skills.js)
const longest = s => feet(Math.max(0, ...Object.entries(s.fieldBest ?? {}).filter(([id]) => DISCS[id]).map(([, m]) => +m || 0), times(s, 'back') ? 45.7 : 0));

const flown = s => feet(s.things?.flown ?? 0);              // metres every disc you let go of has flown, since 2026-12-28 (activities.js)
export const armOf = s => uses(s, 'disc', 'arm3') ? 3 : uses(s, 'disc', 'arm2') ? 2 : uses(s, 'disc', 'arm1') ? 1 : 0;      // steps of arm speed, the farthest that is on (throws.js armMore)
const DISC = { id: 'disc', name: 'Disc', icon: '🥏', color: '#a78bfa', magic: 'steer', skills: [
  { id: 'throw', name: 'A good throw', say: 'Throw a disc 100 ft', needs: [], got: s => [longest(s), 100], unit: 'ft' },
  { id: 'putt', name: 'Chains', say: 'Sink a putt from 30 ft or more, on any course', needs: ['throw'], got: s => [times(s, 'putt'), 1] },
  { id: 'warp', cost: 250, name: 'Teleport', say: 'Throw a disc 150 ft', needs: ['throw'], skips: 1, got: s => [longest(s), 150], unit: 'ft', flick: 1, gives: 'Throw it, and you are where it stops', how: (p, t) => `On foot with a disc in hand, ${p ? 'R1' : t ? 'Swap' : 'X'} switches it on` },
  { id: 'fore', name: 'Forehand', say: 'Throw a forehand 120 ft, on any course', needs: ['throw'], got: s => [times(s, 'fore'), 1], flick: 1, gives: 'Come out of a teleport flying: a running leap, the way the disc went', how: (p, t) => `Hold ${p ? '✕' : t ? 'Hop' : 'Space'} as the disc lands` },
  { id: 'round', name: 'A whole round', say: 'Play a disc golf course from the first hole to the last', needs: ['putt'], got: s => [s.discBest || Object.values(s.discCourses ?? {}).some(c => c?.discBest) ? 1 : 0, 1] },
  { id: 'long', name: 'All the way', say: 'Throw a disc 300 ft. A driver helps, and so does a hill', needs: ['fore'], got: s => [longest(s), 300], unit: 'ft' },
  { id: 'arm1', name: 'Arm speed', say: 'Throw discs 2,500 ft in all', needs: ['throw'], got: s => [flown(s), 2500], unit: 'ft', flick: 1, gives: 'A faster arm: full power throws go harder, drivers most of all', how: () => 'Less power gives you your old throws' },
  { id: 'arm2', name: 'Faster arm', say: 'Throw discs 8,000 ft in all', needs: ['arm1'], got: s => [flown(s), 8000], unit: 'ft', flick: 1, gives: 'Faster again. A fast disc can take it, a putter turns over' },
  { id: 'arm3', name: 'Cannon arm', say: 'Throw discs 20,000 ft in all', needs: ['arm2'], got: s => [flown(s), 20000], unit: 'ft', flick: 1, gives: 'As fast as the pros: 78 mph with a driver' },
  { id: 'steer', with: 'warp', name: 'Steer it in the air', say: 'Light the three under it', needs: ['round', 'warp', 'long'], got: () => [1, 1], flick: 1, gives: 'On teleport, the stick bends the disc as it flies, with you behind it', how: p => `Left and right to turn it, ${p ? 'up and down' : 'W and S'} to climb and dive` } ] };

// (`light`, the top, was riding on light till 2026-12-29 and is the fire sprint now, under its old id: whoever had the one has the other.)
// The bike's (Finn, 2026-12-28: "some for the bike as well"; "skill tree for bike as well"). What it unlocks is in bikemagic.js; how many feet and mph is a guess.
const best = (s, k) => s.records?.[k] ?? 0, did = (s, ...ids) => ids.some(id => s.trickList?.[id]) ? 1 : 0, MILE = 1609.34, climbed = s => feet(s.things?.up ?? 0);      // up: metres climbed on the bike since 2026-12-28 (main.js)
const BIKE = { id: 'bike', name: 'Bike', icon: '🚲', color: '#e0722e', magic: 'light', skills: [
  { id: 'ride', name: 'First mile', say: 'Ride a mile', needs: [], got: s => [Math.floor((s.odo ?? 0) / MILE * 10) / 10, 1] },
  { id: 'air', name: 'Off the ground', say: 'Get 0.9 seconds of air', needs: ['ride'], got: s => [best(s, 'air') >= 0.9 ? 1 : 0, 1] },
  { id: 'start', name: 'A good start', say: 'Ride 2 miles in all', needs: ['ride'], got: s => [Math.floor((s.odo ?? 0) / MILE * 10) / 10, 2], unit: 'miles', flick: 1, gives: 'Your first pedal strokes from a stop are stronger', how: () => 'Stop, and set off' },
  { id: 'bloom', cost: 60, name: 'Flowers', say: 'Ride 3 miles in all', needs: ['start'], got: s => [Math.floor((s.odo ?? 0) / MILE * 10) / 10, 3], unit: 'miles', flick: 1, gives: 'Flowers come up behind your wheels', how: () => 'Look back' },
  { id: 'wheelie', name: 'Wheelie', say: 'Hold a wheelie for 80 ft', needs: ['ride'], got: s => [feet(best(s, 'wheelie')), 80], unit: 'ft' },
  { id: 'over', cost: 100, name: 'Flips', say: 'Get 1 second of air', needs: ['air'], got: s => [best(s, 'air') >= 1 || did(s, 'backflip', 'frontflip', 'doubleback', 'doublefront') ? 1 : 0, 1], flick: 1, tell: 1, gives: 'Hop again in the air with the stick over, and you flip', how: (p, t) => `${p ? '◯' : t ? 'Hop' : 'Space'} once more with ${p || t ? 'the stick back, or forward' : 'Z held, or W'}. Hold it there to go round again` },
  { id: 'hop2', name: 'Second hop', say: 'Get 1.4 seconds of air', needs: ['over'], got: s => [best(s, 'air') >= 1.4 ? 1 : 0, 1], flick: 1, gives: 'Hop again while you’re in the air', how: (p, t) => `${p ? '◯' : t ? 'Hop' : 'Space'} once more, ${p || t ? 'with the stick in the middle' : 'well off the ground'}` },
  { id: 'sprint', name: 'Sprint', say: 'Climb 200 ft in all', needs: ['ride'], got: s => [climbed(s), 200], unit: 'ft', flick: 1, gives: 'A burst up to speed, uphill too', how: (p, t) => `${p ? '□' : t ? 'Pump' : 'Shift'} twice, and hold the second` },
  { id: 'fast', name: '25 mph', say: 'Ride 25 mph', needs: ['start'], got: s => [Math.floor(best(s, 'speed') / 1.60934), 25], unit: 'mph' },
  { id: 'manual', with: 'sprint', name: 'Manual', say: 'Hold a manual for 50 ft', needs: ['wheelie'], got: s => [feet(best(s, 'manual')), 50], unit: 'ft', flick: 1, gives: 'Pump a dip or rail a berm, and your sprint is back sooner' },
  { id: 'skim', name: 'Across water', say: 'Ride 35 mph', needs: ['fast'], got: s => [Math.floor(best(s, 'speed') / 1.60934), 35], unit: 'mph', flick: 1, skips: 1, gives: 'Over 13 mph, water holds you up', how: () => 'Ride at a lake and don’t slow down' },
  { id: 'line', name: 'A line of five', say: 'Five tricks in a row with no foot down', needs: ['manual'], got: s => [s.trickLine ?? 0, 5], unit: 'tricks', flick: 1, gives: 'Go from one thing to the next without stopping, and each adds a color to the light behind you and makes you faster', how: () => 'Bike, board, horse, wing, disc: any of them, up to five colors' },
  { id: 'climber', cost: 100, name: 'Climber’s legs', say: 'Climb 1,000 ft in all', needs: ['ride'], got: s => [climbed(s), 1000], unit: 'ft', flick: 1, gives: 'A third more leg for hills, sand and snow' },
  { id: 'engine', cost: 160, name: 'Big engine', say: 'Climb 3,000 ft in all', needs: ['climber'], got: s => [climbed(s), 3000], unit: 'ft', flick: 1, gives: 'A quarter more power, everywhere' },
  { id: 'tireless', cost: 240, name: 'Tireless', say: 'Climb 6,000 ft in all', needs: ['engine'], got: s => [climbed(s), 6000], unit: 'ft', flick: 1, gives: 'Legs that last twice as long, come back quicker and hop higher' },
  { id: 'light', with: 'sprint', name: 'Fire sprint', say: 'Light the three under it', needs: ['hop2', 'skim', 'line'], got: () => [1, 1], flick: 1, gives: 'Your sprint catches fire: twice as long, much faster, with flowers coming up behind', how: (p, t) => `The same: ${p ? '□' : t ? 'Pump' : 'Shift'} twice, and hold the second` } ] };

// The horse's is its own file's (horsetree.js), and so is what it unlocks.
const HORSE = { ...STEEDS, icon: '🐎', color: '#f0752e', skills: STEEDS.skills.map(q => ({ ...q, say: q.say.replace(/\.$/, ''), ...(q.id === 'water' && { skips: 1 }), ...(q.id === 'flame' && { cost: 600 }) })) };

// The skateboards' (Finn, 2026-12-28: "I love hoverboard"), so it comes in the middle and not at the end. What a board does more is in skating.js; how many of each is a guess.
const deck = (s, k) => s.skate?.[k] ?? 0, mph = v => Math.floor(v * 2.23694 + 0.05);
const BOARD = { id: 'board', name: 'Board', icon: '🛹', color: '#3ba7c9', magic: 'boost', skills: [
  { id: 'roll', name: 'Rolling', say: 'Get on a skateboard and reach 10 mph', needs: [], got: s => [mph(deck(s, 'top')), 10], unit: 'mph' },
  { id: 'pop', name: 'Five tricks', say: 'Land five ollies, flips or shuvits', needs: ['roll'], got: s => [deck(s, 'tricks'), 5] },
  { id: 'slide', name: 'Five slides', say: 'Slide it sideways five times', needs: ['roll'], got: s => [deck(s, 'slides'), 5] },
  { id: 'fast', name: '20 mph', say: 'Reach 20 mph on a board', needs: ['roll'], got: s => [mph(deck(s, 'top')), 20], unit: 'mph' },
  { id: 'hover', cost: 300, name: 'Hoverboard', say: 'Light the three under it', needs: ['pop', 'slide', 'fast'], got: () => [1, 1], flick: 1, skips: 1, gives: 'Your board leaves the ground: over grass, dirt, sand and water', how: () => 'Any of your boards does it, anywhere. Switch it off here for wheels' },
  { id: 'grind', name: 'Ten grinds', say: 'Slide ten rails or ledges', needs: ['hover'], got: s => [deck(s, 'grinds'), 10], flick: 1, gives: 'Fall from anything and your board is under your feet, and the drop turns into speed', how: (p, t) => `On foot in the air, ${p ? '✕' : t ? 'Hop' : 'Space'} again` },
  { id: 'more', name: 'Forty tricks', say: 'Land 40 of them, all told', needs: ['hover'], got: s => [deck(s, 'tricks'), 40] },
  { id: 'faster', name: '35 mph', say: 'Reach 35 mph on a board', needs: ['hover'], got: s => [mph(deck(s, 'top')), 35], unit: 'mph' },
  // How hard you push (Finn, 2026-12-31: "upgrades in the skill tree for like push strength"). What each is worth is LEGS, below; how many pushes, a guess.
  { id: 'push1', name: 'Push harder', say: 'Push 50 times, on any board', needs: ['roll'], got: s => [deck(s, 'pushes'), 50], flick: 1, gives: 'A stronger push: up to speed sooner, and uphill easier', how: p => `Keep ${p ? '✕' : 'the push'} held` },
  { id: 'push2', name: 'Strong legs', say: 'Push 200 times in all', needs: ['push1'], got: s => [deck(s, 'pushes'), 200], flick: 1, gives: 'Stronger again, and a little faster flat out' },
  { id: 'push3', name: 'Push like a pro', say: 'Push 500 times in all', needs: ['push2'], got: s => [deck(s, 'pushes'), 500], flick: 1, gives: 'Half as hard again as you began: two pushes to 20 mph' },
  { id: 'boost', with: 'hover', name: 'It flies', say: 'Light the three under it', needs: ['grind', 'more', 'faster'], got: () => [1, 1], flick: 1, gives: 'Hovering, a held push goes on pushing, uphill too, with every color behind you', how: (p, t) => `Hold ${p ? '✕' : t ? 'Push' : 'Space'}` } ] };

// What your legs are worth: [how hard a push is, how much faster it still helps], shares of what you began with, by the farthest step that is on. (Guesses.)
const LEGS = { board: [null, [1.17, 1.03], [1.33, 1.06], [1.5, 1.1]], ski: [null, [1.25, 1.08], [1.5, 1.16]] };
export const pushLegs = (s, id) => LEGS[id].findLast((l, n) => l && uses(s, id, `push${n}`)) ?? null;

// The skis' (skiing.js, skiMagic.js). The tricks and the air are counted from 2026-12-28 on, so an old save begins those two at nothing.
const slope = (s, k) => s.ski?.[k] ?? 0, named = s => Object.keys(s.ski?.best ?? {}).length;
const SKI = { id: 'ski', name: 'Skis', icon: '⛷️', color: '#6fb7e8', magic: 'float', skills: [
  { id: 'run', name: 'First run', say: 'Ski down something and stop at the bottom', needs: [], got: s => [slope(s, 'runs'), 1] },
  { id: 'fast', name: '30 mph', say: 'Reach 30 mph in a run', needs: ['run'], got: s => [mph(slope(s, 'top')), 30], unit: 'mph' },
  { id: 'three', name: 'Three trails', say: 'Ski three named trails, top to bottom', needs: ['run'], got: s => [named(s), 3] },
  { id: 'air', name: 'Off a jump', say: 'Get 1.2 seconds of air and stay up', needs: ['run'], got: s => [slope(s, 'air') >= 1.2 ? 1 : 0, 1] },
  { id: 'snow', name: 'Summer snow', say: 'Light the three under it', needs: ['fast', 'three', 'air'], got: () => [1, 1], flick: 1, gives: 'Snow falls under your own skis, any month, anywhere', how: () => 'Get your skis out of the bag wherever you are' },
  { id: 'faster', name: '45 mph', say: 'Reach 45 mph in a run', needs: ['snow'], got: s => [mph(slope(s, 'top')), 45], unit: 'mph' },
  { id: 'eight', name: 'Eight trails', say: 'Ski eight named trails, top to bottom', needs: ['snow'], got: s => [named(s), 8] },
  { id: 'tricks', name: 'Fifteen tricks', say: 'Land 15 spins, flips, grabs or butters', needs: ['snow'], got: s => [slope(s, 'tricks'), 15] },
  { id: 'push1', name: 'Longer strides', say: 'Skate 100 strides on your skis', needs: ['run'], got: s => [slope(s, 'strides'), 100], flick: 1, gives: 'A stronger stride on the flat and uphill', how: (p, t) => `${p ? 'R2' : t ? 'The stick up' : 'W'} where it is flat` },
  { id: 'push2', name: 'Skate like a racer', say: 'Skate 400 strides in all', needs: ['push1'], got: s => [slope(s, 'strides'), 400], flick: 1, gives: 'Stronger again, and faster flat out' },
  { id: 'float', name: 'Come down like snow', say: 'Light the three under it', needs: ['faster', 'eight', 'tricks'], got: () => [1, 1], flick: 1, gives: 'In the air, you float down as slowly as a flake', how: (p, t) => `Keep ${p ? '◯' : t ? 'Hop' : 'Space'} held once you’re falling` } ] };

// The kendama's (Finn, 2026-12-28: "for kendama no moshikame. more skills even. cool abilities"), off the goals the kendama already keeps. What it unlocks is
// kendamaMagic.js, which never changes what catches. The Story keeps this one shut for now.
const caught = (...ids) => s => [ids.some(id => s.kendamaDone?.includes?.(id)) ? 1 : 0, 1], moves = n => s => [s.kendamaBest?.line ?? 0, n];
const KEN = { id: 'ken', name: 'Kendama', icon: '🪀', color: '#e05a5a', magic: 'moon', skills: [
  { id: 'cup', name: 'Big cup', say: 'Catch it in the big cup', needs: [], got: caught('big_cup') },
  { id: 'spike', name: 'Spike', say: 'Land it on the spike', needs: ['cup'], got: caught('spike'), flick: 1, gives: 'Every catch throws sparks, more the longer your line' },
  { id: 'world', name: 'Around the World', say: 'Big cup, small cup, base cup, spike, in one line', needs: ['cup'], got: caught('world') },
  { id: 'light', name: 'Lighthouse', say: 'Hold the tama and stand the ken on it', needs: ['cup'], got: caught('lighthouse') },
  { id: 'comet', name: 'Comet', say: 'A line of four moves, put down and not dropped', needs: ['spike'], got: moves(4), unit: 'moves', flick: 1, gives: 'The ball leaves a tail of light' },
  { id: 'juggle', name: 'Juggle', say: 'Let go of all of it, and catch it', needs: ['world'], got: caught('juggle') },
  { id: 'bird', name: 'Bird', say: 'Balance the ball on the edge and the spike', needs: ['light'], got: caught('bird'), flick: 1, gives: 'Three ghosts of the kendama follow every trick, each a little later' },
  { id: 'line', name: 'A line of ten', say: 'Ten moves, put down and not dropped', needs: ['comet'], got: moves(10), unit: 'moves', flick: 1, gives: 'Put down a line of five or more and fireworks go up, one for each move' },
  { id: 'moons', name: 'Moons', say: 'Land 16 different tricks', needs: ['juggle'], got: s => [s.kendamaDone?.length ?? 0, 16], unit: 'tricks', flick: 1, gives: 'A little moon goes round the ball for every move in your line, up to eight' },
  { id: 'stilt', name: 'Stilt or lunar', say: 'Hold the tama and balance the ken: a lunar or a stilt', needs: ['bird'], got: caught('stilt', 'lunar') },
  { id: 'regrip', name: 'Regrip', say: 'Change grip with the tama on a cup', needs: ['cup'], got: caught('regrip') },
  { id: 'down', name: 'Downspike', say: 'Land a downspike from sara grip', needs: ['regrip'], got: caught('downspike') },
  { id: 'fast', name: 'Fast hands', say: 'Change grip with the spike in the hole', needs: ['down'], got: caught('fast_hands') },
  { id: 'fast3', name: 'Ball on fire', say: 'Three fast hands in a row', needs: ['fast'], got: caught('fast_three'), flick: 1, gives: 'Three moves into a line the ball catches fire, and burns bigger the longer it runs' },
  { id: 'moon', name: 'Moon gravity', say: 'Light the three under it', needs: ['line', 'moons', 'stilt'], got: () => [1, 1], flick: 1, gives: 'What goes up hangs there, as it would on the moon' } ] };

// The fishing rod's (angling.js, starfish.js). Fish after dark are counted from 2026-12-28 on.
const kinds = s => Object.values(s.fishing?.caught ?? {}).filter(c => c.n).length;
const ROD = { id: 'rod', name: 'Fishing rod', icon: '🎣', color: '#4f9f78', magic: 'star', skills: [
  { id: 'one', name: 'First fish', say: 'Land a fish', needs: [], got: s => [s.fishing?.total ?? 0, 1] },
  { id: 'kinds', name: 'Three kinds', say: 'Land three kinds of fish', needs: ['one'], got: s => [kinds(s), 3] },
  { id: 'fly', name: 'On a fly', say: 'Land one on a fly rod', needs: ['one'], got: s => [times(s, 'fly'), 1] },
  { id: 'lamp', name: 'Lure that glows', say: 'Land five fish', needs: ['one'], got: s => [s.fishing?.total ?? 0, 5], flick: 1, gives: 'After dark your lure glows, and they bite twice as often', how: () => 'Fish once the sun is down' },
  { id: 'five', name: 'Six kinds', say: 'Land six kinds of fish', needs: ['kinds'], got: s => [kinds(s), 6] },
  { id: 'big', name: 'A trophy', say: 'Land one big enough to be a trophy', needs: ['fly'], got: s => [Object.values(s.fishing?.caught ?? {}).some(c => c.trophy) ? 1 : 0, 1] },
  { id: 'night', name: 'Two after dark', say: 'Land two fish at night', needs: ['lamp'], got: s => [s.fishing?.night ?? 0, 2] },
  { id: 'star', name: 'Catch a star', say: 'Light the three under it', needs: ['five', 'big', 'night'], got: () => [1, 1], flick: 1, gives: 'Stars fall into the water you fish at night, and take your lure', how: () => 'Keep a line in the water after dark' } ] };

// The paraglider's (paraglide.js).
const air = (s, k) => s.glides?.[k] ?? 0;
const WING = { id: 'wing', name: 'Paraglider', icon: '🪂', color: '#d9a02e', magic: 'hold', skills: [
  { id: 'fly', name: 'First flight', say: 'Fly the paraglider and land', needs: [], got: s => [air(s, 'para'), 1] },
  { id: 'far', name: 'A quarter mile', say: 'Fly a quarter mile', needs: ['fly'], got: s => [air(s, 'paraFar') >= 402 ? 1 : 0, 1] },
  { id: 'five', name: 'Five flights', say: 'Fly it five times', needs: ['fly'], got: s => [air(s, 'para'), 5] },
  { id: 'wind', name: 'Whistle up a thermal', say: 'Light the two under it', needs: ['far', 'five'], got: () => [1, 1], flick: 1, gives: 'Whistle in the air, and warm air lifts you, wherever you are', how: (p, t) => `${p ? 'R2' : t ? 'Use' : 'F or a click'} while you fly` },
  { id: 'mile', name: 'A mile', say: 'Fly a mile from where you took off', needs: ['wind'], got: s => [Math.floor(air(s, 'paraFar') / MILE * 100) / 100, 1], unit: 'mile' },
  { id: 'roll', name: 'Over the top', say: 'Fly a loop or a barrel roll', needs: ['wind'], got: s => [did(s, 'wingloop', 'barrelroll'), 1] },
  { id: 'long', name: 'Four minutes up', say: 'Stay up for four minutes', needs: ['wind'], got: s => [Math.floor(air(s, 'long') / 6) / 10, 4], unit: 'minutes' },
  { id: 'hold', with: 'wind', name: 'As long as you like', say: 'Light the three under it', needs: ['mile', 'roll', 'long'], got: () => [1, 1], flick: 1, gives: 'Warm air holds you up for as long as you whistle', how: (p, t) => `Keep ${p ? 'R2' : t ? 'Use' : 'F'} held` } ] };

// The slingshot's, and any BB gun's, bow's or rifle's (activities.js, mark and curveIn). Teleport shots were open to all until 2026-12-28 (Finn, 2026-12-25: "also maybe teleport with guns"): a save that had used them keeps them.
const hits = (s, k) => s.gear?.marks?.[k] ?? 0, yards = m => Math.floor(m * 1.0936);
const SLING = { id: 'sling', name: 'Slingshot', icon: '🎯', color: '#8a7be0', magic: 'seek', skills: [
  { id: 'can', name: 'First hit', say: 'Knock down a can or a target', needs: [], got: s => [Math.max(hits(s, 'n'), times(s, 'sling'), s.gear?.warpShot == null ? 0 : 1), 1] },
  { id: 'far', name: '30 yards', say: 'Hit something 30 yards off', needs: ['can'], got: s => [yards(hits(s, 'far')), 30], unit: 'yards' },
  { id: 'warp', cost: 200, name: 'Teleport shots', say: 'Hit six things', needs: ['can'], skips: 1, got: s => [s.gear?.warpShot == null ? Math.max(hits(s, 'n'), times(s, 'sling')) : 6, 6], flick: 1, gives: 'You go where the shot lands', how: (p, t) => `${p ? 'R1' : t ? 'Swap' : 'X'} while you aim switches it` },
  { id: 'row', cost: 200, name: 'The line', say: 'Hit four things without a miss', needs: ['can'], got: s => [hits(s, 'best'), 4], flick: 1, gives: 'A line to swing on: trees, roofs, lift towers, cliffs. Let go and you fly', how: (p, t) => `In the air, on anything: ${p ? 'L2' : t ? 'the front brake, or Use on foot,' : 'G'} held. Squeeze to reel in` },
  { id: 'farther', name: 'Long line', say: 'Hit something 60 yards off', needs: ['far'], got: s => [yards(hits(s, 'far')), 60], unit: 'yards', flick: 1, with: 'row', gives: 'The line reaches 60 yards' },
  { id: 'many', name: 'Thirty hits', say: 'Hit 30 things in all', needs: ['warp'], got: s => [hits(s, 'n'), 30] },
  { id: 'eight', name: 'Strong line', say: 'Hit eight things without a miss', needs: ['row'], got: s => [hits(s, 'best'), 8], flick: 1, with: 'row', gives: 'A stronger line: it pulls half as hard again, and flings you faster' },
  { id: 'seek', name: 'Shots that bend', say: 'Light the three under it', needs: ['farther', 'many', 'eight'], got: () => [1, 1], flick: 1, gives: 'A shot that would pass close curves in and hits', how: () => 'Aim near enough' } ] };

// You (Finn, 2026-12-28: "make skills for no fall damage, instant fall reset, etc"): not a thing you use but the one using them, so it goes for all of them. What each does is in tumble.js. Counted since that day (main.js).
const took = (s, k) => s.things?.[k] ?? 0;
const YOU = { id: 'you', name: 'You', icon: '🤸', color: '#d8567f', magic: 'back', skills: [
  { id: 'knee', name: 'Skinned knee', say: 'Fall off something twice', needs: [], got: s => [took(s, 'falls'), 2] },
  { id: 'up', name: 'Straight back up', say: 'Fall five times', needs: ['knee'], got: s => [took(s, 'falls'), 5], flick: 1, gives: 'A fall is over the moment you say so, and you ride out of it with most of your speed', how: (p, t) => `${p ? '✕ or ◯' : t ? 'Hop' : 'Space'} as you go down. Bike, board and skis` },
  { id: 'bones', name: 'Rubber bones', say: 'Come down from 12 ft or more five times, on anything', needs: ['knee'], got: s => [took(s, 'drops'), 5], flick: 1, gives: 'No fall damage: nothing you land wrong throws you off. Land it right and you keep all your speed', how: () => 'Bike, board and skis' },
  { id: 'bounce', name: 'Bounce off', say: 'Ride into five trees, rocks or walls', needs: ['up'], got: s => [took(s, 'hits'), 5], flick: 1, gives: 'Trees, rocks and walls send you off to the side, with your speed', how: () => 'Lean the way you want to go' },
  { id: 'run', name: 'Hit the ground running', say: 'Come down from 12 ft or more fifteen times', needs: ['bones'], got: s => [took(s, 'drops'), 15], flick: 1, gives: 'Press as you land, and the drop turns into speed', how: (p, t) => p ? '□ on the bike, ✕ on the board, L1 on foot and on a horse' : t ? 'Pump, Push or Run' : 'Shift, or Space on the board' },
  { id: 'back', name: 'Catch yourself', say: 'Light the two under it', needs: ['bounce', 'run'], got: () => [1, 1], flick: 1, gives: 'As you go down it’s under you again, and you never lost a bit of speed', how: (p, t) => `Hold ${p ? '△' : t ? 'Act' : 'Enter'} as you go down: you hang there light till you let go. Bike and board` } ] };

export const TREES = [BIKE, BOARD, SKI, HORSE, KEN, DISC, ROD, WING, SLING, YOU];
export const treeOf = id => TREES.find(t => t.id === id);
const skillOf = (t, id) => t.skills.find(q => q.id === id);

export function lit(state, tree, id) {
  const t = typeof tree === 'string' ? treeOf(tree) : tree, q = t && skillOf(t, id);
  if (!q) return false;
  if (state.things?.given?.includes(`${t.id}.${id}`)) return true;
  if (story.ahead?.(state, `${t.id}.${id}`)) return false;                 // done or not, it waits for its place in the story
  const [have, need] = q.got(state);
  return have >= need && q.needs.every(n => lit(state, t, n));
}

// ---- Which trees there are, and what is on. ----
export { story };                                                      // (switches.js)
export const isOpen = (state, t) => !story.told && (!story.shut && !story.small || story.small && (t.id ?? t) === 'bike' || !!state.things?.open?.includes(t.id ?? t));      // t: a tree or its id
export const openTrees = state => TREES.filter(t => isOpen(state, t));
// The story opens one, with a skill (and those under it) lit already if it likes. As often as you like: the second time changes nothing.
export function openTree(state, id, skill = null) {
  const t = treeOf(id);
  if (!t) return false;
  const T = state.things ??= { said: [] }, first = !T.open?.includes(id);
  if (first) { (T.open ??= []).push(id); if (!T.seen?.includes(id)) (T.seen ??= []).push(id); }
  const give = n => { const key = `${id}.${n}`, q = skillOf(t, n); if (!q || lit(state, t, n)) return; (T.given ??= []).push(key); q.needs.forEach(give); };
  if (skill) give(skill);
  if (first || skill) for (const q of t.skills) { const key = `${id}.${q.id}`; if ((first || q.id === skill) && (!q.tell || T.given?.includes(key)) && lit(state, t, q.id) && !T.said.includes(key)) T.said.push(key); }     // the scene shows these itself
  return first;
}
// No Hurry (Finn, 2027-01-01: "the skill trees I guess like do exist, but they don't have to be quite as many ... It's just like little like Easter egg things"): the bike has its tree, and another is only there once you have done its thing
// properly: two skills lit, or one that gives something. Gives those found just now; quiet for a save from when they were all there, which keeps every one it had anything in.
export const FOUND = 2;
export function findTrees(state) {
  if (!story.small) return [];
  const T = state.things ??= { said: [] }, quiet = !T.open && T.seen?.length > 1, open = T.open ??= [], out = [];
  for (const t of TREES) if (t !== BIKE && !open.includes(t.id) && (T.given?.some(k => k.startsWith(`${t.id}.`)) || t.skills.some(q => q.gives && lit(state, t, q.id)) || litCount(state, t) >= FOUND)) { open.push(t.id); if (!quiet) out.push(t); }
  return out;
}
// Unlocked, whatever else is going on.
export const unlocked = (state, id, skill) => { const t = treeOf(id); return !!t && isOpen(state, t) && lit(state, t, skill); };
// To be used now: unlocked, not switched off, and nothing holding it.
let held = false;
const letGo = [];
export function uses(state, id, skill) {
  if (held === true || across || !unlocked(state, id, skill)) return false;
  return !(held === 'skips' && skillOf(treeOf(id), skill).skips) && isOnKey(state, `${id}.${skill}`);
}
// A scene, a puddle or a timed race has the world: hold(true), and what is drawn is put away (onHold). hold('skips'): only what skips distance
// or time is off. hold(false) lets go. Never saved.
export function hold(on = true) { held = on; if (on === true) for (const f of letGo) f(); }
export const holding = () => held;
// Story mode, the other side of a puddle, also where you are free to go about in it: your trees are on this side of the water (Finn, 2026-12-29, of the plot audit), so nothing off one works there, whoever lets go of what. What only the riding is
// (a manual, a barspin, a flip held from the lip) you can still do.
let across = false; export function cross(on) { across = on; if (on) for (const f of letGo) f(); }
export const isAcross = () => across;
export const onHold = f => { letGo.push(f); };
export const isOn = (state, id, skill) => isOnKey(state, `${id}.${skill}`);
// Switched on, one that works through another (`with`) brings that one on too.
export function flick(state, id, skill) {
  const on = !isOn(state, id, skill), w = skillOf(treeOf(id), skill).with;
  setOn(state, `${id}.${skill}`, on); if (on && w && unlocked(state, id, w)) setOn(state, `${id}.${w}`, true);
}

// ---- For sale, in Explore (Finn, 2026-12-28: "you can buy the upgrades with caps") ---- Any ability, without what is under it: doing the thing still earns it for nothing. The higher up, the dearer; a quest pays 10 to 125
// (pay.js). Prices are guesses. A plain step, which gives nothing, isn't for sale.
const PRICE = [40, 60, 100, 160, 240, 300], TOP = 350;
export function price(state, t, q) {
  if (!story.pick || !q.gives || lit(state, t, q.id)) return 0;
  const row = id => { const n = skillOf(t, id).needs; return n.length ? 1 + Math.max(...n.map(row)) : 0; };
  return q.cost ?? (q.id === t.magic ? TOP : PRICE[Math.min(row(q.id), PRICE.length - 1)]);
}
// Why it can't be bought now, or '': the ability it works through first, then the caps.
export function cantBuy(state, t, q) {
  const w = q.with && !lit(state, t, q.with) && skillOf(t, q.with), cost = price(state, t, q);
  return !cost ? 'Not for sale' : w ? `It needs ${w.name} first` : (state.caps ?? 0) < cost ? `${cost - (state.caps ?? 0)} caps short` : '';
}
// Bought, it is yours for good, and on.
export function buy(state, id, skill) {
  const t = treeOf(id), q = skillOf(t, skill), cost = price(state, t, q); if (cantBuy(state, t, q)) return false;
  const T = state.things ??= { said: [] }, key = `${id}.${skill}`; state.caps -= cost; (T.given ??= []).push(key); (T.bought ??= []).push(key); T.said.push(key); setOn(state, key, false); flick(state, id, skill); return true;
}
export const litCount = (state, t) => t.skills.filter(q => lit(state, t, q.id)).length;
// Story mode: how many steps ahead of you an ability opens, 0 when it can. And what there is of a tree so far: what is lit, and what comes next off it if it is no more than a step away. The rest hasn't grown.
export const aheadOf = (state, t, q) => story.ahead && !lit(state, t, q.id) ? story.ahead(state, `${t.id}.${q.id}`) : 0;
export const grown = (state, t) => t.skills.filter(q => !story.ahead || lit(state, t, q.id) || q.needs.every(n => lit(state, t, n)) && aheadOf(state, t, q) < 2);
// What has come up in it since its page was last looked at (Story mode; state.things.looked): the ids, one that can now be done and one that is lit each once.
const seenIn = (state, t) => grown(state, t).filter(q => lit(state, t, q.id) || !aheadOf(state, t, q)).map(q => q.id + (lit(state, t, q.id) ? '' : '?'));
export const freshIn = (state, t) => { if (!story.ahead) return []; const was = state.things?.looked?.[t.id] ?? []; return seenIn(state, t).filter(id => !was.includes(id)).map(id => id.replace('?', '')); };
export const lookedAt = (state, t) => { (state.things.looked ??= {})[t.id] = seenIn(state, t); };
// The next thing to do in a tree: the first skill not lit whose own needs are. Null when all of it is.
export const nextIn = (state, t) => t.skills.find(q => !lit(state, t, q.id) && !aheadOf(state, t, q) && q.needs.every(n => lit(state, t, n))) ?? null;
// How far along a skill is, in words: '120 of 150 ft', or '' where there is nothing to count.
export function soFar(state, q) {
  const [have, need] = q.got(state);
  return need > 1 ? `${Math.min(need, Math.floor(have)).toLocaleString('en-US')} of ${need.toLocaleString('en-US')}${q.unit ? ` ${q.unit}` : ''}` : '';
}

// What has been lit since last asked: [{ tree, skill }]. The first time a save meets a tree, what it already holds is not said one by one: that
// comes as { tree, had: [the skills] }, once.
export function news(state) {
  const T = state.things ??= { said: [] }, said = T.said, found = findTrees(state), seen = T.seen ??= [], out = [];
  for (const t of openTrees(state)) {
    const now = t.skills.filter(q => !said.includes(`${t.id}.${q.id}`) && lit(state, t, q.id));
    said.push(...now.map(q => `${t.id}.${q.id}`));
    if (found.includes(t)) { if (!seen.includes(t.id)) seen.push(t.id); out.push({ tree: t, had: t.skills.filter(q => lit(state, t, q.id)), found: true }); }
    else if (seen.includes(t.id)) out.push(...now.filter(q => !q.own).map(skill => ({ tree: t, skill })));
    else { seen.push(t.id); if (now.length) out.push({ tree: t, had: now }); }
  }
  return out;
}

// Where each skill stands in its tree: { id: [x, row] }, x from -1 to 1 and row from 0 at the ground. Each row keeps the order of what it
// grows from; one alone in its row stands in the middle.
export function placed(t) {
  const row = id => { const n = skillOf(t, id).needs; return n.length ? 1 + Math.max(...n.map(row)) : 0; }, at = {}, rows = [];
  for (const q of t.skills) (rows[row(q.id)] ??= []).push(q);
  rows.forEach((list, r) => {
    const from = q => q.needs.reduce((a, n) => a + at[n][0], 0) / (q.needs.length || 1);
    const by = list.map((q, i) => ({ q, i, x: r ? from(q) : 0 })).sort((a, b) => a.x - b.x || a.i - b.i);
    const apart = by.every((o, i) => !i || o.x - by[i - 1].x > 0.7);
    by.forEach((o, i) => { at[o.q.id] = [by.length === 1 ? (r === rows.length - 1 ? 0 : o.x) : apart ? o.x : by.length === 2 ? i * 1.5 - 0.75 : i * 2 / (by.length - 1) - 1, r]; });
  });
  return { at, rows: rows.length, most: Math.max(...rows.map(l => l.length)) };
}

// ---- The hill they all stand on (orchard.js draws it), and how big each is drawn: px of its page. ----
const RISE = 125;
export const SMALL = 0.68, high = t => Math.max(560, 184 + RISE * (placed(t).rows - 1));      // how big a tree on the hill is beside its own page (a guess); a tall tree is drawn on a taller sheet
// How high it stands, from its foot to over the topmost of what has grown.
const tallOf = (state, t) => { const { at, rows } = placed(t), H = high(t); return 90 + Math.max(...grown(state, t).map(q => at[q.id][1])) * (H - 184) / Math.max(1, rows - 1) + 50; };
// Where each stands: its foot. The first ones you get are the nearest to the apple tree. The front row (ROW 1) comes forward as what is in it grows, so none of it is ever over the names behind.
const SPOT = { apple: [0, 0, 0], bike: [-860, 30, 0], you: [860, 30, 0], horse: [-1390, -10, 0], sling: [1390, -10, 0], disc: [-270, 0, 1], rod: [270, 0, 1], ski: [-810, 20, 1], ken: [810, 20, 1], board: [-1350, -5, 1], wing: [1350, -5, 1] };
export function placesOf(state) { const front = 190 + SMALL * Math.max(120, ...openTrees(state).filter(t => SPOT[t.id][2]).map(t => tallOf(state, t))); return Object.fromEntries(Object.entries(SPOT).map(([id, [x, y, row]]) => [id, [x, y + row * front]])); }
// The nearest one that way from here, or null. Straight along counts for much more than near.
export function beside(PLACE, ids, at, dx, dy) {
  let best = null, d = Infinity; const [x, y] = PLACE[at];
  for (const id of ids) { const ux = PLACE[id][0] - x, uy = PLACE[id][1] - y, on = ux * dx + uy * dy, off = Math.abs(ux * dy) + Math.abs(uy * dx); if (id !== at && on > 90 && off < on * 2.2 && on + 4 * off < d) { d = on + 4 * off; best = id; } }
  return best;
}
