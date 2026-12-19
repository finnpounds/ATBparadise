// How a build rides: turns the chosen parts into the numbers the physics uses, and measures the result.
import { resolve, gearing, wheelStrength } from './catalogue.js';
import { layout } from './geometry.js';
import { createBike, stepBike, G_PUSH } from './physics.js';
import { SURFACES } from './world.js';

const clamp01 = x => Math.max(0, Math.min(1, x));

// condition: how good each fitted part is, 0 to 1, by slot, and how true the wheels are (true). Missing means as new.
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
  const L = layout(p), ha = p.frame.headAngle * Math.PI / 180, trail = (L.R * Math.cos(ha) - (p.frame.rake ?? 0.045)) / Math.sin(ha);
  const wheelbase = L.front[2] - L.rear[2], clampTo = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const float = clamp01((p.tyres.width - 32) / 28) - 0.75, knob = p.tyres.knob - 0.8;
  const fat = clamp01((p.tyres.width - 60) / 40);        // past 60 mm: a fat bike's tyre, heavy and draggy on hard ground
  // Tyre pressure, -1 soft to +1 firm. Firm rolls faster on smooth pavement; soft lets the tyre wrap
  // over roots and stones, so off-road it rolls faster, grips more and shakes the rider less (the
  // casing soaks up what would otherwise be lost lifting the bike and rider over every bump), until
  // it is so soft the rim bottoms out on a hard landing.
  const psi = (p.fit?.psi || 0) / 10;
  return {
    rollHard: Math.max(0.4, 1 + knob + 0.3 * float) * (1 - 0.15 * psi) * (1 + 0.8 * rub)        // knobs and width drag on pavement,
      * (1 + 0.5 * fat) * (p.tyres.studs ? 1.25 : 1),                                          // and so do fat tyres and studs (they buzz on dry tarmac)
    rollLoose: (1 - 0.6 * float - 0.15 * knob) * (1 + 0.12 * psi) * (1 + 0.5 * rub) * (1 + 0.3 * fat),   // width floats, knobs dig in a little; a fat tyre is heavy work off the snow
    gripHard: (1 - 0.1 * knob) * (0.85 + 0.15 * c('tyres')) * (1 - 0.04 * psi),              // perished rubber grips less
    gripLoose: (1 + 0.5 * knob + 0.3 * float) * (0.85 + 0.15 * c('tyres')) * (1 - 0.1 * psi),
    rimHit: Math.max(2.5, 3.5 + 2.5 * psi + 4 * clamp01((p.tyres.width - 32) / 28)),   // m/s into the ground that bottoms the rim out
    rings: gear.rings,                                       // the ones the rider can actually use
    cogs: gear.cogs,
    // A crisp, clean group shifts in under a tenth of a second; an old gummed-up or mismatched one takes four times that.
    shiftTime: 0.06 + 0.5 * (1 - gear.shift * (0.5 + 0.5 * drive)),
    eff: 0.88 + 0.08 * c('chain') + 0.04 * c('cassette'),    // a dirty chain and worn cogs waste effort
    aero: 1.15 - 0.3 * (layout(p).lean - 10) / 52,          // sitting upright catches more wind
    // Mismatched levers lose power, and so do worn pads, a gummed-up cable, a worn rim and a bent wheel.
    // A disc brake's power grows with its rotor (160 mm is the reference); it never touches the rim, and a
    // hydraulic one has no cable to gum up.
    brake: p.brakes.power * gear.brake * (0.6 + 0.4 * c('brakes')) * (p.brakes.hydraulic ? 1 : 0.85 + 0.15 * c('brakeHousing'))
      * (disc ? (p.rotors.size / 160) * (0.85 + 0.15 * c('rotors')) : (0.85 + 0.15 * c('rims')) * (1 - 0.3 * rub)),
    // Wet rims lose much of a rim brake's bite until the pads wipe them; a rotor sheds water and keeps it.
    wetBrake: disc ? 0.05 : 0.4,
    squeal: c('brakes') < 0.6 || rub > 0.15,                 // glazed pads squeal, and so does a rim rubbing them
    rub,                                                     // 0 for true wheels, up to 1
    wheel: wheelStrength(p),                                 // how well the wheels hold true
    // A short stem quickens the steering and a long one calms it (a 100 mm stem is neutral).
    quick: clampTo(0.07 / Math.max(0.03, trail) * 1.07 / wheelbase * clampTo((100 / L.stemLength) ** 0.25, 0.85, 1.2), 0.7, 1.4),
    lift: clampTo((0.44 / p.frame.chainstay) ** 3, 0.7, 1.4),
    wheelbase,
    bbHeight: L.bb[1],                                       // m off the ground: a low bottom bracket strikes its pedals sooner in corners
    knob: p.tyres.knob,                                      // knobs shed mud: wet trails cost them less grip
    studs: p.tyres.studs ? 1 : 0,                            // carbide studs bite into ice and packed snow
    snowFloat: clamp01((p.tyres.width - 35) / 65),           // how well the tyre rides on top of snow: 0 at 35 mm, 1 for a 100 mm fat tyre
    soft: (1.25 - 0.5 * clamp01((p.tyres.width - 32) / 28)) * (1 + 0.3 * psi),   // fat, soft tyres soak up the chatter
    trail,
    // How the freewheel sounds: a threaded single-speed freewheel clicks with its own pawls; a fixed cog never coasts.
    hub: gear.fixed ? { points: 0, pitch: 0, loud: 0 } : p.cassette.kind === 'freewheel' ? { points: p.cassette.points ?? 18, pitch: p.cassette.pitch ?? 3300, loud: p.cassette.loud ?? 0.85 }
      : { points: p.hubs.points, pitch: p.hubs.pitch, loud: p.hubs.loud },
    brakeless: p.brakes.id === 'none',                      // a brakeless fixed gear: the brake buttons push and resist the pedals
    fixed: gear.fixed,                                       // a fixed cog: the cranks turn with the wheel, no coasting
    slack: gear.slack,                                       // a slack chain (vertical dropouts, nothing to tension it): it comes off on hard landings
    tread: { knob: p.tyres.knob, width: p.tyres.width },    // knobby tyres hum on tarmac
    chain: c('chain'),                                      // a worn chain is noisier
  };
}

