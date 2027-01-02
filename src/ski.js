// Skiing (Finn, 2026-12-26: "Another big hobby I forgot to mention. skiing, it becomes winter and the trails look perfect"): how skis run. No rendering and no
// page: skiing.js reads the hands and draws. `world` needs height(x, z), surfaceAt(x, z), blocked(x, z, up, y, body), HALF, and GRINDS for the rails.
//
// What you ask for is a lean. The skis are tipped on edge and bend, and the turn comes from that: how sharp is what the lean can hold up at that speed. A long
// lean at speed is carved (the edge cuts one line and costs nothing); asked for tighter than the ski can bend, the tails smear and it costs speed, which is how a
// steep hill is skied slowly. The brake throws both skis across, a hockey stop. Bent skis pay back what they hold as you roll from one edge to the other.
//
// The numbers. From measurements and papers: snow friction 0.04 on a good piste, 0.07 to 0.10 on a slower one; the tightest a carved turn can be is the ski's sidecut
// radius times the cosine of its edge angle (Komissarov, "Modelling of carving turns in alpine skiing", 2020, where a downhill racer's air drag comes to 0.0015 a
// metre too). Everything else here is a guess, to be put right by feel: marked G.
import { FALLS, bounceOff } from './tumble.js';
import { railUnder, railStep, railSide } from './railslide.js';
import { side as railBeside, nearest, at as railAt } from './grind.js';

const g = 9.81, clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const SKI = {
  length: 1.76, sidecut: 15,                    // m: an all-mountain ski's, off makers' sheets (15 to 18 m is the usual)
  lean: 0.92,                                   // rad, 53 degrees: as far as the stick goes at speed (G: about what a strong skier gets to)
  friction: 0.042, air: 0.0042, tucked: 0.0021, // 1/m for the air: upright (G) and in a tuck (G, a little more than the racer's)
  grip: 1.5, powderGrip: 1.1, iceGrip: 0.45,   // sideways, in g: what an edge holds before it lets go (G)
  brake: 0.62,                                  // g: a hockey stop on packed snow (G: skis dragged sideways are measured up to 0.3 flat, more dug in)
  hook: 7,                                      // 1/s: how soon the edges take hold out of a slide (G)
  skate: [6.5, 11.5], push: 10,                 // m/s: past this skating does nothing, and the same button tucks: early down a hill, late on the flat; and W/kg a stride puts in (G)
  butter: 5.6,                                  // rad/s round on the nose or the tail (G)
  press: 0.62, slash: 1.15,                     // turning on the nose or the tail: how hard the bent end pulls you round, in g, and how far across a slash goes, rad (G)
  square: 0.8, thump: 6,                        // a tree clipped less squarely than this, or met slower (m/s), does not put you down (the first as the bike's, physics.js)
  pop: [2.5, 4.3],                              // m/s up: a flick of the hop button, and held down long enough (G)
  lip: [0.5, 0.55], off: [1.6, 3.4],            // on a butter: what counts as an edge (the ground bending away, g and m/s), and how hard it throws you off it, m/s (G)
  legs: [1.9, 1.7],                             // what the legs swallow of a roll before it throws you: the ground bending away, in g, and by how much, m/s (G: at 1.25 and 0.9 every small roll threw you)
  load: 0.45,                                   // s to load it
  spin: 8.4, flip: 6.4,                         // rad/s in the air (G): a 360 fits in a full hop on the flat
  across: [1.15, 1.99], turn: 10, railPop: 2.5, // on a rail: how far across the skis stand, with the tips a little down it (66 degrees) or, come round backwards, a little up it; how fast they are turned, rad/s; and the hop off its end, wound up (G)
  plane: [2.5, 10], plough: [0.15, 0.022],      // deep snow: the speeds between which skis come up and run on top of it, and what it costs down in it and up on it, in g (G)
  crouch: 0.45,                                 // m the legs give
};
const H = 1 / 120, BODY = 0.24;
// What the pair under you changes, as shares of the numbers above: skishop.js. None: the skis everybody starts on.
const PLAIN = { cut: 1, hold: 1, float: 1, pop: 1, spin: 1 };
const GRABS = { up: 'Tail grab', down: 'Nose grab', left: 'Japan grab', right: 'Mute grab', none: 'Safety grab' };

export function newSkier(x, z, heading, world) {
  return { x, z, y: world.height(x, z), vx: 0, vy: 0, vz: 0, heading, grounded: true,
    back: false,                                // going backwards: `heading` is the way you travel, the skis point the other way
    swing: 0,                                   // rad the skis are thrown across the way you go, + with the tips to the right of it, as spun is (a hockey stop, a slide on a rail)
    lean: 0, leanRate: 0, edge: 0,              // + to the right
    crouch: 0.25, tuck: 0, wedge: 0, load: 0, flex: 0, skate: 0, stride: 0,
    slid: 0,                                    // a slide going on (up to 1), or its edges taking hold (-1)
    carve: 0, skid: 0,                          // 0 to 1: how cleanly it is cutting, how much it smears
    wound: 0,                                   // the shoulders wound up against a spin, before a hop
    press: null, butter: 0, butterEnd: 1, pressFree: true, catches: 0,   // up on the nose (1) or the tail (-1): the one going on, and how far up on it
    fore: 0, float: 0,                          // your weight on the skis, 1 over the tips to -1 on the tails; how far up on the snow they run
    sink: 0, sinkRate: 0, soak: 0,              // m the skis are down in soft snow, riding up and down in it; how far the ground is folding the knees
    pitch: 0, roll: 0,                          // the ground under the skis, along and across the way you go
    spun: 0, spin: 0, flipped: 0, flip: 0, grab: '', grabFor: 0, air: 0, height: 0,
    pair: null,                                 // the pair under you, skishop.js's, or null for the first
    arc: 0, tipped: 0, said: 0, tips: 0, tails: 0, wash: 0, dart: 0, drawn: 0, lumps: 0,   // a carve by your weight: s on this edge, how hard the tips bite, how hard the tails hold, how far they have let go, and the spring into the next one
    shift: 0,                                   // rad the legs alone hold the skis round in the air, the body not coming along
    rail: null, combo: null, swap: 0, swapFrom: 0, down: 0, hard: 0, brakeSide: 1, snow: 1, deep: 0, groomed: true, surface: 'dirt', run: null, last: [], events: [] };
}

// What the snow is like under the skis. year: how deep the season lies (0 to 1); kept: how the crews look after it here (plows.js); lies: what is left of it.
export function snowUnder(s, { depth = 1, kept = null, lies = depth, powder = 0 }, surface) {
  s.surface = surface;
  s.groomed = kept === 'trail' && depth > 0.25;                               // the crews' trails are packed and combed: a piste
  s.snow = kept === 'road' || kept === 'gravel' ? Math.min(1, lies * 1.5) : s.groomed ? 1 : Math.min(1, lies * 1.6);
  s.deep = s.groomed ? 0.25 * powder : kept ? 0 : lies;                        // soft snow to float in
}

// input: steer -1 left to 1 right · tuck 0 to 1 (skate when slow) · brake 0 to 1 · legs 0 or 1 (held: down in the knees) · hop (held) · pitch -1 to 1 (stick up is -1)
// fore: your weight on the skis, 1 forward to -1 back (the stick)
// press: 1 the nose, -1 the tail (held): up on it on the snow, over that way in the air · back 0 to 1: shuffle backwards, stood still
// slide: -1 to 1, the skis thrown across that far, + with the tips to the right (the right stick; brake throws them to the side you steer) · low 0 to 1: down in a tuck, no skating
// tips: where the right stick points the tips, rad from straight on, + to the right, or null: on a rail and in the air
// ease: a hop let down again, not let go of. A hop between 0 and 1 is loaded no further than that.
// Events since the last call, in s.events: { kind, ...}: pop, land, turn, trick, fall, bump, rail, off, stride, bite, press
export function stepSki(s, input, dt, world) {
  s.events.length = 0;
  const n = Math.max(1, Math.ceil(dt / H - 1e-6));
  for (let i = 0; i < n; i++) one(s, input, dt / n, world);
  return s.events;
}

// Strides a second, skating at v m/s.
export const strideRate = v => mix(2, 1.35, smooth(1, 8, v));

