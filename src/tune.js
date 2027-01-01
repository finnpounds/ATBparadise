// How a build rides: turns the chosen parts into the numbers the physics uses, and measures the result.
import { resolve, gearing, wheelStrength, bagRoom } from './catalogue.js';
import { layout, dropOf, setPost } from './geometry.js';
import { createBike, stepBike, G_PUSH } from './physics.js';
import { SURFACES } from './surfaces.js';
import * as US from './units.js';
// How far the rider leans, for the ride's numbers: the seatpost counts from where the bike is set up, so putting every saddle up (2026-12-29) changed how the bikes look and not how they ride.
const rideLean = p => layout({ ...p, fit: { ...p.fit, post: (p.fit?.post ?? 0) - setPost(p.frame) } }).lean;

const clamp01 = x => Math.max(0, Math.min(1, x));

// condition: how good each fitted part is, 0 to 1, by slot, and how true the wheels are (true). Missing means as new.
// How much more each frame's own steering is made to differ from the stock frame's, and the stock frame's own (its raw number).
const FEEL = 1.7, QUICK_STOCK = 0.7994, HEFT_STOCK = 0.03113;   // the stock build's raw steering (Karakoram, stock stem)
export function tuneFor(build, condition = {}) {
  const p = resolve(build), c = slot => condition[slot] ?? 1, gear = gearing(p);
  const drive = (c('chain') + c('cassette') + c('rearMech') + c('shiftHousing')) / 4;   // how clean and straight the shifting parts and cable are
  // A wheel knocked out of true rubs the brake pads once in every turn: drag, a squeal, and brakes
  // that grab and let go. Under 85% true it starts to rub.
  // Disc brakes grip a rotor on the hub, so a wobbly rim rubs nothing.
  const disc = p.brakes.type === 'disc', rub = disc || p.brakes.id === 'none' ? 0 : Math.max(0, (0.85 - (condition.true ?? 1)) / 0.85);
  // float: how well the tyre rides on top of soft ground, 0 at 32 mm wide to 1 at 60 mm.
  // The numbers are centred on a 53 mm, fairly knobby tyre.
  // Handling from the frame. Trail (how far the tyre's contact patch sits behind where the steering
  // axis meets the ground) comes from the head angle, the wheel's size and the fork's rake (offset);
  // more trail and a longer wheelbase make a calmer, slower-steering bike, less a quicker, twitchier
  // one. Short chainstays put the rider over the back wheel, so the front comes up more easily.
  const L = layout(p), ha = p.frame.headAngle * Math.PI / 180, small = p.frame.wheel === '20', smallF = small || p.frame.wheelF === '20';   // 20" wheels
  // A cargo bike's little front wheel leaves it almost no trail on paper, but the rod and the bed's weight steady it: it counts as 60 mm.
  const trail = Math.max(p.frame.bed ? 0.06 : -1, (L.Rf * Math.cos(ha) - (p.frame.rake ?? 0.045)) / Math.sin(ha));
  const wheelbase = L.front[2] - L.rear[2], clampTo = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const float = clamp01((p.tyres.width - 32) / 28) - 0.75, knob = p.tyres.knob - 0.8;
  const fat = clamp01((p.tyres.width - 60) / 40);        // past 60 mm: a fat bike's tyre, heavy and draggy on hard ground
  // Tyre pressure, -1 soft to +1 firm. Firm rolls faster on smooth pavement; soft lets the tyre wrap
  // over roots and stones, so off-road it rolls faster, grips more and shakes the rider less (the
  // casing soaks up what would otherwise be lost lifting the bike and rider over every bump), until
  // it is so soft the rim bottoms out on a hard landing.
  const psi = (p.fit?.psi || 0) / 10;
  // The frame's own feel (2026-12-19, "tune every frame so it rides differently"). Flex: thin steel tubes give
  // under a stomp on the pedals and spring the rider over the bumps; oversized aluminium is stiff, so every
  // pedal stroke goes into the wheel and every root into the hands; titanium sits between. Fatter tubes stiffen
  // any metal. The frame's weight is in the power: the rider and bike weigh about 90 kg, so a kilo less is a
  // percent more speed up a climb. Stability: a quick front is darty at speed over rough ground; a calm one holds
  // its line. Climbing: a light front (short stays, slack seat angle) wanders on steep seated climbs, and short
  // stays put weight on the back tyre, so it digs in.
  const metal = p.frame.metal ?? 'steel', tubes = p.frame.fat ?? 1;
  const flex = clampTo({ steel: 1, titanium: 0.75, aluminium: 0.3 }[metal] / tubes ** 2 * (p.frame.spring ?? 1), 0.08, 1);     // spring: what a braced or a curved frame's shape does to it (worldframes.js)
  const frameKg = (p.frame.kg ?? (metal === 'aluminium' ? 1.7 * tubes ** 0.3 : metal === 'titanium' ? 1.5 : 2.3 * tubes ** 0.6)) + (p.fork?.kg ?? 0), blades = 1 - 0.3 * ((p.fork?.give ?? 1) - 1);   // a swapped fork (forks.js): its weight against the frame's own, and how its blades give over the bumps (a guess)
  // Steering from the geometry (raw), then each frame's difference from the stock Karakoram's made 1.7 times as big (Finn's
  // next batch, 2026-12-20: "if you can't feel the frame differences yet, make them stronger"): most 90s frames sat within 3%
  // of each other. The Karakoram itself steers exactly as before.
  const raw = 0.07 / Math.max(0.03, trail) * 1.07 / wheelbase * clampTo((100 / L.stemLength) ** 0.25, 0.85, 1.2);
  const quick = clampTo(QUICK_STOCK + FEEL * (raw - QUICK_STOCK), 0.7, 1.4);
  // How hard the front pushes back in a turn (physics.js SET): the weight on the front wheel times the trail, 1 on the stock bike. The rider's middle is taken between
  // the hips, the hands and the pedals, so a longer stem, lower bars or a saddle moved puts more on the front; the shares are guesses.
  const front = clampTo((0.47 * L.hip[2] + 0.21 * L.hand[2] + 0.32 * L.bb[2] - L.rear[2]) / wheelbase, 0.25, 0.65), heft = clampTo(front * trail * Math.sin(ha) / HEFT_STOCK, 0.2, 2);
  const lift = p.frame.bed ? 0.6 : clampTo((0.44 / p.frame.chainstay) ** 3, 0.7, 1.4);   // a metre of bike out in front hardly comes up
  return {
    rollHard: Math.max(0.4, 1 + knob + 0.3 * float) * (1 - 0.15 * psi) * (1 + 0.8 * rub)        // knobs and width drag on pavement,
      * (1 + 0.5 * fat) * (p.tyres.studs ? 1.25 : 1),                                          // and so do fat tyres and studs (they buzz on dry tarmac)
    rollLoose: (1 - 0.6 * float - 0.15 * knob) * (1 + 0.12 * psi) * (1 + 0.5 * rub) * (1 + 0.3 * fat)
      * (small ? 1.2 : smallF ? 1.08 : 1),   // width floats, knobs dig in a little; a fat tyre is heavy work off the snow; a small wheel drops into every hole
    gripHard: (1 - 0.1 * knob) * (0.85 + 0.15 * c('tyres')) * (1 - 0.04 * psi),              // perished rubber grips less
    gripLoose: (1 + 0.5 * knob + 0.3 * float) * (0.85 + 0.15 * c('tyres')) * (1 - 0.1 * psi),
    rimHit: Math.max(2.5, 3.5 + 2.5 * psi + 4 * clamp01((p.tyres.width - 32) / 28)),   // m/s into the ground that bottoms the rim out
    rings: gear.rings,                                       // the ones the rider can actually use
    cogs: gear.cogs,
    // A crisp, clean group shifts in under a tenth of a second; an old gummed-up or mismatched one takes four times that.
    shiftTime: 0.06 + 0.5 * (1 - gear.shift * (0.5 + 0.5 * drive)),
    byFeel: gear.lever === 'ratchet' ? 1 : gear.lever === 'friction' ? 1.4 : 0,   // no clicks in the back shifter: how far off each gear is first found (physics.js), less with a fine ratchet to hold it
    lever: gear.lever,                                       // for the sound: the shifter's mechanism (soundkit.js LEVERS)
    clicks: gear.lever === 'barend' && p.shifters.type === 'downtube' ? 'downtube' : gear.lever === 'trigger' && p.shifters.speeds >= 10 ? 'modern' : gear.lever,   // and closer still, for its recording (recorded.js LEVER_TAKES)
    cogset: p.cassette.kind === 'freewheel' && gear.cogs.length > 1 ? 'old' : Math.max(...gear.cogs) >= 42 ? 'wide' : 'ramped',   // how the chain crosses, for the sound: plain teeth, a dinner plate, or shaped ramps
    eff: (p.hubs.eff ?? 1) * (1 - 0.018 * (p.post.perch ?? 0) - 0.008 * (p.stem.cush ?? 0)) * (0.88 + 0.08 * c('chain') + 0.04 * c('cassette')),    // a dirty chain and worn cogs waste effort, and so do a hub gear's little cogs
    aero: 1.15 - 0.3 * (rideLean(p) - 10) / 52,          // sitting upright catches more wind
    // Mismatched levers lose power, and so do worn pads, a gummed-up cable, a worn rim and a bent wheel.
    // A disc brake's power grows with its rotor (160 mm is the reference); it never touches the rim, and a
    // hydraulic one has no cable to gum up.
    brake: 1.12 * p.brakes.power * gear.brake * (0.72 + 0.28 * c('brakes')) * (p.brakes.hydraulic ? 1 : 0.85 + 0.15 * c('brakeHousing'))
      * (disc ? (p.rotors.size / 160) * (0.85 + 0.15 * c('rotors')) : (0.85 + 0.15 * c('rims')) * (1 - 0.3 * rub)),
    // Wet rims lose much of a rim brake's bite until the pads wipe them; a rotor sheds water and keeps it.
    wetBrake: disc ? 0.05 : 0.3,
    disc,                                                    // for the sound: pads on a rotor, not a rim
    squeal: c('brakes') < 0.6 || rub > 0.15,                 // glazed pads squeal, and so does a rim rubbing them
    rub,                                                     // 0 for true wheels, up to 1
    wheel: wheelStrength(p),                                 // how well the wheels hold true
    // A short stem quickens the steering and a long one calms it (a 100 mm stem is neutral).
    quick,
    front, heft,                                             // the share of the weight on the front wheel, and how hard it pushes back in a turn
    lift,
    radius: small ? L.R : undefined, radiusF: smallF ? L.Rf : undefined,   // 20" wheels meet a rock steeper and turn the cranks faster (physics.js WHEEL otherwise)
    wheelbase,
    bbHeight: L.bb[1],                                       // m off the ground: a low bottom bracket strikes its pedals sooner in corners
    knob: p.tyres.knob,                                      // knobs shed mud: wet trails cost them less grip
    studs: p.tyres.studs ? 1 : 0,                            // carbide studs bite into ice and packed snow
    snowFloat: clamp01((p.tyres.width - 38) / 52),           // how well the tyre rides on top of snow and loose sand: 0 at 38 mm, 0.3 stock, 0.9 for a 3.0" plus tyre, 1 for a fat one
    soft: (1.25 - 0.5 * clamp01((p.tyres.width - 32) / 28)) * (1 + 0.3 * psi)   // fat, soft tyres soak up the chatter,
      * (0.9 + 0.45 * (1 - flex)) * blades,                                                // and so does a springy steel frame; stiff aluminium passes it on
    // How far the tyre gives over a rock and springs back (physics.js, tyrespring.js): 0 at 28 mm, 0.33 stock, 0.6 for 3", 1 for a fat one; soft gives more.
    give: clamp01((p.tyres.width - 28) / 75 * (1 - 0.3 * psi)),
    flex,                                                    // 1 thin steel, about 0.1 a fat aluminium tube
    frameKg,
    mass: (87.7 + frameKg - Object.values(p).reduce((g, q) => g + (q?.saves ?? 0), 0) / 1000) / 90,   // less what was drilled out;                            // rider and bike against a 90 kg reference with a 2.3 kg steel frame
    nervous: clampTo((raw - 0.92) / 0.4, 0, 1),            // how darty the front is at speed over rough ground
    wander: clampTo(2.5 * (lift - 1) + 0.15 * (73 - p.frame.seatAngle), 0, 1),   // how light the front gets on a steep seated climb
    bite: 1 + 0.3 * (lift - 1),                              // the back tyre's hold climbing, from the weight on it
    trail,
    // How the freewheel sounds: a threaded single-speed freewheel clicks with its own pawls; a fixed cog never coasts.
    hub: gear.fixed ? { points: 0, pitch: 0, loud: 0 } : p.cassette.kind === 'freewheel' ? { points: p.cassette.points ?? 18, pitch: p.cassette.pitch ?? 3300, loud: p.cassette.loud ?? 0.85, threaded: true }
      : { points: p.hubs.points, pitch: p.hubs.pitch, loud: p.hubs.loud },
    brakeless: p.brakes.id === 'none',                      // a brakeless fixed gear: the brake buttons push and resist the pedals
    hubGears: gear.hubGears,                                 // gears inside the hub: they change without the cranks turning (physics.js), and are counted, not named by their teeth (geardial.js)
    coaster: !!p.hubs.coaster,                               // the back brake is in the hub, worked by pushing back on the pedals
    tow: p.trailer.len ?? 0,                                 // m from the back axle to a trailer's (towing.js)
    drop: dropOf(p),                                         // m a dropper post lets the saddle down when you are off it (physics.js seatDown)
    dropQuick: p.post.remote ? 7 : 2.5,                      // how fast it goes, a share of its travel a second: with the lever under the saddle you have to reach for it
    perch: p.post.perch ?? 0,                                // how much a sprung post takes off the bumps while you sit, 0 to 1
    cush: p.stem.cush ?? 0,                                  // and a sprung stem, for the hands, sitting or standing
    keeps: p.fenders.keeps ?? 0,                             // mud and wet the fenders catch (apparel.js soil, economy.js), 0 to 1
    drink: p.bottle.drink ?? 0,                              // a bottle on board: the legs come back that much sooner
    fixed: gear.fixed,                                       // a fixed cog: the cranks turn with the wheel, no coasting
    slack: gear.slack,                                       // a slack chain (vertical dropouts, nothing to tension it): it comes off on hard landings
    tread: { knob: p.tyres.knob, width: p.tyres.width },    // knobby tyres hum on tarmac
    chain: c('chain'),                                      // a worn chain is noisier
    whistle: clamp01((Object.values(p).filter(q => q?.drilled).length - 7) / 3),   // drilled all over, a bike whistles at speed (sound.js): from eight parts, fully from ten
  };
}

