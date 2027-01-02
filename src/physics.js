// Bike physics: a point that follows the ground, with a heading, grip and slides.
// No rendering here. `world` needs height(x, z), surfaceAt(x, z), blocked(x, z), SURFACES and HALF.

import { catchOn, slide, nearest, REACH } from './grind.js';

const G = 9.8;
export const POWER = 6.2;   // rider power per kg, before the standard rider's share of it (AS_IT_CAME, below)
                        // (W/kg, so m²/s³): a strong rider. Sets top speed and how fast hills go by. It was 6.6 (Finn, 2026-12-20:
                        // "a little bit stronger"), then 4.9 (2026-12-21: "a touch overpowered ... on flats" on a group ride), then this (same night:
                        // "25 miles an hour" on the flat, "up to 30 if you like really sprint", trails "18 to 22"): 40 km/h seated on the road, 37 on
                        // dirt, a standing sprint to 46 (where the stock bike's top gear spins out). The seated surge digs in on climbs (CLIMB_DIG).
                        // Then 5.8 to 6.2 (2026-12-22: "a little more power would be enjoyable"), with most of the new strength where the going is hard (heavyLegs)
const AERO = 0.0037;    // air drag per (m/s)² per kg: a sitting-up rider on a mountain bike (CdA about 0.55 m², 90 kg with the bike)
const WHEELBASE = 1.07;
const CORNER = 7;       // sideways m/s² that full steering asks for; only pavement can hold it
const FAKIE = 9.144, NOSE = 7.62;   // 30 ft rolled backwards after a 180, and 25 ft rolled on the front wheel: each a trick
const SHOVE = 0.6;      // how much harder the first shove from a standstill is, fading out by 3 m/s (11 km/h)
const PUSH = 4.9;       // hardest shove on the pedals: m/s² in a 1:1 gear, more in a lower one
const SURGE = 4;       // W/kg more the legs can give for a short effort (a sprint out of a corner, a short climb)
const SEATED_SURGE = 0.5;    // share of SURGE a seated rider uses
const CLIMB_DIG = 0.2;      // and the share of that a seated rider uses on the flat (all of it from a 5% climb up)
// Strength where it is wanted (Finn, 2026-12-22: "a little faster up steep hills", "the sand also feels a bit too slow. The snow
// feels too slow", "make the speed like conditional ... increase rider torque"): the heavier the going, the harder the legs dig. `drag`
// is what the hill and the ground take, m/s² (a 10% climb on dirt 1.2, loose sand on the flat about 0.8): up to HEAVY more
// power by 1.75, none under 0.55, and none of it from the reserve. So the flat hardly changes, and a wall is a grind, not a crawl.
const HEAVY = 0.38;
export const heavyLegs = (drag, climb = 1) => 1 + HEAVY * climb * Math.max(0, Math.min(1, (drag - 0.55) / 1.2));
const SEATED_DRAIN = 0.5;    // and how fast, against standing, a seated effort empties the reserve (a little less on a climb, where the rider settles into it)
const RESERVE = 100;   // J/kg in the tank for those efforts: about 25 s flat out. It refills while riding easy or coasting.
const SPIN = 3.3;       // m/s per unit of gear ratio at the cadence where the legs make full power (about 95 rpm);
                        // faster than that the power falls away (spun), and half as fast again they spin out
// Legs spinning faster than SPIN make less power: 96% at 105 rpm, 90% at 110, 73% at 120, 0 at 141 (1.5 SPIN).
const spun = (v, ratio) => { const c = v / (ratio * SPIN); return c <= 1 ? 1 : Math.max(0, 1 - ((c - 1) / 0.5) ** 2); };
// Leverage (Finn, 2026-12-29: "the gears just need to have better leverage. Like right now, you can just rip a 42 in the front and a small gear in the back and
// just kind of go anywhere"). The legs gave all they had from about 40 rpm to 95, so any gear in that wide middle climbed alike. Now a big gear turned slowly
// loses its shove: `hard` is how big the gear is (nothing under LUG.from, all of it by LUG.full), `slow` how far the cranks are under 85% of SPIN (80 rpm), worst at 30%.
// Small gears lose nothing, and a big one kept rolling has all its power. Shares are guesses, measured in docs/riding.md, "Leverage".
const LUG = { from: 1.4, full: 3.4, turning: 0.85, bogged: 0.3 };
const lugged = (v, ratio, most) => 1 - most * Math.max(0, Math.min(1, (ratio - LUG.from) / (LUG.full - LUG.from)))
  * Math.max(0, Math.min(1, (LUG.turning - v / (ratio * SPIN)) / (LUG.turning - LUG.bogged)));
// How hard a locked back wheel drags, as a share of the grip on the weight it carries (Finn, 2026-12-21: skids "skid a little too
// far ... make some certain things conditional or more intuitive"). Standing lifts weight off it, so it still slides farthest; the
// stick back puts the weight over it and it bites. On loose ground the tyre ploughs: kicked out sideways it scrubs as well as slides
// (a hockey stop), and as the slide slows it digs in, so a skid ends with a bite rather than slithering on at a walk. On pavement
// and rock it just slides, as before.
const skidBite = (b, lean, drift, vf, hard) => ((b.stand ? 0.32 : 0.5) + 0.16 * Math.max(0, Math.min(1, lean || 0)) * (b.stand ? 0.5 : 1)
  + (hard ? 0 : 0.25 * Math.abs(Math.sin(drift || 0)) + 0.4 * Math.max(0, 1 - Math.abs(vf) / 4)));
// What the ground does to a locked wheel, over the grip it has (Finn, 2026-12-31: the skid is "just a touch low friction. It should somewhat depend on the ground
// that you're skidding on"): [how much it drags, how far the back swings]. Rubber grabs on pavement and rock; gravel, sand and mud pile up in front of the tyre; grass just slides. Guesses.
const SLIDES = { road: [1.12, 0.95], rock: [1.14, 0.95], dirt: [1.1, 1], gravel: [1.24, 1.04], grass: [1.02, 1.08], mud: [1.4, 1.08], sand: [1.45, 0.96], wetsand: [1.16, 0.97] }, SLID = [1, 1.1];
// Weight forward or back (the same night: "there should be much more of a difference. Between like holding square to skid with your weight forward, and like
// skidding with your weight back", then "much more might be too much, but different"). Forward (standing, more with the stick forward) the back is light: a long slide that swings
// out wide and quick while the front bites and turns. Back (the stick back) the tyre is pressed in: it stops short and runs nearly straight. b.poise is where the weight is, 1 forward to -1 back, 0 plain seated.
const POISE = { ahead: 0.21, behind: 0.24, dig: 0.4, throwAhead: 0.17, throwBehind: 0.24, steer: 0.2 };
const skidDrag = (b, drift, vf, hard) => { const p = b.poise, fore = Math.max(0, p), aft = Math.max(0, -p);
  return (0.5 - POISE.ahead * fore + POISE.behind * aft + (hard ? 0 : (0.25 * Math.abs(Math.sin(drift || 0)) + 0.4 * Math.max(0, 1 - Math.abs(vf) / 4)) * (1 - POISE.dig * p))) * (SLIDES[b.surface] ?? SLID)[0]; };
// Corners that hook up (the same message: "you kind of have to skid around every corner ... a little more grip, a little more progressive, like grippy turns sometimes. I don't know. It's such a
// tough balance"). Between three quarters of the stick and all of it the turn used to jump to nearly twice as tight. Now, held into a corner, the tyres bite further in over half a second (b.hook, 0 to 1): most of it for a
// stick partly over, a little on top of committing (DIG_TURN, DIG_GRIP). turn: tighter by; grip: loose ground holds more by; firm: pavement by. [part stick, committed]. Let go, or thrown the other way, it is gone at once. Guesses.
const HOOK = { turn: [0.3, 0.1], grip: [0.26, 0.1], firm: 0.06, from: 0.25, full: 0.75, in: 2.2, out: 7 };
// Walls (the same message: "a lot of steep walls on the sides of trails, and it should be more fun to sort of ride up and down them with little banks and things"). For a couple of seconds after leaving gentler ground a
// steep side slope is a wall to play on (b.wall, 0 to 1): the legs lift the bike up it (`lift`, the share of the climb they take), the tyres hold on it (`stay`), the turn back down is tighter (`turn`) and banked, and it doesn't throw you
// while you are making that turn. After `last` s it is only a hillside. Up WALL_UP m and back down is a Wall ride. Guesses.
const WALL = { from: 0.28, full: 0.5, flat: 0.2, last: 1.6, gone: 3, lift: 0.22, stay: 0.4, turn: 0.55, most: 1.7 }, WALL_UP = 0.9, WALL_REST = 4;
// Swinging round out of fakie on a brake (the same message: "when you are going backwards, you should be able to like pull the front brake, like L2, and skid the front ... the little J-turn", and "if you hit the right brake,
// you could like start that little like half cab"). Pulled past `pull`: the front brake lets the front tyre slide round behind you and you roll away forwards; the back brake plants the back wheel and the front comes up and round it, and a hop on the
// way takes the turn it has already into the air. rate: rad/s in the middle of it; drag: the share of the grip it costs, [always, sideways]; bend: how much the way you roll turns with it; keep: rad from which it goes on by itself, short of that let go it swings back.
const SWING = { front: { rate: 6.4, drag: [0.08, 0.22], bend: 0.06 }, rear: { rate: 5.2, drag: [0.1, 0.14], bend: 0.14, up: 0.26 }, pop: { rate: 5.6, drag: [0.04, 0.1], bend: 0.12, up: 0.36 }, pull: 0.6, keep: 1, slow: 1.2, hold: 0.35 };
// The reverse manual (Finn, the same night: "it should be able to like 180 sort of like into like reverse manual for a second to do that like pop around thing"). The stick back as a 180 comes down, or while rolling fakie, keeps the
// front wheel up (`up`, rad) for `last` s and then it sinks; the stick to a side pops the bike round its back wheel to forwards (SWING.pop). Held over all the way from the spin it hangs there `wait` s first and then goes, so one held stick does the lot.
const REVERSE = { up: 0.42, back: 0.35, last: 1.3, sink: 0.6, wait: 0.45, soon: 0.12, named: 0.35 };
// Up on the front wheel (Finn, 2027-01-01: "if you nose wheelie to a stop, you should be able to do that little nose pivot hop thing ... also turning around corners in a stoppie"). Once the back wheel is up it stays up, to a stop and at
// one, on a light front brake (`lever`) or with the stick pushed forward while the lever was in; the back brake sets it down. Steering then swings the back round the front tyre (b.endo): `spin` rad/s at a stop, less with speed (`slow`),
// coming in and dying away at `in` and `out` a second. Rolling, the way you go bends after it as fast as the front tyre can hold (`hold`), the back out by no more than `out most`, and steering takes up to `ease` of the brake off, so it carries round.
// With no brake it drags (`drag`, m/s²), and stopped it balances `perch` s. The hop there is a small one on the front wheel (`hop`, the share of a whole one), turning faster (`flick`). Within `near` rad of a half turn it goes slower (`linger`), and let go there it settles on it: out the way you came. Every number is a guess.
const ENDO = { from: 0.1, lever: 0.15, up: 0.42, most: 0.62, roll: 0.3, drag: 0.9, perch: 1.3, spin: 4.3, slow: 0.05, in: 9, out: 12, hold: 0.95, wide: 0.9, ease: 0.5, slowly: 1.5, hop: 0.58, flick: 5.6, near: 0.45, linger: 0.5, named: 1.05 };
// A nollie (Finn, 2027-01-02: "you should be able to hit circle and jump out of a nose manual in a way that's like a nollie ... if you like sort of brake and you're almost doing a stoppie ... tap circle and jump and like spin out of that, because I think right now
// it locks you straight"). Hopped off the front wheel while rolling (over `from` m/s; slower it is the pivot hop above), or with the front brake in past `brake`, or the back wheel `up` rad off the ground: a tap is the whole hop (`hop`, the share of a held one), and the stick past `stick` (0.8 if the back wheel was hardly up yet, so that a hop on the brakes in a corner stays one) spins
// it at `rate` rad/s with nothing held. It carries on from where a stoppie turn had swung it. Guesses.
const NOLLIE = { from: 1.6, brake: 0.5, up: 0.04, hop: 0.92, stick: 0.5, rate: 5.4, named: 0.1 };
// The front brake pulled hard down a hill (Finn, 2027-01-01: "that hard stop situation. When you just hit it going down the hill, you should maybe like front skid a bit, but it should slow you down a lot. Maybe a lot more
// than the rear"). On anything over 22% it used to throw the rider over the bars, seven tenths of the speed gone in one step. Now the front tyre locks and skids (b.plough, 0 to 1): past `pull` of the lever, on a slope of `steep` (rad)
// or more, from `from` m/s down to `until`, where it bites again. It holds `drag` of the grip on a gentle hill and `more` on top on a steep one, where the weight is all on that wheel, and never over `most` of what the brake can do.
// The stick pushed forward with the lever in is still asking for a stoppie, and gets one. Guesses.
const PLOUGH = { pull: 0.85, steep: 0.13, full: 0.28, from: 3.5, until: 2.2, drag: 1, more: 0.3, most: 1.2, dip: 0.05 };
// A skid 180 (Finn, the same message: "you should be able to like skid 180 if you're skidding going straight with holding R2 and then whip the stick around"). The stick whipped while the back wheel is skidding (whipped(), below), and the back
// wheel comes all the way round by itself (b.round, which way; b.roundAt, rad) and the bike rolls on fakie. At first it was the stick thrown hard to one side out of a straight skid, which is also how anybody starts a skid turn (Finn, 2027-01-02:
// "it's hard to initiate, and I sometimes do it by accident"). Now it is a movement of its own. Either the stick goes round its rim: outside `rim`, `sweep` rad one way, less `drain` rad for every second it takes (`jump`: further than that in one step is not
// round the rim), and the bike goes the way the thumb does. Or it goes over past `wind` one way, for under `held` s, and across the middle within `cross` s to past `side` on the other, which is how keys and the glass do it. A skid already `against` rad out the other
// way is being caught, not whipped. It counts for `soon` s, if the wheel only locks then. from: m/s; rest: s the stick, still held over from the whip, is no turn once round; rate: rad/s; drag: the share of the grip it costs, [always, sideways];
// it comes in softer over the last `ease` rad, swings a little past and settles (`settle`: [spring, damping]), and R2 still held from the skid is no brake for `free` s. Guesses.
const ROUND = { rim: 0.5, sweep: 2, drain: 1.5, jump: 1.7, wind: 0.35, side: 0.6, held: 0.18, cross: 0.2, against: 0.4, soon: 0.15, from: 2, rate: 6.4, ease: 0.9, settle: [90, 13], rest: 1, free: 0.9, drag: [0.14, 0.1], bend: 0.02 };
const ROLLBACK = 1.4;   // m/s backwards, off the pedals, at which rolling back down something is riding fakie
const HOP = 3.7;        // m/s upward from a bunny hop
export const WHIP_AIR = 1;   // seconds in the air before a whip counts as a trick (Finn, 2026-12-23): a held hop on the flat is about 0.75, so it takes a jump
const SPIN_RATE = 4.6;   // rad/s the bike turns in the air with the hop held and the stick hard over: a held hop's 0.75 s is a 180 and a bit
// Flips (Finn, 2026-12-22: "an option to do flips? like when you hold circle you can also go back and forward"): in the air with the hop
// held, the stick right back turns a backflip and right forward a front flip. Never by accident: both have to be held for FLIP_ASK, and
// only where the bike will be off the ground long enough to get all the way round (about a second: no hop on flat ground is). Anything
// shorter is the weight in the air it always was. Let go in the first fifth and the bike comes back level; later, the rider opens up
// and it turns slower, perhaps too slow.
// Tabletops (Finn, 2026-12-29: "you go in the air off a jump and you just go side to side on the controls, you like just lean side to side in a
// crazy way"): Square is also how you stand and pump, so it is often still down from the lip, and the stick then threw the bike 60 degrees one way
// and the other. Pressed in the air it lays the bike over at once, as ever; held on from the ground, only once the stick has been kept over for
// TABLE_ASK. The stick thrown across ends it (press again for another). Until then Square down is a little lean and half a whip. Guesses.
const TABLE_ASK = 0.35, TABLE_LEAN = 0.16;   // s; rad with the stick hard over
const FLIP_RATE = 7, FLIP_OPEN = 4;   // rad/s tucked, and opened up
const FLIP_SNAP = 9.5;               // rad/s of one begun by pressing hop again in the air (b.snap, bikemagic.js): quicker, for it has less time
const FLIP_ASK = 0.1, FLIP_NEAR = 0.6;   // s held before it goes; rad from level that still lands on the wheels
// Forward is also how the stick pedals, so a stick that has been forward for a while is somebody pedalling off a jump, not asking for a
// front flip. One pushed forward this short a time before the wheels leave (s) is asking.
const FRESH = 0.5;
const TURN = 2 * Math.PI;
export const FLIP_MIDDLE = 0.85;   // m above the tyres: what a flip turns about, the middle of the bike and rider together (for drawing)
// Will the bike, flying as it is, still be clear of the ground for this many seconds?
const clamp01 = x => Math.max(0, Math.min(1, x));
export const flipTime = snap => (TURN - FLIP_NEAR) / (snap ? FLIP_SNAP : FLIP_RATE) + (snap ? 0.12 : 0.2);      // s in the air a whole flip takes
export function airFor(b, secs, world) {
  for (let t = secs; t > 0; t -= 0.08) if (b.y + b.vy * t - G * t * t / 2 <= world.height(b.x + b.vx * t, b.z + b.vz * t)) return false;
  return true;
}
const BUNNY = 1.12;     // a hop with the front pulled up first leaves this much faster (a quarter higher)
const WALK = 1.2;       // m/s: when the bike can't be ridden (too steep, too deep), the rider pushes it
// How steeply the ground throws the bike (Finn, 2026-12-22: "getting thrown in the air off the covered bridges, just going through them").
// A lip that curves up under the whole bike does, at its own slope. An edge a few centimetres high (a bridge's deck, two trails
// meeting) read as a wall in the one step that crossed it, and 13 cm sent the bike 2 m up: the wheels roll over that one after
// the other, so it counts for no more than its rise over the bike's own length. now: the slope over this step; long: over a wheelbase.
const lipOf = (now, long) => { const sudden = now - long; return sudden < 0.15 ? now : long + 0.15 * Math.max(0, 1 - (sudden - 0.15) / 0.35); };
// Legs that take up a lip at speed (Finn, 2026-12-29: "you shouldn't fly quite as high off jumps", "you just often are cooking down a trail and get air
// into the next jump"). A throw goes with the speed and its length with the square of it, so past 20 mph a jump built for 15 was flown clean past its landing.
// As the wheels leave, how fast the lip throws the bike up off the trail's own slope (read `reach` m each way) counts whole up to `free` m/s, and past
// that only by `keep`; pushed off (a pump), by `pump`; never more than `most` taken. So little jumps and slow riding are as they were, and faster is
// always at least as much air. A hop's own part is never touched, nor a jump you dug yourself (you chose how big it is), and the maps' own rider has none of it. Guesses.
const SOAK = { free: 2.4, keep: 0.4, pump: 0.7, most: 2, reach: 12 };
const HUG = 0.06;       // m: how far the ground can drop away from a rolling bike before it counts as airborne
const SWEEP = { wait: 0.32, each: 0.13 };   // s: how long a friction lever is held before it runs on, and then for each cog (guesses)
const COASTER = 3.4;    // m/s²: the most a cold coaster brake slows you on the flat, about what a back hand brake does (a guess)
const WADDLE = 1.0;     // m/s: backing up astride the bike, feet on the ground
const STROLL = 1.8;     // m/s: walking beside the bike on purpose (input.walk), on firm flat ground
const SHOULDER = 1.5;   // m/s: walking with the bike on the shoulder (stand pressed while walking), on firm flat ground
// Pushing a bike is quick on the flat, but the wheels sink and clog in mud and drag in water, and up a steep bank
// the bike has to be hauled up behind. On the shoulder the rider walks a little slower but the ground hardly matters:
// past about 17% uphill, or in mud or water, carrying is quicker. Shares of the flat pace, by surface:
const PUSHED = { mud: 0.55, water: 0.5, grass: 0.9 }, CARRIED = { mud: 0.8, water: 0.7 };
const WHEEL = 0.335;    // wheel radius in metres, for turning road speed into crank speed
const STEER_EASE = 5;   // stick widths a second the hands can follow at a standstill (and 1 more for each m/s)
const ROLL = 2.8;       // rad/s: the fastest the rider can tip the bike into a lean (and out of it)
const LEAN = 7;         // 1/s: how stiffly the lean follows what is asked (about half a second to lay it over)
// Cornering (Finn, 2026-12-22: "not being able to turn sharp enough at the right time ... some progressiveness of turn"). The stick thrown
// right over and kept there is the rider committing to the corner (b.commit, 0 to 1): after COMMIT_AT s the bars carry more
// of the turn, the turn asked for is tighter and the side knobs dig in. A tap, or the stick thrown side to side, never gets there, so it stays as calm as it was.
const COMMIT_AT = 0.1, COMMIT_IN = 0.2;
// Push back in turns (Finn, 2027-01-01: "turning, and then hitting this gyroscopic resistive force that's proportional to the bike geometry and my weight distribution on it"; docs/turning.md).
// In a real turn the bike tips in easily, then the front tyre's sideways load, working on the trail, catches up and pushes the bars back: what it pushes with is the weight on the front
// wheel times the trail (T.heft, tune.js: 1 on the stock bike). So the deeper the lean the slower the last of it comes (`much` at `deep`, tan of the lean), and the bike stands up again a
// little quicker (`up`). Where the turn ends up is not touched. high: the rider's middle over the wheelbase, for how braking and a slope move weight onto the front; shift and stand: how far
// the stick and standing up do. All but the trail are guesses. It is the feel card's dial `set`.
const SET = { much: 1.1, deep: 0.55, up: 0.35, high: 0.95, shift: 0.07, stand: 0.03, from: 2, full: 4.5 };
// Bars first, then lean (Finn, 2027-01-02: "now we have that sort of, like, turn hold point that every frame kind of has. And up until that point ... you're tipping a little bit with the body, but it's mostly just like you're turning the bars, and then
// you get to that point, and then you can like lean more into the turn"). at: the hold point, as tan of the lean a whole turn there would take, on the stock bike; less where the front pushes back harder (T.heft to the power of bend, and the weight on
// it right now), so a long-trail bike starts leaning early and a low-trail one is steered with the bars for longer. Up to it the bike tips only `tip` of that (`fast` at 11 m/s), and the bars make up the rest of the turn; past it the lean comes in over a
// moment (`in`, `out`: 1/s) and has caught up with the turn by `whole` times the hold point. hands: how fast the bars come round to it, 1/s. show: rad the bars are drawn turned further, for each g they bring. The turn itself ends up the same. The feel card's dial is `bars`. Guesses.
const BARS = { at: 0.42, bend: 0.67, tip: 0.45, fast: 0.65, whole: 1.9, in: 7, out: 5, hands: 12, show: 0.16 };
const DIG_TURN = 0.5, DIG_GRIP = 0.4;   // the shares each gains, fully committed (the bike tips no faster than it did: the bars bring the extra)
// Berms (same message: "slam sideways on the stick and almost always kind of get around it ... the berm's a little sticky"): with the stick
// into the turn on a berm, the bike is carried round its line, higher up the bank the faster it goes. How much of the steering
// the berm takes over follows the stick: none at a light touch, all of it from three quarters over.
const RAIL_G = 3;       // g: the hardest a berm holds the bike in
const HELD = 0.6;       // how much of the berm's carry a bike it has hold of keeps, whatever the stick asks
// The faster you ride, the harder a berm grips (Finn, 2026-12-27: "make it the amount that berms grip you somehow proportional to your speed"): its whole hold is
// in proportion to speed, 1 at RAIL_V, about what a trail is ridden at. Slower, more of the turn is the rider's own and it is easier to steer off; faster, it takes hold with less stick.
const RAIL_V = 8;       // m/s
const OUT = 0.3;        // on a bank of a run of linked ones (`wide`), how much farther out than it is now a bike makes for (m)
// Steering in a berm and out of it (Finn, 2026-12-25: "getting out of the berm, it's like hard to turn in the direction that you want to go ...
// you should be able to steer up and down like a little bit while you're in the berm, but it should hold you").
const LOW = 0.9, HIGH = 1.1;   // m: how far below its usual line the stick right over into the turn takes it, and how far above it the stick eased out does
const OVER = 0.65;      // how far out the stick has to go to steer off over the top; short of that it only climbs
const LEAVE = 0.6;      // s before a berm's end from which moving the stick (by MOVED) is the rider choosing the way out: the berm lets go at once
const MOVED = 0.2;
const AFTER = 0.3;      // s after the end over which a stick held since the berm eases back in, and the bike still stands up quickly
const CLIMB = 5, LET = 10;   // 1/s: how quickly the line it rides follows the stick, and how quickly the berm hands over when it lets go
const EASE = 12;        // how quickly the turn it is carried round changes (a second)
const PUMP = 0.36;      // share of the extra weight in a dip that a well-timed push turns into speed
const PUMP_TIME = 0.35; // s: one push of the legs, from pressing stand
const NO_WIND = [0, 0];
const CAMBER = 0.6;      // how much of a side slope's pull the tyres feel: a trail's tread is worn flatter than the hillside it crosses
const FLOOR = 0.009;    // the woods' floor off the trail: rolling drag per (m/s)² on top of the grass's own (T.soft² of it)
const CHATTER = 0.012;  // how much speed a seated rider on a rigid bike loses to bumps (per v² per 1/m of curvature)