// The right stick is the feet, on skis as on the boards (boarding.js): across is a slide, flicked over and let go at once a turn to switch; back is down in the knees, and flicked
// forward from there the hop, as high as it was pulled back. f is what it was doing: newFeet(). x: + right, y: + back. on: whether there are skis on snow for it to work.
export const newFeet = () => ({ back: 0, since: 9, over: 0, side: 0, left: 9 });
// R2 is a slide too: how far it is pulled is how far across (12 degrees from the first of it, 20 at a fifth, 43 at half, all of it a hockey stop), to the side the stick was at when it was
// squeezed, or with the stick let go of the way you lean or last went. That side is kept till it is let go. t: { side: 0 }. The boards have the same (board.js).
export function triggerOf(t, pull, steer, s) {
  if (!(pull > 0.04)) return t.side = 0;
  t.side ||= Math.abs(steer) > 0.15 ? Math.sign(steer) : Math.abs(s.lean) > 0.08 ? Math.sign(s.lean) : s.brakeSide;
  return t.side * Math.max(0.1, pull);
}
// Popping off a butter (Finn, 2026-12-30: "L1 and R1 should be the precursors to like jump in the ski game ... or there's a button to pop off of the butter"; then picked "✕ pops").
// One of the two held is a press on that end and bends the ski, both of them down in the knees, flat. ✕ pressed then throws you up off it, harder the longer it was held; let go of, it is
// only set down. b: { tail, nose, push }, held or not. What comes back goes into the input (stay: ✕ is not skating). k: what the hands were doing, newShoulders().
export const newShoulders = () => ({ push: false, fire: false, spent: false, t: 0 });
export function shouldersOf(k, b, s, dt) {
  const any = !!(b.tail || b.nose), both = !!(b.tail && b.nose), pushed = b.push && !k.push, out = { press: both ? 0 : b.nose ? 1 : b.tail ? -1 : 0, hop: 0, legs: 0, stay: any };
  k.push = !!b.push; if (!any) k.spent = false;
  if (k.fire) { k.fire = false; k.spent = any; }
  if (k.spent) return { ...out, press: 0 };                                    // popped with the button still down: it is nothing, not a flip, till let go of
  if (!s.grounded && !s.rail) { k.t = 0; return out; }                         // off the snow the buttons are flips, as ever
  if (s.rail) out.stay = true;
  k.t = any ? k.t + dt : 0; out.legs = both ? 1 : 0;
  if ((any || s.rail) && pushed) { k.fire = true; out.hop = 1; s.load = Math.max(s.rail ? 0.45 : 0, Math.min(1, k.t / SKI.load)); }      // a hop held for this one frame, as far loaded as the ski is bent
  return out;
}
export function feetOf(f, x, y, on, dt) {
  const dead = a => Math.abs(a) < 0.14 ? 0 : Math.sign(a) * (Math.abs(a) - 0.14) / 0.86, out = { slide: 0, hop: 0, ease: false, flick: 0 };
  if (!on) { out.ease = f.back > 0; Object.assign(f, newFeet()); return out; }
  if (y > 0.45 && y > Math.abs(x)) { f.back = Math.max(f.back, Math.min(1, (y - 0.2) / 0.7)); f.since = 0; } else f.since += dt;
  if (f.back) {
    if (y < -0.3 || f.since > 0.25) { out.ease = !(y < -0.3); f.back = 0; f.left = y < -0.3 ? 0 : 9; } else out.hop = f.back;
    return out;
  }
  if ((f.left += dt) < 0.25) return out;                                      // the flick itself is not a slide
  const s = dead(x);
  if (Math.abs(x) > 0.8) { if (!f.over) f.side = Math.sign(x); f.over += dt; } else if (Math.abs(x) < 0.25) { if (f.over && f.over < 0.2) out.flick = f.side; f.over = 0; }
  out.slide = Math.sign(s) * Math.abs(s) ** 0.7;                               // half the stick is most of the angle
  return out;
}

const slopeAt = (s, world, ux, uz) => {                                      // the hill under the whole ski, not each lump of it: [rise a metre going on, rise a metre to the right]
  const h = world.height, a = 0.8, c = 0.5, rx = -uz, rz = ux;
  return [(h(s.x + ux * a, s.z + uz * a) - h(s.x - ux * a, s.z - uz * a)) / (2 * a), (h(s.x + rx * c, s.z + rz * c) - h(s.x - rx * c, s.z - rz * c)) / (2 * c)];
};
const say = (s, kind, more) => s.events.push({ kind, ...more });