// The frame's manners in words, for the parts screen.
export function feelOf(p, tune) {
  const metal = p.frame.metal ?? 'steel';
  return {
    frame: `${tune.flex > 0.85 ? 'springy' : tune.flex > 0.45 ? 'lively' : tune.flex > 0.2 ? 'firm' : 'stiff'} ${metal}, about ${US.pounds(tune.frameKg, 1)}`,
    speed: tune.nervous > 0.5 ? 'darty over rough ground' : tune.nervous > 0.15 ? 'a little lively when it\'s rough' : 'holds its line',
    climb: tune.wander > 0.5 ? 'front wanders on steep seated climbs' : tune.wander > 0.2 ? 'front goes light on steep climbs' : 'front stays planted',
  };
}

export const STOP_FROM = 20;   // mph
// Measured by riding the physics on endless test ground, so the numbers are what you get in the world.
export function rideStats(build, condition) {
  const p = resolve(build), tune = tuneFor(build, condition), DT = 1 / 60;
  const ground = (surface, slope = 0) => ({ SURFACES, HALF: Infinity, height: (x, z) => z * slope, surfaceAt: () => surface, blocked: () => null });
  const cruise = (world, snow = 0) => {
    const b = createBike(0, 0, 0, world, tune);
    b.snow = snow;
    for (let t = 0; t < 40; t += DT) stepBike(b, { pedal: 1, brake: 0, steer: 0 }, DT, world);
    return Math.max(0, b.vz * 3.6);
  };
  const road = ground('road'), stopper = createBike(0, 0, 0, road, tune);
  stopper.vz = STOP_FROM / US.MPH;
  while (stopper.vz > 0) stepBike(stopper, { pedal: 0, brake: 1, steer: 0 }, DT, road);
  // The steepest dirt slope the bike can be ridden up from a crawl: what the lowest gear (or the
  // tyres' traction) can push, less rolling drag, against gravity. Beyond this the rider walks.
  const { G, PUSH, crawl } = G_PUSH, lowest = tune.rings[0] / tune.cogs[0] * (tune.radius ?? 0.335) / 0.335, dirtGrip = SURFACES.dirt.grip * tune.gripLoose;
  const spare = Math.min(PUSH * crawl(lowest) * tune.eff / lowest, dirtGrip * G) - SURFACES.dirt.roll * tune.rollLoose;
  return {
    road: cruise(road),                       // km/h flat out on pavement
    dirt: cruise(ground('dirt')),             // km/h flat out on singletrack
    mud: cruise(ground('mud')),               // km/h in mud; walking pace means the tyres can't cope
    get sand() { return cruise(ground('sand')); },   // km/h on loose sand, and in deep snow: measured only when asked for
    get deep() { return cruise(ground('grass'), 0.9); },
    climb: 100 * Math.tan(Math.asin(Math.max(0, Math.min(0.99, spare / G)))),   // steepest rideable dirt climb, %
    grip: dirtGrip,                           // sideways g the tyres hold on dirt
    stop: stopper.z,                          // metres to stop from STOP_FROM on pavement
    shift: tune.shiftTime,                    // seconds a rear shift takes
    comfort: Math.round(p.saddle.comfort * 0.6 + (62 - rideLean(p)) / 52 * 2 + clamp01((p.tyres.width - 32) / 28) * 2 - (p.fit?.psi || 0) / 10 + (tune.flex - 0.5) + 2.2 * tune.perch + 1.2 * tune.cush),   // steel's spring is comfier than stiff aluminium   // out of 10; firm tyres are harsher
    carry: bagRoom(p),                        // room in all the racks and bags
    steering: tune.quick,                     // how quickly it tips into a turn: 1 is middling, more is quicker
    trail: tune.trail * 1000,                 // mm
    wheelbase: tune.wheelbase * 1000,         // mm
    flex: tune.flex, frameKg: tune.frameKg, nervous: tune.nervous, wander: tune.wander,
  };
}