// What the parts on the bike change. This one rides like the bike before parts existed.
// roll and grip multiply the surface's numbers (hard = pavement, loose = everything else);
// rings are the chainrings' tooth counts, smallest first; cogs are the rear cogs', largest first, so
// a higher index is a harder gear on both. shiftTime is how long a rear shift interrupts the drive
// (a front shift takes longer); eff is how much of the rider's effort a worn drivetrain passes on;
// aero scales air drag; brake is m/s². snapped (a broken chain, breakdowns.js) drives nothing.
// The standard rider, the one place his strength is set: each a share of the numbers above. These are what Finn settled on with the
// Rider strength settings ("this is feeling much better", 2026-12-23) and then made everybody's; hop was 0.9 until he asked for it "just a touch" higher (2026-12-29), and power 1.3, climb 1.2
// and torque 1.4 until "just a little bit stronger ... makes the climbs a little more fun" (the same night). Every bike has him (createBike), so pars, dares,
// the parts' numbers and races follow. The settings' 100% is this rider: strength.js multiplies it, and the game sets b.strength on the bike
// you ride and on no other.
export const AS_IT_CAME = { power: 1.5, climb: 1.5, torque: 1.6, sprint: 1.3, stamina: 0.8, recover: 1.6, hop: 1, pump: 1 };
// How the standard bike feels in corners and on berms, each a share of the numbers in this file: exit of LIVELY's burst, grip of what the tyres hold
// sideways (and CORNER), tip of LEAN and ROLL, set of SET, bars how much of BARS there is, hold of HELD, roam of LOW and HIGH, leave of LEAVE. The feel card (feel.js) multiplies it on the bike
// you ride (b.feel) and on no other. To make somebody's settings everybody's, put them here; LAID_FEEL is the maps' own rider, as LAID_WITH, and stays.
export const AS_IT_FEELS = { exit: 1, grip: 1, tip: 1, set: 1, bars: 1, hold: 1, roam: 1, leave: 1 };
const LAID_FEEL = { exit: 1, grip: 1, tip: 1, set: 0, bars: 0, hold: 1, roam: 1, leave: 1 };
// The rider the maps were laid out with. world.js tries a fallen tree or a flagged jump by riding at it as it loads, so it must go on
// using this one, or things on the maps would move when the standard rider changes.
export const LAID_WITH = { power: 1, climb: 1, torque: 1, sprint: 1, stamina: 1, recover: 1, hop: 1, pump: 1 };
// Livelier (Finn, 2026-12-25: "still feels a little slow. and more tricks and better handling would be sweet ... more playable"). Flat out along real
// trails the bike averaged 18 to 21 mph where it can do 27: it took 4 s to get from 15 to 20 mph again after every bend and lump. So the
// top speeds stay and the way back up to them is shorter. (Turning itself costs next to nothing: measured.)
// burst: W/kg more (times the rider's power and sprint), all of it on the flat and downhill, gone by a 9% climb and by 27 mph, free (none of it from the reserve), easy pedalling too. Firm ground
// only: sand, snow, mud, the woods' floor and a flat tyre drag as they did, so what a bike is good at still tells.
// lug: the most a big gear turned slowly loses of its shove (LUG). chatter: as CHATTER. knock: the share of a rock's or a root's knock that is felt in speed. slide: s sideways before it washes out. play: the moves added that day.
// The rider the maps were laid out with has none of it (LAID_WITH).
const LAID = { burst: 0, chatter: CHATTER, knock: 1, slide: 0.45, lug: 0, play: false }, LIVELY = { burst: 5.4, chatter: 0.006, knock: 0.7, slide: 0.55, lug: 0.6, play: true };
const BURST_FULL = 8, BURST_OUT = 12;   // m/s: all of the burst up to here, none from there
const CARVE = 0.35;     // a push of the legs (stand) in a leaned-over turn drives the bike out of it: the share of the turn's g it gives, once a turn
const PRELOAD = 1.1;    // a hop in the third of a second after pressing stand comes off squashed legs, this much faster
const LATE = 0.13;      // s after riding off a lip that a hop still goes
const BAR_UP = 0.15, BAR_MOST = 1.1;       // rad of wheelie: Triangle (F, Walk) is a barspin with the front wheel up at least this far, and the front goes back no further than the second while the hands are off
// Is the walk button a barspin now, and not a foot down? So main.js keeps its other taps (the action, stepping off) out of the way, and easy pedalling goes on. True till that press is let go.
export const barsFree = b => b.barKey || !b.fakie && !b.around && !b.stall && !b.grind && !b.looped && !b.walking && !b.shut?.bar && (b.grounded || !b.hopped && b.aloft <= 0.25) && b.wheelie > BAR_UP;
const BAR_TIME = 0.42, TAIL_TIME = 0.56;   // s one barspin and one tailwhip take
const SPIN_MORE = 0.6;  // past the first half turn a held spin winds up by this share: a 360 in about 1.1 s of air, a 180 as it was
const BONK = 0.55, BONK_UP = 2.6;   // pushing off a trunk or a wall in the air: the share of the speed into it that comes back, and the m/s upward
const RAIL_FIRM = 2.5;   // a second: how quickly a berm that has hold already takes a firmer one. At the old 8 every kink in its line was a twitch of the bars, more of them at more speed
const REST = 12;        // J/kg of legs that landing a trick gives back
export const G_PUSH = { G, PUSH: PUSH * AS_IT_CAME.torque, crawl: ratio => lugged(0, ratio, LIVELY.lug) };   // crawl: the share of the push a gear has from a crawl
export { RESERVE };
const STILL = 0.5;                // m/s: slower than this the bike is stopped, for the shifters
export const NEUTRAL = { rollHard: 1, rollLoose: 1, gripHard: 1, gripLoose: 1, rings: [38],
  cogs: [47.5, 36.63, 28.25, 21.79, 16.81, 12.96, 10], shiftTime: 0, eff: 1, aero: 1, brake: 7,
  quick: 1, lift: 1, wheelbase: WHEELBASE, soft: 1, rimHit: 7, knob: 0.8, bbHeight: 0.29 };
// quick scales how fast the bike tips into a turn (steep head angle, little trail, short wheelbase: quick);
// lift how easily the front comes up (short chainstays: easy); soft how much of the trail's chatter reaches
// the rider (fat tyres: less).

export function createBike(x, z, heading, world, tune = NEUTRAL) {
  return {
    tune,
    x, z, y: world.height(x, z), vx: 0, vz: 0, vy: 0,
    heading,            // forward is (sin heading, cos heading) on (x, z)
    steer: 0,           // front wheel angle in radians, positive = right
    lean: 0, pitch: 0,  // for drawing: positive = leaning right, nose up
    grounded: true, surface: world.surfaceAt(x, z),
    ring: 0, cog: 0, auto: true,            // auto: the game shifts for you until you shift by hand
    ratio: tune.rings[0] / tune.cogs[0], shifting: 0, shifts: 0, shiftedFront: false,   // shifts counts every gear change, for the sound
    wheelie: 0, wheelieRate: 0,             // how far the front wheel is lifted, radians, and how fast that is changing
    stand: 0, skid: false, looped: 0,       // for drawing and the HUD; looped counts down after a loop-out
    crank: 0,           // crank angle in radians; it only turns while pedalling
    shiftsDone: 0,      // counts every shift that has finished, for the sound of the chain landing
    hopping: false,     // in the air from a hop whose button is still held
    impact: 0,          // m/s downward on the step the bike lands; 0 otherwise
    missed: 0,          // counts shifts asked for while coasting, which a derailleur cannot make
    stalled: 0,         // seconds spent pedalling and going nowhere
    pump: 0, suck: 0, pumping: 0, standWas: false,   // seconds left in a push of the legs (pumping), and whether stand was held last step
    rail: 0, railYaw: 0, railHeld: false, railOn: null, turning: 0,   // carried round a berm: how much, how fast it turns the bike, held up the bank, by which; and how fast the bike is turning (rad/s)
    poise: 0, hook: 0, hookSide: 0,   // in a skid, where the weight is (1 forward, -1 back); how far the tyres have bitten into this corner, and which way it goes
    wall: 0, wallT: 9, wallFrom: 0, wallTop: 0, wallWait: 0,   // on the wall beside a trail: how much, s since gentler ground, how high that was, the most above it, and s till another counts
    leanIn: 0, leanWay: 0, barsIn: 0, barsG: 0,   // steering with the bars (see BARS): past the hold point, 0 to 1, which way, and how much of the turn they bring (g)
    around: '', aroundWay: 1, aroundAt: 0, aroundRate: 0, scuff: 0, leverHeld: '', leverFor: 0, rev: 0, revFree: false, revDone: false,   // (rev: s in a reverse manual; the stick has been let go sideways since it began; it has sunk, and the stick has to come forward for another) swinging round out of fakie on the 'front' or 'rear' brake: which way, how far (rad), how fast; the tyre sliding, 1 the front, -1 the back in a skid 180; the lever that did it, still held, and for how long
    plough: 0, braced: false, round: 0, roundAt: 0, roundRate: 0, roundWas: 0, roundSwept: 0, roundOn: false, roundMid: false, roundThrown: false, roundSide: 0, roundFor: 0, roundSince: 0, roundSoon: 0, roundWay: 0, roundStick: 0, roundRest: 0, roundOver: 0, roundOverRate: 0,   // the front tyre skidding down a hill (see PLOUGH), and no pedalling till that lever is let go; a skid 180 (see ROUND): which way, how far (rad), how fast, where the stick was and how far round its rim it has just come, the side it was last over on, for how long and how long ago, s a whip still counts for and its way, the side the stick is still held over to since, and for how much longer that is no turn; how far it has swung past, settling
    drift: 0,           // in a skid, how far the bike points across its path, rad (the back wheel stepped out)
    chatter: 0,         // how hard the ground is shaking the bike, m/s² (for the camera and rumble)
    grind: null, past: null,   // sliding along a rail, a log, a ledge or a wall (grind.js); and the one just left
    stall: '', stallT: 0, stallLean: 0, stallRate: 0, stallY: 0,   // perched on a log or rock with the brakes on: which stall (its name), for how long, and the balance
    fakie: false, flip: 0, fakieRun: 0, spun: 0,   // rolling backwards (heading is then the way it rolls, and the bike is drawn turned by flip); metres ridden so; how far it has spun this jump (rad)
    flipOver: 0, overRate: 0, flipDir: 0, flipLast: 0, flipAsk: 0, flipped: 0, snap: false,   // a flip: how far over the bike has turned (rad, + a backflip) and how fast; which way, 1 back, -1 front, 0 none; seconds it has been asked for; whole ones this jump
    pose: '', poseWay: 1, twirl: '', twirlNext: '', twirlAt: 0, twirlWay: 1, barFloor: 0, barKey: false, walkWas: false, bars: 0, tails: 0, combo: [], bonked: false, bonk: 0, spinDone: false,   // a no-hander and the like, held now; a barspin or tailwhip on its way (0 to 1) and how many this jump; what else was landed along with b.trick; pushed off a trunk; the spin has settled
    footOff: 0, footOut: false,   // a foot off the pedal in the air: for how long, and whether it is out now
    airTip: 0, airArmed: false, fwdFor: 0, fwdFresh: true, noseRun: 0, swung: 0,   // weight thrown back (+) or forward (-) in the air (rad of tip); the stick has been off forward since take-off; how long it has been held forward (s), and whether that was only just before take-off (FRESH); metres rolled on the front wheel; how far the bike has pivoted on its back wheel
    endo: false, noseSpin: 0, noseTurned: 0, noseStill: 0, pivotFrom: null, noseArm: false, noseFwd: false, noseHop: false, noseHops: 0, nollie: 0, pivotHeld: false,   // up on the front wheel with the back swinging (see ENDO): how fast (rad/s), how far it has turned so while rolling, how long it has balanced at a stop (s), the stick pushed forward with the lever in, to stay up, in a hop off the front wheel, how many, and the stick not let go since the back came down
    nose: 0, noseRate: 0, pivoted: 0,   // a stoppie: how far the back wheel is up (rad), and how far the bike has pivoted on its front wheel
    table: 0, tableMost: 0, tableWay: 0, tableHeld: 0, tableFrom: '',   // tableWay: the side it is being laid over to, 0 for none; tableHeld: how long the stick has been kept hard to a side (+ right, - left); tableFrom: 'air' (Square pressed there) or 'done'
    whipMost: 0, aloft: 0, landDrift: 0,
    carry: false,       // walking with the bike up on the shoulder
    trim: 0, sweep: 0, sweepWay: 0,   // a friction shifter: how far off the gear it is still, 0 to 1, and the lever held on past one cog
    seatDown: 0,        // a dropper post (T.drop): 0 up to 1 all the way down
    puddles: 0,         // how full the puddles are, 0 dry to 1 brimming; the game sets it (weather.js)
    puddleIce: false,   // the puddles are frozen (set by the game in deep winter)
    inPuddle: 0,        // how deep in one the bike is, 0 to 1 (for the splash)
    wind: null,         // [x, z] m/s of wind where the bike is; the game sets it (none: still air)
    lipUp: null, hopped: false, hopTip: 0,           // in the air from a hop (not off a lip), and how far the front is lifted by it (rad)          // the most the bike was whipped sideways this jump (rad); seconds left of drifting out of a crossed-up landing             // a tabletop in the air: how far the bike is laid over (rad), and the most this jump
    slide: 0, dab: false,               // seconds the tyres have been sliding sideways; a foot down to save it
    manual: false,                      // the front is up with the pedals still: a manual, not a wheelie
    trick: '',          // set on the step a trick is finished ('tabletop', 'nose-pivot'); the game reads and clears it
    wet: 0,             // how wet the trails are, 0 dry to 1 soaked; the game sets it
    snow: 0,            // how deep the snow lies, 0 bare to 1 (seasons.js); the game sets it
    queued: { rear: 0, front: 0 },   // shifter clicks made while coasting, waiting for the cranks to turn
    shuffle: 0,         // rad/s it is being turned round on the spot, feet down
    foot: 0,            // stopped: which foot is down, -1 left, 1 right, 0 none (riding, or track standing)
    track: 0, trackLean: 0, trackRate: 0, trackT: 0,   // a track stand: seconds held, the bike's tip (rad) and how fast it is tipping
    strength: AS_IT_CAME,   // how strong the rider is (the settings; the game sets it)
    feel: AS_IT_FEELS,      // how it corners (the feel card; the game sets it)
    lungs: 1,           // share of RESERVE the legs can hold (cigarettes lower it; the game sets it)
    reserve: RESERVE,   // J/kg left for efforts above what the rider can keep up (sprints, short climbs)
    dropped: 0,         // seconds until a chain that came off is back on (a slack single speed, tune.slack)
    skidLock: false, skidWait: false,   // a brakeless fixed gear: legs locked in a skid; asked to lock, waiting for level pedals
    cranksTurning: false, spunOut: false,   // the cranks going round (pedalled, or dragged round by a fixed cog); a fixed gear past its legs' speed
  };
}

// input: { pedal: 0..1, brake: 0..1 (both brakes), steer: -1..1 } and optionally front and rear (each
// brake on its own, 0..1; the rear locks into a skid when pulled all the way), lean (-1 forward to 1
// back, for wheelies), and stand, wheelie, skid (held: 0 or 1),
// over (held: the stick forward in the air for a flip, for a keyboard, which has no other way to lean forward),
// walk (held: get off and push; it turns on the spot and steps over logs and small rocks),
// hop (1 on the frame the button goes down: the bike jumps at once) with hopHeld (still held: letting
// go on the way up cuts the hop short), and shift / shiftFront (-1 or +1 on that frame) for the
// rear and front derailleurs.
// Easy pedalling's pace (Finn, 2026-12-21: "Make the flat pace like nice and high ... faster than the group for sure ... like
// 25 miles an hour"; it used to be full power). The pace is set for a rider with every share at 1 (AS_IT_CAME), and goes up with the legs: 42 km/h on the flat, or as near as all-day legs (never the
// reserve) get on loose ground,
// ease off up hills (1 - 5 x grade, to 0.35 of it, or what all-day legs manage if that is less) and let the bike roll downhill. How hard they push is kept on the bike (`b.cruise`, a proportional-integral hold,
// so it settles without hunting).
export const CRUISE = 42 / 3.6;
export function cruisePedal(b, dt, pace = CRUISE) {
  // Stronger or weaker legs (b.strength) keep a pace to match: on the flat the air takes most of it, uphill all of it goes into speed.
  const grade = Math.tan(b.pitch || 0), S = b.strength, dug = ((b.heavy ?? 1) - 1) / S.climb;
  const fit = (S.power * (b.heavy ?? 1) / (1 + dug)) ** (0.4 + 0.6 * Math.max(0, Math.min(1, grade / 0.08)));
  const want = pace * fit * (grade > 0 ? Math.max(0.35, 1 - 5 * grade) : 1);
  const short = want - Math.hypot(b.vx, b.vz);
  const top = Math.min(1, b.legsFull > 0 ? 0.98 * POWER * S.power * (b.heavy ?? 1) * (b.burst ?? 1) / b.legsFull : 1);   // never into the reserve: easy legs are all-day legs
  const held = b.cruise ?? 0.35, push = Math.min(top, held + 0.35 * short);
  if (push > 0 && push < top) b.cruise = Math.max(0, Math.min(1, held + 0.25 * short * dt));   // no wind-up while flat out or coasting
  else b.cruise = held;
  return Math.max(0, Math.min(1, push));
}

// Clipping a tree: slower than CLIP_V (m/s) it is only a bump; SQUARE is how square a hit stops being a clip (0.8: the bike's
// middle headed within the middle three fifths of what it can touch); CLIP_KEEP the share of the speed a brush gives back. All guesses.
export const CLIP_V = 3, SQUARE = 0.8;
const CLIP_KEEP = 0.9;
// The stick whipped: round its rim, or over to one side and straight across to the other. Gives the way, or 0. A plain push to the side is never one.
function whipped(b, st, ln, dt) {
  const on = Math.hypot(st, ln) > ROUND.rim, at = Math.atan2(st, -ln), d = on && b.roundOn ? Math.atan2(Math.sin(at - b.roundWas), Math.cos(at - b.roundWas)) : 0;
  b.roundOn = on; b.roundWas = at; if (!on || Math.abs(d) > ROUND.jump) b.roundMid = true;
  b.roundSwept = !on || Math.abs(d) > ROUND.jump ? 0 : d * b.roundSwept < 0 ? d : b.roundSwept + d;
  b.roundSwept = Math.sign(b.roundSwept) * Math.max(0, Math.abs(b.roundSwept) - ROUND.drain * dt);
  let way = Math.abs(b.roundSwept) > ROUND.sweep ? Math.sign(b.roundSwept) : 0;
  const side = Math.abs(st) > ROUND.wind ? Math.sign(st) : 0;
  if (!side) b.roundSince += dt;
  else if (side === b.roundSide && b.roundSince < ROUND.cross) { b.roundFor += dt + b.roundSince; b.roundSince = 0; }
  else { b.roundThrown = side === -b.roundSide && b.roundMid && b.roundSince < ROUND.cross && b.roundFor < ROUND.held; b.roundSide = side; b.roundFor = b.roundSince = 0; }
  if (b.roundThrown && (Math.abs(st) > ROUND.side || b.roundFor > 0.12)) { b.roundThrown = false; if (Math.abs(st) > ROUND.side) way = side; }
  if (side) b.roundMid = false;
  return way;
}