// A stick goes round in a circle: pushed to a corner it has only 0.7 each way. With weight asked for too, what it has to the side counts for all it can be there.
const rounded = (x, y) => clamp(x * (1 + 0.42 * smooth(0.25, 0.65, Math.abs(y)) * smooth(0.2, 0.6, Math.abs(x))), -1, 1);
function one(s, input, dt, world) {
  const lean = clamp(input.fore || 0, -1, 1), steer = rounded(clamp(input.steer || 0, -1, 1), lean), slide = clamp(input.slide || 0, -1, 1), brake = Math.max(clamp(input.brake || 0, 0, 1), Math.abs(slide)), hop = !!input.hop;
  const go = clamp(input.tuck || 0, 0, 1) * (1 - smooth(0.2, 0.5, lean) * smooth(0.2, 0.45, Math.abs(steer)) * smooth(3.5, 6, Math.hypot(s.vx, s.vz)));   // the stick forward is a skate and a tuck too: in a turn it is only your weight
  if (s.down > 0) return fallen(s, dt, world);
  s.lumps += clamp((input.lumps || 0) - s.lumps, -4 * dt, 8 * dt);             // in a field of moguls (snowpark.js says: the ground can't, before the first one has thrown you)
  const K = s.pair ?? PLAIN;
  // The legs: held down by the button or by loading a hop, a little bent anyway, more in a turn and a tuck.
  const was = s.crouch, bent = input.legs || hop ? 1 : clamp(0.22 + 0.35 * s.tuck + 0.25 * Math.abs(s.lean) + 0.3 * s.hard, 0, 0.9);
  // The stick back and forward is in them too, and over moguls all the way: back folds them up under you over the top of one, forward stretches them down the far side into the hollow.
  const weight = s.lumps > 0.5 ? lean : s.fore;
  s.crouch += clamp(clamp(bent + (input.legs || hop || !s.grounded && s.lumps < 0.5 ? 0 : mix(0.38, 0.75, s.lumps) * Math.max(0, -weight) - mix(0.16, 0.3, s.lumps) * Math.max(0, weight)), 0, 1) - s.crouch, -mix(5.5, 7, s.lumps) * dt, mix(4.5, 7, s.lumps) * dt);
  s.hard *= Math.exp(-4 * dt);
  const extend = (was - s.crouch) * SKI.crouch / dt;                          // m/s the body is pushed up by
  const full = hop ? Math.min(1, +input.hop) : 1;
  s.load = input.ease && !hop ? 0 : hop ? Math.min(Math.max(full, s.load), s.load + dt / SKI.load) : s.load;
  const popped = !hop && s.hopWas && !input.ease, pop = popped ? K.pop * mix(...SKI.pop, smooth(0, 1, s.load)) : 0;
  s.hopWas = hop; s.wound += ((hop && s.grounded ? steer * s.load : 0) - s.wound) * Math.min(1, 12 * dt);
  // Up on the nose or the tail: its own button, or the stick pulled straight back, as for a manual on the bike. Each press is a new one: not what a flip or a landing left held.
  const pulled = s.grounded && !hop && brake < 0.3 && input.pitch > (s.press ? 0.35 : 0.7) && (s.press || s.deep < 0.4) && s.lumps < 0.5 && (s.press || Math.abs(steer) < 0.3 && Math.abs(s.lean) < 0.2);
  s.drawn = pulled ? s.drawn + dt : 0;                                        // held there a moment: gone through with the stick from one turn to the next it is only weight on the tails
  const drawn = pulled && (s.press || s.drawn > 0.16) ? -1 : 0, end = Math.sign(input.press || 0) || drawn;
  if (!end && !(input.pitch > 0.35)) s.pressFree = true;
  if (s.rail) return sliding(s, input, dt, world, pop);
  if (!s.grounded) {
    if (popped) { if (s.air < 0.14 && !s.popped) { s.vy += pop * 0.85; s.popped = true; say(s, 'pop', { hard: pop / SKI.pop[1] }); } s.load = 0; }   // let go just past the lip still counts
    return flying(s, input, dt, world);
  }

  // ---- On the snow ----
  const fx = Math.sin(s.heading), fz = Math.cos(s.heading), rx = -fz, rz = fx;
  let vf = s.vx * fx + s.vz * fz, vr = s.vx * rx + s.vz * rz;
  const v = Math.hypot(vf, vr), [up, across] = slopeAt(s, world, fx, fz), steep = 1 + up * up + across * across;
  const pf = -g * up / steep, pr = -g * across / steep;                       // the hill's pull, along and across
  s.pitch = Math.atan(up); s.roll = Math.atan(across);
  const ice = s.surface === 'ice', wetIn = s.surface === 'water', bare = clamp(1 - s.snow / 0.3, 0, 1);
  const grip = g * mix(K.hold, 1, s.deep) * (ice ? SKI.iceGrip : mix(SKI.grip, SKI.powderGrip, s.deep));

  if (s.press || end && s.pressFree && v > 1.2 && !(input.brake > 0.3)) return buttering(s, input, end, dt, world, pop, { v, pf, pr, fx, fz, rx, rz, bare, wetIn });
  // Flicked round: flat on the snow, half a turn, and on the other way about.
  if (input.flick && v > 2.5 && Math.abs(steer) < 0.3) { s.press = { end: 0, long: 0, spring: 0, from: s.back, over: true, goal: Math.sign(input.flick) * Math.PI }; s.pressFree = false; s.spun = s.swing; s.swing = 0; s.spin = Math.sign(input.flick) * 6; return buttering(s, input, 0, dt, world, pop, { v, pf, pr, fx, fz, rx, rz, bare, wetIn }); }
  s.butter *= 1 - Math.min(1, 10 * dt);

  // Standing: held on the edges until you push off, whatever the hill.
  const idle = go < 0.05 && v < 0.55;
  if (idle && (s.still || brake > 0 || Math.hypot(pf, pr) < g * 0.05)) {
    s.still = true; s.vx = s.vz = 0; s.vy = 0;
    s.heading = wrap(s.heading - steer * 2.4 * dt); s.stride += Math.abs(steer) * dt * 2;   // stepping round
    s.lean += (0 - s.lean) * Math.min(1, 8 * dt); s.swing += (0 - s.swing) * Math.min(1, 5 * dt); s.edge = s.lean;
    s.carve = s.skid = s.tuck = s.wedge = s.skate = s.flex = 0; if (s.back && v < 0.1) { s.back = false; s.heading = wrap(s.heading + Math.PI); }
    if (input.back > 0.3 && !s.back) { s.vx = -fx * 0.9; s.vz = -fz * 0.9; s.stride += dt * 2; move(s, dt, world); s.vx = s.vz = 0; }   // shuffled back out of a corner, as the bike is
    s.sink = s.soak = 0; s.y = world.height(s.x, s.z);
    if (pop) launch(s, pop, world, input);
    return;
  }
  s.still = false;

  // Your weight. In deep snow it is half of skiing: back on them the tips come up and they run on top sooner, over them they dig in, turn quicker and slow down. On firm snow
  // it only tightens a turn a little, or lets it out.
  s.fore += (lean * smooth(2, 5, v) - s.fore) * Math.min(1, 9 * dt);
  // In a turn on firm snow it is where the skis hold (Finn, 2027-01-02: "press forward into your boots and then initiate the turn and it grips, and then you like kind of come back on your skis and it
  // like grips the tails, and then you like dip around to the next carved turn"). Forward as the turn starts, the tips bite and pull you round sooner; kept there once it is loaded, the tails let go and swing
  // out. Back on them as it finishes, the tails hold, the ski bends further, and it throws you into the next; back before the tips have bitten, they wander and the turn is late. In the middle: nothing of all this.
  const late = smooth(0.35, 0.8, s.arc), f = smooth(0.2, 0.75, s.fore), h = smooth(0.2, 0.75, -s.fore), firmly = (1 - s.deep) * (1 - s.lumps) * smooth(3.5, 7, v) * (1 - brake);   // (over moguls the stick is the legs, below, and not the edges: forward in every hollow washed the tails out and cost more than the pump gave)
  s.arc = Math.abs(s.lean) > 0.14 && v > 3.5 ? s.arc + dt : Math.max(0, s.arc - 4 * dt);
  const bites = f * (1 - late) * firmly, holds = h * late * (0.5 + 0.5 * s.tipped) * smooth(0.15, 0.4, Math.abs(s.lean)) * firmly, goes = f * smooth(0.8, 1.4, s.arc) * smooth(0.45, 0.75, Math.abs(s.lean)) * firmly;
  if (s.said < 1 && s.tips > 0.6) { s.said = 1; say(s, 'bite', { hard: 0.5 }); } if (s.said < 2 && s.tails > 0.5) { s.said = 2; say(s, 'bite', { hard: s.wash > 0.3 ? 1 : 0.75 }); }      // felt and heard once each a turn
  if (!s.arc) s.tipped = s.said = 0; s.tipped = Math.max(s.tipped, s.tips);
  s.tips += (bites - s.tips) * Math.min(1, 12 * dt); s.tails += (holds - s.tails) * Math.min(1, (holds > s.tails ? 9 : 5) * dt); s.wash += (goes - s.wash) * Math.min(1, (goes > s.wash ? 4 : 9) * dt); s.dart *= 1 - Math.min(1, 4 * dt);
  const loose = h * (1 - late) * firmly;
  s.float += (s.deep * smooth(...SKI.plane, v * K.float - 2.2 * s.fore) - s.float) * Math.min(1, 5 * dt);

  // Leaning in. The body falls into the turn and is caught by it: quick to start, and quickest from edge to edge, where the skis throw you across.
  const most = SKI.lean * mix(0.45, 1, smooth(2, 9, v)) * mix(1, 0.72, s.tuck) * (ice ? 0.6 : 1);
  const want = steer * most, wn = (9.5 + 2.5 * s.flex + 3 * s.tips * (1 - s.deep) + 3.5 * s.dart) * mix(1, 0.8, s.deep) * (1 + 0.18 * s.fore), a = wn * wn * (want - s.lean) - 2 * 0.86 * wn * s.leanRate;
  const before = s.lean;
  s.leanRate += a * dt; s.lean += s.leanRate * dt;

  // The turn. What the lean holds up is g tan(lean) sideways, along the snow; the tightest the ski carves is its sidecut bent by the edge angle, and tighter than
  // that is smeared. Slow, the feet can swing the skis round by themselves.
  const hold = g * Math.tan(s.lean), vt = Math.max(v, 2.2);
  let yaw = hold / vt;
  const pivot = mix(3.1, 1.9, smooth(4, 14, v));
  const pull = 1 + 0.24 * s.tips + 0.12 * s.tails + 0.3 * s.wash - 0.2 * loose;   // G
  yaw = clamp(yaw * mix(1.2, 1, smooth(3, 7, v)) * pull, -pivot, pivot);
  const edge = Math.abs(s.lean), bend = SKI.sidecut * K.cut * (1 - 0.14 * s.fore) / Math.max(1, pull) * Math.cos(Math.min(1.2, edge)) * 0.8, asks = Math.abs(yaw) > 0.02 ? v / Math.abs(yaw) : 1e3;   // 0.8 G: skis bent into snow turn a little tighter than the plain sum
  const smear = clamp(1 - asks / bend, 0, 1), thrown = brake * smooth(1.5, 4.5, v);
  const clean = smooth(0.12, 0.35, edge) * (1 - smooth(0.05, 0.6, smear)) * (1 - thrown) * smooth(3, 7, v) * (1 - 0.6 * s.deep) * (1 - 0.75 * s.wash) * (ice ? 0.2 : 1);
  s.carve += (clean - s.carve) * Math.min(1, 9 * dt);
  if (s.carve > 0.6 && !s.bit) { s.bit = true; if (v > 6) say(s, 'bite', { hard: Math.min(1, edge) * (1 - s.deep) }); } else if (s.carve < 0.3) s.bit = false;   // the edge takes hold

  // The brake: both skis across the way you go, to the side you lean or were last turning. Slow, or barely pressed, a wedge.
  if (Math.abs(slide) > 0.05) s.brakeSide = Math.sign(slide);                 // the feet say which side
  else if (thrown < 0.05 || Math.abs(s.swing) < 0.25) s.brakeSide = Math.abs(steer) > 0.15 ? Math.sign(steer) : Math.abs(s.lean) > 0.08 ? Math.sign(s.lean) : s.brakeSide;   // the side you ask for, if you ask
  // How far across is yours: the trigger says, and the stick opens it out or, steered against, closes it up again.
  const against = slide ? 0 : Math.max(0, -steer * s.brakeSide), across2 = thrown ** 0.8 * (1.32 - 0.95 * against);
  const swing = across2 * s.brakeSide + (smear * 0.45 + 0.62 * s.wash) * Math.sign(s.lean) * (1 - thrown);
  // Let go of with the left stick still that way, the edges take hold where the skis point and you go off that way, most of your speed with you; with the stick let go of too, they come back in line.
  if (thrown > 0.25) s.slid = Math.min(1, s.slid + 4 * dt);
  else if (s.slid && !(v > 3 && Math.abs(s.swing) > 0.12 && steer * s.swing > 0.05 && brake < 0.1)) s.slid = 0;
  if (thrown <= 0.25 && s.slid) {
    if (s.slid > 0) { say(s, 'bite', { hard: Math.min(1, 0.4 + Math.abs(s.swing)) * (1 - s.deep) }); s.flex = Math.max(s.flex, 0.7 * Math.min(1, Math.abs(s.swing))); s.slid = -1; }
    const d = s.swing * Math.min(1, SKI.hook * (ice ? 0.3 : 1) * dt), c = Math.cos(d), n = Math.sin(d), k = 1 - 0.14 * Math.abs(d), x = s.vx, z = s.vz;
    s.vx = (x * c - z * n) * k; s.vz = (z * c + x * n) * k; s.heading = wrap(s.heading - d); s.swing -= d;
  } else s.swing += (swing - s.swing) * Math.min(1, 10 * dt);
  s.wedge += (brake * (1 - smooth(1.5, 4.5, v)) - s.wedge) * Math.min(1, 7 * dt);
  s.heading = wrap(s.heading - yaw * (1 - 0.45 * thrown) * dt);
  // Turned that far, which way do the skis run now?
  const f2x = Math.sin(s.heading), f2z = Math.cos(s.heading), r2x = -f2z, r2z = f2x;
  vf = s.vx * f2x + s.vz * f2z; vr = s.vx * r2x + s.vz * r2z;

  // Across the skis: the edges stop the slip, up to what the snow will hold. A clean edge is a rail; a smeared one gives.
  const firm = mix(mix(13, 6, s.deep), 42, s.carve) * (1 - 0.5 * thrown), room = grip * (0.35 + 0.65 * Math.min(1, edge / 0.5 + s.carve + (v < 3 ? 1 : 0) + thrown));
  const resist = clamp(-vr * firm - pr, -room, room);
  const slid = Math.abs(vr);
  vr += (pr + resist) * dt;
  const washing = Math.abs(-vr * firm - pr) > room && v > 4;                   // more than it holds: it slides out from under you
  s.skid += (Math.min(1, Math.max(slid / 2.2, Math.abs(s.swing) * 0.7 * smooth(1, 4, v), washing ? 0.8 : 0)) - s.skid) * Math.min(1, 12 * dt);

  // Along them.
  const top = mix(SKI.skate[1], SKI.skate[0], smooth(0.05, 0.2, -up)) * (s.strong?.[1] ?? 1), fast = smooth(top * 0.75, top, v);
  s.tuck += ((Math.max(go * fast, clamp(input.low || 0, 0, 1) * smooth(1, 3, v)) * (1 - thrown)) - s.tuck) * Math.min(1, 4 * dt);
  let drag = SKI.friction * (s.wax ?? 1) * g * (ice ? 0.35 : 1);
  drag += s.deep * g * (mix(SKI.plough[0], SKI.plough[1] / K.float, s.float / (s.deep || 1)) + 0.045 * Math.max(0, s.fore));   // soft snow: a plod, till there is speed enough to float
  drag += bare * g * 0.42 + (wetIn ? g * 0.6 : 0);                             // on bare ground, a salted road, or in the water
  drag += g * (thrown * SKI.brake * mix(0.4, 1, thrown) * Math.min(1, 1.03 * Math.abs(Math.sin(s.swing))) + s.wedge * 0.55) * (ice ? 0.35 : 1);
  drag += g * (0.42 * smear * smooth(4, 10, v) + 0.085 * (1 - 0.5 * s.tails) * (hold / g) ** 2 * smooth(3, 8, v) + 0.3 * s.wash) * (1 - thrown);   // G: smeared tails scrub speed, and the harder an edge is pressed the more snow it moves
  drag += mix(SKI.air, SKI.tucked, s.tuck) * v * v;
  let push = 0;
  if (go > 0.05 && v < top && !thrown) {                                 // skating, or with a hill in the way a herringbone: strides, each a push
    const strength = Math.min(4.6, SKI.push / Math.max(0.9, v)) * (s.strong?.[0] ?? 1) * go * (1 - smooth(top * 0.75, top, v)) * (s.back ? 0.5 : 1);
    const foot = Math.floor(s.stride); s.skate += (1 - smooth(top * 0.8, top, v) - s.skate) * Math.min(1, 6 * dt); s.stride += dt * strideRate(v);   // quick short steps to get going, then long ones
    if (Math.floor(s.stride) !== foot) say(s, 'stride', { hard: s.skate });
    push = strength * (0.75 + 0.5 * Math.abs(Math.sin(s.stride * Math.PI)));
    if (pf < 0 && vf < 1.1) push += Math.min(-pf, 4.4) * go;                    // edged in: it does not slip back
  } else s.skate += (0 - s.skate) * Math.min(1, 5 * dt);
  // Legs pushed long where the snow presses up at you (the bottom of a roll, the heavy part of a turn) are speed; pushed long over a crest they cost it.
  const far = Math.max(1.4, v * 0.12), bendUp = (world.height(s.x + f2x * far, s.z + f2z * far) - 2 * world.height(s.x, s.z) + world.height(s.x - f2x * far, s.z - f2z * far)) / (far * far);
  const press = clamp(bendUp * v * v + 0.35 * Math.abs(hold) * s.carve, -g, 1.6 * g);
  const gain = press * extend / Math.max(4, v) * 1.7, pump = v > 2 ? clamp(gain < 0 ? gain * (1 - 0.8 * s.lumps) : gain, -3, 5) : 0;   // 1.7 G: more than legs would give, so that it is felt. Over moguls a beat too soon costs little: a tenth of a second early lost all there was to gain
  vf += (pf + push + pump) * dt;
  const slow = drag * dt; vf = Math.abs(vf) <= slow ? 0 : vf - Math.sign(vf) * slow;
  // Thrown across, the skis stop what is sideways to them too.
  if (thrown > 0.1) { const k = Math.max(0, 1 - drag * dt / Math.max(0.5, v)); vr *= k; }

  // A bent ski is a spring. It fills through a carved turn, and rolled over onto the other edge it lets go: a kick on, and up if you hop with it.
  s.flex += ((s.carve * clamp(Math.abs(hold) / g / 1.1 * (1 + 0.35 * s.tails), 0, 1)) - s.flex) * Math.min(1, (s.carve > 0.3 ? 2.6 + 2.5 * s.tails : 0.8) * dt);
  if (Math.sign(before) !== Math.sign(s.lean) && before && Math.abs(s.leanRate) > 1.1) {
    const kick = s.flex;
    if (kick > 0.12) vf += 0.6 * kick * (1 + 2.2 * s.tails) * (1 - smooth(8, 22, v));
    s.dart = kick * s.tails; s.arc = s.tipped = s.said = 0; s.wash *= 0.3;
    if (kick > 0.06) { say(s, 'turn', { kick }); if (s.run) s.run.turns++; }
    s.flex *= 0.35;
  }
  s.edge = s.lean;
  // Soft snow gives and pushes back: down in it as a turn is pressed, up and out of it between turns. And over lumps the ground works the knees.
  const deep = s.deep * (0.13 - 0.09 * s.float + 0.16 * Math.min(1.2, Math.abs(hold) / g) * smooth(2, 8, v) + 0.05 * s.crouch + 0.05 * Math.max(0, s.fore)), rose = s.sinkRate;
  // Legs pushed long down in it push you up out of it, and on: the bounce from turn to turn is yours to keep going. Bounced up hard enough, you leave the snow.
  const kick = s.deep * clamp(extend, 0, 3) * smooth(0.06, 0.2, s.sink) * smooth(3, 7, v);
  s.sinkRate += ((deep - s.sink) * 60 - 9 * s.sinkRate - 26 * kick) * dt; vf += 4.5 * kick * dt; s.sink = clamp(s.sink + s.sinkRate * dt, 0, 0.4);
  const up2 = s.sink <= 0.01 && s.sinkRate < -0.7 ? Math.min(2.2, -1.5 * s.sinkRate) : 0; if (s.sink === 0) s.sinkRate = Math.max(0, s.sinkRate);
  if (rose > 0.1 && s.sinkRate <= 0.1 && s.sink > 0.1) say(s, 'bottom', { hard: Math.min(1, s.sink * 5) });
  s.soak += (clamp(bendUp * v * v / g, -0.6, 1) - s.soak) * Math.min(1, 14 * dt);

  s.vx = f2x * vf + r2x * vr; s.vz = f2z * vf + r2z * vr;
  // Rolled to a stop and run back: what was forward is switch.
  if (vf < -0.8 && !thrown) { s.back = !s.back; s.heading = wrap(s.heading + Math.PI); s.lean = -s.lean; s.leanRate = -s.leanRate; s.swing = -s.swing; }

  move(s, dt, world);
  if (s.down > 0) return;
  s.bounced = !pop && up2 > 0;                                                // thrown up by the snow, not hopped: nobody asked for a spin
  over(s, input, dt, world, pop ? pop + 0.9 * s.flex + clamp(-s.sinkRate, 0, 0.8) : up2, f2x, f2z);
}

