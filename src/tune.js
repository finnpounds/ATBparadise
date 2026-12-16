// How a build rides: turns the chosen parts into the numbers the physics uses, and measures the result.
import { resolve } from './catalogue.js';
import { layout } from './geometry.js';
import { createBike, stepBike, G_PUSH } from './physics.js';
import { SURFACES } from './world.js';

const clamp01 = x => Math.max(0, Math.min(1, x));

// condition: how good each fitted part is, 0 to 1, by slot. Missing means as new.
export function tuneFor(build, condition = {}) {
  const p = resolve(build), c = slot => condition[slot] ?? 1;
  const dt = p.drivetrain, n = Number(dt.speeds.split('×')[1]);   // one cog per speed at the back
  // float: how well the tyre rides on top of soft ground, 0 at 32 mm wide to 1 at 60 mm.
  // The numbers are centred on a 53 mm, fairly knobby tyre.
  const float = clamp01((p.tyres.width - 32) / 28) - 0.75, knob = p.tyres.knob - 0.8;
  return {
    rollHard: Math.max(0.4, 1 + knob + 0.3 * float),        // knobs and width drag on pavement
    rollLoose: 1 - 0.6 * float - 0.15 * knob,               // width floats, knobs dig in a little
    gripHard: (1 - 0.1 * knob) * (0.85 + 0.15 * c('tyres')),              // perished rubber grips less
    gripLoose: (1 + 0.5 * knob + 0.3 * float) * (0.85 + 0.15 * c('tyres')),
    rings: [...dt.rings].sort((a, b) => a - b),
    cogs: Array.from({ length: n }, (_, i) => Math.round(dt.cogs[1] * (dt.cogs[0] / dt.cogs[1]) ** (n > 1 ? i / (n - 1) : 0))),
    // A crisp, clean group shifts in under a tenth of a second; an old gummed-up one takes four times that.
    shiftTime: 0.06 + 0.5 * (1 - dt.shift * (0.5 + 0.5 * c('drivetrain'))),
    eff: 0.88 + 0.12 * c('drivetrain'),                      // a dirty chain wastes effort
    aero: 1.15 - 0.3 * (layout(p).lean - 10) / 52,          // sitting upright catches more wind
    brake: p.brakes.power * (0.6 + 0.4 * c('brakes')),
    squeal: c('brakes') < 0.6,                               // glazed pads squeal
    hub: { points: p.hubs.points, pitch: p.hubs.pitch, loud: p.hubs.loud },   // how the freewheel sounds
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
    comfort: Math.round(p.saddle.comfort * 0.6 + (62 - layout(p).lean) / 52 * 2 + clamp01((p.tyres.width - 32) / 28) * 2),   // out of 10
    carry: p.cargo.carry,
  };
}