export function stepBike(b, input, dt, world) {
  // A gear the bike hasn't got (another bike under you, with fewer) is its last one. Left alone, the gearing was not a number, and nor then was anything else about the bike, for good.
  b.ring = Math.max(0, Math.min(b.ring, b.tune.rings.length - 1)); b.cog = Math.max(0, Math.min(b.cog, b.tune.cogs.length - 1));
  const laid = b.strength === LAID_WITH, F = laid ? LAID : LIVELY, K = laid ? LAID_FEEL : b.feel;
  // The walk button pressed with the front wheel up: the bars (below), and no foot down, however long it is held.
  const press = !!input.walk && !b.walkWas; b.walkWas = !!input.walk;
  if (!input.walk) b.barKey = false;
  const spinBars = press && F.play && barsFree(b); if (spinBars) b.barKey = true;
  if (b.barKey) input = { ...input, walk: 0 };
  if (b.grind) return slide(b, input, dt, world, HOP * Math.sqrt(b.strength.hop));   // sliding along a rail (grind.js), which is not riding
  // A stall: hopped onto a log or a rock with both brakes held, the bike stops there, a wheel (or its middle) on it, and
  // balances like a track stand: the stick holds it up. A hop pops off it (forwards; with the stick back, backwards into
  // fakie; with the stick held over, spinning), letting the brakes go rolls off, and tipped too far a foot goes down.
  if (b.stall) {
    const fb = Math.max(input.front || 0, input.brake || 0), rb = Math.max(input.rear || 0, input.brake || 0), st = input.steer || 0;
    b.stallT += dt;
    const wobble = 0.6 * Math.sin(1.9 * b.stallT) + 0.4 * Math.sin(3.3 * b.stallT + 1.3);
    b.stallRate += (5 * Math.sin(b.stallLean) + wobble + 7 * st - 2 * b.stallRate) * dt;
    b.stallLean += b.stallRate * dt;
    b.lean = b.stallLean;
    if (b.stallT >= 0.6 && b.stallT - dt < 0.6) b.trick = b.stall;
    const fell = Math.abs(b.stallLean) > 0.3;
    if (!(input.hop || fell || input.walk || fb < 0.3 && rb < 0.3)) { b.vx = b.vz = b.vy = 0; b.y = b.stallY; b.grounded = true; return; }
    b.stall = '';
    let off = input.hop ? 2.5 : fell ? 0 : 1;
    if (input.hop && (input.lean ?? (input.wheelie ? 1 : 0)) > 0.5) { b.heading += Math.PI; b.fakie = true; b.flip = Math.PI; b.fakieRun = 0; b.trick = 'Fakie drop!'; }
    if (fell) b.foot = Math.sign(b.stallLean);
    b.vx = Math.sin(b.heading) * off; b.vz = Math.cos(b.heading) * off;
  }
  // Fakie: landed backwards off a 180, or rolled back out of a stoppie, the bike rolls on tail first. To the physics the
  // heading is the way it rolls, so steering, grip, brakes and the camera carry on as they are; the bike is drawn turned
  // round (b.flip). The pedals do nothing rolling backwards, the steering is a little vaguer, and it lasts until the speed
  // runs out, a walk, a half cab (a 180 hopped out of it) or a turnout: the stick back and to one side swings the front round.
  // Rolled back down something, a wall run out of speed on or a hill, is riding fakie too, with every way out of it.
  if (F.play && !b.fakie && b.grounded && !b.tune.fixed && !input.walk && !b.looped && !(input.pedal > 0.1) && !(input.back > 0) && b.vx * Math.sin(b.heading) + b.vz * Math.cos(b.heading) < -ROLLBACK) {
    b.heading += Math.PI; b.fakie = true; b.flip = Math.PI; b.fakieRun = 0; b.pitch = -b.pitch; b.lean = -b.lean; b.camber = -(b.camber || 0); b.nose = b.noseRate = 0;
  }
  b.scuff = 0;
  if (b.leverHeld) {                                     // the lever that swung it round is still in the hand: not a grab at the brake till it has been let go
    const l = b.leverHeld; b.leverFor += dt;
    if (!(input[l] > 0.3)) b.leverHeld = ''; else input = { ...input, [l]: b.leverFor < SWING.hold ? 0 : Math.min(input[l], 0.5) };
  }
  const thumb = input.steer || 0, back0 = (input.lean ?? 0) > REVERSE.back;                        // where the stick is, whatever becomes of it below
  if (F.play && !b.fakie && !b.tune.fixed) {             // a skid 180
    const sp = Math.hypot(b.vx, b.vz), st = input.steer || 0;
    if (!b.round) {
      const ln = input.lean || 0, way = whipped(b, st, ln, dt);
      if (way) { b.roundWay = way; b.roundSoon = ROUND.soon; } else b.roundSoon -= dt;
      if (b.roundSoon > 0 && b.skid && b.grounded && !b.looped && !b.endo && !input.walk && !(b.rail > 0.3) && sp > ROUND.from) {
        b.roundSoon = b.roundSwept = b.roundSide = 0;
        if (-b.drift * b.roundWay > -ROUND.against) {    // the other way, it is a skid being caught. From here the heading is the way it slides, and the bike is drawn turned (b.flip), as in fakie
          b.round = b.roundWay; b.roundAt = -b.drift * b.round; b.roundRate = -(b.driftRate || 0) * b.round; b.heading = Math.atan2(b.vx, b.vz);
          b.drift = b.driftRate = b.landDrift = 0; b.skidWas = false;
        }
      }
    }
    if (b.round && (b.looped || input.walk || sp < 0.5 || !b.grounded && b.hopped)) {   // hopped on the way round: a spin, begun already. Stopped or fallen: it points where it got to
      b.heading -= b.round * b.roundAt; if (!b.grounded && b.hopped) { b.spun = Math.max(0, b.roundAt); b.spinWay = b.round; }
      b.flip = 0; b.round = 0;
    } else if (b.round) {
      const side = Math.abs(Math.sin(b.roundAt));
      b.roundRate += (ROUND.rate * (0.6 + 0.4 * side) * (0.55 + 0.45 * clamp01((Math.PI - b.roundAt) / ROUND.ease)) - b.roundRate) * Math.min(1, dt * 16);
      b.roundAt += b.roundRate * dt;
      b.heading -= b.round * ROUND.bend * b.roundRate * dt;
      const k = b.grounded ? Math.max(0, 1 - (ROUND.drag[0] + ROUND.drag[1] * side) * Math.min(1, sp / 4) * world.SURFACES[world.surfaceAt(b.x, b.z)].grip * G * dt / sp) : 1;
      b.vx = Math.sin(b.heading) * sp * k; b.vz = Math.cos(b.heading) * sp * k;
      b.flip = -b.round * b.roundAt; b.scuff = b.grounded ? -1 : 0;
      input = { ...input, pedal: 0, front: 0, rear: 0, brake: 0, skid: 0, lean: 0, wheelie: 0, back: 0, steer: 0 };
      if (b.roundAt > Math.PI && b.grounded) {
        b.roundOver = -b.round * (b.roundAt - Math.PI); b.roundOverRate = -b.round * b.roundRate;
        b.fakie = true; b.flip = Math.PI; b.fakieRun = -Math.hypot(b.vx, b.vz) * dt; b.fakieReady = false; b.spinWay = b.round; b.roundStick = Math.sign(thumb); b.revDone = back0; b.roundRest = ROUND.rest; b.round = 0; b.leverHeld = 'rear'; b.leverFor = SWING.hold - ROUND.free; if (!b.trick) b.trick = 'Skid 180!';
      }
    }
  } else if (b.round) b.round = 0;
  if (b.roundStick) { b.roundRest -= dt; if (thumb * b.roundStick > 0.4 && b.roundRest > 0) input = { ...input, steer: 0 }; else b.roundStick = 0; }   // the stick still over from the whip is not a turn
  if (b.fakie && F.play && b.grounded && !b.around && !b.looped && !input.walk) {   // the reverse manual, and popping round out of it
    const sp = Math.hypot(b.vx, b.vz), st = input.steer || 0, back = (input.lean ?? 0) > REVERSE.back, was = b.rev;
    if (!back0) b.revDone = false;
    if (b.rev || back && !b.revDone && sp > 2 && (b.fakieRun === 0 || (input.lean ?? 0) > 0.5 && Math.abs(st) < 0.35)) {
      if (!was) b.revFree = false;
      b.rev += dt; if (Math.abs(st) < 0.35) b.revFree = true;
      const goal = back ? REVERSE.up * clamp01((sp - 1) / 1.5) * clamp01(1 - (b.rev - REVERSE.last) / REVERSE.sink) : 0;
      b.wheelie += (goal - b.wheelie) * Math.min(1, dt * 11); b.wheelieRate = 0;
      if (was < REVERSE.named && b.rev >= REVERSE.named && back && !b.trick) b.trick = 'Reverse manual!';
      if (back && Math.abs(st) > 0.5 && sp > SWING.slow && b.rev > (b.revFree ? REVERSE.soon : REVERSE.wait)) { b.around = 'pop'; b.aroundWay = Math.sign(st); b.aroundAt = b.aroundRate = 0; b.rev = 0; }
      else if (goal < 0.02 && b.wheelie < 0.05) { b.rev = 0; b.revDone = back; }
    }
  } else if (!b.fakie || !b.grounded || b.looped) b.rev = 0;
  if (b.fakie && F.play && !b.leverHeld) {
    const sp = Math.hypot(b.vx, b.vz), st = input.steer || 0, fr = input.front || 0, re = input.rear || 0;
    if (!b.around && b.grounded && !b.looped && !input.walk && sp > SWING.slow && (fr > SWING.pull && re < 0.4 || re > SWING.pull && fr < 0.4)) {
      b.around = fr > re ? 'front' : 'rear'; b.aroundWay = Math.abs(st) > 0.2 ? Math.sign(st) : b.spinWay || 1; b.aroundAt = b.aroundRate = 0; b.rev = 0;
    }
    if (b.around && !b.grounded) {                       // off the ground on the way round: a spin, begun already (a half cab)
      b.heading -= b.aroundWay * b.aroundAt; b.spun = b.aroundAt; b.spinWay = b.aroundWay; b.flip = Math.PI; b.leverHeld = b.around === 'pop' ? '' : b.around; b.leverFor = 0; b.around = '';
    } else if (b.around) {
      const S = SWING[b.around], pull = b.around === 'pop' ? st * b.aroundWay > 0.3 ? 1 : 0 : clamp01((input[b.around] - 0.3) / 0.5), on = b.aroundAt > SWING.keep ? Math.max(0.75, pull) : pull, side = Math.sin(b.aroundAt);
      const goal = on > 0 ? S.rate * on * (0.35 + 0.65 * side) * Math.min(1.15, 0.7 + sp / 12) : -5 * b.aroundAt;
      b.aroundRate += (goal - b.aroundRate) * Math.min(1, dt * 14);
      b.aroundAt = Math.max(0, b.aroundAt + b.aroundRate * dt);
      b.heading -= b.aroundWay * S.bend * Math.max(0, b.aroundRate) * dt;
      const s0 = b.heading, k = Math.max(0, 1 - (S.drag[0] + S.drag[1] * side) * world.SURFACES[world.surfaceAt(b.x, b.z)].grip * G * dt / Math.max(sp, 0.5));
      b.vx = Math.sin(s0) * sp * k; b.vz = Math.cos(s0) * sp * k;
      b.scuff = b.around === 'front' && b.aroundAt > 0.05 ? 1 : 0;
      if (S.up) { b.wheelie = Math.max(b.wheelie, S.up * Math.min(1, b.aroundAt / 0.5) * Math.min(1, (Math.PI - b.aroundAt) / 0.5)); b.wheelieRate = 0; }
      if (b.aroundAt > Math.PI - 0.08) {
        const was = b.around; b.fakie = false; b.flip = 0; b.leverHeld = b.around === 'pop' ? '' : b.around; b.leverFor = 0; b.around = '';
        if (!b.trick) b.trick = was === 'pop' ? 'Pop around!' : S.up ? 'Half cab!' : 'J-turn!';
      } else if (!b.aroundAt && on === 0) b.around = '';
      input = { ...input, front: 0, rear: 0, brake: 0, skid: 0, steer: st * 0.4 };
    }
  } else if (!b.fakie) b.around = '';
  if (b.fakie) {
    const sp = Math.hypot(b.vx, b.vz), st = input.steer || 0;
    if (b.around && b.grounded && !b.looped && !input.walk && sp >= 0.8) { b.flip = b.aroundWay * (Math.PI - b.aroundAt); input = { ...input, pedal: 0, lean: 0, wheelie: 0 }; }
    else if (b.grounded && !b.rev && (input.lean ?? 0) > 0.5 && Math.abs(st) > 0.5) { b.fakie = false; b.flip = Math.sign(st) * Math.PI; if (!b.trick) b.trick = 'Fakie turnout!'; }
    else if (b.looped || b.grounded && (sp < 0.8 || input.walk)) { b.fakie = false; b.flip = b.around && b.aroundAt > Math.PI / 2 ? 0 : (b.heading += Math.PI, 0); b.around = ''; }
    else if (F.play && b.grounded && b.fakieReady && input.pedal > 0.6) {   // a fresh push on the pedals rides away: the front swings round by itself
      b.fakie = false; b.flip = (st ? Math.sign(st) : b.spinWay || 1) * Math.PI;
    } else {
      if (b.grounded && !(input.pedal > 0.2)) b.fakieReady = true;
      b.flip = Math.PI;
      if (b.grounded) { b.fakieRun += sp * dt; if (b.fakieRun >= FAKIE && b.fakieRun - sp * dt < FAKIE && !b.trick) b.trick = 'Fakie!'; }
      input = { ...input, pedal: 0, lean: 0, wheelie: 0, steer: b.grounded ? st * 0.7 : st, front: Math.min(input.front || 0, 0.55), brake: Math.min(input.brake || 0, 0.55) };
    }
  } else if (b.flip && !b.round) b.flip -= Math.sign(b.flip) * Math.min(Math.abs(b.flip), 9 * dt);   // swinging round out of it
  if (b.fakie && b.grounded && !b.around && (b.roundOver || b.roundOverRate)) {   // a skid 180 settling: a little past, and back
    b.roundOverRate -= (ROUND.settle[0] * b.roundOver + ROUND.settle[1] * b.roundOverRate) * dt; b.roundOver += b.roundOverRate * dt; b.flip = Math.PI + b.roundOver;
    if (Math.abs(b.roundOver) < 0.003 && Math.abs(b.roundOverRate) < 0.05) b.roundOver = b.roundOverRate = 0;
  } else b.roundOver = b.roundOverRate = 0;
  if (!b.fakie) b.fakieReady = false;
  b.fwdFor = (input.lean ?? 0) < -0.3 || input.over ? b.fwdFor + dt : 0;
  if (b.grounded) b.fwdFresh = b.fwdFor < FRESH;
  if (b.grounded && b.flipOver) b.flipOver = Math.abs(b.flipOver) < 0.01 ? 0 : b.flipOver * Math.exp(-9 * dt);   // what was left of a flip at the landing, settling
  let fx = Math.sin(b.heading), fz = Math.cos(b.heading);
  let vf = b.vx * fx + b.vz * fz;                      // speed along the bike
  b.surface = world.surfaceAt(b.x, b.z);
  const surf = world.SURFACES[b.surface], T = b.tune, ice = b.surface === 'ice', hard = b.surface === 'road' || b.surface === 'rock' || ice;   // slickrock grips like pavement
  // Wet trails: loose ground loses grip (knobby tyres shed the mud and keep more of it), pavement and
  // rock a little, and everything soft drags more; mud most of all.
  const wet = b.wet || 0;
  // A puddle under the bike (world.puddleAt, how full they are: b.puddles, set by the game): water to push
  // through, which drags more the faster the bike goes (the bow wave and the spray), and a slick bottom.
  // Frozen over (b.puddleIce, in deep winter) a puddle is a patch of ice instead: no drag, but glass unless the tyres are studded.
  const pudAt = b.grounded && world.puddleAt ? Math.max(b.puddles ? world.puddleAt(b.x, b.z) * b.puddles : 0, world.poolAt?.(b.x, b.z) || 0) : 0;      // or a pool in the slickrock (world.POOLS)
  const pud = b.puddleIce ? 0 : pudAt, icy = b.puddleIce ? Math.min(1, pudAt * 3) : 0;
  b.inPuddle = pud;
  // Snow (seasons.js; the game sets b.snow, 0 bare to 1 deep): on soft ground it drags like sand unless the
  // tyre is wide enough to float on it (T.snowFloat: a fat tyre does, a 2.1" one half sinks), and costs
  // some grip; on pavement and rock it is packed to a glaze that only studs bite into. A frozen pond is
  // glass without studs; with them it holds about like wet grass.
  const snow = ice ? 0 : b.snow || 0, studs = T.studs || 0;
  // Dry sand is the same trouble all year (Finn, 2026-12-21, Fat Tire Island: "territory that fat bikes would be good on"); snow lying
  // on it only counts where it is the deeper. A wide, soft tyre also hangs on to it better.
  const float = T.snowFloat ?? 0.3, sandy = b.surface === 'sand' ? 1 : 0;
  const sink = hard ? snow * 0.2 : 1.05 * Math.max(snow, 0.7 * sandy) * (1 - 0.9 * float);
  // Off the trail under the trees (Finn, 2026-12-21: trails with "clearer boundaries ... but some bikes should be able to ride out"):
  // leaf litter, sticks and hidden roots. A crawl is no trouble; at speed it shakes the bike down, and a thin hard tyre far more than
  // a fat soft one (T.soft), so a trail is the fast way through the woods and a fat-tyred bike can still roam. A little less grip too.
  const floor = b.surface === 'grass' && b.grounded && world.woodsAt?.(b.x, b.z) ? 1 : 0, vNow = Math.hypot(b.vx, b.vz);
  b.offTrail = floor;
  const roll = (surf.roll + sink) * (hard ? T.rollHard : T.rollLoose) * (1 + wet * (b.surface === 'mud' || b.surface === 'grass' ? 0.5 : hard ? 0 : 0.2))
    + floor * (0.15 + FLOOR * vNow * vNow) * (T.soft ?? 1) ** 2;
  const grip = (1 - 0.12 * floor) * (1 + 0.3 * sandy * float) * surf.grip * (hard ? T.gripHard : T.gripLoose) * (1 - wet * (hard ? 0.15 : 0.38 - 0.2 * (T.knob ?? 0.8)))
    * (1 - snow * (hard ? 0.6 * (1 - 0.85 * studs) : 0.3 * (1 - 0.4 * studs))) * (ice ? 1 + 3.5 * studs : 1) * (1 - 0.25 * pud) * (1 - 0.75 * icy * (1 - 0.85 * studs));
  const brakeMax = T.brake * (1 - wet * (T.wetBrake ?? 0));   // rim brakes lose bite in the wet
  // Light and heavy (2026-12-20): tyres hold by the weight on them. Through a dip the bike is pressed into the ground and
  // the tyres hook up; over a crest it goes light and they let go. b.load is that weight against standing still (from the
  // speed and the ground's curve along the bike, eased so a crease in the ground is not a jolt), and `weight` what it does
  // to turning, braking and drive: seven tenths of it, never less than half or more than a third extra.
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const bendAt = (world.height(b.x + fx * 1.5, b.z + fz * 1.5) - 2 * world.height(b.x, b.z) + world.height(b.x - fx * 1.5, b.z - fz * 1.5)) / 2.25;
  b.load = (b.load ?? 1) + ((b.grounded ? clamp(1 + vf * vf * bendAt / G, 0.3, 1.7) : 1) - (b.load ?? 1)) * Math.min(1, dt * 10);
  const weight = clamp(1 + 0.7 * (b.load - 1), 0.5, 1.35), stopMax = Math.min(brakeMax, grip * G * weight);

  // Two brakes. The front does most of the stopping; the rear is half as strong and locks into a
  // skid when pulled all the way. input.brake pulls both, the rear gently.
  // A brakeless fixed gear (Finn, 2026-12-19): the rear brake input (R2, X) pushes the pedals and the front brake input (L2, C,
  // or both brakes) pushes back on them. Pushed back hard, the rider locks the legs and the back wheel skids, but only with the
  // pedals level: pulled with them up and down, the cranks come round to level first, then it locks.
  let pushBack = 0;
  if (T.fixed && T.brakeless) {
    pushBack = Math.max(input.front || 0, input.brake || 0, input.skid ? 1 : 0);
    input = { ...input, pedal: Math.max(input.pedal || 0, input.rear || 0), front: 0, rear: 0, brake: 0, skid: 0 };
  }
  // A coaster brake is the back brake, in the hub: the feet push back, so they can't pedal while they do. With no hand brakes both levers ask for it.
  if (T.coaster) {
    const kick = Math.max(input.rear || 0, 0.6 * (input.brake || 0), T.brakeless ? Math.max(input.front || 0, input.brake || 0) : 0);
    input = { ...input, rear: kick, front: T.brakeless ? 0 : input.front, brake: T.brakeless ? 0 : input.brake, pedal: kick > 0.1 ? 0 : input.pedal };
  }
  const front = Math.max(input.front || 0, input.brake || 0), rear = Math.max(input.rear || 0, 0.6 * (input.brake || 0));
  // Downhill the rider's weight moves onto the front wheel: the rear brake stops less and the rear wheel
  // locks with a lighter pull (at about 60% on a 15% descent). Uphill it is the other way round.
  const rearLoad = Math.max(0.35, Math.min(1.4, 1 + 2.5 * b.pitch));
  b.skidLock = pushBack > 0.9 && b.grounded && (b.skidLock || Math.abs(Math.cos(b.crank)) < 0.26);   // level: within 15 degrees
  b.skidWait = pushBack > 0.9 && !b.skidLock && b.grounded;          // for the HUD: waiting for the pedals to come level
  const heat = b.hubHeat ?? 0, lockAt = T.coaster ? 0.78 + 0.16 * heat : 0.9;   // a leg locks a wheel sooner than a finger does, but not a hub cooked on a long descent
  const locked = T.brakeless && T.fixed ? b.skidLock : (!!input.skid || rear > lockAt || (input.rear || 0) > lockAt * Math.min(1, rearLoad)) && b.grounded;
  b.skid = locked && vf > 0.5;                         // rear wheel locked and sliding, forwards: stepped or rolling backwards it only stops (taken for a skid, that was one 180 degrees crossed up, and it flung the bike round)
  // A locked wheel does not brake like a turning one: it slides (the skid's own drag, below), and that stops the bike
  // more slowly than the brake held just short of locking.
  // How a lever bites (Finn, 2026-12-20: "the brakes don't really work well enough ... front brake modulation should work
  // a little better"): the first half of the pull gives five eighths of the brake, and the rest comes in more gently toward
  // the end, so a light squeeze checks the speed and the last of the travel is fine control. The back brake, short of
  // locking, is worth six tenths of the front.
  const bite = x => x * (1.5 - 0.5 * x), frontBite = bite(Math.min(1, front));
  const braking = Math.min(1, frontBite + (b.skid || T.coaster ? 0 : 0.6 * bite(Math.min(1, rear)) * rearLoad));
  // The front tyre skidding, down a hill (PLOUGH). A lever that can't reach the tyre's limit (wet rims, a weak brake on rock) doesn't lock the wheel, and only brakes as hard as it can.
  const locks = F.play && !b.fakie && b.grounded && !b.looped && !input.walk && front > PLOUGH.pull && b.pitch < -PLOUGH.steep && vf > (b.plough ? PLOUGH.until : PLOUGH.from) && !b.endo && !b.noseFwd && !(b.rail > 0.3) && frontBite * brakeMax > 0.6 * grip * G * weight;
  b.plough = locks ? Math.min(1, b.plough + dt * 12) : 0;
  if (locks) { b.scuff = 1; b.braced = true; } else if (front < 0.5) b.braced = false;
  if (b.braced) input = { ...input, pedal: 0 };          // the stick is often still forward from pedalling as the lever goes in: nobody pedals against a locked front wheel
  const frontSkid = locks ? b.plough * Math.max(0, Math.min(PLOUGH.most * brakeMax, (PLOUGH.drag + PLOUGH.more * clamp01((-b.pitch - PLOUGH.steep) / (PLOUGH.full - PLOUGH.steep))) * grip * G * weight) - frontBite * stopMax) : 0;   // m/s², over what the brake alone does
  b.frontEdge = b.plough ? 1 : b.grounded ? clamp((frontBite * brakeMax / (grip * G * weight) - 0.85) / 0.15, 0, 1) : 0;   // how near the front tyre's limit the lever is: only reported (main.js pulses the lever)
  // What the coaster brake does, m/s²: about what a back hand brake would, and hardly less in the wet. All of it goes into one small hub: held down a long steep
  // hill it is hot in half a minute, worth half as much, and it takes a minute or two of riding to cool (guesses; the first downhill racers' really did smoke).
  const coast = T.coaster && b.grounded && !b.skid ? Math.min(COASTER * (1 - 0.05 * wet) * (1 - 0.55 * heat), 0.55 * grip * G * weight) * bite(Math.min(1, rear)) * rearLoad : 0;
  if (T.coaster) b.hubHeat = clamp(heat + (coast * Math.abs(vf) / 450 - heat * (0.5 + Math.abs(vf) / 10) / 60) * dt, 0, 1);
  const asked = input.pedal;                           // what the rider wants, even if the wheel is locked
  if (locked) input = { ...input, pedal: 0 };          // a locked wheel can't be pedalled: the legs stop
  b.pedalling = input.pedal > 0.1;                     // for the animation and the sound

  // Steering lock shrinks with speed so full lock always asks for the same cornering force.
  // Gears. A change takes shiftTime, during which the legs soft-pedal. Shifting by hand turns the
  // automatic off; the automatic works the back first and only reaches for the front derailleur at
  // either end of the cogs, the way a rider does.
  // On a small back wheel (T.radius) every gear is that much easier: its rings count for less.
  const R = T.radius ? T.rings.map(r => r * T.radius / WHEEL) : T.rings, C = T.cogs, change = (front, by) => {
    const was = front ? b.ring : b.cog, now = Math.max(0, Math.min((front ? R : C).length - 1, was + by));
    if (now === was) return;
    if (front) b.ring = now; else b.cog = now;
    b.shifting = T.shiftTime * (front ? 1.6 : 1);
    b.shifts++;
    b.shiftedFront = front;
    b.trim = !front && T.byFeel ? T.byFeel * (0.25 + 0.35 * Math.abs(Math.sin(b.shifts * 2.4))) : front ? b.trim : 0;   // found by feel, so a little past it at first
    b.shiftedUp = by > 0;                               // to a harder gear: a smaller cog, or a bigger ring (for the sound)
  };
  // The chain only moves across while the cranks turn: a shift finishes sooner at a brisk cadence,
  // drags when soft-pedalling and all but waits while coasting.
  const cadence = input.pedal > 0.1 ? Math.max(1.5, Math.min(16, Math.abs(vf) / WHEEL / b.ratio)) : 0;   // crank speed, rad/s
  // A fixed cog is screwed to the back wheel: the cranks turn whenever it does, forwards or backwards, pedalled or not.
  // Locked in a skid, or with the chain off, they stop.
  const fixedTurn = T.fixed && !locked && !b.dropped && !T.snapped ? vf / WHEEL / b.ratio : 0;
  b.crank += (b.fakie ? -Math.abs(vf) / WHEEL / b.ratio : T.fixed ? fixedTurn : cadence) * dt;   // rolling backwards, the wheel winds the cranks back
  b.cranksTurning = !!cadence || Math.abs(fixedTurn) > 1;
  b.dropped = Math.max(0, b.dropped - dt);
  if (b.shifting > 0) {
    b.shifting = Math.max(0, b.shifting - dt * (T.hubGears && !b.shiftedFront ? 1 : cadence ? Math.max(0.5, Math.min(1.6, cadence / 8)) : 0.12));
    if (b.shifting === 0) b.shiftsDone++;
  }
  // A hop happens the moment the button goes down. Letting go while still rising cuts it short,
  // so a tap is a small hop and a held press a full one.
  // The tyres give a little back (Finn, 2026-12-22: "fun and bouncy"): hopped while they are still squashed from a landing or a rock
  // (b.stored, gone in a third of a second), the pop is higher, more on a fat soft tyre (T.give) than a narrow hard one.
  b.stored = Math.max(0, (b.stored || 0) - 3 * dt);
  const S = b.strength, power1 = POWER * S.power, push1 = PUSH * S.torque, surge1 = SURGE * S.sprint, spring = Math.sqrt(S.hop);   // this rider's (hop is a height, so the speed off the ground is its root)
  const late = F.play && !b.grounded && !b.hopped && b.aloft < LATE && b.vy > -1.5 && !b.stall;   // just off the lip: still in time
  const noseHop = F.play && b.endo && b.grounded && input.hop && Math.hypot(b.vx, b.vz) < NOLLIE.from;
  const nollie = F.play && input.hop && b.grounded && !noseHop && !b.fakie && !b.round && !b.looped && !input.walk && Math.hypot(b.vx, b.vz) >= NOLLIE.from && (b.nose > NOLLIE.up || front > NOLLIE.brake && rear < 0.3);
  const hop = (noseHop ? ENDO.hop : nollie ? NOLLIE.hop : 1) * (input.hop && (b.grounded || late) ? HOP * (T.tow ? 0.84 : 1) * spring * (F.play && b.pump > 0 ? PRELOAD : 1) * (1 + (0.04 + 0.12 * (T.give ?? 0)) * Math.min(1, b.stored)) : 0);
  if (noseHop) { b.noseHop = true; b.noseHops++; b.vx *= 0.4; b.vz *= 0.4; }
  if (nollie) { b.nollie = b.nose > NOLLIE.named ? 2 : 1; b.fwdFresh = false; }   // 2: off the front wheel for all to see, and counted
  if (b.hopping && !input.hopHeld && !b.grounded && b.vy > 0 && !b.noseHop && !b.nollie) { b.vy *= 0.5; b.hopping = false; }
  // A derailleur only moves the chain while it is moving. Click the shifter while coasting and the cable
  // is wound on but nothing happens; the shift comes with the next turn of the cranks, as on a real bike.
  // (On a controller the front shifts are on the d-pad, under the thumb that pedals with the stick.)
  // Off the ground there is no gear to change: the bumpers turn the bike instead, the right one a barspin, the left one a tailwhip, where there is the air for it.
  // One not learned yet (b.shut) leaves the bumper what it is on the ground, a gear.
  // Pressed in the very frame of the hop, the bumper waits for the wheels to leave: it is for the air, not a gear (2027-01-01).
  if (F.play && input.shift && b.grounded && (hop || b.hopping && b.vy > 0)) { b.shiftWait = input.shift; b.shiftIn = 0.1; }
  if (b.shiftWait) {
    input = { ...input, shift: 0 }; b.shiftIn -= dt;
    if (!b.grounded || b.shiftIn <= 0) { input.shift = b.shiftWait; b.shiftWait = 0; }
  }
  if (F.play && input.shift && !b.shut?.[input.shift > 0 ? 'bar' : 'tail'] && !b.grounded && (b.hopped || b.aloft > 0.25) && !b.looped) {
    const kind = input.shift > 0 ? 'bar' : 'tail', time = kind === 'bar' ? BAR_TIME : TAIL_TIME;
    if (b.twirl) b.twirlNext = kind;
    else if (!(T.tow && kind === 'tail') && airFor(b, time, world)) { b.twirl = kind; b.twirlAt = b.barFloor = 0; b.twirlWay = Math.sign(input.steer || 0) || 1; }
    if (b.twirl) input = { ...input, shift: 0 };
  }
  // In a wheelie or a manual too (Finn, 2027-01-01: "You should be able to bar spin by tapping R1 when you wheelie"; then, having ridden it, "you can't shift when you're doing the wheelie. So maybe a different button"): Triangle, the hands-off button of the air. The front wheel is off the ground, so the bars are free to go round.
  // The front never drops below where it was (barFloor) till they are back in the hands. Pressed again while they turn is one more. The bumpers are gears.
  if (b.twirl && b.grounded && (b.wheelie < 0.05 || b.looped || input.walk)) { b.twirl = b.twirlNext = ''; b.twirlAt = b.bars = 0; }   // set down somewhere else, thrown off or stepped off
  if (spinBars) {
    if (b.twirl) { if (!b.bars) b.twirlNext = 'bar'; }
    else { b.twirl = 'bar'; b.twirlAt = 0; b.twirlWay = Math.sign(input.steer || 0) || 1; b.barFloor = Math.min(b.wheelie, 0.3); }
  }
  if (input.shift || input.shiftFront) {
    b.auto = false;
    // Stopped, the lever goes one click from the gear you are in, front and rear, and the first pedal stroke brings the chain over
    // (Finn, 2026-12-27: "you should be able to shift like just one left or right on your front and rear derailleur when you're not
    // moving. And then when you start pedaling, it shifts into that"). More that were clicked while rolling to a stop still count.
    const still = !cadence && Math.hypot(b.vx, b.vz) < STILL, wind = (q, by, at, n) => { const most = still ? Math.max(1, Math.abs(q)) : n; return Math.max(-most, -at, Math.min(most, n - 1 - at, q + by)); };
    if (input.shift && T.hubGears) { change(false, input.shift); if (b.shifting) b.shifting *= b.stand && cadence ? 2.5 : 1; }   // gears in the hub change whenever you like, but wait for you to ease off if you are stamping
    else if (input.shift) b.queued.rear = wind(b.queued.rear, input.shift, b.cog, C.length);
    else b.queued.front = wind(b.queued.front, input.shiftFront, b.ring, R.length);
    if (!cadence && !(T.hubGears && !input.shiftFront)) b.missed++;                          // the lever clicks; the chain waits
  }
  // A friction lever has no clicks to stop at (Finn, 2026-12-28: "Yes, please add all those", of finding the gear by feel): hold the button and it keeps going, the chain
  // climbing or dropping cog after cog till you let go. Then the thumb settles it: for half a second or so of pedaling the chain rustles and wastes a little. Guesses.
  if (T.byFeel) {
    const way = b.grounded && !b.twirl ? input.shiftHeld || 0 : 0;
    if (input.shift) { b.sweep = -SWEEP.wait; b.sweepWay = Math.sign(input.shift); }
    else if (!way || way !== b.sweepWay) b.sweepWay = 0;
    else if (cadence && (b.sweep += dt) >= 0) { b.sweep = -SWEEP.each; if (b.cog + way >= 0 && b.cog + way < C.length) b.queued.rear = way; }
    if (b.trim && cadence && !b.shifting) b.trim = Math.max(0, b.trim - dt);
  }
  if (cadence && (b.queued.rear || b.queued.front)) {
    if (b.queued.front) change(true, b.queued.front);
    if (b.queued.rear) change(false, b.queued.rear);
    b.queued.rear = b.queued.front = 0;
  }
  // Stalled in too hard a gear: the rider drops down two cogs at a time (then a chainring) until the
  // gear is one the bike can pull away in, whoever is doing the shifting. Then the gear is left alone.
  // (2026-12-20, Finn: "getting up to speed a little bit faster from a standstill ... you get stuck and you have to shift down a
  // bunch"): it takes a fifth of a second, and goes straight to the first gear whose shove gets the bike moving on this slope.
  const moves = ratio => push1 * lugged(0, ratio, F.lug) * (1 + 0.5 * b.stand) * (1 + SHOVE) / ratio - G * Math.sin(b.pitch) >= 3.5;
  b.stalled = cadence && vf < 2 && !moves(b.ratio) ? b.stalled + dt : 0;
  if (b.stalled > 0.2 && b.shifting === 0 && b.ratio > 1.3 && (b.cog > 0 || b.ring > 0)) {
    let k = b.cog;
    while (k > 0 && !moves(R[b.ring] / C[k])) k--;     // across the cogs in one sweep of the lever, then a chainring
    change(b.cog === 0, b.cog === 0 ? -1 : k - b.cog); b.stalled = 0;
  }
  // What a gear lets the legs put down at this speed, W/kg: the same limits as the drive below. Too hard a gear caps
  // the push (PUSH / ratio), too easy a one loses power past SPIN (spun) and gives nothing once spun out.
  // It follows the climb over half a second or so, so a lump in the trail is not a hill.
  b.heavy = (b.heavy ?? 1) + ((b.grounded ? heavyLegs(Math.max(0, G * Math.sin(b.pitch)) + roll, S.climb) : 1) - (b.heavy ?? 1)) * Math.min(1, dt * 2);
  const vGo = Math.max(vf, 0.3), fullW = b.heavy * (power1 + surge1 * Math.min(1, b.reserve / (RESERVE * 0.3))) * (1 + 0.15 * b.stand);
  const can = (ratio, v = vGo) => v < ratio * SPIN * 1.5 ? Math.min(fullW * spun(v, ratio), push1 * lugged(v, ratio, F.lug) * (1 + 0.5 * b.stand) * (1 + SHOVE * Math.max(0, 1 - v / 3)) / ratio * v) : 0;
  if (b.auto && b.shifting === 0 && cadence) {
    // A shift soft-pedals for a moment, and in heavy going the bike slows while it does: a harder gear has to be the better one at
    // the speed that leaves, or the automatic hunts up and down on a climb.
    const vAfter = Math.max(0.3, vGo - 0.8 * T.shiftTime * (Math.max(0, G * Math.sin(b.pitch)) + roll)), harder = r => can(r, vAfter) > can(now, vAfter) * 1.04 + 1e-9 || (can(now) === 0 && r > now);
    // The automatic moves to a neighbouring gear only when it gives the legs at least 4% more to push with, so it
    // never hunts: each shift soft-pedals for a moment, and in mud that can cost more than the gear gains.
    const now = R[b.ring] / C[b.cog], last = C.length - 1, better = r => can(r) > can(now) * 1.04 + 1e-9 || (can(now) === 0 && r > now);   // spun out: any harder gear is a step on the way
    // After a front shift the back moves to match in the same motion, as a rider double-shifts: to the cog that
    // gives most, the cranks nearest 90% of SPIN among equals.
    const score = (r, c) => can(r / c) - 0.01 * Math.abs(vGo / (r / c * SPIN) - 0.9);
    const match = () => { let k = 0; C.forEach((c, i) => { if (score(R[b.ring], c) > score(R[b.ring], C[k])) k = i; }); b.cog = k; };
    if (b.cog < last && harder(R[b.ring] / C[b.cog + 1])) change(false, 1);
    else if (b.cog >= last - 1 && b.ring < R.length - 1 && harder(R[b.ring + 1] / C[b.cog])) { change(true, 1); match(); }
    else if (b.cog > 0 && better(R[b.ring] / C[b.cog - 1])) change(false, -1);
    else if (b.cog === 0 && b.ring > 0 && better(R[b.ring - 1] / C[b.cog])) { change(true, -1); match(); }
  }
  b.ratio = R[b.ring] / C[b.cog];
  // The power bar on the HUD (nothing here reads it back): this gear against the bestW on the bike, 0 to 1, and the cadence.
  let bestW = 0;
  for (const r of R) for (const c of C) bestW = Math.max(bestW, can(r / c));
  b.gearPower = bestW > 0 ? can(b.ratio) / bestW : 0;
  b.rpm = Math.max(vf, 0) / WHEEL / b.ratio * 60 / (2 * Math.PI);
  // Walk at speed and the rider puts a foot down instead: a dab, which drags speed off and catches a
  // slide. Below a jog it is getting off and walking.
  const dab = !!input.walk && b.grounded && Math.abs(vf) > 2.5 && !b.walking;
  b.dab = dab;
  const walking = !!input.walk && b.grounded && !dab;
  b.walking = walking;
  // Carrying: walking, a press of stand swings the bike up onto the shoulder, and another puts it back down.
  // Getting back on (letting go of walk) puts it down too.
  if (walking) { if (input.stand && !b.standWas) b.carry = !b.carry; } else b.carry = false;
  b.stand = input.stand || walking ? 1 : 0;
  // A dropper post: off the saddle and not pedalling, or in the air, it goes down out of the way, and it is back up when you sit. With it down the bike moves more freely
  // under you: a little more grip leaned over, more to push with over the rollers, softer legs. All of it small, and a guess.
  if (T.drop) { const goal = !walking && (b.stand || !b.grounded) && !((input.pedal || 0) > 0.3 && b.grounded) ? 1 : 0; b.seatDown = goal > b.seatDown ? Math.min(1, b.seatDown + dt * T.dropQuick) : Math.max(0, b.seatDown - dt * T.dropQuick * 0.8); } else b.seatDown = 0;
  const low = b.seatDown * (T.drop || 0) / 0.15;
  b.looped = Math.max(0, b.looped - dt);

  // Wheelie: there is a balance point, about 45 degrees up. Below it the front wants to drop; past
  // it the bike wants to go over backwards. Pedalling with the weight back lifts the front, the
  // rear brake brings it down, and leaning trims it. Too far and the rider loops out off the back.
  const lean = input.lean ?? (input.wheelie ? 1 : 0);
  // A manual: coasting, the rider shoves the bike forward and hangs the hips back, and the front comes
  // up with no pedalling. Its balance point is lower (about 25 degrees, held by how far back the rider
  // leans), bumps knock it about, and it dies as the speed bleeds away.
  // (Not learned yet, in Story mode: b.shut, year/pace.js. The front then stays down, and one still up when the pedals stop comes down.)
  b.manual = b.grounded && !input.pedal && (b.wheelie > 0 || (lean > 0.5 && vf > 2.5 && !b.nose && !b.shut?.man));
  if (b.manual) {
    const target = (b.shut?.man ? 0 : 0.45) * Math.max(0, lean) * T.lift * Math.max(0, Math.min(1, (vf - 1.5) / 2));
    const push = 30 * (target - b.wheelie) - 7 * b.wheelieRate - rear * 14;
    b.wheelieRate += push * dt;
    b.wheelie = Math.max(0, b.wheelie + b.wheelieRate * dt);
    if (b.wheelie === 0) b.wheelieRate = 0;
  } else if (b.grounded && (b.wheelie > 0 || (lean > 0.3 && input.pedal && (vf > 0.3 || b.hit > 0)))) {   // from a crawl too, or stopped against a log or rock (b.hit): hold the pedals and pull back
    const off = b.wheelie - 0.8;        // the pull away from the balance point is gentle near it and strong far from it
    const push = Math.max(-3.5, off * Math.abs(off) * 12) + (lean > 0.3 ? input.pedal * 6 * lean * T.lift : 0) + lean * 1.2 - rear * 14 - b.wheelieRate * 2.5;
    b.wheelieRate += push * dt;
    b.wheelie = Math.max(0, b.wheelie + b.wheelieRate * dt);
    if (b.wheelie === 0) b.wheelieRate = 0;
  } else if (!b.grounded) { b.wheelieRate = 0; b.wheelie = Math.max(0, b.wheelie - dt); }
  if (b.twirl && b.barFloor && !b.hopped) {             // a barspin with the front up, also where a bump has the back wheel off the ground for a moment
    const held = Math.max(b.barFloor, Math.min(BAR_MOST, b.wheelie));
    if (held !== b.wheelie) { b.wheelie = held; b.wheelieRate = 0; }
  }
  if (b.twirl && b.grounded) {
    b.twirlAt += dt / BAR_TIME;
    if (b.twirlAt >= 1) {
      b.bars++; b.twirlAt = 0; b.twirl = b.twirlNext; b.twirlNext = '';
      if (!b.twirl) { if (b.trick) b.combo = [...b.combo, b.trick]; b.trick = b.bars > 1 ? 'Double barspin!' : 'Barspin!'; b.bars = 0; }
    }
  }
  if (b.wheelie > 1.25) { b.wheelie = b.wheelieRate = 0; b.looped = 1.5; b.crash = 'looped out!'; b.vx *= 0.4; b.vz *= 0.4; vf *= 0.4; }
  // Grabbing a fistful of front brake on a steep descent sends the maps' own rider over the bars. Whoever plays skids the front tyre instead (PLOUGH).
  if (!F.play && front > 0.95 && b.pitch < -0.22 && vf > 5 && b.grounded && !b.looped) { b.looped = 1.5; b.crash = 'over the bars!'; b.vx *= 0.3; b.vz *= 0.3; vf *= 0.3; }
  // A stoppie (endo): hard on the front brake, the bike pitches up onto its front wheel once the
  // braking outweighs the rider's weight behind the front axle (about 0.6 g; less on a short bike, more
  // downhill). Leaning forward (the stick pushed past full pedal) tips it further. Held up after the bike
  // stops, steering pivots it round on the front wheel: a nose-pivot. Too far and it's over the bars.
  if (b.grounded && !walking && !b.wheelie) {
    const decel = frontBite * stopMax, tip = G * 0.62 * T.wheelbase / 1.1 * (1 + 2 * Math.min(0, b.pitch));
    const poise = F.play && !b.fakie && b.nose > (b.endo ? 0.04 : ENDO.from) && rear < 0.3;   // up, and not being set down with the back brake
    const caught = poise && front > ENDO.lever;
    const holding = caught || front > 0.6 && (vf > 0.5 || b.nose > 0.08);
    const forward = Math.max(0, -lean, front > 0.9 && rear < 0.1 ? 0.7 : 0);   // the front brake alone, pulled hard, is the rider asking for it
    // A nose manual: the back wheel already up (out of a stoppie, or landed front wheel first) and the weight kept forward
    // with the brake let go, the bike rolls on on its front wheel until the rider eases back or the speed runs out.
    // Forward is also how the stick pedals: it asks for the nose only pushed while the lever is in. Held all through the braking, or pushed once it is let go, it is somebody riding on.
    if (front > ENDO.lever) { if (lean > -0.3) { b.noseArm = true; b.noseFwd = false; } else if (b.noseArm) b.noseFwd = true; }
    else { b.noseArm = false; if (lean > -0.3 && vf >= ENDO.slowly || b.nose < 0.03) b.noseFwd = false; }
    const balanced = poise && !holding && vf < ENDO.slowly && (b.noseFwd ? lean < 0.3 && (lean < -0.3 || Math.abs(input.steer || 0) > 0.4) : Math.abs(lean) < 0.3 && Math.abs(input.steer || 0) > 0.4) && b.noseStill < ENDO.perch;
    b.noseStill = b.nose > 0.05 && !holding && vf < 0.6 ? b.noseStill + dt : 0;
    const rolling = !holding && b.nose > 0.08 && lean < -0.3 && vf > 1.5 && (!F.play || b.noseFwd);
    b.noseRun = rolling ? b.noseRun + vf * dt : 0;
    if (rolling && b.noseRun >= NOSE && b.noseRun - vf * dt < NOSE) b.trick = 'Nose manual!';
    const calm = b.plough || b.braced && !b.endo && !b.noseFwd && Math.abs(input.steer || 0) < 0.4;   // a front skid ends with both wheels down; the stick to a side or pushed forward brings the back up, for a nose pivot
    const target = calm ? PLOUGH.dip : holding ? Math.min(F.play ? ENDO.most : 0.75, Math.max(caught ? ENDO.up : 0, Math.max(0, (decel - tip) / 6) + (vf < 0.5 ? b.nose * (1 - 0.8 * dt) : 0) + forward * 0.4))
      : balanced ? ENDO.roll : rolling ? F.play ? ENDO.roll * Math.min(1, -1.5 * lean) : 0.3 * Math.min(1, -lean) * Math.min(1, (vf - 1) / 2) : 0;
    b.noseRate += (40 * (target - b.nose) - 9 * b.noseRate) * dt;
    b.nose = Math.max(0, b.nose + b.noseRate * dt);
    if (b.nose === 0) b.noseRate = Math.max(0, b.noseRate);
    if (b.nose > 0.85 && !b.looped) { b.looped = 1.5; b.crash = 'over the bars!'; b.nose = b.noseRate = 0; b.vx *= 0.3; b.vz *= 0.3; vf *= 0.3; }
    // Rollback: up on the front wheel at a stop, the brake let go and the weight thrown back, the back wheel drops
    // and the bike rolls away backwards.
    if (b.nose > 0.15 && vf < 1 && front < (F.play ? ENDO.lever : 0.3) && lean > 0.5 && !b.fakie && Math.abs(b.noseSpin) < 1) {
      b.heading += Math.PI; fx = -fx; fz = -fz; vf = 2.4; b.vx = fx * vf; b.vz = fz * vf;
      b.fakie = true; b.flip = Math.PI; b.fakieRun = 0; b.trick = 'Rollback!';
    }
    const wasEndo = b.endo;
    b.endo = poise && !b.looped && !b.fakie && !b.skid && !(b.rail > 0.3) && (holding || rolling || balanced || Math.abs(b.noseSpin) > 0.3);
    if (b.endo && !wasEndo) { b.noseSpin = -(b.turning || 0); b.pivotFrom = null; }   // the corner it was already turning goes on
  } else if (b.noseHop && !b.grounded) { b.nose += (ENDO.up - b.nose) * Math.min(1, dt * 8); b.noseRate = 0; }
  else { b.nose = Math.max(0, b.nose - dt * 3); b.noseRate = 0; b.endo = false; }
  if (!b.endo) b.noseSpin = 0;

  // Steering is leaning. The stick (or key) asks for a lean; the rider tips the bike over at no more
  // than ROLL rad/s (faster on a quick-handling frame), and the lean sets the turn: tan(lean) = sideways
  // g. So a turn builds over a third of a second instead of snapping, a tap is a gentle correction,
  // and a quick flick the other way is a real change of direction. At low speed the steering lock
  // limits the turn instead (asking for less lean), and the rider asks for little more than the tyres
  // on this surface can hold, so overcooking a corner on grass gives a slide, not a spin.
  const v = Math.abs(vf), WB = T.wheelbase, LOCK = Math.tan(0.6);
  // A berm (a bike park's banked turn) holds the bike in: leaning into a turn whose outside is built up, the
  // bank carries part of the load the tyres would, so the turn can be tighter and faster, (grip + bank) / (1 - grip x bank)
  // as on any banked track. Off the berms nothing changes.
  const hold0 = grip * K.grip;
  let bermGrip = hold0, banked = false;
  if (world.bermLift && input.steer && b.grounded && world.bermLift(b.x, b.z) > 0.05) {
    const rx = -Math.cos(b.heading) * 0.5, rz = Math.sin(b.heading) * 0.5;   // half a metre to the right
    const bank = (world.height(b.x - rx, b.z - rz) - world.height(b.x + rx, b.z + rz)) * Math.sign(input.steer);   // outside up: positive
    if (bank > 0) banked = true, bermGrip = Math.min(2.2, (hold0 + bank) / Math.max(0.3, 1 - hold0 * bank));
  }
  // Committed to the corner: the stick well over, the same way, for a moment (see COMMIT_AT).
  const st0 = input.steer || 0, sideNow = Math.abs(st0) > 0.7 ? Math.sign(st0) : 0;
  b.over = sideNow && sideNow === b.overSide && b.grounded ? (b.over || 0) + dt : 0;
  b.overSide = sideNow;
  const commit = b.commit = clamp((b.over - COMMIT_AT) / COMMIT_IN, 0, 1) * clamp((Math.abs(st0) - 0.7) / 0.25, 0, 1);
  const into = F.play && b.grounded && !b.fakie && v > 2 ? clamp01((Math.abs(st0) - HOOK.from) / (HOOK.full - HOOK.from)) * Math.min(1, (v - 2) / 2) : 0;
  if (Math.sign(st0) !== b.hookSide) { b.hookSide = Math.sign(st0); b.hook = 0; }
  b.hook += (into - b.hook) * Math.min(1, dt * (into > b.hook ? HOOK.in : HOOK.out));
  const hooked = ([part, all]) => b.hook * (part + (all - part) * commit) * (1 - (b.rail || 0));   // (a berm has a hold of its own)
  if (!hard) bermGrip *= 1 + DIG_GRIP * commit + hooked(HOOK.grip); else if (!ice) bermGrip *= 1 + HOOK.firm * hooked([1, 1]);
  // Carried round a berm: which one, which way it is being ridden, and the turn that follows its line from here (railYaw).
  const travel = v > 1 ? Math.atan2(b.vx, b.vz) : b.heading;
  let railYaw = 0, railing = 0, held = false, pressed = false;
  // Up toward the top of the bank it holds on whatever the stick asks, short of steering out over it: that is what stops a
  // bike that came in light on the stick going off the top (Finn, 2026-12-22: "it somehow didn't grab enough and launched me over the edge").
  const on = world.bermLine && b.grounded && !walking && !b.fakie && v > 1.5 ? world.bermLine(b.x, b.z, b.railOn) : null;   // (the one that has hold already, where two are close)
  if (on) {
    const firm = F.play ? v / RAIL_V * Math.min(1, v - 1.5) : 1, full = Math.min(1, firm);   // (fading in from a walk, so it never starts all at once)
    const facing = Math.cos(travel - on.a), way = b.rail > 0.2 && Math.abs(facing) < 0.5 ? b.railWay : facing >= 0 ? 1 : -1;   // along its line or back up it
    const inward = -on.b.side * way;                      // which way the stick goes for the turn
    const left = way > 0 ? on.run - on.s : on.s;
    const soon = on.d + 0.35 * v * -Math.sin(travel - on.a) * on.b.side;   // how far up the bank it is about to be
    // Once it has hold it keeps hold, evenly, till you steer out or the berm ends. It used to let go the moment the bike was turned in and take
    // hold again as it drifted back out, five to eight times a second: with the stick centred the bike twitched from side to side
    // (Finn, 2026-12-23: after a hop "you just like waddle side to side ... very quickly").
    const up = clamp((soon - 1) / 1.2, 0, 1), grab = Math.min(1, firm * (b.railHeld ? Math.max(up, HELD * K.hold * clamp((left - 1.5) / 3, 0, 1)) : up));   // (fading out before its end)
    b.railLine = b.rail ? (b.railLine || 0) + (clamp(st0 * inward, -OVER, 1) - (b.railLine || 0)) * Math.min(1, dt * CLIMB) : clamp(st0 * inward, -OVER, 1);
    const leave = LEAVE * K.leave, w = b.railLine;                                 // the line the stick asks for, into the turn positive, come to over a third of a second or so
    const leaving = clamp(1.5 - left / Math.max(2, leave * v), 0, 1);   // nothing till near its end, all of it by a third of that way from it
    // What the stick was doing as the end came up. Moved from there, the rider is steering out, tighter or wider, and the berm is done with.
    if (left > Math.max(3, leave * v * 1.5)) { b.railStick = st0; b.railFree = null; }
    else if (b.railFree !== on.b && !b.rail) b.railStick = st0;
    else if (Math.abs(st0 - b.railStick) > MOVED && (Math.abs(st0) > 0.15 || left < Math.max(2, leave * v / 2))) { b.railFree = on.b; b.railOut = 0; }
    const out = b.railHeld ? 0.15 + (OVER - 0.15) * (1 - leaving) * full : 0.15;   // how far out the stick may go and still be held
    if (b.railFree !== on.b && (st0 * inward > 0 || (grab && st0 * inward > -out)) && Math.abs(facing) > (b.rail > 0.2 ? 0.1 : 0.35)) {
      b.railWay = way;
      // Bank to bank (`wide`: linked turns in carved rock): the high side of the last turn is the inside of this one, and making straight for the line from there
      // turned the bike the wrong way first, 20 degrees over against the stick. There it turns with the bend from where it is, and climbs out onto the bank as it goes.
      const ahead = clamp(0.45 * v, 2.2, 5), mid = clamp(0.1 * v, 0.3, 1.1),
        up1 = w > 0 ? mid - LOW * K.roam * w : mid - HIGH * K.roam * w / OVER, [px, pz] = world.bermPoint(on.b, on.s + way * ahead, on.b.wide ? Math.min(up1, on.d + OUT) : up1);
      const off = Math.atan2(px - b.x, pz - b.z) - travel;
      railYaw = -2 * v * Math.sin(clamp(Math.atan2(Math.sin(off), Math.cos(off)), -1.5, 1.5)) / Math.hypot(px - b.x, pz - b.z);
      if (on.b.wide) railYaw = inward * Math.max(0, railYaw * inward);
      railing = Math.max(grab, Math.min(1, firm * clamp((Math.abs(st0) - 0.15) / 0.6, 0, 1))) * clamp(left / 2, 0, 1);
      b.railSide = inward; b.railFull = full;
      pressed = left > 6 || Math.max(up, clamp((Math.abs(st0) - 0.15) / 0.6, 0, 1)) > 0.3;   // (only kept hold of, it is let go of over the berm's last few metres, so a jump built there still throws it)
      held = (b.railHeld || up > 0.1 || b.rail > 0.5 && !leaving) && left > 1.5 && on.d > -0.5 && Math.abs(facing) > 0.35;   // (not once it is off the bank or no longer going along it)
    }
  }
  b.railHeld = held;
  // On a wall: the turn back down it is banked, as a berm is, by its own slope (see WALL).
  const downhill = b.wall && st0 * (b.camber || 0) < 0 ? b.wall * Math.min(1, Math.abs(st0) * 1.5) : 0;
  if (downhill) { const m = Math.abs(b.camber); bermGrip += (Math.max(bermGrip, Math.min(WALL.most, (hold0 + m) / Math.max(0.3, 1 - hold0 * m))) - bermGrip) * downhill; }
  // The pull round comes in over a tenth of a second or so: the way to its line jumps where the line bends.
  b.railOn = railing ? on.b : null;
  // Let go of, it hands over in a tenth of a second (b.railLet): all in one step was a jerk on the bars from bank to bank.
  b.railLet = railing ? 1 : b.grounded ? Math.max(0, (b.railLet || 0) - dt * LET) : 0;
  b.railYaw = railing ? b.railYaw + (railYaw - b.railYaw) * Math.min(1, dt * EASE) : b.railLet ? b.railYaw : b.turning;
  railYaw = b.railLet ? b.railYaw : 0;
  b.rail = clamp(railing, b.rail - (held ? 1.5 : 5) * dt, b.rail + (F.play && b.rail > 0.5 ? RAIL_FIRM : 8) * dt);   // (slackening slowly while it has hold, and stopping on what it is making for: it used to fall past that and climb back, every other frame)
  // Off the end of a berm with the stick still over: it eases back in over a moment, so the exit is straight on, not a dive inside.
  if (railing > 0.5) b.railOut = b.railQuick = AFTER;
  else {
    b.railOut = st0 * (b.railSide || 0) > 0 ? Math.max(0, (b.railOut || 0) - dt) : 0;
    b.railQuick = Math.max(0, (b.railQuick || 0) - dt);
  }
  if (railing) b.railWas = b.rail;
  const rail = b.railLet * (b.railWas || 0), stick = st0 * (railing ? 1 : 1 - clamp(b.railOut / AFTER, 0, 1)), brisk = Math.max(rail, b.railQuick > 0 && !railing ? 1.5 : 0);   // brisk: it stands up out of a berm, and tips into the next, faster than it does on the flat
  if (rail) bermGrip = Math.max(bermGrip, Math.min(RAIL_G, 1.3 * rail * v * Math.abs(railYaw) / G));
  // On a berm a light touch on the stick still asks for what it would anywhere; the bank's extra hold comes in
  // as the stick goes over, all of it at full lock.
  const flatOut = CORNER * K.grip, corner = (bermGrip > hold0 ? flatOut + Math.max(0, bermGrip * G - flatOut) * st0 * st0 : flatOut * (1 + DIG_TURN * commit)) * (1 + hooked(HOOK.turn)) * (1 + WALL.turn * downhill);
  // The hands don't snap the bars from lock to lock: what the stick asks for changes at most STEER_EASE a second at a
  // walk (a full stick one way to the other in 0.4 s), quicker with speed, so flicking the stick side to side is a gentle
  // wiggle, not a wobble, while a small correction still comes at once.
  const slew = (STEER_EASE + v) * (brisk > 1 ? 2 : 1) * dt;   // (twice as quick just off a berm: the way out is asked for all at once)
  b.steerIn = (b.steerIn || 0) + Math.max(-slew, Math.min(slew, stick - (b.steerIn || 0)));
  // (while it holds, the stick eased out picks a higher line, above, and doesn't pull against the bank as well; slower, where it holds less, it does by as much)
  const asks = (rail && b.steerIn * b.railSide < 0 ? b.steerIn * (1 - b.railFull) : b.steerIn) * Math.min(corner, bermGrip * G * 1.2, v * v * LOCK / WB) / G, want = asks + (clamp(v * railYaw / G, -1.7, 1.7) - asks) * rail;   // tan of the lean asked for
  const leanWas = b.lean;
  let firm = 1;                                          // over 1: the front pushes back (SET); under 1: it helps the bike up
  let hold = 0, inBars = 0, tipped = want;                           // the hold point (BARS), and the lean the rider goes for (tan): all the turn needs, or less of it with the bars doing the rest
  if ((K.set || K.bars) && b.grounded && !b.fakie && !b.skid && v > SET.from && !(brisk > 1 && brisk > rail)) {   // (nor for the moment after a berm: it goes where it is steered, docs/riding.md)
    const nose = T.front ?? 0.42, now = clamp(nose + SET.high * (braking * stopMax / G - b.pitch) - SET.shift * lean + (b.stand ? SET.stand : 0), 0.1, 0.9);   // the share of the weight on the front wheel
    const over = Math.min(1.3, Math.abs(Math.tan(b.lean) / SET.deep) ** 1.5), push = K.set * SET.much * (T.heft ?? 1) * now / nose * weight * over * Math.sqrt(Math.max(0, 1 - Math.min(1, braking * stopMax / (grip * G * weight)) ** 2)) * Math.min(1, (v - SET.from) / (SET.full - SET.from)) * (1 - rail) * (1 - (b.wall || 0)) * Math.max(0, 1 - 4 * b.slide);   // (a tyre braking hard has little side force left to push with, and on a berm or a wall the bank turns the bike; a tyre already sliding has no push left to give)
    const part = inBars = K.bars * Math.min(1, (v - SET.from) / (SET.full - SET.from)) * (1 - rail) * (1 - (b.wall || 0)) * Math.max(0, 1 - 4 * b.slide), w = Math.abs(want), way = Math.sign(want);
    hold = BARS.at / ((T.heft ?? 1) ** BARS.bend * clamp(now / nose, 0.6, 1.6));
    if (way && way !== b.leanWay) { b.leanWay = way; b.leanIn = 0; }
    const past = brisk > 1 ? 1 : clamp01((w - hold) / (0.25 * hold)); b.leanIn += (past - b.leanIn) * Math.min(1, dt * (past > b.leanIn ? BARS.in : BARS.out));
    const tip = BARS.tip + (BARS.fast - BARS.tip) * Math.min(1, v / 11), low = tip * Math.min(w, hold), deep = Math.min(w, low + Math.max(0, w - hold) * (BARS.whole - tip) / (BARS.whole - 1));
    tipped = way * (w + (low + (deep - low) * b.leanIn - w) * part);
    firm = (Math.atan(tipped) - b.lean) * b.lean > 0 ? 1 + push : 1 / (1 + SET.up * push);
  }
  if (!hold) b.leanIn = b.leanWay = 0;
  if (b.grounded && !walking && !b.track && !b.foot) {
    // A rolling wheel holds itself upright more the faster it spins, so at speed the bike is slower to
    // tip over and back (about a fifth slower at 40 km/h than at 10); at a crawl it flops over quickly.
    const goal = Math.atan(tipped), most = ROLL * K.tip * (1 + 0.4 * brisk) * T.quick * Math.max(0.75, Math.min(1.2, 1.3 - v / 25)) * dt / firm;
    // Progressive (Finn, 2026-12-20: flicking the stick gave "a glitchy, quick tilting"): the bike has weight to tip, so
    // the lean is on a spring with no overshoot. The tipping itself builds and dies away instead of starting and
    // stopping at once: a tap or a stick thrown side to side moves the lean a little, a held stick lays it right over.
    const k = LEAN * K.tip * (1 + 0.6 * brisk) * T.quick * Math.max(0.75, Math.min(1.2, 1.3 - v / 25)) / firm;
    for (let n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, i = 0; i < n; i++) {   // small steps, so it is the same at any frame rate
      b.leanRate = (b.leanRate || 0) + (k * k * (goal - b.lean) - 2 * k * (b.leanRate || 0)) * h;
      b.leanRate = Math.max(-most / dt, Math.min(most / dt, b.leanRate));
      b.lean += b.leanRate * h;
    }
    // Pedal strike: pedalling through a deep corner, the inside pedal at the bottom of its stroke
    // hits the ground. It kicks the bike up out of the lean and costs a little speed; coast with the
    // inside pedal up (stop pedalling) to lean further. A low bottom bracket strikes sooner.
    b.pedalStrike = Math.max(0, (b.pedalStrike || 0) - dt);
    if (b.cranksTurning && v > 2 && !b.pedalStrike) {           // on a fixed gear they turn coasting or not: no holding the inside pedal up
      const low = -Math.cos(b.crank), inside = Math.sign(b.lean) === Math.sign(low) ? Math.abs(low) : 0;   // how far down the inside pedal is, 0 to 1
      const clear = (T.bbHeight ?? 0.29) - 0.17 * inside - 0.01;                                            // its tip's height when upright
      if (inside > 0.8 && Math.abs(Math.tan(b.lean)) * 0.17 * (1 - rail) > clear)   // (on a berm the ground leans with the bike)
        { b.pedalStrike = 0.4; b.leanRate = -0.33 * k * b.lean; b.vx *= 0.97; b.vz *= 0.97; }
    }
  } else b.leanRate = 0;
  // Stopped, a rider puts a foot down, the bike leaning a little that way, unless standing on the pedals: then it is a
  // track stand, balanced by shifting the weight side to side with the stick. The bike falls the way it tips (an
  // upside-down pendulum, slowed to a playable half second) and wobbles a little by itself; the stick throws the weight
  // the other way to bring it back: the bike tipping left, push right. Tip past 17 degrees and the foot comes down that side.
  const still = b.grounded && !walking && v < 0.35 && !(input.pedal > 0) && !b.nose && b.wheelie < 0.05;
  if (still && input.stand && (b.track || !b.foot || !b.standWas)) {   // after a foot comes down, a fresh press of stand to go again
    if (!b.track) { b.trackLean = b.foot ? -b.foot * 0.02 : b.lean; b.trackRate = 0; b.trackT = 0; b.foot = 0; }   // pushing off the planted foot
    b.track += dt; b.trackT += dt;
    const wobble = 0.9 * Math.sin(1.9 * b.trackT) + 0.6 * Math.sin(3.3 * b.trackT + 1.3);
    b.trackRate += (5 * Math.sin(b.trackLean) + wobble + 7 * (input.steer || 0) - 2 * b.trackRate) * dt;
    b.trackLean += b.trackRate * dt;
    b.lean = b.trackLean;
    if (Math.abs(b.trackLean) > 0.3) { b.foot = Math.sign(b.trackLean); b.track = 0; }
    else if (b.track > 5 && b.trackT - dt <= 5) b.trick = 'Track stand!';
  } else {
    if (b.track && still) b.foot = Math.sign(b.trackLean) || -1;   // sat down out of it: foot down the way it leant
    b.track = 0;
    if (still) {
      if (!b.foot) b.foot = Math.sign(b.lean) || -1;   // the foot on the side the bike was leaning, the left if upright
      b.lean += (b.foot * 0.13 - b.lean) * Math.min(1, dt * 6);
    } else b.foot = 0;
  }
  // rad/s, positive = turning right, never tighter than the steering lock allows. Below walking pace
  // the rider can also shuffle the bike round on the spot, the way out after riding into a tree.
  const lockYaw = v * LOCK / WB;
  // Camber (2026-12-20): across a side slope the ground pulls the bike downhill, and holding the line takes some of the
  // tyres' grip. So a turn up the slope (off-camber) has less to work with and one down into it has more. b.camber is
  // the slope across the bike, right side higher positive, eased. (A bike park's berm has its own rule, above.)
  const side = b.grounded && !walking && !banked ? clamp(world.height(b.x - fz * 0.5, b.z + fx * 0.5) - world.height(b.x + fz * 0.5, b.z - fx * 0.5), -0.6, 0.6) : 0;
  b.camber = (b.camber || 0) + (side - (b.camber || 0)) * Math.min(1, dt * 8);
  if (F.play && !walking) {
    const tilt = Math.abs(b.camber), climb = Math.abs(Math.tan(b.pitch)), h = b.y;
    if (b.grounded && tilt < WALL.flat && climb < WALL.flat) {   // on gentler ground: any wall starts from here
      if (b.wallTop > WALL_UP && b.wallT < WALL.gone + 1 && h - b.wallFrom < b.wallTop * 0.5 && !b.wallWait && !b.trick && !b.looped) { b.trick = 'Wall ride!'; b.wallWait = WALL_REST; }
      b.wallT = b.wallTop = 0; b.wallFrom = h;
    } else { b.wallT += dt; if (b.wallOn) b.wallTop = Math.max(b.wallTop, h - b.wallFrom); }
    b.wallWait = Math.max(0, b.wallWait - dt);
    const fresh = clamp01((WALL.gone - b.wallT) / (WALL.gone - WALL.last)), on = b.grounded && !rail && !banked && v > 2 ? clamp01((Math.hypot(tilt, climb) - WALL.from) / (WALL.full - WALL.from)) * clamp01((tilt - 0.1) / 0.15) * fresh : 0;
    b.wall = clamp(on, b.wall - (on || !b.grounded ? 1.5 : 5) * dt, b.wall + 6 * dt); if (b.wall < 1e-3) b.wall = 0;
    b.wallOn = b.wall > 0.3 || b.wallOn && b.wallT > 0;
  } else b.wall = 0;
  const pull = CAMBER * G * b.camber * Math.min(1, v / 2) * (1 - WALL.stay * b.wall);   // m/s² toward the left
  // A tyre has one budget of grip for braking and turning together: braking hard leaves little for the corner, so brake
  // before the turn, not in it.
  const braked = braking * stopMax / (grip * G * weight);
  const latMax = bermGrip * G * weight * (1 + 0.035 * low) * (front > 0.7 && !hard ? 0.75 : 1)   // hard front braking on loose ground makes the front push
    * Math.sqrt(Math.max(0.3, 1 - braked * braked));
  // The front wheel starts the turn: the bars turn at once and the back wheel follows, so half of the
  // turn asked for comes before the lean has caught up with it; the lean carries the rest.
  // How much comes from the bars depends on the frame: a steep, low-trail front (quick) answers the bars at once;
  // a slack, long, high-trail one waits for the lean and runs straight and calm.
  const barShare = Math.min(0.7, 0.5 * (T.quick || 1) ** 1.2);
  let leads = b.grounded && !walking ? (barShare + (0.9 - barShare) * commit) * (want - Math.tan(b.lean)) / Math.sqrt(Math.max(1, firm)) : 0;   // (the bars feel the push too, by less: it is the last of the lean that waits)
  // Up to the hold point the bars bring all that the lean doesn't (BARS), and past it at least as much of the turn as that, coming in as the hands bring them round (`hands`, 1/s), so a stick thrown side to side is no wilder than it was.
  let more = 0;
  if (hold && want && b.grounded && !walking) {
    const toward = Math.sign(want), w = Math.abs(want), l = toward * Math.tan(b.lean), upTo = Math.min(w, hold);
    more = toward * Math.max(0, inBars * (upTo - (l < 0 ? barShare : 1) * l) - toward * leads, Math.min(w - Math.abs(tipped), hold) - toward * leads);
  }
  b.barsIn = hold ? b.barsIn + (more - b.barsIn) * Math.min(1, dt * BARS.hands) : 0;
  leads += b.barsIn;
  // Shuffling round on the spot turns the bike about its middle, feet on the ground; only the rolling turn swings round the back wheel.
  if (Math.abs(input.steer || 0) < 0.3) b.pivotHeld = false;   // (the stick still over from a pivot doesn't go on turning the bike once its back wheel is down)
  const shuffleTo = b.track || b.endo || b.pivotHeld ? 0 : input.steer * 1.5 * Math.max(0, 1 - v);   // track standing, the stick balances instead
  const shuffle = b.shuffle = shuffleTo ? b.shuffle + (shuffleTo - b.shuffle) * Math.min(1, dt * 12) : 0;   // the feet get it going over a moment, not at once
  // The edge of grip (2026-12-20): asked for more than the tyres can hold, the bike does not keep turning as if they
  // did. The front pushes: the turn opens out to what the ground gives, the bike runs wide with both tyres sliding a
  // little (more the further past the edge: 6 degrees for a fifth too much, washing out only when far past it for a
  // while), and the slide scrubs speed. Ease off and it hooks up again. That is for grip run out of by turning (or by
  // the bike going light). Grip thrown away on the brakes mid-corner is not forgiven: that slide builds as it always did.
  let lat = G * (Math.tan(b.lean) + leads);
  lat += (v * railYaw - lat) * rail;                    // the berm turns the bike at once; the lean catches up
  if (b.grounded && !walking && v > 2 && !b.skid && !b.landDrift) {
    const total = lat + pull, free = bermGrip * G * weight, over = Math.abs(total) - free;   // free: what the tyres hold with the brakes off
    if (over > 0) {
      const slip = Math.abs(Math.atan2(-b.vx * fz + b.vz * fx, v)), settle = clamp(0.5 * over / free, 0.05, 0.6);
      const given = Math.sign(total) * (free + over * Math.max(0, 1 - slip / settle)) - pull;
      lat = Math.sign(given) === Math.sign(lat) ? Math.sign(lat) * Math.min(Math.abs(lat), Math.abs(given)) : 0;
    }
  }
  const yaw = b.endo ? 0 : Math.max(-lockYaw, Math.min(lockYaw, lat / Math.max(v, 0.3))) * (b.wheelie > 0.05 ? 0.3 : 1) + shuffle;
  b.turning = yaw;
  // The front wheel, for drawing: the angle that makes this turn, less a flick the other way while
  // the bike is tipping in (the countersteer that starts every real turn).
  // At a crawl the bars are where the hands hold them, and the turn has them by a walk.
  b.barsG = (b.barsG || 0) + ((hold ? clamp(yaw * v / G - Math.tan(b.lean), -0.6, 0.6) * inBars : 0) - (b.barsG || 0)) * Math.min(1, dt * 10);   // the turn that the bars bring and the lean doesn't, in g
  const crawl = clamp((v - 0.3) / 0.7, 0, 1);
  b.steer = (crawl ? (Math.atan((yaw - shuffle) * WB / v) - 0.01 * (b.lean - leanWas) / dt + BARS.show * b.barsG) * crawl : 0) + input.steer * 0.6 * (1 - crawl);
  if (b.track) b.steer = 0.45 + 0.15 * (input.steer || 0);   // the front wheel cocked across, as track stands are done
  // Nose-pivot: up on the front wheel and nearly stopped, steering swings the back round the front
  // tyre. The bike's middle sits half a wheelbase behind it, so it moves as the bike turns.
  let pivot = 0;
  if (b.endo) {
    const st = input.steer || 0, v0 = Math.hypot(b.vx, b.vz), rolls = v0 > ENDO.slowly;
    let goal = -st * (b.noseHop ? ENDO.flick : ENDO.spin / (1 + ENDO.slow * v0 * v0));
    if (rolls) b.pivotFrom = b.noseTurned > 0.5 ? null : b.heading;
    else if (b.pivotFrom !== null && b.pivoted > 1.5) {  // stopped: the half turn is easy to find
      const off = Math.atan2(Math.sin(2 * (b.heading - b.pivotFrom)), Math.cos(2 * (b.heading - b.pivotFrom))) / 2;
      if (Math.abs(off) < ENDO.near) goal = Math.abs(st) > 0.1 ? goal * (b.noseHop ? 1 : ENDO.linger) : -8 * off;
    }
    b.noseSpin += (goal - b.noseSpin) * Math.min(1, dt * (Math.abs(st) > 0.1 ? ENDO.in : ENDO.out));
    const half = WB / 2, cx = b.x + fx * half, cz = b.z + fz * half, was = b.heading;
    let out = 0;
    b.heading += b.noseSpin * dt;
    if (v0 > 0.3 && b.grounded) {                      // rolling: the way it goes comes round after the bike
      const path = Math.atan2(b.vx, b.vz), most = ENDO.hold * grip * G * weight / v0 * dt;
      const slid = Math.abs(Math.atan2(Math.sin(was - path), Math.cos(was - path))), wide = Math.max(ENDO.wide, slid - 4 * dt);   // already sliding further across than that as the wheel came up, it comes in over a moment (it snapped 35 degrees in one step)
      out = clamp(Math.atan2(Math.sin(b.heading - path), Math.cos(b.heading - path)), -wide, wide);
      b.heading = path + out;
      const bent = path + clamp(out, -most, most);
      b.vx = Math.sin(bent) * v0; b.vz = Math.cos(bent) * v0; out = b.heading - bent;
    }
    fx = Math.sin(b.heading); fz = Math.cos(b.heading);
    b.x = cx - fx * half; b.z = cz - fz * half;
    const turned = Math.abs(Math.atan2(Math.sin(b.heading - was), Math.cos(b.heading - was)));
    if (rolls) b.noseTurned += turned; else b.pivoted += turned;
    b.turning = -b.noseSpin; b.steer = v0 > 0.3 ? out : st * 0.5;   // the front wheel keeps to the way it is rolling, the bike swinging round above it
  } else if (!F.play && b.nose > 0.08 && v < 1.5 && b.grounded) {
    pivot = input.steer * 2.6 * dt;
    const half = WB / 2, cx = b.x + fx * half, cz = b.z + fz * half;
    b.heading -= pivot;
    b.x = cx - Math.sin(b.heading) * half; b.z = cz - Math.cos(b.heading) * half;
    fx = Math.sin(b.heading); fz = Math.cos(b.heading);
    b.pivoted += Math.abs(pivot);
  }
  if (b.nose < 0.05) {
    const won = [b.noseTurned > ENDO.named && 'Stoppie turn!', b.pivoted > 1.4 && (b.noseHops ? 'Pivot hop!' : 'nose-pivot')].filter(Boolean);
    if (won.length && !b.looped) { b.trick = won.pop(); if (won.length) b.combo = won; }
    if (b.pivoted > 0.3) b.pivotHeld = true;
    b.pivoted = b.noseTurned = b.noseHops = 0;
  }
  // The mirror of it: with the front wheel well up at a walk, steering swings the front round the back tyre's contact
  // patch, which sits half a wheelbase behind the bike's middle.
  if (b.wheelie > 0.3 && v < 2.2 && b.grounded && input.steer) {
    const swing = input.steer * 2.4 * dt * Math.min(1, (b.wheelie - 0.3) / 0.2);
    const half = WB / 2, cx = b.x - fx * half, cz = b.z - fz * half;
    b.heading -= swing;
    b.x = cx + Math.sin(b.heading) * half; b.z = cz + Math.cos(b.heading) * half;
    fx = Math.sin(b.heading); fz = Math.cos(b.heading);
    b.swung += Math.abs(swing);
  }
  if (b.wheelie < 0.05) { if (b.swung > 1.4) b.trick = 'Rear pivot!'; b.swung = 0; }

  const rise = world.height(b.x + fx * 0.5, b.z + fz * 0.5) - world.height(b.x - fx * 0.5, b.z - fz * 0.5);
  let pitchGoal = Math.atan(rise);
  // Each frame's own manners (tune.js): a quick, steep front gets darty at speed over rough ground, a calm one holds its
  // line; on a steep seated climb a light front (short stays, slack seat angle) wanders side to side with each pedal
  // stroke. Both are small pushes on the lean that the rider steers out of, made from the distance ridden, not dice.
  b.wob = (b.wob || 0) + v * dt;
  if (b.grounded && !walking && !b.track && !b.foot) {
    const rough = (T.nervous ?? 0) * Math.min(1, (b.chatter || 0) / 4) * Math.max(0, Math.min(1, (v - 7) / 8));
    const climb = (T.wander ?? 0) * Math.max(0, Math.min(1, (rise - 0.06) / 0.1)) * (b.stand ? 0.3 : 1) * (input.pedal > 0 ? 1 : 0) * Math.max(0, 1 - v / 5);
    b.lean += (1.4 * rough * Math.sin(b.wob * 1.7) * Math.sin(b.wob * 0.63) + 0.55 * climb * Math.sin(b.crank || 0)) * dt;   // 1.5x since 2026-12-20, to be felt
  }

  b.backing = false;
  if (walking) {                                       // pushing the bike: forwards, or backwards with the brake held
    b.heading -= input.steer * 2.2 * dt;
    const grade = Math.tan(pitchGoal), up = Math.max(0, grade), down = Math.max(0, -grade - 0.15);   // steep downhill is careful too
    const pace = (b.carry ? SHOULDER * (CARRIED[b.surface] ?? 1) / (1 + 1.2 * up) : STROLL * (PUSHED[b.surface] ?? 1) / (1 + 3 * up))
      / (1 + 1.5 * down) * (input.brake ? -1 : 1);
    b.vx = Math.sin(b.heading) * pace; b.vz = Math.cos(b.heading) * pace;
    b.lean *= 0.8;
  } else if (b.grounded) {
    // A skid is a drift, not a spin. With the back wheel locked the front tyre still steers where the
    // bike goes (a little less sharply, with only one tyre gripping), and the back end steps out only as
    // far as the rider throws the hips: about 37 degrees seated, 46 standing (lighter on the back
    // wheel), none when not steering. Straighten up and the back swings in line again.
    let drift = null;
    // Where the weight is: the legs take a moment to move it, so changing your mind in a skid is felt.
    const poised = b.stand ? clamp(1 - 0.2 * Math.min(0, lean) - 1.1 * Math.max(0, lean), -0.1, 1.2) : -clamp01(lean / 0.6);
    b.poise = b.skid ? b.poise + (poised - b.poise) * Math.min(1, dt * 8) : poised;
    b.landDrift = Math.max(0, b.landDrift - dt);
    if (!b.landDrift) b.letGo = false;
    // Letting go of the back brake crossed up, the tyre grips and the back swings in line over the next moment, scrubbing
    // speed, rather than the bike sliding on sideways and washing out.
    if (b.skidWas && !b.skid && Math.abs(b.drift || 0) > 0.12 && b.grounded) { b.landDrift = 0.6; b.letGo = true; }
    // A slash: the back kicked well out and let go again inside a second, still rolling. Not another for four seconds.
    b.slashWait = Math.max(0, (b.slashWait || 0) - dt);
    if (F.play && b.skidWas && !b.skid && b.slashMost > 0.45 && b.skidFor < 0.9 && Math.hypot(b.vx, b.vz) > 4 && !b.slashWait && !b.trick) { b.trick = 'Slash!'; b.slashWait = 4; }
    b.slashMost = b.skid ? Math.max(b.slashMost || 0, Math.abs(b.drift || 0)) : 0;
    b.skidWas = b.skid;
    // A skid kicked out on a berm (Finn, 2026-12-22: "hit the berm, kick out a little skid, have it kick some dirt off the berm, and then
    // proceed with the speed"): the bank carries the bike, so a short one costs little, and let go of the brake it snaps straight and
    // rolls on. Held past half a second or so it drags as any skid does.
    b.skidFor = b.skid ? (b.skidFor || 0) + dt : 0;
    if (!b.skid && !b.landDrift) b.bankKick = 0;
    else if (rail > 0.3) b.bankKick = 1;
    if (b.endo) { b.landDrift = b.driftRate = 0; drift = Math.hypot(b.vx, b.vz) > 0.3 ? Math.atan2(Math.sin(b.heading - Math.atan2(b.vx, b.vz)), Math.cos(b.heading - Math.atan2(b.vx, b.vz))) : 0; }   // (turned already, above)
    else if (b.skid || b.landDrift) {
      const v0 = Math.hypot(b.vx, b.vz);
      let path = v0 > 0.3 ? Math.atan2(b.vx, b.vz) : b.heading;
      drift = Math.atan2(Math.sin(b.heading - path), Math.cos(b.heading - path));
      const poise = F.play ? b.poise : 0, swings = F.play ? (SLIDES[b.surface] ?? SLID)[1] : 1;
      path -= yaw * (0.8 + 0.2 * Math.max(rail, commit)) * (1 + POISE.steer * poise * (1 - rail)) * dt;            // (all of it on a berm: skid round one and it still carries you)
      // The hips kick the back out (Finn, 2026-12-19: "kick a skid out a little bit more"): about 34 degrees seated, 43
      // standing, swung out with a little overshoot like a real kick, the back end carrying its own swing (b.driftRate).
      // Stick back to the middle and the slide holds a moment, then drags back in line. Countersteer (stick the other way
      // from the slide) and it's caught: the back comes in briskly and swings only a little past straight, the bike
      // carrying on round the way it was sliding. Out of a whipped landing there is no throw: the tyres pull it in line.
      const reach = (F.play ? 0.6 + (poise > 0 ? POISE.throwAhead : POISE.throwBehind) * poise : b.stand ? 0.75 : 0.6) * swings * Math.min(1, v0 / 3), st = input.steer || 0;
      const catching = b.skid && st && drift && Math.sign(-st) !== Math.sign(drift);
      let hips = !b.skid ? 0 : catching ? -st * reach * 0.2 : -st * reach;
      if (F.play && b.skid && st && !catching && v0 < 3 && Math.abs(drift) > Math.abs(hips)) hips = drift;   // running out of speed, the back stays out where it got to: it used to come back in just before the stop, and then the turn on the spot took it out again
      const spring = !b.skid ? (b.letGo ? (b.bankKick ? 80 : 45) : 12) : catching ? 45 : st ? 70 + 20 * poise : 6 * (1 - 0.5 * poise), damp = !b.skid ? (b.letGo ? (b.bankKick ? 17 : 13) : 7) : catching ? 12 : st ? 10 : 5;
      b.driftRate = (b.driftRate || 0) + (spring * (hips - drift) - damp * (b.driftRate || 0)) * dt;
      drift += b.driftRate * dt;
      if (!b.skid && Math.abs(drift) < 0.04) { b.landDrift = 0; b.driftRate = 0; b.letGo = false; }
      if (b.skid) b.letGo = false;
      b.heading = path + drift;
      b.vx = Math.sin(path) * v0; b.vz = Math.cos(path) * v0;
    } else {
      // The front wheel leads and the back follows: the bike swings round its back wheel, so its middle
      // (half a wheelbase ahead of it) moves out toward the turn, and the back tyre runs inside the front's line.
      b.heading -= yaw * dt;
      const swing = (yaw - shuffle) * WB / 2 * dt;
      b.x -= Math.cos(b.heading) * swing; b.z += Math.sin(b.heading) * swing;
    }
    fx = Math.sin(b.heading); fz = Math.cos(b.heading);
    vf = b.vx * fx + b.vz * fz;
    let vl = -b.vx * fz + b.vz * fx;                   // sideways slip, along right = (-fz, fx)

    // Tyres cancel sideways slip, but only as fast as the surface can hold (latMax, above). A side slope pulls the bike down it.
    const hold = latMax * dt;
    if (drift === null) { vl -= pull * dt; vl -= Math.max(-hold, Math.min(hold, vl)); }   // (in a skid the hips set the slide instead)
    // Carried round a berm the turn costs no speed: the bank pushes the bike round, square to where it is going, and the tyres don't scrub.
    if (drift === null && rail) vf = Math.sqrt(Math.max(0, vf * vf + (b.vx * b.vx + b.vz * b.vz - vf * vf - vl * vl) * rail)) * Math.sign(vf);
    // A slide that goes on too long (more than half a second crossed up past 22 degrees) washes out, unless the rider dabs a foot to catch it. A skid is
    // on purpose and the rider's weight is on it, so it doesn't count.
    if (dab) { vl *= Math.exp(-10 * dt); b.slide = 0; }
    b.slide = Math.abs(vl) > 0.4 * Math.hypot(vf, vl) && Math.hypot(vf, vl) > 3 && !b.skid && !b.landDrift && !b.endo ? b.slide + dt : Math.max(0, b.slide - 2 * dt);   // sliding at over 22 degrees
    if (b.slide > F.slide && !b.looped) { b.looped = 1.5; b.crash = 'washed out!'; b.slide = 0; vl *= 0.2; vf *= 0.3; }

    // Drive is limited by power, by how hard the lowest gear lets the rider push, and by traction.
    // Past the speed where the top gear spins out, pedalling adds nothing.
    // Standing on the pedals pushes harder (and catches more wind, below).
    // Power: what the rider can keep up all day, plus a surge for short efforts drawn from a reserve that
    // empties in about 25 s flat out and fills again while riding easy. So a short climb or a jump out of
    // a corner is punchy, and a long climb settles to a steady grind.
    // Seated, the legs use half the surge and it costs half as much, so the legs bar falls a quarter as fast while riding
    // along; standing up is the sprint, with the whole surge at full cost (Finn, 2026-12-19: "way slower for riding, but for
    // standing up it's pretty solid"). Seated flat out empties it in about 100 s, standing in about 20 s.
    // Getting going (2026-12-20): from a standstill a seated rider gives it the whole surge too, easing back to the seated half by 6 m/s (22 km/h).
    // Seated on the flat the rider cruises on a fraction of the seated surge; on a climb they dig in with all of it (Finn, 2026-12-21:
    // "ride hard up hills if I want to ... and not have that just get in the way").
    const dig = CLIMB_DIG + (1 - CLIMB_DIG) * Math.max(0, Math.min(1, Math.sin(pitchGoal) / 0.05));
    const power = b.heavy * (power1 + surge1 * (b.stand ? 1 : SEATED_SURGE * dig + (1 - SEATED_SURGE * dig) * Math.max(0, 1 - Math.abs(vf) / 6)) * Math.min(1, b.reserve / (RESERVE * 0.3))) * (1 + 0.15 * b.stand);
    const burst = F.burst * K.exit * S.power * S.sprint * clamp(1 - Math.sin(pitchGoal) / 0.09, 0, 1) * clamp((BURST_OUT - vf) / (BURST_OUT - BURST_FULL), 0, 1) * clamp((0.6 - roll) / 0.25, 0, 1) * spun(vf, b.ratio), full = power + burst;   // (nor in a gear spun out)
    const drive = !b.skid && !b.dropped && !T.snapped && !(b.nose > 0.08) && vf < b.ratio * SPIN * 1.5
      ? Math.min(full * spun(vf, b.ratio) / Math.max(vf, 1), push1 * lugged(Math.max(vf, 0), b.ratio, F.lug) * (1 + 0.5 * b.stand) * (1 + SHOVE * Math.max(0, 1 - Math.abs(vf) / 3)) / b.ratio,   // off the line the rider throws their weight on the pedal
          grip * G * weight * (b.stand && !hard ? 0.75 : 1) * (pitchGoal > 0.04 ? T.bite ?? 1 : 1) / T.eff)   // out of the saddle the back tyre bites less on loose ground; short stays dig in climbing
        * T.eff * (b.shifting ? 0.3 : 1 - 0.06 * b.trim)
        * (1 - (T.flex ?? 0) * (b.stand ? 0.08 : 0.02)) / (T.mass ?? 1)   // a flexy frame gives under a stomp; a heavy one is slower to get going and up hills
        * (1 + (b.stand ? 0.25 : 0.12) * Math.cos(2 * b.crank)) : 0;   // power comes in two surges per turn of the cranks
    // The shape of the ground under the bike: curvature along the way it points, 1/m, positive in a dip.
    const h0 = world.height(b.x, b.z), bend = (world.height(b.x + fx * 1.5, b.z + fz * 1.5) - 2 * h0 + world.height(b.x - fx * 1.5, b.z - fz * 1.5)) / 2.25;
    const press = Math.max(-G, Math.min(G, vf * vf * bend));   // extra weight (or lightness) the dip (or crest) puts on the bike, m/s²
    // Pumping: a push of the legs (pressing stand) as the bike drops into a dip turns that extra weight
    // into speed, as on a pump track. Finn, 2026-12-20: "make square for standing up and sitting down work partially for
    // pumping ... pop a wheelie through a few of the pumps". So the button is the legs both ways. The press is the push:
    // all of a dip's weight, and over a crest it costs a third of what it used to (a mistimed push is a small loss, not a
    // wall). Letting go is the legs sucked up: over a crest that is the other half of a pump and gains speed too, six
    // tenths as much. Standing with the button held, soft legs take three tenths of every dip, and a manual carried
    // through a dip seven tenths of it. Press into the dip, let go over the top, and every roller pays twice.
    if (input.stand && !b.standWas && !walking) {
      b.pump = PUMP_TIME; b.suck = 0;
      if (F.play && Math.abs(b.lean) > 0.3 && vf > 3 && b.carved !== Math.sign(b.lean)) { b.carve = PUMP_TIME; b.carved = Math.sign(b.lean); }   // once a turn
    }
    if (Math.abs(b.lean) < 0.12) b.carved = 0;
    b.carve = Math.max(0, (b.carve || 0) - dt);
    if (!input.stand && b.standWas && !walking) b.suck = PUMP_TIME;
    const dip = Math.max(0, press), crest = Math.max(0, -press), up = b.manual && b.wheelie > 0.1;
    const pumped = PUMP * S.pump * (1 + 0.12 * low) * (b.pump > 0 ? dip - 0.33 * crest : b.suck > 0 ? 0.6 * crest : up ? 0.7 * dip : b.stand ? 0.3 * dip : 0)
      + (b.carve > 0 ? CARVE * S.pump * G * Math.min(1, Math.abs(Math.tan(b.lean))) : 0);
    b.pumping = pumped;                                // m/s² the legs are adding, for the HUD and the rider's legs
    // Chatter: on a rigid bike every bump costs a little speed and shakes the rider. Standing lets the
    // legs soak most of it up, and so does the bike on its back wheel; fat soft tyres soak up some.
    b.chatter = (Math.abs(press) + floor * Math.min(3, 0.5 * vNow)) * (b.stand || up || b.suck > 0 ? 0.35 - 0.08 * low : 1 - 0.45 * (T.perch ?? 0)) * (1 - 0.25 * (T.cush ?? 0)) * T.soft;   // the woods' floor rattles too
    const before = vf;
    if (dab) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 3.5 * dt);   // a dragged foot
    let grade = Math.sin(pitchGoal);
    if (b.bankKick && drift !== null) {                  // sideways on a bank it points down the bank but rolls along it: only the slope along its way counts
      const a = b.heading - drift, px = Math.sin(a) * 0.5, pz = Math.cos(a) * 0.5;
      grade = Math.sin(Math.atan(world.height(b.x + px, b.z + pz) - world.height(b.x - px, b.z - pz))) * Math.cos(drift);
    }
    vf += (input.pedal * drive - G * grade * (vf > 2 && grade > 0 ? 1 - WALL.lift * b.wall : 1) + pumped) * dt;
    const used = input.pedal * drive * Math.max(vf, 0) / (T.eff || 1);   // W/kg the legs are putting out
    const spend = power1 * b.heavy - used * power / full;   // (the burst's share is free)
    b.burst = full / power;                            // for easy pedalling, which may use it
    b.legsFull = drive * Math.max(vf, 0) / (T.eff || 1);   // W/kg a full push would be putting out now (easy pedalling stays under POWER)
    // Stamina is how long a full effort lasts, so a stronger sprint alone doesn't empty the legs sooner.
    b.reserve = Math.max(0, Math.min(RESERVE * (b.lungs ?? 1), b.reserve + (spend < 0 ? spend / (S.stamina * S.sprint) * (b.stand ? 1 : SEATED_DRAIN * (1.2 - 0.45 * dig)) : spend * S.recover * (1 + (T.drink ?? 0))) * dt));

    const back = input.back || 0;                      // the stick pulled back, 0 to 1
    const fixedLegs = T.fixed && !b.skid && !b.dropped && !T.snapped;
    b.spunOut = fixedLegs && vf > b.ratio * SPIN * 1.4;
    // Brakeless, pushing back on the pedals at a stop pedals it backwards (unless the legs are locked in a skid).
    const backPedal = T.fixed ? Math.max(back, T.brakeless && !b.skidLock ? pushBack : 0) : 0;
    // Only the stick back or the both-brakes key backs it up: a brake lever held at a stop (L2, R2, C, X) holds the bike still.
    const held = Math.max(input.front || 0, input.rear || 0) > 0.1;   // (the stick back and to a side with a lever in turns it on the spot, it doesn't step back against the brake)
    if ((!held && ((input.brake || 0) > 0.1 && vf <= 0 || back > 0 && vf <= 1.5) || backPedal > 0.1 && vf <= 0.3) && !asked && b.nose < 0.05 && !b.track) {   // at a crawl the stick puts the feet down first
      // stopped, with the stick back or the brake key held: waddle it backwards. On a fixed gear the stick back pedals it backwards, twice as fast, feet still on.
      vf = Math.max(vf - 3 * dt, T.fixed && backPedal ? -WADDLE * 2 * backPedal : -WADDLE * (back || 1));
      b.backing = vf < -0.05 && !(T.fixed && backPedal);    // feet down, for the animation
      b.skid = false;                                  // stepping it back is not a slide
    } else {
      // Rolling drag, air drag and brakes only ever slow the bike; they never reverse it.
      // Air drag is on the speed through the air, not over the ground (b.wind, [x, z] m/s, set by the game): a
      // headwind adds to it, a crosswind adds a little (the air comes at an angle), and a tailwind faster than
      // the bike pushes it along. Only the push goes outside resist, which can only slow the bike.
      const [wx, wz] = b.wind || NO_WIND, airF = vf - (wx * fx + wz * fz), airL = -(-wx * fz + wz * fx);
      const air = AERO * T.aero * (1 + 0.25 * b.stand) * Math.hypot(airF, airL) * airF;   // m/s² back along the bike
      if (air < 0 && Math.abs(vf) > 0.3) vf -= air * dt;                                  // blown along
      const resist = (roll * (b.manual && b.wheelie > 0.1 ? 1.5 : 1) + pud * (0.3 + 0.04 * vf * vf) + F.chatter * b.chatter * Math.abs(vf) + Math.max(0, air) + braking * stopMax * (b.endo ? 1 - ENDO.ease * Math.min(1, Math.abs(input.steer || 0)) : 1) + (b.endo && braking < 0.1 ? ENDO.drag : 0) + coast + frontSkid
        + (b.skid ? (F.play ? skidDrag(b, drift, vf, hard) : skidBite(b, lean, drift, vf, hard)) * (b.bankKick ? clamp(0.35 + 0.5 * (b.skidFor - 0.5), 0.35, 0.6) : 1) * grip * G * weight * Math.max(0.75, Math.min(1.2, rearLoad)) : 0)   // a locked back wheel slides on the part of the weight it carries (about 0.4 g on dirt, less downhill): see skidBite
        + (drift !== null && !b.skid && !b.endo ? (b.bankKick && b.letGo ? 0.1 : 0.5) * grip * G * Math.abs(Math.sin(drift)) : 0)   // a crossed-up landing scrubs speed as it straightens
        // A fixed gear's legs: the rear brake input is the rider resisting the pedals (back-pressure, up to about a fifth of a g),
        // and past about 140 rpm the legs can't keep up and fight the cranks, so a fixed gear can't run away down a hill.
        + (fixedLegs ? (T.brakeless ? 3 * pushBack : 2.2 * rear) + 3 * Math.max(0, vf - b.ratio * SPIN * 1.45) : 0)) * dt;   // brakeless, the legs do all of it
      vf = Math.abs(vf) <= resist ? 0 : vf - Math.sign(vf) * resist;
      if (input.pedal && !b.endo) vf = Math.max(vf, Math.min(WALK, before + 3 * dt));   // hike-a-bike: never stuck
    }

    // A foot down, or a track stand, holds the bike where it is on the flat until the rider pedals or backs up. On a hill it
    // takes a brake, and let go of, the bike rolls off and the foot comes up.
    if ((b.foot || b.track) && !(input.pedal > 0) && !back && !(backPedal > 0.1) && !(input.brake > 0.1) && Math.abs(vf) < 0.35 && Math.abs(Math.sin(pitchGoal)) < 0.04) vf = 0;
    if (drift !== null) vl = vf * Math.tan(drift);    // the drift angle holds as the skid slows
    b.drift = drift ?? 0;                              // for drawing: the rider's chest stays facing where the bike is going
    b.vx = fx * vf - fz * vl;
    b.vz = fz * vf + fx * vl;
  } else {
    // In the air the nose follows the arc only as much as the bike is flying fast along it: off a jump it
    // does, but a hop from a standstill or at a jog goes up and comes down level. On the way down the
    // rider points the bike at the ground it will land on: nose down onto a landing ramp, level onto flat.
    // A hop lifts the front first, so it starts nose up and levels off by the top.
    const fly = Math.hypot(b.vx, b.vz), arc = Math.atan2(b.vy, Math.max(fly, 0.1));
    const follow = Math.max(0, Math.min(1, (fly - 2) / 6)) * (b.hopped ? 0.3 : 1);
    const ux = fly > 0.1 ? b.vx / fly : fx, uz = fly > 0.1 ? b.vz / fly : fz, ahead = fly * 0.25;
    const below = Math.atan(world.height(b.x + ux * (ahead + 0.5), b.z + uz * (ahead + 0.5)) - world.height(b.x + ux * (ahead - 0.5), b.z + uz * (ahead - 0.5)));
    // Weight in the air: the stick back hangs the hips back and keeps the front up, to land back wheel first into a
    // manual; forward pushes the bars down, to land front wheel first into a nose manual. Forward counts only once the
    // stick has been off forward since take-off, so pedalling with the stick over a lip changes nothing.
    let weight = Math.max(-1, Math.min(1, input.lean ?? 0));
    if (weight > -0.3 && !input.over) b.airArmed = true;
    // The same button with the stick: back a no-hander, forward a superman, to a side a can-can. The stick is then the pose and nothing else, but in a flip.
    b.pose = F.play && input.walk && !b.looped ? weight > 0.5 ? 'No-hander!' : weight < -0.5 || input.over ? 'Superman!' : Math.abs(input.steer || 0) > 0.5 ? 'Can-can!' : 'Foot off!' : '';
    b.poseWay = Math.sign(input.steer || 0) || 1;
    if (b.pose) (b.poses ??= {})[b.pose] = (b.poses[b.pose] || 0) + dt;
    const posing = b.pose && b.pose !== 'Foot off!' && !b.flipDir;
    if (posing) weight = 0;
    // A barspin or a tailwhip on its way round (twirlAt, 0 to 1), and straight on into another if it was asked for and there is the air.
    if (b.twirl) {
      b.twirlAt += dt / (b.twirl === 'bar' ? BAR_TIME : TAIL_TIME);
      if (b.twirlAt >= 1) {
        if (b.twirl === 'bar') b.bars = (b.bars || 0) + 1; else b.tails = (b.tails || 0) + 1;
        const next = b.twirlNext; b.twirl = b.twirlNext = ''; b.twirlAt = 0;
        if (next && airFor(b, next === 'bar' ? BAR_TIME : TAIL_TIME, world)) b.twirl = next;
      }
    }
    // A foot off (the walk button in the air): out while it is held, a trick if it is back on the pedal before the landing.
    b.footOut = !!input.walk && !b.looped;
    if (b.footOut) b.footOff = (b.footOff || 0) + dt;
    // A flip (see FLIP_RATE): the hop held with the stick right back or forward, given the air for it.
    // Begun by a second press (b.snap) it is the stick's alone: hop need not be kept held.
    const far = b.snap ? 0.35 : 0.7, tuck = T.tow || !(input.hopHeld || b.snap) || input.stand || posing || b.fakie || b.looped || Math.abs(input.steer || 0) > 0.8 ? 0 : weight > far ? 1 : (b.airArmed || b.fwdFresh) && (weight < -far || input.over) ? -1 : 0;
    b.flipAsk = tuck ? b.flipAsk + dt : 0;
    if (!b.flipDir && b.flipAsk > FLIP_ASK && !b.shut?.over && airFor(b, flipTime(false), world)) { b.flipDir = b.flipLast = tuck; b.overRate = 0; }
    if (b.flipDir) {
      const held = tuck === b.flipDir, turned = Math.abs(b.flipOver), left = TURN - turned;
      if (!held && turned < 1.2) {                     // thought better of it: back to level
        b.overRate = 0; b.flipOver *= Math.exp(-6 * dt);
        if (turned < 0.03) { b.flipOver = b.flipDir = 0; b.snap = false; }
      } else {
        const rate = b.snap ? FLIP_SNAP : FLIP_RATE; b.overRate += ((held ? rate : FLIP_OPEN) - b.overRate) * Math.min(1, dt * 10);
        const again = held && left < 0.8 && airFor(b, (TURN + left - FLIP_NEAR) / rate + 0.1, world);   // room for another: straight on into it
        b.flipOver += b.flipDir * (left < 0.8 && !again ? Math.max(0.5, Math.min(b.overRate, 8 * left)) : b.overRate) * dt;
        if (Math.abs(b.flipOver) >= TURN) { b.flipped++; b.flipOver -= b.flipDir * TURN; if (!again) { b.flipOver = b.overRate = b.flipDir = 0; b.snap = false; } }
      }
    }
    const tipGoal = b.noseHop || b.flipDir || b.flipped && tuck ? 0 : weight > 0.3 ? weight * 0.32 : weight < -0.3 && b.airArmed ? weight * 0.3 : 0;
    b.airTip += (tipGoal - b.airTip) * Math.min(1, dt * 7);
    pitchGoal = (b.vy > 0 ? arc * follow : below + (arc - below) * follow * 0.35) + b.hopTip + b.airTip;
    // In the air the rider can twist the bike to line up the landing, but not change where it is
    // going: land crossed up and the tyres have to scrub the difference off.
    // Holding stand in the air turns the steer into a tabletop instead: the bike laid flat sideways.
    if (!input.stand || b.flipDir || !b.aloft) { b.tableWay = b.tableHeld = 0; b.tableFrom = ''; }   // (aloft 0: only just off the ground, or off a rail)
    if (input.stand && !b.flipDir) {
      const s = input.steer || 0, way = Math.abs(s) > 0.15 ? Math.sign(s) : 0;
      if (!b.standWas) b.tableFrom = 'air';
      b.tableHeld = Math.abs(s) > 0.8 ? (b.tableHeld * way > 0 ? b.tableHeld : 0) + way * dt : 0;
      if (b.tableWay && way === -b.tableWay) { b.tableWay = 0; b.tableFrom = 'done'; }
      else if (!b.tableWay && b.tableFrom !== 'done' && (b.tableFrom || Math.abs(b.tableHeld) > TABLE_ASK)) b.tableWay = way;
    }
    const laid = input.stand && (b.tableWay || !F.play);
    const goal = input.stand && !b.flipDir ? input.steer * (laid ? 1.2 : TABLE_LEAN) : 0;
    b.table += (goal - b.table) * Math.min(1, dt * (goal ? 6 : 12));
    b.tableMost = Math.max(b.tableMost, Math.abs(b.table));
    b.aloft += dt;
    // A whip: steering in the air kicks the bike sideways across the way it is flying (up to about 50
    // degrees), and letting go brings it back in line for the landing. Where it goes doesn't change.
    // A spin: with the hop still held and the stick hard over, the bike keeps turning instead (a 180 in a held hop, a 360
    // off a real lip). Let go and it settles to whichever way is nearer, straight or backwards, for the landing.
    const vh = Math.hypot(b.vx, b.vz), st = b.flipDir || posing ? 0 : input.steer || 0;
    let spinning = !b.noseHop && (b.nollie ? Math.abs(st) > (b.nollie > 1 ? NOLLIE.stick : 0.8) : !!input.hopHeld && Math.abs(st) > 0.8) && !input.stand && !b.spinDone && !b.shut?.spin, rate = b.nollie ? NOLLIE.rate : SPIN_RATE;
    if (spinning && b.nollie && !b.spun && vh > 1) b.spun = clamp(Math.atan2(Math.sin(b.heading - Math.atan2(b.vx, b.vz)), Math.cos(b.heading - Math.atan2(b.vx, b.vz))) * -Math.sign(st), 0, 1.2);
    if (spinning) {
      // Round to a half turn with no time for the next, the spin stops there by itself and is landed, instead of being carried on past it.
      const halves = Math.floor((b.spun + rate * dt) / Math.PI);
      if (F.play) rate *= 1 + SPIN_MORE * clamp(b.spun - Math.PI, 0, 1);
      if (F.play && halves > Math.floor(b.spun / Math.PI) && !airFor(b, (Math.PI - 0.45) / (SPIN_RATE * (1 + SPIN_MORE)), world)) { b.spinDone = true; spinning = false; }
      b.spun += rate * dt; b.spinWay = Math.sign(st);
    }
    if (b.noseHop) { /* turned about the front wheel, above */ }
    else if (vh > 1) {
      const travel = Math.atan2(b.vx, b.vz);
      let w = Math.atan2(Math.sin(b.heading - travel), Math.cos(b.heading - travel));
      if (spinning) w -= Math.sign(st) * rate * dt;
      else {
        const far = Math.abs(w) > 1.25;
        const whipGoal = laid && !b.tableFrom && F.play ? 0 : laid || input.stand && b.flipDir ? w : far || b.spinDone ? (Math.abs(w) > Math.PI / 2 ? Math.sign(w) * Math.PI : 0) : -st * (input.stand ? 0.45 : 0.9);
        w += (whipGoal - w) * Math.min(1, dt * (far ? 7 : st ? 6 : 4));
      }
      b.heading = travel + w;
      b.whipMost = Math.max(b.whipMost, Math.min(Math.abs(w), Math.PI - Math.abs(w)));
      b.drift = Math.max(-0.9, Math.min(0.9, Math.abs(w) < Math.PI / 2 ? w : Math.sin(w) * 1.2));   // for drawing: the rider's chest keeps facing the way they are flying, as far as a back twists
    } else if (!input.stand) b.heading -= st * (spinning ? rate : 1.4) * dt;
    // Air drag in flight too, on the speed through the air, so a crosswind drifts a jump sideways a little.
    const [wx, wz] = b.wind || NO_WIND, ax = b.vx - wx, az = b.vz - wz, drag = AERO * T.aero * (1 + 0.25 * b.stand) * Math.hypot(ax, az) * dt;
    b.vx -= ax * drag; b.vz -= az * drag;
    b.chatter = 0;
  }
  b.pump = Math.max(0, b.pump - dt);
  b.suck = Math.max(0, (b.suck || 0) - dt);
  b.standWas = !!input.stand;
  b.pitch += (pitchGoal - b.pitch) * Math.min(1, dt * 12);
  b.hopTip *= Math.exp(-4 * dt);

  // Move, and stop at the edge of the world.
  const lim = world.HALF - 2;
  b.x += b.vx * dt; b.z += b.vz * dt;
  if (Math.abs(b.x) > lim) { b.x = Math.sign(b.x) * lim; b.vx = 0; }
  if (Math.abs(b.z) > lim) { b.z = Math.sign(b.z) * lim; b.vz = 0; }

  // Trees, rocks, logs and buildings: step back out, and lose the part of the speed that was going in.
  // A rock too big to roll over (ROLLABLE, 28 cm, up to CLIMBABLE, half a metre): ride up onto it front wheel first.
  // Reaching its face with the front up (a manual or wheelie, even from a standstill against it), the front goes up onto
  // it; hit square at over 3 m/s, one up to 36 cm bounces the front up anyway, at a cost. Otherwise the front wheel stops
  // against it, and the rider stays on. Then the back wheel meets it a wheelbase later: unweighted (a press of stand,
  // throwing the weight forward, or a hop) it follows lightly; seated and slow on a tall one it hangs
  // up on the edge, and the pedals grind it over at a walk.
  // A tyre that gives (T.give: wide and soft) wraps over the edge of a rock instead of being stopped by it: it keeps more of the speed,
  // rolls up taller ones at a walk, and bounces up a taller face.
  const ROLL_MAX = world.ROLLABLE ?? 0.28, give = T.give ?? 0, knock = 0.6 * F.knock * (1 - 0.65 * give), wheel = T.radius ?? WHEEL, wheelF = T.radiusF ?? WHEEL;
  if (world.rockUnder && !walking) {
    const [faceH, faceLift] = world.rockUnder(b.x, b.z), v0 = Math.hypot(b.vx, b.vz);
    const clear = b.y - world.height(b.x, b.z);       // a hop coming down onto it: the wheels meet its top and roll on over, not a dead stop in the air
    const hopKnock = F.play && b.hopped ? 0.1 : 0.3;  // a hop pressed late still gets the wheels most of the way up (Finn, 2026-12-29: "you should be able to bunny hop logs well"; a guess)
    const flying = !b.grounded && clear > 0.08;        // skimming a few cm up off a root counts as on the ground: it met the face as a dead stop
    const over = F.play && !b.grounded && clear > faceH;   // hopped clean over: it was met all the same, and cost a quarter of the speed (found 2026-12-29)
    if (faceLift > 0 && faceH > ROLL_MAX && !b.climb && !over) {
      const up = b.wheelie > 0.12 || b.hopping || flying || clear > faceH * 0.6, bounce = faceH <= 0.36 + 0.06 * give && v0 > 3 - give;
      if (up || bounce) {
        const k = 1 - Math.min(0.5, knock * (faceH / wheelF) ** 2 * (up ? hopKnock : 0.85));
        b.vx *= k; b.vz *= k;
        b.climb = faceH; b.rearDue = T.wheelbase / Math.max(v0 * k, 0.6);
        b.rockHit = faceH * (up ? 0.4 : 1); b.pitch += faceH * (up ? 0.5 : 1.5);
      }
    } else if (b.climb && !faceLift && !(b.rearDue > 0)) b.climb = 0;
    if (b.rearDue > 0 && (b.rearDue -= dt) <= 0) {
      const light = b.pump > 0 || b.hopping || !b.grounded, v1 = Math.hypot(b.vx, b.vz);
      if (!light && b.climb > 0.35 && v1 < 2.5) { b.vx *= 0.15; b.vz *= 0.15; b.stuffed = 0.6; }
      else { const k = 1 - Math.min(0.5, knock * (b.climb / wheel) ** 2 * (light ? hopKnock : 0.85)); b.vx *= k; b.vz *= k; }
      b.rockHit = b.climb * (light ? 0.4 : 1);
      b.pitch -= b.climb * 0.8;                        // the back kicks up in its turn
    }
  }
  if (b.past) world.letPast?.(b.past);                 // just off a rail: it isn't in the way till the wheels are down
  const hit = (world.bikeBlocked || world.blocked)(b.x, b.z, Math.max(b.y - world.height(b.x, b.z), walking ? (b.carry ? 1.1 : 0.7) : 0), b.y, !!b.climb);   // a hop, or walking, clears low rocks and logs; with the bike up on the shoulder, a boulder to the hip
  if (b.past) { world.letPast?.(null); if (b.grounded) b.past = null; }
  // b.hit is how fast it went in (m/s, square to the trunk or wall) and b.hitN the way out, for a crash
  // with the rider thrown off (ragdoll.js, when the setting is on); the ride itself goes on as before.
  // b.square is how squarely: 1 head on, 0 only brushing past.
  b.hit = b.square = 0;
  if (hit) {
    const [nx, nz, depth, round] = hit, v0 = Math.hypot(b.vx, b.vz), into = Math.min(0, b.vx * nx + b.vz * nz);
    b.x += nx * depth; b.z += nz * depth;
    b.vx -= into * nx; b.vz -= into * nz;
    b.hit = -into; b.hitN = [nx, nz]; b.square = v0 > 0.1 ? -into / v0 : 0;
    // Clipping a trunk or a boulder at speed (Finn, 2026-12-26: "if you like just clip a tree a little bit, it should be fine"): a shoulder off it.
    // The bike is
    // pushed past it, still pointing where the rider had it, and keeps nearly all of its speed for a brush, less the squarer it was, and at SQUARE no more than it ever did.
    const along = Math.hypot(b.vx, b.vz);
    if (F.play && round && !walking && v0 > CLIP_V && b.square > 0 && b.square < SQUARE) {
      const k = 1 + (v0 / along - 1) * CLIP_KEEP * (1 - b.square / SQUARE);
      b.vx *= k; b.vz *= k;
      b.clip = Math.max(b.clip || 0, -into);           // for the sound and the rumble (riding.js)
    }
    // Off the ground with the hop held (or just pressed), the wheels push off a trunk or a wall: out and up again. Once a jump.
    if (F.play && !b.grounded && !b.bonked && into < -1.2 && (input.hopHeld || input.hop) && !b.looped && !(world.GRINDS?.length && nearest(world.GRINDS, b.x, b.z, REACH))) {   // (something to grind is caught, not kicked away from)
      b.vx -= into * nx * BONK; b.vz -= into * nz * BONK; b.vy = Math.max(b.vy, BONK_UP);
      b.bonked = true; b.hopped = true; b.hit = 0; b.bonk = -into;   // bonk: for the sound and the rumble
    }
  }

  // Fall under gravity. On the ground, take on the ground's own rise rate, so a crest
  // that drops away faster than gravity launches the bike.
  // A small rock or a root under the wheels lifts the bike up and over it. Hitting one costs speed: the wheel has to
  // climb its face. Lifting the front over it (a press of stand just before, a manual or a wheelie) and
  // letting the back roll over light costs about a third as much; seated, the most. Too slow and too tall
  // and the front wheel stops against it.
  let [rockH, lift] = world.rockUnder ? world.rockUnder(b.x, b.z) : [0, 0];
  // At a low frame rate a step can be longer than a root is wide: look half a step back too.
  const passed = !lift && world.rockUnder ? world.rockUnder(b.x - b.vx * dt / 2, b.z - b.vz * dt / 2)[0] : 0;
  if (passed) rockH = passed;
  const wheelsDown = b.grounded;                       // (as of the last step: a bike still in the air over a root has not met it yet)
  if ((lift > 0 || passed) && !b.onRock && b.grounded && !walking && rockH <= ROLL_MAX) {
    const v0 = Math.hypot(b.vx, b.vz), light = b.pump > 0 || b.wheelie > 0.05 || b.hopping;
    if (rockH > 0.17 + 0.08 * give && !light && v0 < 2.5 - give) { b.vx *= 0.1; b.vz *= 0.1; b.stuffed = 0.6; }
    else { const k = 1 - Math.min(0.5, knock * (rockH / wheelF) ** 2 * (light ? 0.3 : b.stand ? 0.6 : 0.85)); b.vx *= k; b.vz *= k; }   // a root costs little, a rock half a wheel high a lot
    b.rockHit = rockH * (light ? 0.4 : 1);              // for the camera and rumble
    b.stored = Math.max(b.stored, Math.min(1, rockH / 0.2));
    b.pitch += rockH * 1.5;                            // the front kicks up as it meets it
  }
  b.onRock = lift > 0 && (wheelsDown || b.onRock);     // landed onto one: the knock comes on the next step, not never
  b.liftWas = Math.max(lift, (b.liftWas || 0) - dt * 2);   // how far a rock or root has had the bike up, lately
  b.stuffed = Math.max(0, (b.stuffed || 0) - dt);
  const ground = world.height(b.x, b.z) + lift, wasAir = !b.grounded;
  b.vy -= G * dt;
  b.y += b.vy * dt;
  // Tyres and legs keep the wheels down over a small crease: a rolling bike still counts as on the
  // ground until it has floated HUG clear of it. A real crest carries it past that and it flies.
  // Carried round a berm the tyres stay on it: its bank and its ends don't throw the bike (a hop still leaves it).
  if (b.rail > 0.3 && pressed && !wasAir && !b.hopping && !hop && b.y - ground < 0.6) b.y = Math.min(b.y, ground);
  if (b.wall > 0.3 && !wasAir && !b.hopping && !hop && (input.steer || 0) * b.camber < -0.1 && b.y - ground < 0.4) b.y = Math.min(b.y, ground);   // turning back down a wall the legs keep the tyres on it: straight on over the top it still flies
  const contact = b.y <= ground;
  b.grounded = contact || (!wasAir && !b.hopping && b.y - ground < HUG + b.liftWas);   // off the back of a rock or root the wheel follows it down rather than flying
  if (F.play && !b.grounded && !wasAir && b.lipUp !== null) {
    const v = Math.hypot(b.vx, b.vz);
    if (v > 3 && !world.OWN_JUMPS?.some(j => Math.hypot(b.x - j[0], b.z - j[1]) < j[3] / 2 + 2)) {
      const dx = b.vx / v * SOAK.reach, dz = b.vz / v * SOAK.reach, trail = (world.height(b.x + dx, b.z + dz) - world.height(b.x - dx, b.z - dz)) / (2 * SOAK.reach);
      b.vy -= Math.min(SOAK.most, Math.max(0, b.lipUp - trail * v - SOAK.free) * (1 - (b.pump > 0 ? SOAK.pump : SOAK.keep)));
    }
    b.lipUp = null;
  }
  b.impact = 0;
  if (b.grounded && wasAir) {
    // Landing: the part of the speed square to the ground is the impact; the part along it is kept.
    // Touching down on a downslope (the landing ramp, the back of a roller) keeps nearly all of it and
    // can even add some; landing flat hurts; landing on an upslope (casing it) throws speed away.
    const vh = Math.hypot(b.vx, b.vz), ux = vh > 0.1 ? b.vx / vh : fx, uz = vh > 0.1 ? b.vz / vh : fz;
    const s = world.height(b.x + ux * 0.5, b.z + uz * 0.5) - world.height(b.x - ux * 0.5, b.z - uz * 0.5), n = Math.hypot(1, s);
    const along = (vh + b.vy * s) / n;
    b.impact = Math.max(0, (s * vh - b.vy) / n) * (b.stand ? 0.7 : 1) / (b.hopped ? Math.max(1, spring) : 1);   // standing, the legs soak up a third of it; and legs that hop higher take their own landing
    b.stored = Math.max(b.stored, Math.min(1, b.impact / 4));   // the tyres are squashed: a hop now gets some of it back
    // A landing harder than the tyres can take bottoms the rim out (soft tyres sooner): it costs more speed.
    b.rimStrike = b.impact > T.rimHit;
    // A slack chain (a single speed in vertical dropouts with nothing to tension it) jumps off on a hard landing: two
    // seconds with no drive while the rider pops it back on.
    if (T.slack && b.impact > 2.5) b.dropped = 2;
    const won = [], did = n => { if (b.trick) won.push(b.trick); b.trick = n || ''; };   // everything done in this jump: they are all paid, the last of them as b.trick and the rest in b.combo
    did();
    if (b.nollie > 1 && !b.looped) did('Nollie!');
    if (b.bonked) did('Bonk!');
    const on = b.twirl === 'bar' && b.barFloor && b.wheelie > 0.05 && !b.looped && !input.walk;   // begun in a wheelie and only bumped off the ground, or hopped: the bars go on round
    if (!on && b.twirl && b.twirlAt > 0.8) { if (b.twirl === 'bar') b.bars = (b.bars || 0) + 1; else b.tails = (b.tails || 0) + 1; }   // as good as round
    if (b.bars && !on) did(b.bars > 1 ? 'Double barspin!' : 'Barspin!');
    if (b.tails) did(b.tails > 1 ? 'Double tailwhip!' : 'Tailwhip!');
    if (!input.walk) for (const n of ['No-hander!', 'Superman!', 'Can-can!']) if (b.poses?.[n] > 0.25) did(n);
    did();
    // Land still laid over from a tabletop and the bike washes out; land it straight and it's a trick.
    if (Math.abs(b.table) > 0.45 && !b.looped && !b.sure) { b.looped = 1.5; b.crash = 'landed sideways!'; b.vx *= 0.4; b.vz *= 0.4; }
    else if (Math.abs(b.table) > 0.45 && b.sure) { b.vx *= b.sure.flat; b.vz *= b.sure.flat; }
    else if (b.tableMost > 0.7) b.trick = 'tabletop';
    else if (b.footOff > 0.2 && !input.walk && !won.some(n => /^(No-h|Sup|Can)/.test(n))) b.trick = 'Foot off!';
    b.footOff = 0; b.footOut = false; did();
    // Land still whipped and the back wheel touches down crossed up: the bike drifts out of it, the tyres
    // scrubbing it straight over half a second or so. Too far across (past about 57 degrees) and it's down.
    const crossed = vh > 1 ? Math.atan2(Math.sin(b.heading - Math.atan2(b.vx, b.vz)), Math.cos(b.heading - Math.atan2(b.vx, b.vz))) : 0;
    const backward = Math.PI - Math.abs(crossed);     // how far off pointing straight back the way it came
    if (vh > 1 && backward < 0.5 && !b.looped) {
      // Landed tail first, within about 28 degrees: rolling fakie now, or out of fakie (a half cab) if it was already.
      b.heading += Math.PI; b.fakie = !b.fakie; b.flip = b.fakie ? Math.PI : 0; b.fakieRun = 0;
      b.trick = b.spun > 7.5 ? '540!' : b.fakie ? '180!' : 'Half cab!';
      if (backward > 0.12) b.landDrift = 0.9;
    } else if (Math.abs(crossed) > 1 && b.sure) { b.heading -= crossed; b.fakie = false; b.flip = 0; b.vx *= b.sure.askew; b.vz *= b.sure.askew; }        // (b.sure: the skill called Rubber bones, tumble.js: nothing throws you, but only a landing of your own keeps its speed)
    else if (Math.abs(crossed) > 1 && !b.looped) { b.looped = 1.5; b.crash = 'landed sideways!'; b.vx *= 0.4; b.vz *= 0.4; b.fakie = false; b.flip = 0; }
    else {
      if (Math.abs(crossed) > 0.12) b.landDrift = 0.9;
      if (b.spun > 5.2 && Math.abs(crossed) < 0.5) b.trick = '360!';
      else if (b.whipMost > 0.6 && b.aloft >= WHIP_AIR && !b.spinDone) b.trick = 'whip';
    }
    did();
    // A flip: all the way round, or near enough, is landed on the wheels; short of that it isn't.
    if (Math.abs(b.flipOver) > Math.PI) { b.flipOver -= Math.sign(b.flipOver) * TURN; if (Math.abs(b.flipOver) < FLIP_NEAR) b.flipped++; }
    if (Math.abs(b.flipOver) >= FLIP_NEAR && b.sure) { b.flipOver = 0; b.vx *= b.sure.over; b.vz *= b.sure.over; }
    else if (Math.abs(b.flipOver) >= FLIP_NEAR && !b.looped) { b.looped = 1.5; b.crash = Math.abs(b.flipOver) > 2 ? 'landed upside down!' : 'not quite round!'; b.vx *= 0.4; b.vz *= 0.4; }
    else if (b.flipped && !b.looped) b.trick = b.flipLast > 0 ? b.flipped > 1 ? 'Double backflip!' : 'Backflip!' : b.flipped > 1 ? 'Double front flip!' : 'Front flip!';
    did();
    b.trick = won.pop() || ''; b.combo = b.looped ? [] : won;
    if (b.looped) b.trick = '';
    else if (b.trick && F.play) b.reserve = Math.min(RESERVE * (b.lungs ?? 1), b.reserve + REST * (1 + won.length));
    if (!on || b.looped) { b.twirl = b.twirlNext = ''; b.twirlAt = b.bars = 0; }
    b.pose = ''; b.tails = 0; b.poses = null; b.bonked = b.spinDone = false;
    b.flipDir = b.overRate = b.flipAsk = b.flipped = 0; b.snap = false;
    b.table = 0; b.tableMost = 0; b.whipMost = 0; b.spun = 0; b.aloft = 0;
    // Landed on a log or a rock (a wheel, or the bike's middle) with both brakes on: a stall. Which wheel is on it names it;
    // with the weight thrown the other way the far wheel hangs in the air (a nose pick, a back wheel stall).
    if (!b.looped && !b.fakie && world.rockUnder && vh < 7 && Math.max(input.front || 0, input.brake || 0) > 0.5 && Math.max(input.rear || 0, input.brake || 0) > 0.5) {
      const half = T.wheelbase / 2, hx = Math.sin(b.heading), hz = Math.cos(b.heading);
      const fr = world.rockUnder(b.x + hx * half, b.z + hz * half)[0], re = world.rockUnder(b.x - hx * half, b.z - hz * half)[0];
      const tall = Math.max(rockH, fr, re), tilt = Math.asin(Math.min(0.8, tall / T.wheelbase));
      if (tall >= 0.15) {
        let up = 0;
        b.wheelie = b.wheelieRate = b.nose = b.noseRate = 0;
        if (rockH >= fr && rockH >= re) b.stall = 'Stall!';
        else if (fr >= re) { if (b.airTip < -0.15) { b.stall = 'Nose pick!'; b.nose = 0.35; up = tall; } else { b.stall = 'Front wheel stall!'; b.wheelie = tilt; } }
        else if (b.airTip > 0.15) { b.stall = 'Back wheel stall!'; b.wheelie = 0.5; up = tall; }
        else { b.stall = 'Rear wheel stall!'; b.nose = tilt; }
        b.stallT = b.stallLean = b.stallRate = 0; b.stallY = ground + up; b.vx = b.vz = 0;
      }
    }
    // Landed with the weight back, the back wheel touches first and the front stays up (a manual if it is held there);
    // weight forward, the front wheel takes it with the back still in the air.
    if (b.stall) { /* posed above */ }
    else if (!b.looped && b.airTip > 0.15) b.wheelie = Math.max(b.wheelie, b.airTip);
    else if (!b.looped && b.airTip < -0.15) { b.nose = -b.airTip; b.noseFwd = true; b.wheelie = b.wheelieRate = 0; }
    b.airTip = 0; b.airArmed = false; b.noseHop = false;
    if (b.nollie) { b.nollie = 0; if (input.front > 0.3) { b.leverHeld = 'front'; b.leverFor = 0; } if (b.fakie) { b.roundStick = Math.sign(thumb); b.roundRest = ROUND.rest; } }   // the lever still in from the stoppie is not a grab, nor the stick still over a turn
    if (vh > 0.1) { const k = Math.max(0, along) / vh * (b.rimStrike ? 0.8 : b.impact > 5.5 ? 0.88 : 1); b.vx *= k; b.vz *= k; }   // a heavy landing scrubs speed too
  }
  // A bunny hop: with the front already coming up (a manual or wheelie, or the stick back) the pop is the pull-then-push
  // of a real one, front first and about a quarter higher than a level hop.
  const pop = hop && (b.wheelie > 0.1 || (input.lean ?? 0) > 0.5) ? BUNNY : 1;
  if (contact) {
    b.y = ground;
    // The ground's rise rate, but never steeper than 45 degrees' worth: a sudden step (a kerb, the
    // bank of a reservoir) lifts the bike onto it instead of firing it into the sky.
    const speed = Math.hypot(b.vx, b.vz), px = b.x - b.vx * dt, pz = b.z - b.vz * dt, land = ground - lift, rise = (land - world.height(px, pz)) / dt;   // the land's own rise: a rock or root's is soaked up by tyres and legs, not a launch
    b.vy = Math.max(-speed, Math.min(speed, speed > 1 ? speed * lipOf(rise / speed, (land - world.height(b.x - b.vx / speed * WHEELBASE, b.z - b.vz / speed * WHEELBASE)) / WHEELBASE) : rise)) + hop * pop;
    b.lipUp = b.vy - hop * pop;                        // what the ground alone gives (SOAK)
    b.hopping = hop > 0;
    if (hop) { b.hopped = true; b.hopTip = b.noseHop ? 0 : pop > 1 ? 0.34 : 0.22; } else b.hopped = false;
  } else if (b.grounded && hop) {                      // a hop from that light contact
    b.vy = Math.max(b.vy, 0) + hop * pop;
    b.hopping = true; b.hopped = true; b.hopTip = b.noseHop ? 0 : pop > 1 ? 0.34 : 0.22;
  } else if (hop && !b.hopped) {                       // or a moment after rolling off a lip
    b.vy = Math.max(b.vy, 0) + hop * pop;
    b.hopping = true; b.hopped = true; b.hopTip = b.noseHop ? 0 : pop > 1 ? 0.34 : 0.22;
  }
  if (!b.grounded && catchOn(b, input, world)) {       // down onto something to slide on: a spin of the bars or the tail over halfway counts, and all of the jump is paid at the landing
    if (b.twirl && b.twirlAt > 0.5) { if (b.twirl === 'bar') b.bars = (b.bars || 0) + 1; else b.tails = (b.tails || 0) + 1; }
    b.twirl = b.twirlNext = b.pose = ''; b.twirlAt = 0; b.bonked = b.spinDone = false;
  }
}