// The ground goes on under you, or it drops away.
function over(s, input, dt, world, pop, f2x, f2z) {
  const ground = world.height(s.x, s.z), vy = (ground - s.y) / dt, sp = Math.hypot(s.vx, s.vz);
  const ux = sp > 0.3 ? s.vx / sp : f2x, uz = sp > 0.3 ? s.vz / sp : f2z, look = Math.max(0.8, sp * 0.09);
  const here = Math.min(0.55, (ground - world.height(s.x - ux * look, s.z - uz * look)) / look) * sp, next = (world.height(s.x + ux * look, s.z + uz * look) - ground) / look * sp;   // the way it climbs behind you and ahead, m/s
  const falls = (here - next) / Math.max(0.05, look / Math.max(1, sp));         // how hard it bends away, m/s²
  const legs = g * (SKI.legs[0] + 1.3 * (s.crouch > 0.5 ? s.crouch : 0));              // what the legs swallow: down in the knees they follow a roll that would throw you
  // Up on the nose or the tail nothing swallows it: over any edge the bent ski lets go and throws you off, the more the longer it was bent.
  if (s.press?.end && !pop && sp > 2.5 && falls > SKI.lip[0] * g && here - next > SKI.lip[1]) { s.y = ground; launch(s, Math.max(mix(...SKI.off, s.press.spring), input.hop ? mix(...SKI.pop, smooth(0, 1, s.load)) + 0.9 * s.press.spring : 0), world, input, here); return; }
  if (pop) { s.y = ground; launch(s, pop, world, input, here); return; }
  if (sp > 3.5 && falls > legs && here - next > SKI.legs[1]) { s.y = ground; launch(s, 0, world, input, here); return; }
  s.vy = clamp(vy, -30, 30); s.y = ground;
  if (s.run) track(s, sp, dt);
}