// The test loop (2026-12-19, "a test ride loop where you can compare two bikes back to back"): the same rider
// rides every bike round the same made-up loop, a section at a time, on the real physics, so two bikes can be
// put side by side. Each section is timed; the rough descent also says how much it shook. Same ground and same rider every time, so the differences are the bike's.
export const LOOP = [
  { id: 'sprint', name: 'Sprint', note: 'an eighth of a mile of flat dirt from a standstill, standing' },
  { id: 'flick', name: 'Flick', note: 'at 12 mph, leant hard one way, thrown over the other way' },
  { id: 'climb', name: 'Climb', note: '500 ft of 12% dirt, seated' },
  { id: 'descent', name: 'Rough descent', note: '1,000 ft down 8% over roots and rocks, coasting' },
  { id: 'hairpin', name: 'Hairpin', note: 'a 180° switchback on gravel, braking in' },
];
export function testLoop(build, condition) {
  const tune = tuneFor(build, condition), DT = 1 / 60;
  const ground = (surface, h = () => 0) => ({ SURFACES, HALF: Infinity, height: h, surfaceAt: () => surface, blocked: () => null });
  const ride = (world, until, input, limit = 90, b = createBike(0, 0, 0, world, tune)) => {
    let t = 0, off = 0, n = 0, shake = 0;
    for (; t < limit && !until(b); t += DT) {
      const i = input(b); stepBike(b, i, DT, world);
      if (i.off != null) { off += i.off * i.off; n++; }
      shake += (b.chatter || 0) * DT;
    }
    return { t, off: n ? Math.sqrt(off / n) : 0, shake: shake / Math.max(t, 1), b };
  };
  const out = {};
  out.sprint = ride(ground('dirt'), b => b.z >= 200, () => ({ pedal: 1, brake: 0, steer: 0, stand: 1 }));
  // Flick: at 20 km/h, leant over hard one way, the stick thrown the other: the time until the bike is leant over as far
  // the other way. It is what a slalom or a sudden line change asks of a frame: quick fronts flick over sooner.
  const flat = ground('dirt'), fl = createBike(0, 0, 0, flat, tune), hold = bb => Math.hypot(bb.vx, bb.vz) < 5.5 ? 1 : 0;
  fl.vz = 20 / 3.6;
  for (let t = 0; t < 1; t += DT) stepBike(fl, { pedal: hold(fl), brake: 0, steer: 1 }, DT, flat);
  const peak = Math.abs(fl.lean);
  out.flick = ride(flat, bb => bb.lean < -0.8 * peak, bb => ({ pedal: hold(bb), brake: 0, steer: -1 }), 3, fl);
  out.climb = ride(ground('dirt', (x, z) => z * 0.12), b => b.z >= 150, () => ({ pedal: 1, brake: 0, steer: 0 }), 120);
  const rough = (x, z) => -z * 0.08 + 0.05 * Math.sin(z * 2.3) + 0.03 * Math.sin(z * 5.1 + 1) + 0.02 * Math.sin(x * 3 + z * 1.7);
  const down = createBike(0, 0, 0, ground('dirt', rough), tune);
  down.vz = 3;                                       // rolling in: stopped, a foot would go down
  out.descent = ride(ground('dirt', rough), b => b.z >= 300, () => ({ pedal: 0, brake: 0, steer: 0 }), 90, down);
  // Hairpin: in at 25 km/h, brake to the bend's speed, round a 6 m radius on gravel, out the other way.
  const pin = createBike(0, 0, 0, ground('gravel'), tune);
  pin.vz = 25 / 3.6;
  out.hairpin = ride(ground('gravel'), b => b.heading < -Math.PI + 0.05 && b.z < 30, b => {
    const v = Math.hypot(b.vx, b.vz), z = b.z;
    if (z < 30 && b.heading > -0.2) return { pedal: 0, brake: v > 5 && z > 18 ? 1 : 0, steer: 0 };
    return { pedal: v < 4.5 ? 1 : 0, brake: v > 5.2 ? 0.5 : 0, steer: 1 };
  }, 30, pin);
  return Object.fromEntries(Object.entries(out).map(([k, r]) => [k, { t: r.t, off: r.off, shake: r.shake }]));
}