// Measured by riding the physics on endless test ground, so the numbers are what you get in the world.
export function rideStats(build, condition) {
  const p = resolve(build), tune = tuneFor(build, condition), DT = 1 / 60;
  const ground = (surface, slope = 0) => ({ SURFACES, HALF: Infinity, height: (x, z) => z * slope, surfaceAt: () => surface, blocked: () => null });
  const cruise = world => {
    const b = createBike(0, 0, 0, world, tune);
    for (let t = 0; t < 40; t += DT) stepBike(b, { pedal: 1, brake: 0, steer: 0 }, DT, world);
    return Math.max(0, b.vz * 3.6);
  };
  const road = ground('road'), stopper = createBike(0, 0, 0, road, tune);
  stopper.vz = 30 / 3.6;
  while (stopper.vz > 0) stepBike(stopper, { pedal: 0, brake: 1, steer: 0 }, DT, road);
  // The steepest dirt slope the bike can be ridden up from a crawl: what the lowest gear (or the
  // tyres' traction) can push, less rolling drag, against gravity. Beyond this the rider walks.
  const { G, PUSH } = G_PUSH, dirtGrip = SURFACES.dirt.grip * tune.gripLoose;
  const spare = Math.min(PUSH * tune.eff / (tune.rings[0] / tune.cogs[0]), dirtGrip * G) - SURFACES.dirt.roll * tune.rollLoose;
  return {
    road: cruise(road),                       // km/h flat out on pavement
    dirt: cruise(ground('dirt')),             // km/h flat out on singletrack
    mud: cruise(ground('mud')),               // km/h in mud; walking pace means the tyres can't cope
    climb: 100 * Math.tan(Math.asin(Math.max(0, Math.min(0.99, spare / G)))),   // steepest rideable dirt climb, %
    grip: dirtGrip,                           // sideways g the tyres hold on dirt
    stop: stopper.z,                          // metres to stop from 30 km/h on pavement
    shift: tune.shiftTime,                    // seconds a rear shift takes
    comfort: Math.round(p.saddle.comfort * 0.6 + (62 - layout(p).lean) / 52 * 2 + clamp01((p.tyres.width - 32) / 28) * 2 - (p.fit?.psi || 0) / 10),   // out of 10; firm tyres are harsher
    carry: p.cargo.carry,
    steering: tune.quick,                     // how quickly it tips into a turn: 1 is middling, more is quicker
    trail: tune.trail * 1000,                 // mm
    wheelbase: tune.wheelbase * 1000,         // mm
  };
}