// Where a spin let go of comes round to: the nearest way that runs, forward or switch. Going round in earnest it goes on to the next one, never back, unless it is only just past
// one or there is not the time. more: how much sooner it goes on, in half turns.
function comesTo(spun, spin, left, more = 0) {
  const dir = Math.sign(spin) || 1, k = spun / Math.PI * dir; if (Math.abs(spin) < 3) return Math.round((spun + spin * Math.min(0.12, left)) / Math.PI) * Math.PI;
  let n = Math.ceil(k - 0.22 + more); while (n > k && (n - k) * Math.PI > 8.5 * left && n - 1 > k - 0.5) n--;
  return dir * n * Math.PI;
}

// ---- Butters ----
// Up on the nose or the tail, the other ends in the air and no edge set: you go on the way you were going, wherever the hill pulls, and the stick swings you round on it. It is
// set going by the shoulders as you come up on it, goes on round with the stick let go, and the bent ski is a spring to hop off. As skiers say it is done: the first 180 on the
// snow, a pop, and the rest of the 360 in the air.
// The stick short of all the way does not spin you: the skis are set a little across and the bent end takes you round the corner, up on it all the while. The slide (right stick, R2)
// throws them right across and holds them there, a slash, and let go of they come back in line.
// Let go of the button and it comes down on the next way that runs, forward or switch.
function buttering(s, input, want, dt, world, pop, { v, pf, pr, fx, fz, rx, rz, bare, wetIn }) {
  const steer = clamp(input.steer || 0, -1, 1);
  if (!s.press) { s.press = { end: want, long: 0, spring: 0, from: s.back, over: false, goal: 0 }; s.pressFree = false; s.butterEnd = want; s.spun = s.swing; s.swing = 0; s.spin = s.lean * 1.5 + steer * 2.6 * smooth(0.6, 0.9, Math.abs(steer)); say(s, 'press', { end: want }); }
  const P = s.press; P.long += v * dt; P.spring = Math.min(1, P.spring + dt / 0.45);
  if (!P.over && (want !== P.end || v < 0.7 || input.brake > 0.5)) { P.over = true; P.goal = comesTo(s.spun, s.spin, 0.4); }
  s.butter += ((P.over ? 0 : 1) - s.butter) * Math.min(1, (P.over ? 9 : 11) * dt);
  let done = false;
  const slide = clamp(input.slide || 0, -1, 1), near = s.spun - Math.round(s.spun / Math.PI) * Math.PI, turning = !P.over && P.end && (slide ? Math.abs(s.spin) < 6 : Math.abs(steer) < 0.8 && Math.abs(near) < 1.25 && Math.abs(s.spin) < 3);
  P.turn = (P.turn || 0) + ((turning ? 1 : 0) - (P.turn || 0)) * Math.min(1, 10 * dt);
  if (turning) {
    const goal = slide ? Math.sign(slide) * Math.abs(slide) ** 0.8 * SKI.slash : steer * 0.55;
    s.spin += (clamp((goal - near) * 9, -6, 6) - s.spin) * Math.min(1, 14 * dt);
    if (Math.abs(near) > 0.6 && slide) P.slash = (P.slash || 0) + dt;
  } else if (!P.over) s.spin += Math.abs(steer) > 0.2 ? clamp(steer * SKI.butter * (s.pair?.spin ?? 1) - s.spin, -18 * dt, 18 * dt) : -s.spin * Math.min(1, (Math.abs(s.spin) > 1.6 ? 1.1 : 6) * dt);
  else {
    const off = P.goal - s.spun;
    s.spin += (clamp(off / 0.13, -7.5, 7.5) - s.spin) * Math.min(1, 16 * dt);
    done = (Math.abs(off) < 0.15 || v < 0.3) && !input.hop && !pop;              // with a hop loaded it is off it that you are going, not down
  }
  s.spun += s.spin * dt;
  const side = Math.abs(Math.sin(s.spun)), slip = 0.45 + 0.55 * side;           // pointed the way it goes the ski still tracks a little
  s.vx += (fx * pf + rx * pr * slip) * dt; s.vz += (fz * pf + rz * pr * slip) * dt;
  const drag = g * (0.05 + (0.07 + 0.2 * (P.slash ? P.turn || 0 : 0)) * side + s.deep * (0.04 + 0.08 * side) + bare * 0.42 + (wetIn ? 0.6 : 0)) + SKI.air * v * v, k = Math.max(0, 1 - drag * dt / Math.max(0.05, v));
  s.vx *= k; s.vz *= k;
  // The bent end pulls you round to where it points.
  const round = -Math.min(SKI.press * g / Math.max(3, v), 1.3) * Math.sin(2 * near) * P.turn * (1 - bare) * dt;
  if (round) { const c = Math.cos(round), d = Math.sin(round), x = s.vx; s.vx = x * c + s.vz * d; s.vz = s.vz * c - x * d; s.spun += round; }
  if (Math.hypot(s.vx, s.vz) > 0.8) s.heading = Math.atan2(s.vx, s.vz);
  s.lean += ((0.18 + 0.3 * P.turn) * (slide && turning ? slide : steer) - s.lean) * Math.min(1, 8 * dt); s.leanRate = 0; s.edge = s.lean; s.swing = s.carve = s.tuck = s.wedge = s.flex = 0; s.skate *= 1 - Math.min(1, 8 * dt); s.soak *= 1 - Math.min(1, 8 * dt);
  s.sink += (s.deep * 0.06 - s.sink) * Math.min(1, 6 * dt); s.sinkRate = 0; s.skid += ((P.slash ? 1 : 0.6) * side - s.skid) * Math.min(1, 10 * dt);
  move(s, dt, world);
  if (s.down > 0) return;
  if (done) {
    const turned = Math.round(s.spun / Math.PI), spins = Math.abs(turned) * 180, what = P.end > 0 ? 'ose' : 'ail', N = P.end > 0 ? 'N' : 'T', feet = P.long * 3.28084;
    if (turned % 2) s.back = !s.back;
    s.swing = clamp(s.spun - turned * Math.PI, -1.2, 1.2); s.spun = s.spin = 0; s.press = null;
    if (!P.end) say(s, 'bite', { hard: 0.4 });
    else if (spins) say(s, 'trick', { caps: Math.max(1, Math.floor(spins / 360)), name: `${P.from ? `Switch ${N.toLowerCase()}` : N}${what} butter ${spins}!` });
    else if (P.slash > 0.35) say(s, 'trick', { caps: 1, name: `${N}${what} slash!` });
    else if (feet > 40) say(s, 'trick', { caps: 1, name: `${N}${what} press, ${Math.round(feet)} feet!` });
    if (s.run && P.end && (spins || feet > 40 || P.slash > 0.35)) s.run.tricks++;
  }
  over(s, input, dt, world, pop ? Math.max(pop, 2.9) + 0.9 * P.spring : 0, Math.sin(s.heading), Math.cos(s.heading));
}

