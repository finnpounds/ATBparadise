// The scripted ride for tools/soundride.html: what the bike and the controls do at each moment.
// Sections (seconds): each one exercises a part of sound.js.
import { mix } from '../src/ambience.js';
export const SR = 44100;
// Then each kind of songbird (birds.js) sings once, 12 m off to the right, two seconds apiece, the bike stopped.
const BIRDS = ['chickadee', 'titmouse', 'robin', 'cardinal', 'bluejay', 'goldfinch', 'songsparrow', 'redwing', 'woodthrush', 'downy', 'junco', 'phoebe', 'dove', 'bluebird', 'gull', 'raven', 'owl'];
// Before them, each kind of shifter (soundkit.js LEVERS), 3 s apiece, pedalling slowly on dirt: a rear shift to a bigger
// cog, one back to a smaller cog, and the front onto the big ring, each with its chain landing.
const LEVERS = ['trigger', 'thumb', 'grip', 'barend', 'ratchet', 'friction'], B0 = 47 + LEVERS.length * 3;
// Last, paddling a canoe at a steady 1.7 m/s, strokes 1.6 a second: first as it used to sound (a plop each half stroke),
// then as boating.js plays it now (the blade going in, the drips coming out, water along the hull).
const P0 = B0 + BIRDS.length * 2;
// Then the world round you (ambience.js), 9 s a place, stopped, at a light breeze, with nothing else but its frogs.
const HERE = { woods: 0, pine: 0, leaves: 1, wind: 2.5, still: 0, stream: 0, sea: 0, rain: 0, snowing: false, frozen: false, t: 7.5, h: 12.5, dark: 0, speed: 0 };
const PLACES = [['oak woods by day', { woods: 1 }], ['pines on a windy day', { woods: 1, pine: 1, wind: 6 }], ['a lake shore', { still: 1, woods: 0.4 }], ['by a brook', { stream: 1, woods: 0.8 }], ['the beach', { sea: 1 }],
  ['rain in the woods', { woods: 1, rain: 1 }], ['rain on a pond', { still: 1, rain: 1 }], ['a pond, July night', { still: 0.8, woods: 0.6, t: 5, h: 22, dark: 1 }], ['peepers, April night', { still: 1, woods: 0.5, leaves: 0.1, t: 1.5, h: 21, dark: 1 }],
  ['oak woods, October night', { woods: 1, h: 21, dark: 1 }], ['January, frozen pond', { still: 1, woods: 0.5, leaves: 0, frozen: true, t: 10.5 }], ['riding through a July night, 6 m/s', { woods: 0.8, t: 5, h: 22, dark: 1, speed: 6 }]];
