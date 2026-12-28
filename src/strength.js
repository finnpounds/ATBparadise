// How strong the rider is (Finn, 2026-12-23: "Add things in settings to tune various aspects of rider strength"): the dials on the
// settings screen, what they come to, and what they do to the bike you are on, measured. Each is a share of the rider as he came, so
// with every one at 100% he is the standard rider (AS_IT_CAME in physics.js, the one place that is set). physics.js reads them off the bike (b.strength), and riding.js sets them
// on your bike alone: sprint pars, dares, other riders and the parts screen's numbers keep the standard rider. No rendering.
import { createBike, stepBike, AS_IT_CAME, RESERVE } from './physics.js';
import { SURFACES } from './world.js';

// [id, name, most, what it does]. All go from LEAST up to `most`: at least as far either way as before the standard rider changed (settleLegs in saves.js).
export const LEAST = 0.3, STEP = 0.1;
export const DIALS = [
  ['power', 'Power', 2, 'What the legs give all day: the pace on the flat, and most of a climb.'],
  ['climb', 'Climbing', 3, 'How much harder the legs dig in when a hill, sand, snow or mud pushes back.'],
  ['torque', 'Torque', 2, 'The shove on the pedals when the gear is too hard: getting going without shifting down, or grinding up a wall. In the right gear you hardly need more of it.'],
  ['sprint', 'Sprint', 2.5, 'The extra on top for a short effort, most of all standing up.'],
  ['stamina', 'Stamina', 4, 'How long a hard effort lasts before the legs burn: the bar over your speed empties slower.'],
  ['recover', 'Recovery', 3, 'How fast the legs come back once you ease off.'],
  ['hop', 'Hop height', 2.3, 'How high a full hop goes. The legs soak up the landing of a bigger one.'],
  ['pump', 'Pumping', 2, 'The speed a push into a dip gives.'],
];

export function strengthOf(settings) {
  const own = settings?.strength;
  if (!own) return AS_IT_CAME;
  return Object.fromEntries(DIALS.map(([id, , most]) => [id, AS_IT_CAME[id] * dial(own[id], most)]));
}
// Stronger legs earned on the bike's small tree (bikemagic.js legsOf): shares on top of the dials.
export const withLegs = (strength, legs) => Object.fromEntries(Object.entries(strength).map(([id, v]) => [id, v * (legs[id] ?? 1)]));
const dial = (v, most) => Number.isFinite(v) ? Math.max(LEAST, Math.min(most, v)) : 1;
// How far each dial is turned, for the settings screen: 1 as it came.
export const dialsOf = settings => Object.fromEntries(DIALS.map(([id, , most]) => [id, dial(settings?.strength?.[id], most)]));

const BURNING = RESERVE / 4;   // where the legs bar turns red (main.js)
// What a rider this strong does on this bike, on endless dirt: speeds in m/s, the hop in metres, times in seconds.
export function measure(strength, tune) {
  const DT = 1 / 60, ground = slope => ({ SURFACES, HALF: Infinity, height: (x, z) => z * slope, surfaceAt: () => 'dirt', blocked: () => null });
  const on = slope => { const w = ground(slope), b = createBike(0, 0, 0, w, tune); b.strength = strength; return [b, w]; };
  const ride = (slope, secs, input, each) => { const [b, w] = on(slope); for (let t = 0; t < secs; t += DT) { stepBike(b, { pedal: 1, brake: 0, steer: 0, ...input }, DT, w); if (each?.(b, t)) break; } return b; };
  let quick = null, top = 0, lasts = null, back = null, high = 0;
  const flat = ride(0, 40, {}, (b, t) => { if (quick === null && b.vz > 15 / 2.236936) quick = t; }).vz;
  const hill = ride(0.1, 25).vz;
  ride(0, 120, { stand: 1 }, (b, t) => { top = Math.max(top, b.vz); if (b.reserve < BURNING) lasts = t; return lasts !== null; });
  { const [b, w] = on(0); b.reserve = 0; for (let t = 0; t < 300 && back === null; t += DT) { stepBike(b, { pedal: 0, brake: 0, steer: 0 }, DT, w); if (b.reserve > RESERVE * 0.99) back = t; } }
  { const [b, w] = on(0); for (let t = 0; t < 2; t += DT) { stepBike(b, { pedal: 0, brake: 0, steer: 0, hop: t === 0, hopHeld: true }, DT, w); high = Math.max(high, b.y); } }
  return { flat, hill: Math.max(0, hill), top, quick, lasts, back, high };
}