function track(s, v, dt) {
  const r = s.run; r.top = Math.max(r.top, v); r.long += v * dt; r.t += dt;
  if (s.y < r.y) r.fell += r.y - s.y;
  r.y = s.y;
}
export const startRun = s => { s.run = { top: 0, long: 0, fell: 0, turns: 0, t: 0, y: s.y, air: 0, tricks: 0 }; return s.run; };

function launch(s, pop, world, input, rise = null) {
  const v = Math.hypot(s.vx, s.vz), P = s.press, round = s.spun, going = s.spin, own = pop && !s.bounced; s.bounced = false;
  s.vy = (rise ?? 0) + pop; s.grounded = false; s.air = 0; s.height = 0; s.from = s.y; s.spun = 0; s.flipped = 0; s.flip = 0; s.grab = ''; s.grabFor = 0; s.off0 = { back: s.back, swing: s.swing };
  // Thrown off an edge already turning: the wind-up goes into the spin.
  s.spin = own ? clamp((input.steer || 0) * mix(1.6, 4.8, s.load) + s.lean * 0.6, -5, 5) : 0; s.goal = null; s.catches = 0; s.pressWas = Math.sign(input.press || 0);
  s.held = own || Math.abs(input.steer || 0) <= 0.25 ? 0 : Math.sign(input.steer);   // a bump met in the middle of a turn: the stick is still turning, not asking for a spin, till it is let go of
  s.fromPress = ''; s.press = null; s.pressFree = false; s.sink = s.sinkRate = s.soak = 0;
  if (P) { s.spun = round; s.spin = clamp(going * 1.15 + (pop ? (input.steer || 0) * 1.6 : 0), -SKI.spin, SKI.spin); s.held = 0; s.fromPress = P.end ? `${P.end > 0 ? 'Nose' : 'Tail'} butter` : ''; s.off0.back = P.from; }   // off a butter: round it goes
  s.load = 0; s.flex = 0; s.leanRate = 0; s.still = false; s.y += 0.01; s.fromRail = false; s.shift = s.swap = 0; s.ahead = false; s.popped = own > 0;
  if (pop) say(s, 'pop', { hard: pop / SKI.pop[1] });
  if (s.run) track(s, v, 0);
}

function flying(s, input, dt, world) {
  s.air += dt; s.butter *= 1 - Math.min(1, 9 * dt);
  s.vy -= g * dt;
  const v = Math.hypot(s.vx, s.vy, s.vz), k = 1 - SKI.air * 0.8 * v * dt;
  s.vx *= k; s.vz *= k;
  // How long until it lands, for the feet to be found in time.
  let left = 0.05;
  for (; left < 2; left += 0.07) if (s.y + s.vy * left - g * left * left / 2 <= world.height(s.x + s.vx * left, s.z + s.vz * left)) break;
  s.left = left;
  const steer = clamp(input.steer || 0, -1, 1), asked = Math.sign(input.press || 0), press = s.pressFree && !s.catches ? asked : 0, tip = press ? -press : clamp(input.pitch || 0, -1, 1), whole = Math.PI;
  // The nose or the tail asked for only as the snow comes up is a butter to come down in, not a flip.
  if (asked && !s.pressWas && left < 0.34) s.catches = asked; else if (!asked) s.catches = 0;
  s.pressWas = asked;
  // Spinning: the stick. Let go of, or about to land, it comes round to a way that runs: forward or switch.
  const over = Math.abs(s.flipped) > 0.3 || Math.abs(s.flip) > 1;
  // A rail to come down on: the skis are brought across it in time. The right stick points the tips, with the legs alone, whatever there is under you.
  const rail = over ? null : railAhead(s, world), front = s.back ? Math.PI : 0, aim = input.tips != null && !input.legs && Math.abs(s.spin) < 3 ? wrap(input.tips - front - s.spun) : 0;
  if (rail) left = rail.t; if (!!rail !== s.ahead) { s.ahead = !!rail; s.goal = null; }
  s.shift += ((Math.abs(aim) < 1.65 ? clamp(aim, -1.45, 1.45) : 0) - s.shift) * Math.min(1, 13 * dt);
  if (s.held && (s.popped || steer * s.held < 0.2)) s.held = 0;
  if (Math.abs(steer) > 0.25 && left > 0.16 && !s.held) { s.goal = null; s.spin += clamp(steer * SKI.spin * (s.grab ? 1.1 : 1) - s.spin, -26 * dt, 26 * dt); }
  else {
    s.goal ??= rail && !(Math.abs(aim) > 0.5) ? comesAcross(s.spun, s.spin, left, Math.sign(steer) || (s.combo ? 0 : -1)) : comesTo(s.spun, s.spin, left, s.fromPress ? 0.55 : 0);
    if (s.swap && rail && s.swap * (s.goal - s.swapFrom) < 2) s.goal += s.swap * Math.PI;   // popped up off a rail with the stick over: round to the other side at least, however short you were with it
    s.swap = 0; const off = s.goal - s.spun, rate = clamp(off / Math.max(0.06, Math.min(left, 0.3)), -8.5, 8.5);
    s.spin += (rate - s.spin) * Math.min(1, 14 * dt);
  }
  s.spun += s.spin * dt;
  // Flips: the nose's button forward and the tail's back, or as on the bike the hop button held and the stick back or forward. Once well round, the body finds the rest of it.
  if ((input.hop || press) && Math.abs(tip) > 0.4 && left > 0.2) s.flip += clamp(tip * SKI.flip - s.flip, -15 * dt, 15 * dt);
  else if (over) {
    const goal = Math.round((s.flipped + Math.sign(s.flip) * 1.1) / (2 * whole)) * 2 * whole, off = goal - s.flipped;
    const rate = clamp(off / Math.max(0.08, Math.min(left, 0.45)), -7.6, 7.6);
    s.flip += (rate - s.flip) * Math.min(1, 12 * dt);
  } else s.flip += (-s.flipped * 6 - s.flip) * Math.min(1, 10 * dt);
  s.flipped += s.flip * dt;
  // A grab: the legs button, and the stick that looks round says which.
  if (input.legs && s.air > 0.12 && left > 0.12) {
    if (!s.grab) { const x = input.lookX || 0, y = input.lookY || 0; s.grab = GRABS[Math.hypot(x, y) < 0.4 ? 'none' : Math.abs(x) > Math.abs(y) ? x > 0 ? 'right' : 'left' : y > 0 ? 'up' : 'down']; }
    s.grabFor += dt;
  } else if (s.grab && s.grabFor < 0.18) { s.grab = ''; s.grabFor = 0; }
  s.lean += (0.25 * steer - s.lean) * Math.min(1, 5 * dt); s.leanRate = 0;
  s.swing += (0 - s.swing) * Math.min(1, 6 * dt);
  s.tuck += (0 - s.tuck) * Math.min(1, 3 * dt); s.skate = s.wedge = 0; s.carve = 0; s.skid = 0;
  // Before the ground, a rail.
  const on = !over && s.air > 0.06 && railUnder(s, { steer: Math.abs(s.spin) > 2 ? 0 : steer, reach: 1.15, lift: 0.5 }, world);
  if (on && !(on.up > 0.08 && Math.abs(s.spin) > 2.5)) return mount(s, on, input, world);      // still turning, it is come down on no sooner than it has to be
  move(s, dt, world);
  if (s.down > 0) return;
  s.y += s.vy * dt; s.height = Math.max(s.height, s.y - s.from);
  const ground = world.height(s.x, s.z);
  if (s.y <= ground) land(s, ground, world);
}