const A0 = P0 + 12;
export const DUR = A0 + PLACES.length * 9;
export const SECTIONS = [
  [0, 4, 'pedal on dirt, 6 m/s'], [4, 8, 'coast on dirt (freewheel)'], [8, 12, 'pedal on gravel, 7 m/s'],
  [12, 14, 'skid on gravel'], [14, 18, 'pedal on road, 9 m/s, two shifts'], [18, 21, 'rear brake on road (rim)'],
  [21, 24, 'disc brake on dirt'], [24, 27, 'rock garden: jolts, a rim strike'], [27, 30, 'hop and land, twice'],
  [30, 33, 'skid on road'], [33, 36, 'through a puddle'], [36, 38, 'pedal strike in a corner'], [38, 41, 'walking on gravel'], [41, 44, 'stopped in the woods'], [44, 47, 'pedal through snow'],
  ...LEVERS.map((id, i) => [47 + i * 3, 50 + i * 3, `shifts: ${id}`]),
  ...BIRDS.map((id, i) => [B0 + i * 2, B0 + 2 + i * 2, `songbird: ${id}`]),
  [P0, P0 + 6, 'paddling, as it was (plops)'], [P0 + 6, P0 + 12, 'paddling, now'],
  ...PLACES.map(([name], i) => [A0 + i * 9, A0 + 9 + i * 9, name]),
];
const TUNE = { lever: 'trigger', hub: { points: 24, pitch: 4200, loud: 1 }, tread: { knob: 0.8, width: 50 }, rub: 0, squeal: false, chain: 0.8, rings: [24, 34, 46] };
let crank = 0, y = 0, vy = 0, air = false;
export function RIDE(t, dt) {
  const tune = { ...TUNE }, events = [];
  const b = { vx: 0, vz: 6, vy: 0, grounded: true, surface: 'dirt', skid: false, inPuddle: 0, walking: false, crank, ring: 1, wind: [0, 0] };
  const input = { pedal: 0, brake: 0, front: 0, rear: 0 };
  const sec = SECTIONS.findIndex(([a, z]) => t >= a && t < z), at = t - SECTIONS[sec][0];
  const pedal = (v, rpm = 85) => { b.vz = v; input.pedal = 1; crank += rpm / 60 * 2 * Math.PI * dt; };
  const once = (when, ev) => { if (at >= when && at - dt < when) events.push(ev); };
  switch (sec) {
    case 0: pedal(6); break;
    case 1: b.vz = 6 - at * 0.6; break;
    case 2: b.surface = 'gravel'; pedal(7, 90); break;
    case 3: b.surface = 'gravel'; b.vz = Math.max(0.6, 7 - at * 3.2); b.skid = b.vz > 0.6; input.rear = 1; break;
    case 4: b.surface = 'road'; pedal(9, 92); once(1.2, ['shift', false, 1, true, true]); once(1.45, ['shiftLand', false, true]); once(2.6, ['shift', true, 0.7, true, true]); once(2.95, ['shiftLand', true, true]); break;
    case 5: b.surface = 'road'; b.vz = Math.max(1, 9 - at * 2.2); input.rear = 0.5 + 0.2 * Math.sin(at * 3); input.brake = input.rear; if (at > 1.5) tune.squeal = true; break;
    case 6: tune.disc = true; b.vz = Math.max(1, 8 - at * 2); input.front = 0.6; input.brake = 0.6; break;
    case 7: b.surface = 'rock'; pedal(5, 70); b.vy = Math.sin(at * 9) * 1.5 + (at % 0.7 < 0.05 ? 4 : 0); once(0.6, ['rock', 0.25]); once(1.3, ['rock', 0.08]); once(2.2, ['rimStrike']); break;
    case 8: {
      b.vz = 7; const k = at % 1.5;
      if (k < dt) { vy = 3.2; air = true; }
      if (air) { vy -= 9.8 * dt; y += vy * dt; if (y <= 0) { y = 0; air = false; events.push(['land', at < 1 ? 0.45 : 0.9]); } }
      b.grounded = !air; b.vy = vy; break;
    }
    case 9: b.surface = 'road'; b.vz = Math.max(0.6, 9 - at * 3.5); b.skid = b.vz > 0.6; input.rear = 1; break;
    case 10: pedal(5); b.inPuddle = at > 0.8 && at < 2 ? 0.6 : 0; break;
    case 11: pedal(6); once(1, ['pedalStrike']); break;
    case 12: b.surface = 'gravel'; b.walking = true; b.vz = 1.4; break;
    case 13: b.vz = 0; break;
    case 14: pedal(4, 75); b.snow = 0.7; break;
    case 15: case 16: case 17: case 18: case 19: case 20:
      tune.lever = LEVERS[sec - 15]; pedal(3, 60);
      once(0.4, ['shift', false, 1, true, false]); once(0.62, ['shiftLand', false, false]);
      once(1.3, ['shift', false, 1, true, true]); once(1.5, ['shiftLand', false, true]);
      once(2.1, ['shift', true, 1, true, true]); once(2.45, ['shiftLand', true, true]); break;
    default:
      b.vz = 0;
      if (sec > 22 + BIRDS.length) {
        const P = PLACES[sec - 23 - BIRDS.length][1];
        if (P.speed) pedal(P.speed);
        if (P.t === 5 && P.still) { once(2, ['frog', 'green', -0.4, 6]); once(3.4, ['frog', 'bull', 0.5, 14]); once(5, ['frog', 'green', 0.2, 10]); once(6.2, ['dip', -0.4, 5]); once(7, ['frog', 'bull', 0.5, 14]); }
        break;
      }
      if (sec < 21 + BIRDS.length) { once(0.05, ['song', BIRDS[sec - 21], 0.4, 12]); break; }
      for (let k = 0; k < 10; k++) {                    // a stroke every 1/1.6 s, the blade in for half of it
        const go = 0.3 + k / 1.6, side = k % 2 ? -1 : 1;
        if (sec === 21 + BIRDS.length) { once(go, ['plop', 0.25]); once(go + 0.31, ['plop', 0.25]); }
        else { once(go, ['paddle', 'catch', side, 0.8]); once(go + 0.31, ['paddle', 'lift', side, 0.8]); }
      }
      if (sec === 22 + BIRDS.length) events.push(['hull', 1.7]);
      break;
  }
  b.crank = crank;
  const place = PLACES[sec - 23 - BIRDS.length]?.[1] ?? { woods: sec === 4 ? 0.3 : 0.8, still: sec === 10 ? 0.5 : 0, speed: b.vz };
  return { b, input, tune, events, amb: { mix: mix({ ...HERE, ...place }), speed: b.vz }, env: at < dt ? { open: sec === 4 ? 0.7 : 0.2, lubed: true, birds: sec >= 15 ? [] : [['chickadee', 1], ['robin', 1], ['woodthrush', 1]] } : null };
}