// The same for a rail: across it, tips to one side or the other. side: which, if it is straight on as yet and not turning.
function comesAcross(spun, spin, left, side) {
  const q = Math.PI / 2, dir = Math.sign(spin), k = spun / q;
  if (Math.abs(spin) < 3) return Math.abs(k) < 0.3 ? (side || 1) * q : (2 * Math.round((k - 1) / 2) + 1) * q;
  const n = Math.ceil(k * dir - 0.4); return dir * (n % 2 ? n : n + 1) * q;
}
// Whether the way you are falling comes down on a rail, and how soon.
function railAhead(s, world) {
  if (!world.GRINDS?.length) return null;
  const v = Math.hypot(s.vx, s.vz); if (v < 1.5) return null;
  for (let t = 0.02; t < 0.9; t += 0.07) {
    const y = s.y + s.vy * t - g * t * t / 2; if (s.vy - g * t > 0.5) continue;
    const q = nearest(world.GRINDS, s.x + s.vx * t, s.z + s.vz * t, 0.9); if (!q) continue;
    const [, top, , ux, uz] = railAt(q.g, q.s); if (y < top + 0.25 && y > top - 0.5 && Math.abs(s.vx * ux + s.vz * uz) > 0.72 * v) return { g: q.g, t };
  }
  return null;
}
const near = (a, whole) => Math.abs(a - Math.round(a / whole) * whole);
function land(s, ground, world) {
  const sp = Math.hypot(s.vx, s.vz);
  if (sp > 1) s.heading = Math.atan2(s.vx, s.vz);
  const fx = Math.sin(s.heading), fz = Math.cos(s.heading), [up] = slopeAt(s, world, fx, fz), into = Math.max(0, (up * sp - s.vy) / Math.hypot(1, up));   // how hard, square to the snow: down a landing it is nothing
  s.y = ground; s.grounded = true; s.pressFree = !!s.catches; s.catches = 0; s.sink = 0; s.sinkRate = (s.deep || 0) * Math.min(2.6, 0.4 + into * 0.3);
  const turned = Math.round(s.spun / Math.PI), askew = near(s.spun, Math.PI), flipOff = near(s.flipped, 2 * Math.PI), flips = Math.round(Math.abs(s.flipped) / (2 * Math.PI));
  const soft = 1 + (s.deep || 0);
  if (s.air > 0.12) say(s, 'land', { hard: clamp(into / 8 / soft, 0, 1), into, air: s.air, high: s.height });
  s.spin = s.flip = 0; s.hard = clamp(into / 7 / (1 + 0.3 * (s.deep || 0)), 0, 1);
  if (flipOff > 1.5 && Math.abs(s.flipped) > 0.6 && !s.sure) return fall(s, 'under-rotated');   // on your head. However big it was, or however sideways, you ride it out (Finn, of the bike, 2026-12-26: no fall damage)
  if (flipOff > 1.5 && Math.abs(s.flipped) > 0.6) { s.vx *= s.sure.over; s.vz *= s.sure.over; }      // Rubber bones (tumble.js)
  const was = s.back;
  if (turned % 2) s.back = !s.back;
  s.swing = clamp(wrap(s.spun - turned * Math.PI) + s.shift, -1.2, 1.2); s.shift = 0;
  if (askew > 0.45) { const k = Math.max(0.55, Math.cos(askew)); s.vx *= k; s.vz *= k; }
  // Down the landing it keeps its speed; onto the flat, the legs take the knock and some of it.
  const keep = 1 - clamp((into - 3) / 26, 0, 0.3) / soft; s.vx *= keep; s.vz *= keep;
  if (s.run) { s.run.air = Math.max(s.run.air, s.air); s.run.y = Math.max(ground, Math.min(s.run.y, s.from)); }
  const spins = Math.abs(turned) * 180, words = [];
  if ((spins || flips) && was && !s.fromRail) words.push('Switch');
  if (flips) words.push(`${['', 'Double ', 'Triple '][Math.min(2, flips - 1)]}${s.flipped > 0 ? 'backflip' : 'front flip'}`);
  if (spins >= 180) words.push(`${spins}`);
  if (s.fromPress && (spins || flips)) { if (words[0] === 'Switch') words.splice(1, 0, s.fromPress.toLowerCase()); else words.unshift(s.fromPress); }
  if (s.grab) words.push(s.grab.toLowerCase());
  if (s.combo) { slid(s, turned * Math.PI - s.combo.pre, [flips ? words.find(w => /flip/.test(w)) : '', s.grab.toLowerCase()].filter(Boolean)); }
  else if (words.length && !(words.length === 1 && words[0] === 'Switch')) {
    const text = words.join(' '), caps = Math.max(1, Math.floor(spins / 360) + 3 * flips + (s.grab ? 1 : 0));
    say(s, 'trick', { caps, name: `${text[0].toUpperCase()}${text.slice(1)}!`, sketchy: askew > 0.45 }); if (s.run) s.run.tricks++;
  }
  s.spun = s.flipped = 0; s.grab = ''; s.vy = 0;
}

// ---- Rails ----
// Skis go across a rail. How they stand on it is `a`: rad from straight down it, + with the tips to the right, and never wrapped, so that which way round they came is kept. Come round frontwards
// (past straight down it) the tips stand a little down the rail; come round backwards, a little up it, and you look over your shoulder (`blind`). On something wide with the legs button
// held, or the tips pointed straight on, they stay straight: a 50-50.
// Getting there: the left stick spins you, in the air and on it; the right stick points the tips. Finn, 2027-01-02: "scissor your feet depending on which direction you're facing ... surface
// swaps and switch ups and 270 outs ... jump up and like angle your skis one direction".
const HALF = Math.PI, standing = (a, side, blind) => { const to = side * SKI.across[blind ? 1 : 0]; return to + Math.round((a - to) / (2 * HALF)) * 2 * HALF; };
const tipsOf = a => Math.abs(Math.sin(a)) < 0.35 ? 0 : Math.sign(Math.sin(a));
function mount(s, on, input, world) {
  const front = s.back ? HALF : 0, spun = s.spun + s.shift, a = spun + front, wide = on.g.w > 0.09, dir = Math.sign(spun) || 1, C = s.combo, again = C && C.g === on.g;
  if (C && !again) slid(s, 0, []);
  const side = tipsOf(a) || Math.sign(s.spin) * (Math.abs(s.spin) > 1) || Math.sign(input.steer || 0) || -1, straight = wide && !tipsOf(a) && (!!input.legs || input.tips != null && Math.abs(input.tips) < 0.35);
  const blind = Math.abs(Math.cos(a)) > 0.25 && tipsOf(a) ? Math.cos(a) < 0 : Math.abs((dir > 0 ? Math.floor : Math.ceil)(a / HALF - dir * 0.02)) % 2 === 1;
  const turns = Math.round(Math.abs(again ? spun - C.pre : 0) / HALF), on90 = Math.round(Math.abs(spun) / HALF * 2) * 90;
  const bits = again ? C.bits : on90 >= 180 ? [`${on90} on`] : []; if (turns) { bits.push(turns > 1 ? `${turns * 180} switch-up` : 'switch-up'); say(s, 'swap', {}); }
  s.rail = Object.assign(on, { a, goal: straight ? Math.round(a / HALF) * HALF : standing(a, side, blind), side, blind, straight, wide, bits, worth: (again ? C.worth : 0) + turns, before: again ? C.run : 0, way: again && !turns ? C.way : dir, out: 0, side0: 0, wind: 0, free: Math.abs(input.steer || 0) < 0.4, aimed: false });
  Object.assign(s, { grounded: false, spun: 0, spin: 0, shift: 0, swing: a - front, flipped: 0, flip: 0, grab: '', grabFor: 0, load: 0, vy: 0, hopWas: !!input.hop, combo: null });
  say(s, 'rail', { kind2: on.g.kind });
}
// What was done on a rail, said once it is over and ridden away from: `rot` is how far round you came off it.
function slid(s, rot, more) {
  const C = s.combo; s.combo = null; if (!(C.run > 2)) return;
  const feet = C.run * 3.28084, out = Math.round(Math.abs(rot) / HALF * 2) * 90, pretzel = out >= 270 && Math.sign(rot) !== C.way;
  const words = [...C.bits, ...(C.bits.length || out >= 270 ? [] : [C.straight ? '50-50' : feet >= 50 ? 'long slide' : 'slide']), ...(out >= 270 ? [`${pretzel ? 'pretzel ' : ''}${out} out`] : []), ...more].join(', ');
  say(s, 'trick', { caps: 1 + (feet >= 50 ? 1 : 0) + Math.min(4, C.worth + (out >= 270 ? out >= 450 ? 2 : 1 : 0) + (pretzel ? 1 : 0)), name: `${words[0].toUpperCase()}${words.slice(1)}!` }); if (s.run) s.run.tricks++;
}
function sliding(s, input, dt, world, pop) {
  const r = s.rail, steer = input.steer || 0, hop = !!input.hop, held = Math.abs(steer) > 0.65, front = s.back ? HALF : 0;
  const end = railStep(s, r, dt, { brake: input.brake || 0 }), soon = r.left / Math.max(1, r.v), last = soon < 0.5;
  s.heading = r.travel; s.pitch = Math.atan(r.rise); s.roll = 0;
  const swapped = (way, side, blind) => { r.side = side; r.blind = blind; r.straight = false; r.way = way; r.worth++; r.bits.push(blind ? 'back swap' : 'front swap'); say(s, 'swap', {}); };
  // The left stick is the body. Flicked, it turns you half round that way on the rail: past straight down it, or backwards past straight up it. Held, it steps off that side; held as the rail runs out, or
  // with a hop loaded, it winds you up to spin.
  if (Math.abs(steer) < 0.4) {
    if (r.out > 0.02 && r.out < 0.2) { const way = r.side0, was = r.straight ? -way : r.side, blind = !r.straight && way === was; swapped(way, -was, blind); let to = -was * SKI.across[blind ? 1 : 0]; to += Math.ceil(((r.a - to) * way + 0.3) / (2 * HALF)) * 2 * HALF * way; r.goal = to; r.aimed = false; }
    r.free = true; r.out = 0;
  }
  const way = held && r.free && !last && !hop ? railSide(r, steer) : null;
  if (way) { r.out += dt; r.side0 = Math.sign(steer); }
  r.wind += ((last && held || hop && Math.abs(steer) > 0.4 ? Math.sign(steer) : way ? 0.4 * Math.sign(steer) : 0) - r.wind) * Math.min(1, 9 * dt);
  // The right stick points the tips, as near straight down it as the thing is wide enough for; let go of, they stand across it again, to the side they were pointed.
  if (input.tips != null && (r.aimed || Math.abs(r.goal - r.a) < 0.5)) {
    let to = clamp(input.tips, -1.9, 1.9); const flat = r.wide && Math.abs(to) < 0.35; if (!flat && Math.abs(to) < 0.6) to = 0.6 * (r.straight ? Math.sign(to) || r.side : r.side);
    if (flat) r.straight = true; else { const side = Math.sign(to); if (side !== r.side && !r.straight) swapped(side, side, false); r.side = side; r.straight = false; r.blind = Math.abs(to) > 1.6; }
    r.goal = r.a + (flat ? 0 : to) - wrap(r.a); r.aimed = true;
  } else if (r.aimed) { r.aimed = false; r.goal = r.straight ? Math.round(r.a / HALF) * HALF : standing(r.a, r.side, r.blind); }
  const ahead = Math.round(r.goal / HALF) * HALF, goal = soon < 0.16 && !held && Math.abs(r.goal - r.a) < 0.6 ? ahead + (r.goal - ahead) * 0.4 : r.goal;      // leaving straight, they open toward the way they will run
  r.a += clamp((goal - r.a) * 13, -SKI.turn, SKI.turn) * dt;
  s.swing = r.a - front;                                                   // as thrown across on the snow
  s.lean += (0.1 * steer + 0.03 * Math.sin(r.t * 6) - s.lean) * Math.min(1, 8 * dt);
  s.carve = s.skid = s.tuck = s.skate = 0;
  // spin: which way you spring round as you go, 0 for not.
  const off = (side, up, spin = 0) => {
    const pre = wrap(r.a - front), vy = s.vy, load = s.load;
    say(s, 'off', {});
    s.rail = null; s.past = r.g; s.pastFor = 0.5;
    if (side) { s.vx += side[0] * 1.9; s.vz += side[1] * 1.9; }
    launch(s, up, world, input, vy);
    s.combo = { g: r.g, run: r.before + r.run, bits: r.bits, worth: r.worth, way: r.way, straight: r.straight, pre };
    s.spun = s.swapFrom = pre; s.swap = pop && spin; s.fromRail = true; s.swing = 0; s.popped = !!up; s.held = 0; s.spin = spin ? spin * mix(6, SKI.spin, load) : 0;
  };
  if (pop) off(null, pop, Math.abs(steer) > 0.25 ? Math.sign(steer) : 0);
  else if (end === 'end') { if (Math.abs(steer) > 0.5) off(null, SKI.railPop, Math.sign(steer)); else off(null, 0); }
  else if (end === 'slow') off(railSide(r, 1) ?? railSide(r, -1), 0.6);
  else if (r.out > 0.4) off(way ?? railSide(r, steer), 0.8);
}

// ---- Getting about, and what gets in the way ----
// The line the body takes over lumps: how far the ground, evened out over this long before and after you (s), lies above the ground under you. The legs, and the camera, take up the difference.
export function evened(s, world, secs) {
  const v = Math.hypot(s.vx, s.vz); if (v < 1) return 0;
  let sum = 0; for (const k of [-1, -0.5, 0.5, 1]) sum += world.height(s.x + s.vx * secs * k, s.z + s.vz * secs * k);
  return (sum + world.height(s.x, s.z)) / 5 - world.height(s.x, s.z);
}
function move(s, dt, world) {
  s.x += s.vx * dt; s.z += s.vz * dt;
  if (s.pastFor > 0) s.pastFor -= dt;
  const lim = world.HALF - 3;
  if (Math.abs(s.x) > lim || Math.abs(s.z) > lim) { s.x = clamp(s.x, -lim, lim); s.z = clamp(s.z, -lim, lim); s.vx *= 0.5; s.vz *= 0.5; }
  const ground = world.height(s.x, s.z), high = Math.max(0, s.y - ground);
  let hit = world.blocked(s.x, s.z, high, s.y, BODY);
  if (!hit && world.GRINDS?.length && !(s.pastFor > 0)) hit = railBeside(world.GRINDS, s.x, s.z, s.y + 0.1);
  if (!hit) {                                                                  // a bank too steep to be anything but a wall
    const v = Math.hypot(s.vx, s.vz); if (s.grounded && v > 0.5 && ground - s.y > 0.5 && ground - s.y > v * dt * 3) { hit = [-s.vx / v, -s.vz / v, v * dt]; hit.wall = true; }
  }
  if (!hit) return;
  const [nx, nz, deep] = hit, into = -(s.vx * nx + s.vz * nz), v0 = Math.hypot(s.vx, s.vz);
  s.x += nx * deep; s.z += nz * deep;
  if (into <= 0) return;
  if (into > SKI.thump && into > SKI.square * v0 && s.bounces) { [s.vx, s.vz] = bounceOff([s.vx, s.vz], [nx, nz], -s.lean); s.heading = Math.atan2(s.vx, s.vz); return say(s, 'bump', { hard: 1, off: true }); }
  if (into > SKI.thump && into > SKI.square * v0) { s.vx += nx * into * 1.15; s.vz += nz * into * 1.15; s.vx *= 0.35; s.vz *= 0.35; s.hitBy = hit.wall ? 'bank' : 'tree'; return fall(s, 'hit', into); }
  // Clipped: a shoulder off it and on past, the less it was square the more of the speed kept.
  s.vx += nx * into; s.vz += nz * into;
  const along = Math.hypot(s.vx, s.vz), sq = into / Math.max(0.1, v0), k = along > 0.5 && sq < SKI.square ? 1 + (v0 / along - 1) * 0.9 * (1 - sq / SKI.square) : 0.92; s.vx *= k; s.vz *= k;
  if (into > 1.2) say(s, 'bump', { hard: Math.min(1, into / 6) });
}
function fall(s, why, into = 0) {
  if (s.down > 0) return;
  const v = Math.hypot(s.vx, s.vz);
  s.fellAt = v; s.down = 1.15 + Math.min(0.9, v * 0.05); s.downFor = s.down; s.why = why; s.grounded = true; s.rail = s.combo = null; s.shift = 0;
  s.spun = s.flipped = s.spin = s.flip = 0; s.grab = ''; s.load = 0; s.flex = 0; s.carve = 0; s.leanRate = 0; s.tuck = s.skate = s.wedge = 0; s.press = null; s.butter = s.fore = s.float = s.sink = s.sinkRate = s.soak = 0;
  say(s, 'fall', { why, v, into });
}
// Down in the snow: sliding to a stop on your back, then up again, skis across the hill.
function fallen(s, dt, world) {
  s.down -= dt;
  const v = Math.hypot(s.vx, s.vz), k = Math.max(0, 1 - 5.5 * dt / Math.max(0.01, v));
  s.vx *= k; s.vz *= k; s.x += s.vx * dt; s.z += s.vz * dt;
  const hit = world.blocked(s.x, s.z, 0, s.y, BODY);
  if (hit) { s.x += hit[0] * hit[2]; s.z += hit[1] * hit[2]; s.vx = s.vz = 0; }
  const ground = world.height(s.x, s.z);
  s.vy = s.y > ground ? s.vy - g * dt : 0; s.y = Math.max(ground, s.y + s.vy * dt); s.skid = Math.min(1, v / 5); s.lean *= 1 - 3 * dt; s.swing *= 1 - 3 * dt;
  if (s.upNow && s.downFor - s.down > FALLS.up) { const go = Math.max(FALLS.least, s.fellAt * FALLS.keep); s.down = 0; s.vx = Math.sin(s.heading) * go; s.vz = Math.cos(s.heading) * go; s.still = s.back = false; s.y = ground; s.skid = s.hard = 0; return; }      // straight back up (tumble.js)
  if (s.down <= 0) { s.down = 0; s.vx = s.vz = 0; s.still = true; s.back = false; s.y = ground; s.skid = 0; s.hard = 0; }
}
